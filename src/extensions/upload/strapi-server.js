'use strict';

const fs = require('fs');
const path = require('path');

const sanitizeCleanBaseName = (rawName) =>
  String(rawName || 'document')
    .normalize()
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'document';

module.exports = (plugin) => {
  const origUploadServiceFactory = plugin.services.upload;

  plugin.services.upload = ({ strapi }) => {
    const baseService = origUploadServiceFactory({ strapi });
    const origFormatFileInfo = baseService.formatFileInfo.bind(baseService);

    return {
      ...baseService,
      async formatFileInfo(fileMeta, fileInfo = {}, metas = {}) {
        const entity = await origFormatFileInfo(fileMeta, fileInfo, metas);
        const extLower = String(entity.ext || '').toLowerCase();

        // Keep clean PDF filenames (no random hex suffix in /uploads/ path)
        if (extLower === '.pdf') {
          const usedName = String(entity.name || fileMeta?.filename || 'document.pdf');
          const rawBase = path.basename(usedName, path.extname(usedName));
          const cleanBase = sanitizeCleanBaseName(rawBase);
          const uploadsDir = path.join(strapi.dirs.static.public, 'uploads');

          let candidate = cleanBase;
          let suffix = 2;
          while (true) {
            const existsInDb = await strapi.db.query('plugin::upload.file').findOne({
              where: { hash: candidate },
              select: ['id'],
            });
            const existsOnDisk = fs.existsSync(path.join(uploadsDir, `${candidate}${extLower}`));
            if (!existsInDb && !existsOnDisk) break;
            candidate = `${cleanBase}-${suffix++}`;
          }

          entity.hash = candidate;
        }

        return entity;
      },
    };
  };

  return plugin;
};
