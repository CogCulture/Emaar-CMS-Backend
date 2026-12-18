module.exports = ({ env }) => ({
  connection: {
    client: 'postgres',
    connection: {
      host: env('DATABASE_HOST', '127.0.0.1'),
      port: env.int('DATABASE_PORT', 5432),
      database: env('DATABASE_NAME', 'emaar_strapi'),
      user: env('DATABASE_USERNAME', 'postgres'),
      password: env('DATABASE_PASSWORD', 'emaar123'),
      ssl: env.bool('DATABASE_SSL', false),
    },
  },
});

/*module.exports = ({ env }) => ({
  connection: {
    client: 'postgres',
    connection: {
      host: env('DATABASE_HOST', '127.0.0.1'),
      port: env.int('DATABASE_PORT', 5432),
      database: env('DATABASE_NAME', 'indiaemaar_'),
      user: env('DATABASE_USERNAME', 'dev'),
      password: env('DATABASE_PASSWORD', 'aC7f@19k5'),
      ssl: env.bool('DATABASE_SSL', false),
    },
  },
});*/
