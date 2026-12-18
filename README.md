# Emaar CMS Backend

A [Strapi](https://strapi.io) (v4.25.6) headless CMS that powers the Emaar India website. It exposes a REST API for site content and a `/admin` panel for editors.

- **Live admin:** https://emaarapi.anadeedigital.com/admin
- **Database:** PostgreSQL (`emaar_strapi`)
- **Runtime:** Node.js 20 (Strapi 4.25.6 supports Node `>=18 <=20`)

---

## Requirements

- Node.js 20.x (see [.node-version](.node-version))
- npm (or yarn)
- PostgreSQL 12+ with a database named `emaar_strapi`

## Getting started (local)

```bash
# 1. Install dependencies
npm ci

# 2. Create your environment file
cp env.example .env
#   then fill in APP_KEYS, API_TOKEN_SALT, ADMIN_JWT_SECRET,
#   JWT_SECRET, TRANSFER_TOKEN_SALT and the DATABASE_* values.

# 3. (optional) Load a database snapshot — see db-setup/README.md
psql -U postgres -h 127.0.0.1 -p 5432 -d emaar_strapi -f db-setup/emaar_strapi_inserts.sql

# 4. Start in development (auto-reload)
npm run develop
```

The admin panel is then available at http://localhost:1337/admin.

## npm scripts

| Script | Description |
| --- | --- |
| `npm run develop` | Start Strapi with auto-reload (development). |
| `npm run start` | Start Strapi without auto-reload (production). |
| `npm run build` | Build the admin panel. |
| `npm run console` | Open the Strapi interactive console. |
| `npm run strapi` | Run the Strapi CLI directly. |
| `npm run upgrade` | Upgrade Strapi to the latest release. |
| `npm run upgrade:dry` | Dry-run of the upgrade. |

## Configuration

Runtime config lives in [config/](config/) and is driven by environment variables (see [env.example](env.example)):

- [config/server.js](config/server.js) — host, port, `APP_KEYS`, public URL.
- [config/database.js](config/database.js) — PostgreSQL connection (`DATABASE_*`).
- [config/middlewares.js](config/middlewares.js) — middleware stack (errors, security, CORS, …).
- [config/plugins.js](config/plugins.js) — enabled plugins.
- [config/admin.js](config/admin.js) / [config/api.js](config/api.js) — admin & API settings.

> ⚠️ `config/server.js` and `config/database.js` contain fallback secrets/credentials for local use. Always override them with real values via `.env` in any shared or production environment, and never commit a real `.env`.

### Plugins

- `@strapi/plugin-i18n` — internationalization
- `@strapi/plugin-users-permissions` — auth & permissions
- `@strapi/plugin-seo` — SEO metadata
- `@strapi/plugin-cloud` — Strapi Cloud integration
- `wordpress-editor` — custom rich-text editor plugin ([src/plugins/wordpress-editor](src/plugins/wordpress-editor))

## Content types

Defined under [src/api/](src/api/):

| Type | Purpose |
| --- | --- |
| `page` | Site pages (deeply nested components/sections). |
| `site-section` | Reusable section blocks. |
| `site-setting` / `global` | Global site settings and metadata. |
| `article` | Blog / news articles. |
| `author` | Article authors. |
| `category` | Content categories. |
| `press-release` | Press releases. |
| `project` | Property / development projects. |
| `product-feature` | Product feature entries. |
| `career-application` | Career application submissions. |
| `lead-form-submission` | Lead-capture form submissions. |

Reusable components live in [src/components/](src/components/).

## Database tooling

SQL dumps and helper scripts for setting up, refreshing, and syncing the
`emaar_strapi` database live in [db-setup/](db-setup/). See
[db-setup/README.md](db-setup/README.md) for the full guide, including:

- `import-db.js` — safe, selective data import (keeps admin logins & live leads, backs up first).
- `sync-all-pages-from-live.js` / `sync-missing-pages-from-live.js` — pull page content from the live site.
- `cleanup-orphaned-media.js` — remove unreferenced media files.

## Deployment

The CMS is deployed on **Plesk** (Passenger) behind Node.js 20.

- **Startup file:** [app.js](app.js) is the Plesk *Application Startup File*. It
  boots Strapi in production and watches `config/`, `src/` (except `src/admin`),
  `database/`, `.env`, and `package.json`, exiting cleanly on change so Plesk
  restarts a fresh process on the next request. Set `STRAPI_WATCH=false` to
  disable this.
- **PM2 alternative:** [ecosystem.config.js](ecosystem.config.js) runs the same
  app under PM2 with equivalent watch/auto-restart behaviour.
- **Admin / plugin changes:** backend code (content types, controllers, config)
  goes live automatically on upload. Changes to the admin UI (`src/admin/*`),
  new plugins, or package updates require a rebuild — run [deploy.sh](deploy.sh):

  ```bash
  bash /path/to/cms/deploy.sh
  ```

  which runs `npm ci`, builds the admin panel with `NODE_ENV=production`, and
  reloads PM2.

A [Dockerfile](Dockerfile) is also provided for containerized development.

## Learn more

- [Strapi documentation](https://docs.strapi.io)
- [Strapi CLI reference](https://docs.strapi.io/developer-docs/latest/developer-resources/cli/CLI.html)
