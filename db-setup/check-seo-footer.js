// Diagnostic: do the SEO footer component tables exist, and do they hold rows?
// Run from the project root:  node db-setup/check-seo-footer.js
require("dotenv").config();
const { Client } = require("pg");

const client = new Client({
  host: process.env.DATABASE_HOST || "127.0.0.1",
  port: Number(process.env.DATABASE_PORT || 5432),
  database: process.env.DATABASE_NAME,
  user: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  ssl: String(process.env.DATABASE_SSL) === "true",
});

const WANTED = [
  "components_sections_seo_footers",
  "components_sections_seo_footers_components",
  "components_elements_seo_faq_items",
  "components_elements_seo_link_groups",
  "components_elements_crumbs",
];

(async () => {
  await client.connect();
  const { rows: tables } = await client.query(
    `select table_name from information_schema.tables
      where table_schema = 'public' and table_name = any($1::text[])`,
    [WANTED]
  );
  const present = new Set(tables.map((t) => t.table_name));

  console.log("\nTABLES");
  for (const t of WANTED) {
    if (!present.has(t)) {
      console.log(`  MISSING  ${t}`);
      continue;
    }
    const { rows } = await client.query(`select count(*)::int as n from "${t}"`);
    console.log(`  ok (${String(rows[0].n).padStart(3)} rows)  ${t}`);
  }

  if (present.has("components_sections_seo_footers_components")) {
    const { rows } = await client.query(
      `select component_type, field, count(*)::int as n
         from components_sections_seo_footers_components
        group by 1, 2 order by 1, 2`
    );
    console.log("\nLINKED CHILD COMPONENTS");
    if (rows.length === 0) console.log("  (none — nothing nested has been saved)");
    for (const r of rows) console.log(`  ${r.field} -> ${r.component_type} (${r.n})`);
  }

  await client.end();
})().catch((e) => {
  console.error("\nFAILED:", e.message);
  process.exit(1);
});
