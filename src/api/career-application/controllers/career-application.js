'use strict';

const fs = require('fs');
const path = require('path');
const { createCoreController } = require('@strapi/strapi').factories;

const UID = 'api::career-application.career-application';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);

function isValidResumeFile(file) {
  if (!file || !file.size || file.size > MAX_RESUME_BYTES) return false;
  const ext = path.extname(String(file.name || '')).toLowerCase();
  const type = String(file.type || '').toLowerCase();
  if (ALLOWED_MIME_TYPES.has(type)) return true;
  if ((!type || type === 'application/octet-stream') && ALLOWED_EXTENSIONS.has(ext)) return true;
  return false;
}

module.exports = createCoreController(UID, ({ strapi }) => ({
  async create(ctx) {
    let rawData = ctx.request.body?.data;
    if (typeof rawData === 'string') {
      try {
        rawData = JSON.parse(rawData);
      } catch {
        return ctx.badRequest('Invalid JSON payload');
      }
    }

    const name = typeof rawData?.name === 'string' ? rawData.name.trim() : '';
    const email = typeof rawData?.email === 'string' ? rawData.email.trim() : '';
    const phone = typeof rawData?.phone === 'string' ? rawData.phone.replace(/\D/g, '') : '';
    const country_code = typeof rawData?.country_code === 'string' ? rawData.country_code.trim() : '';
    const department = typeof rawData?.department === 'string' ? rawData.department.trim() : '';
    const location = typeof rawData?.location === 'string' ? rawData.location.trim() : '';
    const experience = typeof rawData?.experience === 'string' ? rawData.experience.trim() : '';
    const cover_note = typeof rawData?.cover_note === 'string' ? rawData.cover_note.trim() : '';
    const resume_filename = typeof rawData?.resume_filename === 'string' ? rawData.resume_filename.trim() : '';

    if (
      name.length < 2 ||
      name.length > 120 ||
      !EMAIL.test(email) ||
      email.length > 254 ||
      phone.length < 7 ||
      phone.length > 12 ||
      country_code.length > 12 ||
      department.length > 120 ||
      location.length > 120 ||
      experience.length > 120 ||
      cover_note.length > 5000 ||
      resume_filename.length > 255
    ) {
      return ctx.badRequest('Invalid career application');
    }

    const rawFileInput =
      ctx.request.files?.['files.resume_file'] ||
      ctx.request.files?.resume_file ||
      ctx.request.files?.resume;
    const rawFile = Array.isArray(rawFileInput) ? rawFileInput[0] : rawFileInput;

    let uploadedFile = null;
    if (rawFile) {
      try {
        if (!isValidResumeFile(rawFile)) {
          return ctx.badRequest('Invalid resume file');
        }

        const uploadService = strapi.plugin('upload').service('upload');
        let folderId;
        try {
          const apiUploadFolder = await strapi.plugin('upload').service('api-upload-folder').getAPIUploadFolder();
          folderId = apiUploadFolder?.id;
        } catch {
          folderId = undefined;
        }

        const uploaded = await uploadService.upload({
          data: {
            fileInfo: {
              name: resume_filename || rawFile.name,
              ...(folderId ? { folder: folderId } : {}),
            },
          },
          files: rawFile,
        });
        uploadedFile = Array.isArray(uploaded) ? uploaded[0] : uploaded;
      } finally {
        if (rawFile.path) {
          fs.unlink(rawFile.path, () => {});
        }
      }
    }

    const entry = await strapi.entityService.create(UID, {
      data: {
        name,
        email,
        country_code,
        phone,
        department,
        location,
        experience,
        cover_note,
        resume_filename: resume_filename || uploadedFile?.name || rawFile?.name || '',
        ...(uploadedFile?.id ? { resume_file: uploadedFile.id } : {}),
      },
    });

    return {
      data: {
        id: entry.id,
        resumeFileId: uploadedFile?.id ?? null,
      },
    };
  },
}));
