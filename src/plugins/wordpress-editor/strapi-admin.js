import WordPressEditor from '../../admin/components/WordPressEditor';

export default {
  register(app) {
    app.customFields.register({
      name: 'wordpress-editor',
      type: 'richtext',
      intlLabel: {
        id: 'wordpress-editor.label',
        defaultMessage: 'WordPress Post Editor',
      },
      intlDescription: {
        id: 'wordpress-editor.description',
        defaultMessage: 'Visual WordPress-style rich post editor with Media Library support',
      },
      components: {
        Input: async () => ({ default: WordPressEditor }),
      },
    });
  },
};
