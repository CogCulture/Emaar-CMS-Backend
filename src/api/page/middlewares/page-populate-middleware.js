"use strict";

/**
 * `page-populate-middleware` middleware
 */

const fullPopulate = {
  contentSections: {
    populate: {
      items: {
        populate: "*",
      },
      doc_tabs: {
        populate: {
          file: true,
          rows: {
            populate: "*",
          },
        },
      },
      doc_items: {
        populate: "*",
      },
      doc_subgroups: {
        populate: {
          items: {
            populate: "*",
          },
        },
      },
      home_faqs: {
        populate: "*",
      },
      // SEO footer (sections.seo-footer)
      faqs: true,
      link_groups: {
        populate: {
          links: true,
        },
      },
      dock: true,
      mobile_menu: true,
      departments: true,
      locations: true,
      topics: true,
      country_codes: true,
      list_items: true,
      link_items: true,
      tiles: {
        populate: "*",
      },
      stats: {
        populate: "*",
      },
      key_facts: {
        populate: "*",
      },
      years: {
        populate: "*",
      },
      breadcrumb: true,
      actions: {
        populate: "*",
      },
      columns: {
        populate: {
          links: {
            populate: "*",
          },
        },
      },
      social: {
        populate: "*",
      },
      legal_links: true,
      phone_icon: true,
      whatsapp_icon: true,
      cta_icon: true,
      filter_groups: {
        populate: {
          options: {
            populate: "*",
          },
        },
      },
      nav_items: {
        populate: {
          columns: {
            populate: {
              links: {
                populate: "*",
              },
            },
          },
          feature: {
            populate: "*",
          },
        },
      },
      images: true,
      desktop_video: true,
      mobile_video: true,
      desktop_poster: true,
      mobile_poster: true,
      logo_media: true,
      showcase_video: true,
      converse_video: true,
      video_poster: true,
      loader_image: true,
      hero_image: true,
      mobile_hero_image: true,
      image: true,
      split_image: true,
      map_image: true,
      picture: true,
      // sections.bottom-actions (links) and sections.property-detail (hero buttons with a file)
      buttons: { populate: "*" },
      features: {
        populate: "*",
      },
      feature: {
        populate: "*",
      },
      poster: true,
      submitButton: {
        populate: "*",
      },
      video: true,
      plans: {
        populate: "*",
      },
      testimonials: {
        populate: "*",
      },
    },
  },
  seo: {
    populate: "*",
  },
};

module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    const slug = ctx.query?.filters?.slug;
    ctx.query = {
      ...ctx.query,
      populate: fullPopulate,
      ...(slug ? { filters: { slug } } : (ctx.query?.filters ? { filters: ctx.query.filters } : {})),
      ...(ctx.query?.locale ? { locale: ctx.query.locale } : {}),
    };

    await next();
  };
};
