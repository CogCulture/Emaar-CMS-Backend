const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const stripHtml = (html) =>
  String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const estimateReadTime = (html) => {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  if (!words) return '';
  return `${Math.max(1, Math.round(words / 200))} min read`;
};

async function ensureUniqueSlug(baseSlug) {
  let candidate = baseSlug;
  let suffix = 2;
  while (candidate) {
    const existing = await strapi.db.query('api::article.article').findOne({
      where: { slug: candidate },
      select: ['id'],
    });
    if (!existing) return candidate;
    candidate = `${baseSlug}-${suffix++}`;
  }
  return baseSlug;
}

async function enrichArticleData(data, { isCreate = false } = {}) {
  if (!data || typeof data !== 'object') return;

  if (isCreate && !data.slug && data.title) {
    const base = slugify(data.title);
    if (base) data.slug = await ensureUniqueSlug(base);
  }

  const slug = String(data.slug || '');
  const isPress = slug.startsWith('press-');

  if (isCreate && !data.date && !isPress) {
    data.date = new Date().toISOString().slice(0, 10);
  }

  if (data.content && (!data.read_time || !String(data.read_time).trim())) {
    const rt = estimateReadTime(data.content);
    if (rt) data.read_time = rt;
  }

  if (!data.description || !String(data.description).trim()) {
    const plainContent = stripHtml(data.content);
    const derived = String(data.excerpt || plainContent || data.title || '').trim();
    if (derived) {
      data.description = derived.slice(0, 250);
    } else if (isCreate) {
      data.description = 'Emaar India Journal article';
    }
  }
}

module.exports = {
  async beforeCreate(event) {
    await enrichArticleData(event.params?.data, { isCreate: true });
  },
  async beforeUpdate(event) {
    await enrichArticleData(event.params?.data, { isCreate: false });
  },
};
