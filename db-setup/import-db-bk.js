'use strict';

/**
 * EMAAR STRAPI DATABASE IMPORT
 *
 * Imports a local pg_dump (.sql) into the live Strapi database.
 *
 * Works with a normal Plesk database user (e.g. "dev") - no owner/superuser
 * rights needed:
 *  - does NOT drop/create the schema or tables (Strapi already created them;
 *    upload any new code in src/ first and restart, so new tables exist)
 *  - replaces only the DATA of tables that exist on this server
 *  - KEEPS admin logins, live leads and website users (set
 *    IMPORT_DB_REPLACE_ALL=true or pass --replace-all to replace them too)
 *  - skips Strapi's own schema/migration records, API/transfer tokens and
 *    Enterprise-only tables
 *  - saves a BACKUP of everything it replaces to db-setup/backups/ first
 *  - runs in ONE transaction: if anything fails, nothing changes
 *
 * Usage (Plesk -> Run Node.js commands):
 *   run import-db                                  (uses db-setup/emaar_strapi_inserts.sql)
 *   run import-db -- db-setup/other-file.sql       (another file)
 *   run import-db -- --dry-run                     (only show what would happen)
 *   run import-db -- db-setup/backups/<file>.sql --replace-all   (undo an import)
 * Afterwards: Restart App.
 *
 * Requires IMPORT_DB_ALLOW_RESET=true in .env (safety switch).
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const ENV_FILE = path.join(ROOT_DIR, '.env');
const { Client } = require(path.join(ROOT_DIR, 'node_modules', 'pg'));

const ARGS = process.argv.slice(2);
const DRY_RUN = ARGS.includes('--dry-run');
const SQL_FILE = path.resolve(
    ROOT_DIR,
    ARGS.find(a => !a.startsWith('--')) || path.join('db-setup', 'emaar_strapi_inserts.sql')
);

let DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, REPLACE_ALL;

/* =========================================
   LOAD ENV
========================================= */

function loadEnv() {
    if (!fs.existsSync(ENV_FILE)) {
        throw new Error('.env file not found');
    }

    const content = fs.readFileSync(ENV_FILE, 'utf8')
        .replace(/^﻿/, '');

    content.split(/\r?\n/).forEach(line => {
        line = line.trim();

        if (!line || line.startsWith('#')) return;

        const match = line.match(
            /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/
        );

        if (!match) return;

        const key = match[1];
        let value = match[2].trim();

        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }

        if (process.env[key] === undefined) {
            process.env[key] = value;
        }
    });

    DB_HOST = process.env.DATABASE_HOST || '127.0.0.1';
    DB_PORT = process.env.DATABASE_PORT || '5432';
    DB_NAME = process.env.DATABASE_NAME;
    DB_USER = process.env.DATABASE_USERNAME;
    DB_PASSWORD = process.env.DATABASE_PASSWORD;
    REPLACE_ALL = ARGS.includes('--replace-all') || process.env.IMPORT_DB_REPLACE_ALL === 'true';

    if (!DB_NAME) throw new Error('DATABASE_NAME missing in .env');
    if (!DB_USER) throw new Error('DATABASE_USERNAME missing in .env');
    if (!DB_PASSWORD) throw new Error('DATABASE_PASSWORD missing in .env');

    if (process.env.IMPORT_DB_ALLOW_RESET !== 'true' && !DRY_RUN) {
        throw new Error(
            'Import blocked. Set IMPORT_DB_ALLOW_RESET=true in .env to allow importing.'
        );
    }
}

/* =========================================
   SQL FILE CHECK
========================================= */

function checkSqlFile() {
    if (!fs.existsSync(SQL_FILE)) {
        throw new Error(`SQL file not found: ${SQL_FILE}`);
    }

    const stats = fs.statSync(SQL_FILE);

    if (stats.size === 0) {
        throw new Error('SQL file is empty');
    }

    console.log('SQL file:', SQL_FILE);
    console.log('SQL size:', (stats.size / 1024 / 1024).toFixed(2), 'MB');
}

/* =========================================
   TABLE RULES
========================================= */

// Never overwritten: Strapi internals, tokens, Enterprise-only tables
function isSkipped(table) {
    return (
        table === 'strapi_database_schema' ||
        table === 'strapi_migrations' ||
        table.startsWith('strapi_api_token') ||
        table.startsWith('strapi_transfer_token') ||
        table.startsWith('strapi_audit_logs') ||
        table.startsWith('strapi_workflows') ||
        table.startsWith('strapi_release') ||
        table.endsWith('_strapi_stage_links') ||
        table.endsWith('_strapi_assignee_links')
    );
}

// Kept as they are on the live server (unless --replace-all)
function isKept(table) {
    return (
        !REPLACE_ALL &&
        (table.startsWith('admin_') ||               // admin logins, roles, permissions
            table.startsWith('lead_form_submissions') || // enquiries received on live
            table.startsWith('up_users'))                // website user accounts
    );
}

/* =========================================
   READ SQL DUMP (COPY blocks)
========================================= */

function unescapeCopy(value) {
    if (value === '\\N') return null;
    if (value.indexOf('\\') === -1) return value;

    return value.replace(/\\(b|f|n|r|t|v|\\|[0-7]{1,3}|x[0-9a-fA-F]{1,2}|.)/g, (m, c) => {
        switch (c) {
            case 'b': return '\b';
            case 'f': return '\f';
            case 'n': return '\n';
            case 'r': return '\r';
            case 't': return '\t';
            case 'v': return '\v';
            case '\\': return '\\';
            default:
                if (/^[0-7]{1,3}$/.test(c)) return String.fromCharCode(parseInt(c, 8));
                if (c[0] === 'x') return String.fromCharCode(parseInt(c.slice(1), 16));
                return c;
        }
    });
}

function readSqlDump() {
    console.log('\nReading SQL dump...');

    const lines = fs.readFileSync(SQL_FILE, 'utf8')
        .replace(/^﻿/, '')
        .split('\n');

    const blocks = [];

    for (let i = 0; i < lines.length; i++) {
        const m = /^COPY public\.("?)([A-Za-z0-9_]+)\1 \((.*)\) FROM stdin;\r?$/.exec(lines[i]);
        if (!m) continue;

        const table = m[2];
        const columns = m[3].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        const rows = [];

        for (i = i + 1; i < lines.length && lines[i].replace(/\r$/, '') !== '\\.'; i++) {
            const line = lines[i].replace(/\r$/, '');
            if (line === '') continue;
            rows.push(line.split('\t').map(unescapeCopy));
        }

        blocks.push({ table, columns, rows });
    }

    if (!blocks.length) {
        throw new Error('No table data (COPY blocks) found in the SQL file. Export with pg_dump in plain format.');
    }

    console.log('Tables with data in dump:', blocks.length);

    return blocks;
}

/* =========================================
   HELPERS
========================================= */

function quoteIdentifier(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
}

function escapeCopy(value) {
    if (value === null) return '\\N';
    return String(value)
        .replace(/\\/g, '\\\\')
        .replace(/\t/g, '\\t')
        .replace(/\n/g, '\\n')
        .replace(/\r/g, '\\r');
}

/* =========================================
   IMPORT DATABASE
========================================= */

async function importDatabase(client, blocks) {
    // Tables/columns that exist on this server
    const colRes = await client.query(
        `SELECT table_name, column_name
           FROM information_schema.columns
          WHERE table_schema = 'public'`
    );

    const serverCols = {};
    for (const r of colRes.rows) {
        (serverCols[r.table_name] = serverCols[r.table_name] || new Set()).add(r.column_name);
    }

    const plan = [];
    const kept = [];
    const notOnServer = [];

    for (const b of blocks) {
        if (isSkipped(b.table)) continue;
        if (isKept(b.table)) { kept.push(b.table); continue; }
        if (!serverCols[b.table]) { notOnServer.push(b.table); continue; }

        const keep = b.columns
            .map((c, i) => [c, i])
            .filter(([c]) => serverCols[b.table].has(c));
        const dropped = b.columns.filter(c => !serverCols[b.table].has(c));

        plan.push({ ...b, keep, dropped });
    }

    console.log('\nTables to import:', plan.length);
    if (kept.length) {
        console.log('KEPT unchanged on live (admin logins, leads, users):', kept.join(', '));
    } else if (REPLACE_ALL) {
        console.log('REPLACE ALL: admin logins and leads in this file (if any) will be replaced too.');
    }

    const realMissing = notOnServer.filter(t => blocks.find(b => b.table === t).rows.length);
    if (realMissing.length) {
        console.log('\nWARNING - these tables have data in the dump but do not exist on the server.');
        console.log('Upload the matching code (src/components, src/api) first and Restart App:');
        console.log('  ' + realMissing.join(', '));
    }

    for (const p of plan) {
        if (p.dropped.length) {
            console.log(`  ${p.table}: ignoring columns not on server: ${p.dropped.join(', ')}`);
        }
    }

    if (DRY_RUN) {
        for (const p of plan) {
            if (p.rows.length) console.log(`  ${p.table.padEnd(50)} ${p.rows.length} rows`);
        }
        console.log('\nDRY RUN - nothing changed.');
        return false;
    }

    const targets = plan.map(p => p.table);

    /* ---- Backup of everything that will be replaced ---- */
    const backupDir = path.join(__dirname, 'backups');
    fs.mkdirSync(backupDir, { recursive: true });

    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
    const backupFile = path.join(backupDir, `before-import-${stamp}.sql`);
    const out = [
        `-- Backup taken by import-db.js before import, ${new Date().toISOString()}`,
        `-- Undo:  run import-db -- db-setup/backups/${path.basename(backupFile)} --replace-all`,
        ''
    ];

    let backedUp = 0;

    for (const t of targets) {
        const cols = [...serverCols[t]];
        const r = await client.query({
            text: `SELECT ${cols.map(quoteIdentifier).join(', ')} FROM public.${quoteIdentifier(t)}`,
            rowMode: 'array',
            types: { getTypeParser: () => v => v }
        });

        out.push(`COPY public.${t} (${cols.map(quoteIdentifier).join(', ')}) FROM stdin;`);
        for (const row of r.rows) out.push(row.map(escapeCopy).join('\t'));
        out.push('\\.', '');
        backedUp += r.rows.length;
    }

    fs.writeFileSync(backupFile, out.join('\n'));
    console.log(`\nBackup saved: db-setup/backups/${path.basename(backupFile)} (${backedUp} current rows)`);

    /* ---- Import in one transaction ---- */
    console.log('\nStarting import (single transaction)...');
    console.log('Please wait. Do not stop the process.\n');

    await client.query('BEGIN');

    try {
        // 1. Set foreign keys aside (restored in step 4)
        const fkRes = await client.query(
            `SELECT c.conname, cl.relname AS tbl, pg_get_constraintdef(c.oid) AS def
               FROM pg_constraint c
               JOIN pg_class cl ON cl.oid = c.conrelid
               JOIN pg_namespace n ON n.oid = cl.relnamespace
               LEFT JOIN pg_class rf ON rf.oid = c.confrelid
              WHERE c.contype = 'f' AND n.nspname = 'public'
                AND (cl.relname = ANY($1) OR rf.relname = ANY($1))`,
            [targets]
        );

        for (const fk of fkRes.rows) {
            await client.query(
                `ALTER TABLE public.${quoteIdentifier(fk.tbl)} DROP CONSTRAINT ${quoteIdentifier(fk.conname)}`
            );
        }
        console.log('Foreign keys set aside:', fkRes.rows.length);

        // 2. Clear current data of these tables
        await client.query(`TRUNCATE ${targets.map(t => 'public.' + quoteIdentifier(t)).join(', ')}`);
        console.log('Old data cleared.');

        // 3. Insert dump rows
        let total = 0;

        for (const p of plan) {
            if (!p.rows.length) continue;

            const cols = p.keep.map(([c]) => quoteIdentifier(c)).join(', ');
            const perChunk = Math.max(1, Math.floor(30000 / p.keep.length));

            for (let s = 0; s < p.rows.length; s += perChunk) {
                const chunk = p.rows.slice(s, s + perChunk);
                const values = [];
                const tuples = chunk.map(row =>
                    '(' + p.keep.map(([, idx]) => {
                        values.push(row[idx]);
                        return '$' + values.length;
                    }).join(', ') + ')'
                );

                await client.query(
                    `INSERT INTO public.${quoteIdentifier(p.table)} (${cols}) VALUES ${tuples.join(', ')}`,
                    values
                );
            }

            total += p.rows.length;
        }
        console.log('Rows imported:', total);

        // 4. Restore foreign keys
        let notValidated = 0;

        for (const fk of fkRes.rows) {
            await client.query('SAVEPOINT fk');
            try {
                await client.query(
                    `ALTER TABLE public.${quoteIdentifier(fk.tbl)} ADD CONSTRAINT ${quoteIdentifier(fk.conname)} ${fk.def}`
                );
                await client.query('RELEASE SAVEPOINT fk');
            } catch (e) {
                await client.query('ROLLBACK TO SAVEPOINT fk');
                await client.query(
                    `ALTER TABLE public.${quoteIdentifier(fk.tbl)} ADD CONSTRAINT ${quoteIdentifier(fk.conname)} ${fk.def} NOT VALID`
                );
                notValidated++;
            }
        }
        console.log('Foreign keys restored:', fkRes.rows.length +
            (notValidated ? ` (${notValidated} kept as NOT VALID because of old orphan rows - harmless)` : ''));

        // 5. Move id counters past the imported ids
        for (const t of targets) {
            if (!serverCols[t].has('id')) continue;

            const s = await client.query(
                `SELECT pg_get_serial_sequence($1, 'id') AS seq`,
                ['public.' + quoteIdentifier(t)]
            );
            if (!s.rows[0].seq) continue;

            await client.query(
                `SELECT setval($1,
                        GREATEST(COALESCE((SELECT MAX(id) FROM public.${quoteIdentifier(t)}), 0), 1),
                        COALESCE((SELECT MAX(id) FROM public.${quoteIdentifier(t)}), 0) > 0)`,
                [s.rows[0].seq]
            );
        }
        console.log('ID counters updated.');

        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw new Error('Import failed - nothing was changed.\n' + error.message);
    }

    console.log('\nDatabase import completed successfully.');
    return true;
}

/* =========================================
   VERIFY DATABASE
========================================= */

async function verifyDatabase(client) {
    console.log('\n=========================================');
    console.log('DATABASE VERIFICATION');
    console.log('=========================================');

    const conn = await client.query('SELECT current_database() AS db, current_user AS usr');
    console.log(`\nConnection: ${conn.rows[0].db} as ${conn.rows[0].usr}`);

    const tc = await client.query(
        `SELECT COUNT(*)::int AS n FROM information_schema.tables
          WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
    );
    console.log('Total public tables:', tc.rows[0].n);

    const tables = [
        'pages',
        'site_sections',
        'site_settings',
        'articles',
        'categories',
        'files',
        'admin_users',
        'lead_form_submissions'
    ];

    console.log('\nImportant table records:\n');

    for (const table of tables) {
        const exists = await client.query('SELECT to_regclass($1) AS t', ['public.' + table]);
        if (!exists.rows[0].t) {
            console.log(`${table}: TABLE_NOT_FOUND`);
            continue;
        }
        const r = await client.query(`SELECT COUNT(*)::int AS n FROM public.${quoteIdentifier(table)}`);
        console.log(`${table}: ${r.rows[0].n}`);
    }

    console.log('\nDatabase verification completed.');
}

/* =========================================
   MAIN
========================================= */

async function main() {
    let client;

    try {
        console.log('=========================================');
        console.log('EMAAR STRAPI DATABASE IMPORT');
        console.log('=========================================');

        loadEnv();
        checkSqlFile();

        const blocks = readSqlDump();

        console.log('\nConnecting to PostgreSQL...');
        console.log('Database:', DB_NAME);
        console.log('Host:', DB_HOST);
        console.log('Port:', DB_PORT);
        console.log('User:', DB_USER);

        client = new Client({
            host: DB_HOST,
            port: Number(DB_PORT),
            database: DB_NAME,
            user: DB_USER,
            password: DB_PASSWORD,
            ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false
        });
        await client.connect();

        const imported = await importDatabase(client, blocks);

        if (imported) {
            await verifyDatabase(client);

            console.log('\n=========================================');
            console.log('DATABASE IMPORT SUCCESSFUL');
            console.log('Now: Plesk -> Node.js -> Restart App');
            console.log('=========================================');
        }
    } catch (error) {
        console.error('\n=========================================');
        console.error('DATABASE IMPORT FAILED');
        console.error('=========================================');
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        if (client) await client.end().catch(() => {});
    }
}

main();
