// PM2 config for the Strapi CMS (admin at https://emaarapi.anadeedigital.com/admin)
// First start:  pm2 start ecosystem.config.js && pm2 save
// After that, uploading changes to config/, src/ (except src/admin) or database/
// restarts Strapi automatically - no manual "pm2 restart" needed.
module.exports = {
  apps: [
    {
      name: 'emaar-cms',
      cwd: __dirname,
      script: 'node_modules/@strapi/strapi/bin/strapi.js',
      args: 'start',
      // Strapi 4.25.6 supports Node <= 20. The Plesk Next.js app uses Node 25,
      // so pin Plesk's Node 20 binary here (check: ls /opt/plesk/node/).
      interpreter: process.env.STRAPI_NODE || '/opt/plesk/node/20/bin/node',

      // ---- Auto-restart on backend code changes ----
      watch: ['config', 'src', 'database', '.env', 'package.json'],
      ignore_watch: [
        'node_modules',
        'public',        // media uploads land in public/uploads - must not trigger restarts
        'build',
        '.cache',
        '.tmp',
        '.strapi',
        'types',
        'src/admin',     // admin UI changes need a rebuild: run ./deploy.sh
      ],
      watch_delay: 3000, // wait for multi-file uploads to finish before restarting
      watch_options: { followSymlinks: false },

      env: {
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: 1337,
        PUBLIC_URL: 'https://emaarapi.anadeedigital.com',
      },
      max_memory_restart: '1G',
      restart_delay: 3000,
    },
  ],
};
