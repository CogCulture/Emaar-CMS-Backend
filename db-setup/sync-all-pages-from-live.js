'use strict';

/**
 * Fetch EVERY page from the live Strapi site's public REST API (including
 * nested components and media), and upsert them all into the local database
 * via Strapi's own entityService: update pages that already exist locally
 * (replacing their content with live's current version), create any that
 * are missing.
 *
 * Usage: node db-setup/sync-all-pages-from-live.js
 */

const fs = require('fs');
const os = require('os');
const path = require('path');

// On Windows, sharp's default internal cache keeps the just-written
// "optimized-<hash>" tmp file memory-mapped/open after processing it, so when
// Strapi's upload plugin immediately removes its tmp working directory, the
// OS still sees the file as busy and the removal fails with EBUSY. Disable
// sharp's cache (on the exact copy @strapi/plugin-upload uses, since it ships
// its own nested copy) before Strapi loads anything, which is the real fix.
require(path.join(
  __dirname,
  '..',
  'node_modules',
  '@strapi',
  'plugin-upload',
  'node_modules',
  'sharp'
)).cache(false);

// Belt-and-braces: also let fs.rm/fs.rmSync retry on a transient EBUSY/EPERM
// (e.g. AV scanning) instead of failing on the first attempt.
{
  const originalRm = fs.rm.bind(fs);
  fs.rm = (p, options, callback) => {
    if (typeof options === 'function') {
      callback = options;
      options = {};
    }
    return originalRm(p, { maxRetries: 5, retryDelay: 100, ...options }, callback);
  };

  const originalRmSync = fs.rmSync.bind(fs);
  fs.rmSync = (p, options) => originalRmSync(p, { maxRetries: 5, retryDelay: 100, ...options });
}

const LIVE_BASE = 'https://emaarapi.anadeedigital.com';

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
    console.log(`    uploaded media: ${attrs.name} (live #${liveId} -> local #${newId})`);
    return newId;
  } finally {
    try {
      fs.unlinkSync(tmpPath);
    } catch (e) {
      console.warn(`    (warning) could not delete temp file ${tmpPath}: ${e.message}`);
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

async function fetchAllLiveSlugs() {
  const res = await fetch(`${LIVE_BASE}/api/pages?pagination[pageSize]=100`);
  if (!res.ok) throw new Error(`Failed to list live pages: HTTP ${res.status}`);
  const json = await res.json();
  return json.data.map((p) => p.attributes.slug);
}

async function main() {
  const strapiFactory = require(path.join(__dirname, '..', 'node_modules', '@strapi', 'strapi'));
  const app = await strapiFactory().load();

  const results = { created: 0, updated: 0, failed: 0 };

  try {
    const slugs = await fetchAllLiveSlugs();
    console.log(`Found ${slugs.length} pages on live.\n`);

    for (const slug of slugs) {
      console.log(`=== ${slug} ===`);
      try {
        const url = `${LIVE_BASE}/api/pages?filters[slug][$eq]=${encodeURIComponent(slug)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Failed to fetch ${url}: HTTP ${res.status}`);
        const json = await res.json();

        if (!json.data || !json.data.length) {
          console.log('  NOT FOUND on live (skipping)');
          continue;
        }

        const live = json.data[0];
        const transformed = await transform(app, live.attributes);

        delete transformed.createdAt;
        delete transformed.updatedAt;
        const locale = transformed.locale;
        delete transformed.locale;

        const existing = await app.db.query('api::page.page').findOne({ where: { slug } });

        if (existing) {
          await app.entityService.update('api::page.page', existing.id, {
            data: transformed,
          });
          console.log(`  updated locally: id ${existing.id}`);
          results.updated += 1;
        } else {
          const created = await app.entityService.create('api::page.page', {
            data: transformed,
            locale: locale || 'en',
          });
          console.log(`  created locally: id ${created.id}`);
          results.created += 1;
        }
      } catch (e) {
        console.error(`  FAILED (${slug}): ${e.message}`);
        results.failed += 1;
      }
    }
  } finally {
    await app.destroy();
  }

  console.log('\n=== Summary ===');
  console.log(results);
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  console.error(e.stack);
  process.exitCode = 1;
});
