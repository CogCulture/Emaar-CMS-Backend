# db-setup/ — database tooling

This folder holds the SQL dumps and Node scripts used to set up, refresh, and
sync this project's PostgreSQL database (`emaar_strapi`). All scripts here
are run from the **project root**, e.g.:

```
node db-setup/<script-name>.js [args]
```

They read connection details from the `.env` file in the project root
(`DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`,
`DATABASE_PASSWORD`).

---

## 1. `emaar_strapi_inserts.sql`

A full `pg_dump` snapshot of the database — **schema (`CREATE TABLE` ...) plus
data**, covering all ~248 tables (Strapi's own tables, every content type,
every component, media library records, admin users, everything).

- **Format:** `COPY public."<table>" (...) FROM stdin;` blocks (pg_dump's
  *default* plain-SQL format) — this is the format `import-db.js`'s parser
  understands, and also what `psql -f` can replay directly.
- **This is `import-db.js`'s default file** — running `node db-setup/import-db.js`
  with **no file argument** reads this file. Regenerate it from the current
  database whenever you want a new default snapshot:
  ```
  pg_dump -U postgres -h 127.0.0.1 -p 5432 -d emaar_strapi -f db-setup/emaar_strapi_inserts.sql
  ```
- **When to use it directly with `psql`:** restoring a database from scratch
  (an empty Postgres instance with no tables yet):
  ```
  psql -U postgres -h 127.0.0.1 -p 5432 -d emaar_strapi -f db-setup/emaar_strapi_inserts.sql
  ```

Sibling file `emaar_strapi_inserts-insert-format.sql` is a dump of the same
data in the *other* format (plain `INSERT INTO ...` statements) — that's
what `import-db-wit-bc.js` reads (see section 3). `emaar_strapi_inserts-live.sql`
and `emaar_strapi_inserts-today.sql` are also `INSERT`-statement dumps, taken
at different times. `emaar_strapi_inserts-bk-4-12.sql` is an older `COPY`-format
snapshot (Dec 4).

---

## 2. `import-db.js` *(the safe, recommended one — renamed from `import-db-bk.js`)*

The script Plesk's **Run Node.js commands → `run import-db`** now executes
(no Plesk configuration changed — only the file on disk was renamed).

**What it does:**
- Reads a `.sql` dump and **only replaces the DATA of tables that already
  exist** on this server — it never drops or creates tables/schema.
- **Keeps untouched** (unless you pass `--replace-all`): admin logins
  (`admin_*`), live leads (`lead_form_submissions`), and website user
  accounts (`up_users`).
- **Skips** Strapi's own schema/migration bookkeeping, API/transfer tokens,
  audit logs, and Enterprise-only tables — always, regardless of flags.
- **Backs itself up first**: before touching anything, it dumps the current
  data of every table it's about to replace into
  `db-setup/backups/before-import-<timestamp>.sql`. That backup file can be
  re-imported to undo the change.
- Runs in **one transaction** — if anything fails, nothing changes.
- Temporarily drops/restores foreign keys around the bulk load, and resets
  `id` sequences past the imported max afterward.

**Format requirement:** the parser only understands
`COPY public."<table>" (...) FROM stdin;` blocks (pg_dump's *default*
output format), **not** plain `INSERT INTO` statements. Compatible files:
`db-setup/emaar_strapi_inserts.sql` (the default, see section 1),
`db-setup/emaar_strapi_inserts-bk-4-12.sql`, or any backup this script
previously generated itself in `db-setup/backups/`.

**Run with no arguments** and it uses `db-setup/emaar_strapi_inserts.sql`
as the dump file — this is what Plesk's `run import-db` (no file argument)
executes. Keep that file's contents current (regenerate it via `pg_dump`,
see section 1) whenever you want `run import-db` to apply newer data.

**Safety switch:** requires `IMPORT_DB_ALLOW_RESET=true` in `.env`, or it
refuses to run (dry-run is always allowed regardless).

**Usage:**
```
node db-setup/import-db.js -- --dry-run                                        (uses the default file)
node db-setup/import-db.js                                                     (uses the default file)
node db-setup/import-db.js -- db-setup/emaar_strapi_inserts-bk-4-12.sql --dry-run
node db-setup/import-db.js -- db-setup/emaar_strapi_inserts-bk-4-12.sql
node db-setup/import-db.js -- db-setup/emaar_strapi_inserts-bk-4-12.sql --replace-all
node db-setup/import-db.js -- db-setup/backups/<file>.sql --replace-all   (undo an import)
```
(Via Plesk: `run import-db` or `run import-db -- <same arguments>`.)

---

## 3. `import-db-wit-bc.js` *(the old simple one — renamed from `import-db.js`, without backup)*

The original, simpler import script. Kept around for compatibility with the
`INSERT`-statement dump files, but **use with caution**:

- **Drops everything first**: runs `DROP OWNED BY CURRENT_USER CASCADE`,
  then replays the entire dump. No selective keep-list, no backup taken.
- Works with `INSERT`-statement format dumps, since it just executes the
  file's raw SQL text rather than parsing `COPY` blocks.
- Will fail if the connecting role is a Postgres superuser that also owns
  system catalog objects (e.g. the bootstrap `postgres` role) — it's
  designed for a scoped-down Plesk database user like `dev`.

**Usage:**
```
node db-setup/import-db-wit-bc.js
```
(No arguments — the dump filename is hardcoded to
`db-setup/emaar_strapi_inserts-insert-format.sql`.)

**When to use it instead of `import-db.js`:** only for a from-scratch
restore onto a brand-new, empty database — the same case where you could
also just use `psql -f` directly (see file #1 above).

---

## 4. `sync-missing-pages-from-live.js`

One-off helper: pulls specific **pages** (by slug) from the live site's
public REST API (`https://emaarapi.anadeedigital.com`) and **creates** them
in the local database — skips any slug that already exists locally.

**What it does per page:**
- Fetches the page with all nested components/sections fully populated
  (relies on the `page` content type's existing deep-populate middleware).
- Finds every image/file referenced inside it, downloads the original from
  live, and re-uploads it through Strapi's own upload service (so
  thumbnails/responsive formats are regenerated locally, not just copied).
- Creates the page locally via `strapi.entityService.create(...)`, so all
  of Strapi's own validation and component handling applies.

**Usage:**
```
node db-setup/sync-missing-pages-from-live.js properties/some-slug properties/another-slug
```

**Note:** only creates — if you also need to refresh pages that already
exist locally with newer live content, use `sync-all-pages-from-live.js`
instead.

---

## 5. `sync-all-pages-from-live.js`

Same mechanism as above, but for **every** page on the live site:

- Fetches the full list of live page slugs.
- For each one: **creates** it locally if missing, or **updates** it
  (replacing its content/components with live's current version) if it
  already exists locally.
- Reports a summary at the end: `{ created, updated, failed }`.

**Usage:**
```
node db-setup/sync-all-pages-from-live.js
```

**Before running:** stop the local Strapi dev server first (this script
boots its own Strapi instance against the same database, and two
instances writing at once isn't safe). Restart the dev server once it
finishes.

**Media duplication caveat:** the dedup check for re-used images matches
by `hash`, but Strapi generates a **new random hash on every upload** —
it is not a content checksum. That means re-running this script after
images were already synced once will **re-upload them as duplicates**
rather than recognizing them as already present. After a second/repeat
run, check for orphaned media with `cleanup-orphaned-media.js` below.

---

## 6. `cleanup-orphaned-media.js`

Finds and deletes media library files that are **not referenced by any
entity** (no row in `files_related_morphs` pointing at them) — e.g. the
duplicate uploads left behind by re-running the sync scripts above.

Deletes through Strapi's own upload service, so the physical file on disk
(and its thumbnail/responsive format variants) is removed too, not just
the database row.

**Usage:**
```
# Dry run - lists every orphaned file, deletes nothing:
node db-setup/cleanup-orphaned-media.js

# Actually delete every orphaned file:
node db-setup/cleanup-orphaned-media.js --force

# Restrict to a specific, known set of file ids (safer - e.g. ids you know
# came from a specific sync run, leaving unrelated pre-existing orphaned
# assets untouched):
node db-setup/cleanup-orphaned-media.js --ids-file path/to/ids.txt
node db-setup/cleanup-orphaned-media.js --ids-file path/to/ids.txt --force
```
`ids.txt` is a plain newline-separated list of numeric file ids.

**⚠️ Always run the dry-run (no `--force`) first and read the list.** Some
orphaned files may be pre-existing, intentionally-unused assets unrelated
to any sync (old fonts, draft images, etc.) — not everything orphaned is
necessarily safe to delete. Prefer `--ids-file` when you know exactly
which uploads you want to remove.

**Before running:** stop the local Strapi dev server first, same reason as
`sync-all-pages-from-live.js`.

---

## Typical workflows

**Fresh machine, empty database:**
```
psql -U postgres -h 127.0.0.1 -p 5432 -d emaar_strapi -f db-setup/emaar_strapi_inserts.sql
```

**Refresh an existing local/staging database (default file, or a specific COPY-format dump):**
```
node db-setup/import-db.js -- --dry-run                    # check first (default file)
node db-setup/import-db.js                                 # then apply (default file)
# or, targeting a specific dump:
node db-setup/import-db.js -- path/to/dump.sql --dry-run
node db-setup/import-db.js -- path/to/dump.sql
```

**Pull the latest content from the live site into local:**
```
# stop the local dev server first
node db-setup/sync-all-pages-from-live.js
node db-setup/cleanup-orphaned-media.js --force   # or --ids-file for a scoped cleanup
# restart the local dev server
```
