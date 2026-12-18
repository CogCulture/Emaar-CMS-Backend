// Diagnostic: can Strapi itself read the nested SEO footer data?
// Bypasses HTTP — uses the same model layer the REST API sits on.
//   node db-setup/check-query.js [slug]
const strapiFactory = require("@strapi/strapi");
const SLUG = process.argv[2] || "awards";

(async () => {
  const app = await strapiFactory().load();
  const UID = "api::page.page";

  const pick = (page) =>
    (page?.contentSections || []).find((c) => c.__component === "sections.seo-footer");

  const report = (label, sec) => {
    console.log(`\n--- ${label}`);
    if (!sec) return console.log("  no seo-footer on this page");
    console.log("  keys:", Object.keys(sec).join(", "));
    console.log("  faqs:", JSON.stringify(sec.faqs));
    console.log("  link_groups:", JSON.stringify(sec.link_groups));
  };

  // 1. entityService, wildcard populate (what the REST controller does)
  const a = await app.entityService.findMany(UID, {
    filters: { slug: SLUG },
    populate: { contentSections: { populate: "*" } },
  });
  report("entityService populate '*'", pick(a?.[0]));

  // 2. entityService, explicit nested populate
  const b = await app.entityService.findMany(UID, {
    filters: { slug: SLUG },
    populate: {
      contentSections: {
        on: {
          "sections.seo-footer": {
            populate: { faqs: true, link_groups: { populate: { links: true } } },
          },
        },
      },
    },
  });
  report("entityService explicit 'on' populate", pick(b?.[0]));

  // 3. query engine, populate everything
  const c = await app.db.query(UID).findOne({
    where: { slug: SLUG },
    populate: { contentSections: { populate: true } },
  });
  report("db.query populate true", pick(c));

  process.exit(0);
})().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});
