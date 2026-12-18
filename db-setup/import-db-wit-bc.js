// Usage (backend root se):  node db-setup/import-db-wit-bc.js
// Reads db-setup/emaar_strapi_inserts-insert-format.sql (INSERT-statement format dump).
// .env ke DATABASE_* se connect hota hai. DHYAN: dev user ke saare purane tables DROP karke dump import karta hai.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
fs.readFileSync(path.join(root, '.env'), 'utf8').split(/\r?\n/).forEach((l) => {
  const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1');
});
const { Client } = require(path.join(root, 'node_modules', 'pg'));

(async () => {
  const c = new Client({
    host: process.env.DATABASE_HOST || '127.0.0.1',
    port: Number(process.env.DATABASE_PORT || 5432),
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
  });
  await c.connect();
  console.log('Connected to', process.env.DATABASE_NAME);
  const sql = fs.readFileSync(path.join(__dirname, 'emaar_strapi_inserts-insert-format.sql'), 'utf8');
  try {
    await c.query('BEGIN');
    await c.query('DROP OWNED BY CURRENT_USER CASCADE');
    await c.query(sql);
    await c.query('COMMIT');
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    console.error('IMPORT FAILED (rollback ho gaya):', e.message);
    process.exit(1);
  }
  const r = await c.query(
    `select (select count(*) from pages) pages,
            (select count(*) from pages where published_at is not null) published,
            (select count(*) from files) files,
            (select count(*) from admin_users) admin_users,
            (select count(*) from information_schema.tables where table_schema='public') tables`
  );
  console.log('OK:', r.rows[0]);
  await c.end();
})().catch((e) => { console.error(e.message); process.exit(1); });