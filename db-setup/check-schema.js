// Diagnostic: what does Strapi itself think sections.seo-footer looks like?
// Loads the same files the server loads, without starting the HTTP server.
//   node db-setup/check-schema.js
const strapiFactory = require("@strapi/strapi");

(async () => {
  const app = await strapiFactory().load();

  const show = (uid) => {
    const c = app.components?.[uid];
    console.log(`\n${uid}`);
    if (!c) return console.log("  NOT REGISTERED");
    for (const [name, def] of Object.entries(c.attributes || {})) {
      const target = def.component ? ` -> ${def.component}${def.repeatable ? " (repeatable)" : ""}` : "";
      console.log(`  ${name}: ${def.type}${target}`);
    }
  };

  show("sections.seo-footer");
  show("elements.seo-faq-item");
  show("elements.seo-link-group");

  const page = app.contentTypes?.["api::page.page"];
  const dz = page?.attributes?.contentSections;
  console.log("\ndynamic zone includes sections.seo-footer:",
    Array.isArray(dz?.components) && dz.components.includes("sections.seo-footer"));

  process.exit(0);
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
