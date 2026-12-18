'use strict';

/**
 * Plesk Node.js startup file for the Strapi CMS (https://emaarapi.anadeedigital.com/admin)
 *
 * Plesk -> Node.js -> Application Startup File = app.js
 * Plesk (Passenger) starts this file and sends all requests to it.
 *
 * Auto-restart: when files in config/, src/ (except src/admin), database/,
 * .env or package.json change, this process exits cleanly. Plesk starts a
 * fresh one on the next request, so uploaded backend code goes live without
 * clicking "Restart App". Set STRAPI_WATCH=false in the Environment tab to turn it off.
 */

const fs = require('fs');
const path = require('path');

const appDir = __dirname;
process.chdir(appDir); // Strapi reads .env from the working directory
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

if (!fs.existsSync(path.join(appDir, 'build'))) {
  console.error('[cms] "build" folder missing. In Plesk run script "build" first, then Restart App.');
}

const Strapi = require('@strapi/strapi');
const app = Strapi({ appDir, distDir: appDir });

app.start().catch((err) => {
  console.error('[cms] Strapi failed to start:', err);
  process.exit(1);
});

// ---------------------------------------------------------------------------
// Watch backend code and exit on change (Plesk restarts on next request)
// ---------------------------------------------------------------------------
if (process.env.STRAPI_WATCH !== 'false') {
  const WATCH_DIRS = ['config', 'src', 'database'];
  const WATCH_FILES = ['.env', 'package.json'];
  const IGNORE = [path.join(appDir, 'src', 'admin')]; // admin UI needs a rebuild instead
  const watchers = [];
  let timer = null;
  let stopping = false;

  const isIgnored = (p) => IGNORE.some((ig) => p === ig || p.startsWith(ig + path.sep));

  const restart = (what) => {
    if (stopping) return;
    clearTimeout(timer);
    // wait until a multi-file upload has finished
    timer = setTimeout(async () => {
      stopping = true;
      console.log(`[cms] Change detected (${what}); restarting...`);
      watchers.forEach((w) => w.close());
      const force = setTimeout(() => process.exit(0), 8000);
      try {
        await app.destroy();
      } catch (e) {
        /* ignore */
      }
      clearTimeout(force);
      process.exit(0);
    }, 3000);
  };

  const watchDir = (dir) => {
    if (isIgnored(dir) || !fs.existsSync(dir)) return;
    try {
      watchers.push(
        fs.watch(dir, (event, file) => restart(path.relative(appDir, path.join(dir, file || ''))))
      );
    } catch (e) {
      return;
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) watchDir(path.join(dir, entry.name));
    }
  };

  // start watching only after Strapi is up, so its own startup doesn't trigger it
  setTimeout(() => {
    WATCH_DIRS.forEach((d) => watchDir(path.join(appDir, d)));
    WATCH_FILES.forEach((f) => {
      const p = path.join(appDir, f);
      if (fs.existsSync(p)) watchers.push(fs.watch(p, () => restart(f)));
    });
    console.log('[cms] Watching config/, src/, database/ for changes (auto-restart on).');
  }, 20000);
}
