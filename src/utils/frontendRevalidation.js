'use strict';

const CONTENT_TYPES = [
  'api::page.page',
  'api::site-section.site-section',
  'api::site-setting.site-setting',
  'api::article.article',
  'api::press-release.press-release',
  'api::project.project',
];

const LIFECYCLE_ACTIONS = [
  'afterCreate',
  'afterUpdate',
  'afterDelete',
  'afterCreateMany',
  'afterUpdateMany',
  'afterDeleteMany',
];

function registerFrontendRevalidation(strapi) {
  const endpoint = process.env.FRONTEND_REVALIDATE_URL;
  const secret = process.env.STRAPI_REVALIDATE_SECRET;

  if (!endpoint || !secret) {
    strapi.log.warn(
      'Frontend cache revalidation is disabled. Configure FRONTEND_REVALIDATE_URL and STRAPI_REVALIDATE_SECRET.'
    );
    return;
  }

  const parsedEndpoint = new URL(endpoint);
  if (parsedEndpoint.protocol !== 'https:' && parsedEndpoint.protocol !== 'http:') {
    throw new Error('FRONTEND_REVALIDATE_URL must use HTTP or HTTPS.');
  }

  const notifyFrontend = async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'x-strapi-revalidate-secret': secret },
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Frontend returned HTTP ${response.status}`);
      }
    } catch (error) {
      strapi.log.error(`Frontend cache revalidation failed: ${error.message}`);
    } finally {
      clearTimeout(timeout);
    }
  };

  const lifecycleHandlers = Object.fromEntries(
    LIFECYCLE_ACTIONS.map((action) => [
      action,
      () => {
        void notifyFrontend();
      },
    ])
  );

  strapi.db.lifecycles.subscribe({
    models: CONTENT_TYPES,
    ...lifecycleHandlers,
  });
}

module.exports = registerFrontendRevalidation;
