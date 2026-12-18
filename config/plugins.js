module.exports = ({ env }) => ({
  seo: {
    enabled: true,
  },
  'wordpress-editor': {
    enabled: true,
    resolve: './src/plugins/wordpress-editor',
  },
});
