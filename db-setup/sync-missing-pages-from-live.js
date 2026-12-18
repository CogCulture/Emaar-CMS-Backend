'use strict';

/**
 * One-off helper: fetch specific pages (by slug) from the live Strapi site's
 * public REST API, including nested components and media, and recreate them
 * in the local database via Strapi's own entityService (so component
 * validation, media handling, etc. all go through Strapi itself).
 *
 * Usage: node db-setup/sync-missing-pages-from-live.js slug1 slug2 ...
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

const LIVE_BASE = 'https://emaarapi.anadeedigital.com';

const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error('Usage: node db-setup/sync-missing-pages-from-live.js <slug1> <slug2> ...');
  process.exit(1);
}

const mediaIdCache = new Map();

function isRelationWrapper(node) {
  return (
    node &&
    typeof node === 'object' &&
    !Array.isArray(node) &&
    Object.prototype.hasOwnProperty.call(node, 'data') &&
    Object.keys(node).length === 1
  );
}

async function downloadToTmp(url, hintName) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to download ${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const tmpPath = path.join(os.tmpdir(), `live-sync-${Date.now()}-${Math.random().toString(36).slice(2)}-${hintName}`);
  fs.writeFileSync(tmpPath, buf);
  return tmpPath;
}

async function resolveMediaItem(app, item) {
  const liveId = item.id;
  if (mediaIdCache.has(liveId)) return mediaIdCache.get(liveId);

  const attrs = item.attributes;

  const existing = await app.db.query('plugin::upload.file').findOne({ where: { hash: attrs.hash } });
  if (existing) {
    mediaIdCache.set(liveId, existing.id);
    return existing.id;
  }

  const fileUrl = attrs.url.startsWith('http') ? attrs.url : `${LIVE_BASE}${attrs.url}`;
  const tmpPath = await downloadToTmp(fileUrl, attrs.name);

  try {
    const uploaded = await app.plugins['upload'].services.upload.upload({
      data: {
        fileInfo: {
          alternativeText: attrs.alternativeText || undefined,
          caption: attrs.caption || undefined,
          name: attrs.name,
        },
      },
      files: {
        path: tmpPath,
        name: attrs.name,
        type: attrs.mime,
        size: attrs.size,
      },
    });
    const newId = uploaded[0].id;
    mediaIdCache.set(liveId, newId);
    console.log(`  uploaded media: ${attrs.name} (live #${liveId} -> local #${newId})`);
    return newId;
  } finally {
    try {
      fs.unlinkSync(tmpPath);
    } catch (e) {
      console.warn(`  (warning) could not delete temp file ${tmpPath}: ${e.message}`);
    }
  }
}

async function resolveMediaValue(app, node) {
  const d = node.data;
  if (d === null) return null;
  if (Array.isArray(d)) {
    const ids = [];
    for (const item of d) ids.push(await resolveMediaItem(app, item));
    return ids;
  }
  return resolveMediaItem(app, d);
}

async function transform(app, node) {
  if (Array.isArray(node)) {
    const out = [];
    for (const item of node) out.push(await transform(app, item));
    return out;
  }
  if (node && typeof node === 'object') {
    if (isRelationWrapper(node)) {
      return resolveMediaValue(app, node);
    }
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === 'id') continue;
      out[k] = await transform(app, v);
    }
    return out;
  }
  return node;
}

async function main() {
  const strapiFactory = require(path.join(__dirname, '..', 'node_modules', '@strapi', 'strapi'));
  const app = await strapiFactory().load();

  try {
    for (const slug of slugs) {
      console.log(`\n=== ${slug} ===`);

      const existing = await app.db.query('api::page.page').findOne({ where: { slug } });
      if (existing) {
        console.log('  already exists locally (id', existing.id, ') - skipping');
        continue;
      }

      const url = `${LIVE_BASE}/api/pages?filters[slug][$eq]=${encodeURIComponent(slug)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
      const json = await res.json();

      if (!json.data || !json.data.length) {
        console.log('  NOT FOUND on live, skipping');
        continue;
      }

      const live = json.data[0];
      const transformed = await transform(app, live.attributes);

      delete transformed.createdAt;
      delete transformed.updatedAt;
      const locale = transformed.locale;
      delete transformed.locale;

      const created = await app.entityService.create('api::page.page', {
        data: transformed,
        locale: locale || 'en',
      });

      console.log(`  created locally: id ${created.id}, slug ${created.slug}`);
    }
  } finally {
    await app.destroy();
  }
}

main().catch((e) => {
  console.error('FAILED:', e.message);
  console.error(e.stack);
  process.exitCode = 1;
});
