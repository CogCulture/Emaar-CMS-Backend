'use strict';
const { createCoreController } = require('@strapi/strapi').factories;
const UID = 'api::career-application.career-application';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = createCoreController(UID, () => ({
  async create(ctx) {
    const data = ctx.request.body?.data;
    const name = typeof data?.name === 'string' ? data.name.trim() : '';
    const email = typeof data?.email === 'string' ? data.email.trim() : '';
    const phone = typeof data?.phone === 'string' ? data.phone.replace(/\D/g, '') : '';
    const country_code = typeof data?.country_code === 'string' ? data.country_code.trim() : '';
    const department = typeof data?.department === 'string' ? data.department.trim() : '';
    const location = typeof data?.location === 'string' ? data.location.trim() : '';
    const experience = typeof data?.experience === 'string' ? data.experience.trim() : '';
    const cover_note = typeof data?.cover_note === 'string' ? data.cover_note.trim() : '';
    const resume_filename = typeof data?.resume_filename === 'string' ? data.resume_filename.trim() : '';

    if (name.length < 2 || !EMAIL.test(email) || phone.length < 7 || phone.length > 12) {
      return ctx.badRequest('Invalid career application');
    }

    ctx.request.body = {
      data: { name, email, country_code, phone, department, location, experience, cover_note, resume_filename },
    };
    const entry = await strapi.entityService.create(UID, { data: ctx.request.body.data });
    return { data: { id: entry.id } };
  },
}));
