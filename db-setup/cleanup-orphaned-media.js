'use strict';

/**
 * Deletes media library files that are not referenced by any entity
 * (no rows in files_related_morphs pointing at them) - e.g. duplicates left
 * behind by re-running a live-sync script. Uses Strapi's own upload service
 * so physical files on disk (including thumbnail/responsive formats) are
 * removed too, not just the database row.
 *
 * By default, scans ALL orphaned files. Pass --ids-file <path> to restrict
 * to a specific newline-separated list of file ids (e.g. ones known to be
 * duplicates from a specific sync run), so unrelated pre-existing orphaned
 * assets are left untouched.
 *
 * Usage: node db-setup/cleanup-orphaned-media.js                      (dry run, all orphans)
 *        node db-setup/cleanup-orphaned-media.js --force              (delete all orphans)
 *        node db-setup/cleanup-orphaned-media.js --ids-file f.txt             (dry run, restricted to ids)
 *        node db-setup/cleanup-orphaned-media.js --ids-file f.txt --force     (delete, restricted to ids)
 */

const fs = require('fs');
const path = require('path');

const FORCE = process.argv.includes('--force');
const idsFileIdx = process.argv.indexOf('--ids-file');
const idsFile = idsFileIdx !== -1 ? process.argv[idsFileIdx + 1] : null;
const restrictIds = idsFile
  ? fs
      .readFileSync(idsFile, 'utf8')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
  : null;

async function main() {
  const strapiFactory = require(path.join(__dirname, '..', 'node_modules', '@strapi', 'strapi'));
  const app = await strapiFactory().load();

  try {
    const orphaned = await app.db.connection.raw(`
      SELECT f.id, f.name, f.hash, f.ext, f.size
      FROM files f
      WHERE NOT EXISTS (
        SELECT 1 FROM files_related_morphs m WHERE m.file_id = f.id
      )
      ${restrictIds ? `AND f.id IN (${restrictIds.join(',')})` : ''}
      ORDER BY f.id
    `);

    const rows = orphaned.rows;
    console.log(`Found ${rows.length} orphaned (unreferenced) media files${restrictIds ? ' (restricted to provided id list)' : ''}.`);

    if (!rows.length) return;

    if (!FORCE) {
      console.log('\nDRY RUN - pass --force to actually delete. Sample:');
      for (const r of rows.slice(0, 20)) {
        console.log(`  #${r.id}  ${r.name}  (${r.size} KB)`);
      }
      if (rows.length > 20) console.log(`  ... and ${rows.length - 20} more`);
      return;
    }

    let deleted = 0;
    let failed = 0;
    for (const r of rows) {
      try {
        await app.plugins['upload'].services.upload.remove({ id: r.id });
        deleted += 1;
      } catch (e) {
        console.error(`  FAILED to delete #${r.id} (${r.name}): ${e.message}`);
        failed += 1;
      }
    }

    console.log(`\nDeleted: ${deleted}, Failed: ${failed}`);
  } finally {
    await app.destroy();
  }
}

main().catch((e) => {
  console.error('FATAL:', e.message);
  console.error(e.stack);
  process.exitCode = 1;
});
