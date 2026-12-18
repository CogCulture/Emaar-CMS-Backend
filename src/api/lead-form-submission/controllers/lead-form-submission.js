'use strict';

/**
 *  lead-form-submission controller
 */

const { createCoreController } = require('@strapi/strapi').factories;

const UID = 'api::lead-form-submission.lead-form-submission';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = createCoreController(UID, () => ({
  async create(ctx) {
    const data = ctx.request.body?.data;
    const name = typeof data?.name === 'string' ? data.name.trim() : '';
    const email = typeof data?.email === 'string' ? data.email.trim() : '';
    const phone = typeof data?.phone === 'string' ? data.phone.replace(/\D/g, '') : '';
    const countryCode = typeof data?.countryCode === 'string' ? data.countryCode.trim() : '';
    const message = typeof data?.message === 'string' ? data.message.trim() : '';
    const topic = typeof data?.topic === 'string' ? data.topic.trim() : '';
    const source = typeof data?.source === 'string' ? data.source.trim() : '';
    const keep_updated = Boolean(data?.keep_updated);

    if (
      name.length < 2 ||
      name.length > 120 ||
      !EMAIL.test(email) ||
      email.length > 254 ||
      phone.length < 7 ||
      phone.length > 12 ||
      (countryCode && !/^\+\d{1,4}$/.test(countryCode)) ||
      message.length > 5000 ||
      topic.length > 160 ||
      source.length > 120
    ) {
      return ctx.badRequest('Invalid lead submission');
    }

    ctx.request.body = {
      data: { name, email, phone, countryCode, message, topic, source, keep_updated },
    };

    return super.create(ctx);
  },
}));
