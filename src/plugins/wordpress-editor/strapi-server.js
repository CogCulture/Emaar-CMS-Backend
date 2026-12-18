'use strict';

module.exports = {
  register({ strapi }) {
    strapi.customFields.register({
      name: 'wordpress-editor',
      type: 'richtext',
      inputSize: {
        default: 12,
        isResizable: true,
      },
    });
  },
};
