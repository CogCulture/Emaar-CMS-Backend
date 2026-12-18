'use strict';
const { createCoreRouter } = require('@strapi/strapi').factories;
module.exports = createCoreRouter('api::career-application.career-application', {
  config: {
    create: { auth: false },
  },
});
