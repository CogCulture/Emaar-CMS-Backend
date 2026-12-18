import type { Schema, Attribute } from '@strapi/strapi';

export interface SharedVideoEmbed extends Schema.Component {
  collectionName: 'components_sections_video_embeds';
  info: {
    displayName: 'Video Embed';
    description: '';
  };
  attributes: {
    url: Attribute.String & Attribute.Required;
  };
}

export interface SharedSlider extends Schema.Component {
  collectionName: 'components_shared_sliders';
  info: {
    displayName: 'Slider';
    icon: 'address-book';
    description: '';
  };
  attributes: {
    files: Attribute.Media<'images', true>;
  };
}

export interface SharedSeo extends Schema.Component {
  collectionName: 'components_shared_seos';
  info: {
    name: 'Seo';
    icon: 'allergies';
    displayName: 'Seo';
    description: '';
  };
  attributes: {
    metaTitle: Attribute.Text;
    metaDescription: Attribute.Text;
    keywords: Attribute.Text;
    shareImage: Attribute.Media<'images'>;
    head_code: Attribute.Text &
      Attribute.SetMinMaxLength<{
        minLength: 20;
      }>;
  };
}

export interface SharedRichText extends Schema.Component {
  collectionName: 'components_shared_rich_texts';
  info: {
    displayName: 'Rich text';
    icon: 'align-justify';
    description: '';
  };
  attributes: {
    body: Attribute.RichText;
  };
}

export interface SharedQuote extends Schema.Component {
  collectionName: 'components_shared_quotes';
  info: {
    displayName: 'Quote';
    icon: 'indent';
    description: '';
  };
  attributes: {
    title: Attribute.String;
    body: Attribute.Text & Attribute.Required;
    author: Attribute.String;
  };
}

export interface SharedMedia extends Schema.Component {
  collectionName: 'components_shared_media';
  info: {
    displayName: 'Media';
    icon: 'file-video';
    description: '';
  };
  attributes: {
    file: Attribute.Media<'images'>;
  };
}

export interface SectionsThankYou extends Schema.Component {
  collectionName: 'components_sections_thank_yous';
  info: {
    displayName: 'Thank You';
    icon: 'check-circle';
    description: 'Enquiry confirmation and contact channels';
  };
  attributes: {
    kicker: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    phone_label_1: Attribute.String;
    phone_value_1: Attribute.String;
    phone_href_1: Attribute.String;
    phone_label_2: Attribute.String;
    phone_value_2: Attribute.String;
    phone_href_2: Attribute.String;
    back_label: Attribute.String;
    back_href: Attribute.String;
    contact_label: Attribute.String;
    contact_href: Attribute.String;
    breadcrumb: Attribute.Component<'elements.crumb', true>;
  };
}

export interface SectionsTestimonialsGroup extends Schema.Component {
  collectionName: 'components_slices_testimonials_groups';
  info: {
    name: 'TestimonialsGroup';
    displayName: 'Testimonials group';
    icon: 'user-friends';
    description: '';
  };
  attributes: {
    title: Attribute.String;
    description: Attribute.Text;
    testimonials: Attribute.Component<'elements.testimonial', true>;
  };
}

export interface SectionsSitemapGroup extends Schema.Component {
  collectionName: 'components_sections_sitemap_groups';
  info: {
    displayName: 'Sitemap Group';
    icon: 'sitemap';
    description: 'HTML Sitemap section heading and links';
  };
  attributes: {
    group_id: Attribute.String;
    title: Attribute.String;
    links: Attribute.JSON;
    link_items: Attribute.Component<'elements.crumb', true>;
  };
}

export interface SectionsShowcase extends Schema.Component {
  collectionName: 'components_sections_showcase';
  info: {
    displayName: 'Showcase Video & Tiles';
    icon: 'play-circle';
    description: 'Showcase video banner and exploration tiles';
  };
  attributes: {
    title: Attribute.String;
    subtitle: Attribute.String;
    showcase_video: Attribute.Media<'videos' | 'files'>;
    video_poster: Attribute.Media<'images'>;
    video_url: Attribute.String;
    tiles: Attribute.Component<'elements.showcase-tile', true>;
  };
}

export interface SectionsSeoFooter extends Schema.Component {
  collectionName: 'components_sections_seo_footers';
  info: {
    displayName: 'SEO Footer';
    icon: 'search';
    description: 'Collapsible block below the site footer: FAQs, keyword link groups and long-form copy. Add it per page so each page carries its own keywords.';
  };
  attributes: {
    collapsible: Attribute.Boolean & Attribute.DefaultTo<true>;
    open_by_default: Attribute.Boolean & Attribute.DefaultTo<false>;
    open_label: Attribute.String;
    close_label: Attribute.String;
    faq_title: Attribute.String;
    faqs: Attribute.Component<'elements.seo-faq-item', true>;
    link_groups: Attribute.Component<'elements.seo-link-group', true>;
    body: Attribute.RichText;
  };
}

export interface SectionsSearchFilter extends Schema.Component {
  collectionName: 'components_sections_search_filters';
  info: {
    displayName: 'Property Search & Filters';
    icon: 'search';
    description: 'Property search drawer, placeholder and filters';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    drawer_kicker: Attribute.String;
    drawer_title: Attribute.String;
    aria_label: Attribute.String;
    submit_label: Attribute.String;
    results_path: Attribute.String;
    advanced_label: Attribute.String;
    reset_label: Attribute.String;
    show_results_label: Attribute.String;
    unit_count: Attribute.Integer & Attribute.DefaultTo<464>;
    filter_groups: Attribute.Component<'elements.search-filter-group', true>;
  };
}

export interface SectionsRichText extends Schema.Component {
  collectionName: 'components_sections_rich_texts';
  info: {
    name: 'RichText';
    displayName: 'Rich text';
    icon: 'text-height';
  };
  attributes: {
    content: Attribute.RichText;
  };
}

export interface SectionsRelatedLinks extends Schema.Component {
  collectionName: 'components_sections_related_links';
  info: {
    displayName: 'Related Links (Continue)';
    icon: 'directions';
    description: 'Bottom exploration and continue cards';
  };
  attributes: {
    title: Attribute.String;
    items: Attribute.Component<'elements.related-link', true>;
  };
}

export interface SectionsPropertyOverview extends Schema.Component {
  collectionName: 'components_sections_property_overviews';
  info: {
    displayName: 'Property Overview';
    icon: 'file-text';
    description: 'Property project overview, lede, and key facts list';
  };
  attributes: {
    eyebrow: Attribute.String;
    title: Attribute.String;
    lede: Attribute.Text;
    price_label: Attribute.String;
    price_from: Attribute.String;
    category: Attribute.String;
    property_type: Attribute.String;
    category_label: Attribute.String;
    type_label: Attribute.String;
    key_facts_label: Attribute.String;
    key_facts: Attribute.Component<'elements.property-fact', true>;
  };
}

export interface SectionsPropertyLocation extends Schema.Component {
  collectionName: 'components_sections_property_locations';
  info: {
    displayName: 'Property Location';
    icon: 'pin';
    description: 'Property map coordinates and neighbourhood places';
  };
  attributes: {
    eyebrow: Attribute.String;
    map_title: Attribute.String;
    open_url: Attribute.String;
    open_label: Attribute.String;
    latitude: Attribute.String;
    longitude: Attribute.String;
    embed_url: Attribute.Text;
    map_mode: Attribute.Enumeration<['location', 'image']> &
      Attribute.DefaultTo<'location'>;
    map_image: Attribute.Media<'images'>;
  };
}

export interface SectionsPropertyHighlights extends Schema.Component {
  collectionName: 'components_sections_property_highlights';
  info: {
    displayName: 'Property Highlights';
    icon: 'star';
    description: 'Property highlight cards with title, text, and media images';
  };
  attributes: {
    eyebrow: Attribute.String;
    items: Attribute.Component<'elements.property-highlight', true>;
  };
}

export interface SectionsPropertyGallery extends Schema.Component {
  collectionName: 'components_sections_property_galleries';
  info: {
    displayName: 'Property Gallery';
    icon: 'picture';
    description: 'Property photography gallery';
  };
  attributes: {
    eyebrow: Attribute.String;
    title: Attribute.String;
    tab_label: Attribute.String;
    text: Attribute.Text;
    images: Attribute.Media<'images', true>;
  };
}

export interface SectionsPropertyDetail extends Schema.Component {
  collectionName: 'components_sections_property_details';
  info: {
    displayName: 'Property Detail';
    icon: 'building';
    description: 'Property hero banner, title, RERA disclaimers and hero buttons';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    eyebrow: Attribute.String;
    lede: Attribute.Text;
    hero_image: Attribute.Media<'images'>;
    mobile_hero_image: Attribute.Media<'images'>;
    buttons: Attribute.Component<'elements.hero-button', true>;
    disclaimer: Attribute.Text;
    rera_label: Attribute.String;
  };
}

export interface SectionsPropertyConnectivity extends Schema.Component {
  collectionName: 'components_sections_property_connectivities';
  info: {
    displayName: 'Property Connectivity';
    icon: 'globe';
    description: 'Property transit, airport and road network connectivity';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    stats: Attribute.Component<'elements.property-stat', true>;
  };
}

export interface SectionsPropertyAmenities extends Schema.Component {
  collectionName: 'components_sections_property_amenities';
  info: {
    displayName: 'Property Amenities';
    icon: 'heart';
    description: 'Property lifestyle amenities with icons and labels';
  };
  attributes: {
    eyebrow: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    items: Attribute.Component<'elements.property-amenity', true>;
  };
}

export interface SectionsProjectListing extends Schema.Component {
  collectionName: 'components_sections_project_listings';
  info: {
    displayName: 'Project Listing';
    icon: 'grid';
    description: 'Lists projects from the Project collection. Scope fields decide which projects are eligible; visitors filter within that scope.';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    lede: Attribute.Text;
    category: Attribute.Enumeration<['any', 'residential', 'commercial']> &
      Attribute.Required &
      Attribute.DefaultTo<'any'>;
    status: Attribute.Enumeration<['any', 'ongoing', 'completed']> &
      Attribute.Required &
      Attribute.DefaultTo<'any'>;
    launches_only: Attribute.Boolean & Attribute.DefaultTo<false>;
    city: Attribute.String;
    price_band: Attribute.Enumeration<
      ['any', 'under-1', 'cr-1-2', 'cr-2-5', 'cr-5-plus']
    > &
      Attribute.DefaultTo<'any'>;
    layout: Attribute.Enumeration<['cards', 'showcase']> &
      Attribute.Required &
      Attribute.DefaultTo<'cards'>;
    tabs: Attribute.Enumeration<['none', 'launch', 'status']> &
      Attribute.Required &
      Attribute.DefaultTo<'none'>;
    show_filters: Attribute.Boolean & Attribute.DefaultTo<true>;
    show_stats: Attribute.Boolean & Attribute.DefaultTo<false>;
    show_breadcrumb: Attribute.Boolean & Attribute.DefaultTo<false>;
    sort: Attribute.Enumeration<
      ['default', 'ongoing-first', 'launch-order', 'newest']
    > &
      Attribute.DefaultTo<'default'>;
    home_label: Attribute.String;
    breadcrumb_label: Attribute.String;
    tab_all_label: Attribute.String;
    tab_new_label: Attribute.String;
    tab_available_label: Attribute.String;
    tab_ongoing_label: Attribute.String;
    tab_completed_label: Attribute.String;
    stat_new_label: Attribute.String;
    stat_available_label: Attribute.String;
    stat_total_label: Attribute.String;
    stat_total_filtered_label: Attribute.String;
    filter_type_label: Attribute.String;
    filter_city_label: Attribute.String;
    filter_price_label: Attribute.String;
    filter_any_label: Attribute.String;
    filter_reset_label: Attribute.String;
    filter_empty_label: Attribute.String;
    filter_aria_label: Attribute.String;
    residential_label: Attribute.String;
    commercial_label: Attribute.String;
    available_label: Attribute.String;
    sold_out_label: Attribute.String;
    showcase_label: Attribute.String;
    grid_label: Attribute.String;
    explore_label: Attribute.String;
    register_label: Attribute.String;
    register_href: Attribute.String;
    see_more_label: Attribute.String;
    see_less_label: Attribute.String;
    empty_label: Attribute.String;
  };
}

export interface SectionsPricing extends Schema.Component {
  collectionName: 'components_sections_pricings';
  info: {
    name: 'Pricing';
    displayName: 'Pricing';
    icon: 'dollar-sign';
  };
  attributes: {
    title: Attribute.String;
    plans: Attribute.Component<'elements.plan', true>;
  };
}

export interface SectionsPress extends Schema.Component {
  collectionName: 'components_sections_press';
  info: {
    displayName: 'Press Rail';
    icon: 'newspaper';
    description: 'Press releases and media announcements with repeatable cards';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    lede: Attribute.Text;
    eyebrow: Attribute.String;
    all_label: Attribute.String;
    all_href: Attribute.String;
    items: Attribute.Component<'elements.press-card', true>;
  };
}

export interface SectionsPageMasthead extends Schema.Component {
  collectionName: 'components_sections_page_mastheads';
  info: {
    displayName: 'Page Masthead';
    icon: 'heading';
    description: 'Shared masthead with breadcrumb, title, lede, banner image, back link and actions';
  };
  attributes: {
    title: Attribute.String;
    rail_label: Attribute.String;
    lede: Attribute.Text;
    text: Attribute.Text;
    back_label: Attribute.String;
    back_href: Attribute.String;
    image: Attribute.Media<'images'>;
    image_alt: Attribute.String;
    breadcrumb: Attribute.Component<'elements.crumb', true>;
    actions: Attribute.Component<'links.button-link', true>;
  };
}

export interface SectionsPageBody extends Schema.Component {
  collectionName: 'components_sections_page_bodies';
  info: {
    displayName: 'Page Body';
    icon: 'align-left';
    description: 'Intro and paragraphs separated by blank lines';
  };
  attributes: {
    intro: Attribute.Text;
    paragraphs: Attribute.Text;
  };
}

export interface SectionsNavbar extends Schema.Component {
  collectionName: 'components_sections_navbars';
  info: {
    displayName: 'Navigation Bar';
    icon: 'bars';
    description: 'Header navigation bar links, logo, phone, WhatsApp and CTAs';
  };
  attributes: {
    logo_media: Attribute.Media<'images'>;
    logo_src: Attribute.String;
    logo_alt: Attribute.String;
    phone: Attribute.String;
    show_phone: Attribute.Boolean & Attribute.DefaultTo<true>;
    show_floating_phone: Attribute.Boolean & Attribute.DefaultTo<true>;
    whatsapp: Attribute.String;
    show_whatsapp: Attribute.Boolean & Attribute.DefaultTo<true>;
    show_floating_whatsapp: Attribute.Boolean & Attribute.DefaultTo<true>;
    cta_label: Attribute.String;
    cta_link: Attribute.String;
    search_label: Attribute.String;
    phone_label: Attribute.String;
    phone_icon: Attribute.Media<'images'>;
    phone_svg: Attribute.Text;
    phone_bg: Attribute.String & Attribute.DefaultTo<'#faf8f4'>;
    whatsapp_label: Attribute.String;
    whatsapp_icon: Attribute.Media<'images'>;
    whatsapp_svg: Attribute.Text;
    whatsapp_bg: Attribute.String & Attribute.DefaultTo<'#25D366'>;
    nav_items: Attribute.Component<'sections.nav-item', true>;
    dock: Attribute.Component<'elements.dock-item', true>;
    dock_search_label: Attribute.String;
    dock_search_cta: Attribute.String;
    mobile_menu: Attribute.Component<'elements.crumb', true>;
  };
}

export interface SectionsNavLink extends Schema.Component {
  collectionName: 'components_sections_nav_links';
  info: {
    name: 'Nav Link';
    displayName: 'Dropdown Link';
    icon: 'link';
    description: 'A link in a navigation dropdown';
  };
  attributes: {
    label: Attribute.String & Attribute.Required;
    sub: Attribute.String;
    href: Attribute.String & Attribute.Required;
  };
}

export interface SectionsNavItem extends Schema.Component {
  collectionName: 'components_sections_nav_items';
  info: {
    name: 'Nav Item';
    displayName: 'Navigation Item';
    icon: 'cursor';
    description: 'A primary navigation link and its optional dropdown menu';
  };
  attributes: {
    label: Attribute.String & Attribute.Required;
    href: Attribute.String;
    mega: Attribute.Boolean & Attribute.DefaultTo<false>;
    panel_eyebrow: Attribute.String;
    panel_meta: Attribute.String;
    columns: Attribute.Component<'sections.nav-column', true>;
    feature: Attribute.Component<'sections.nav-feature'>;
  };
}

export interface SectionsNavFeature extends Schema.Component {
  collectionName: 'components_sections_nav_features';
  info: {
    name: 'Nav Feature';
    displayName: 'Dropdown Feature';
    icon: 'picture';
    description: 'Featured image and call to action in a navigation dropdown';
  };
  attributes: {
    image: Attribute.Media<'images'>;
    image_url: Attribute.String;
    alt: Attribute.String;
    eyebrow: Attribute.String;
    title: Attribute.String & Attribute.Required;
    subtitle: Attribute.String;
    href: Attribute.String & Attribute.Required;
    cta: Attribute.String;
  };
}

export interface SectionsNavColumn extends Schema.Component {
  collectionName: 'components_sections_nav_columns';
  info: {
    name: 'Nav Column';
    displayName: 'Dropdown Column';
    icon: 'layout';
    description: 'A titled column in a navigation dropdown';
  };
  attributes: {
    title: Attribute.String & Attribute.Required;
    links: Attribute.Component<'sections.nav-link', true>;
  };
}

export interface SectionsMediaTab extends Schema.Component {
  collectionName: 'components_sections_media_tabs';
  info: {
    displayName: 'Media Tab';
    icon: 'newspaper';
    description: 'Media centre tab with repeatable items';
  };
  attributes: {
    tab_id: Attribute.String;
    nav: Attribute.String;
    tag: Attribute.String;
    index_label: Attribute.String;
    page_size: Attribute.Integer & Attribute.DefaultTo<6>;
    load_more_label: Attribute.String;
    items: Attribute.Component<'elements.media-item', true>;
  };
}

export interface SectionsListingIntro extends Schema.Component {
  collectionName: 'components_sections_listing_intros';
  info: {
    displayName: 'Property Listing Group';
    icon: 'list';
    description: 'Residential / commercial status listing title, lede and card CTA label';
  };
  attributes: {
    category: Attribute.String;
    status: Attribute.String;
    title: Attribute.String;
    lede: Attribute.Text;
    explore_label: Attribute.String;
    available_label: Attribute.String;
    sold_out_label: Attribute.String;
    showcase_label: Attribute.String;
    grid_label: Attribute.String;
    empty_label: Attribute.String;
  };
}

export interface SectionsLegalSection extends Schema.Component {
  collectionName: 'components_sections_legal_sections';
  info: {
    displayName: 'Legal Section';
    icon: 'file-contract';
    description: 'Numbered legal section for Privacy Policy and Terms & Conditions';
  };
  attributes: {
    section_id: Attribute.String;
    number: Attribute.String;
    nav: Attribute.String;
    title: Attribute.String;
    index_label: Attribute.String;
    content: Attribute.Text;
    blocks: Attribute.JSON;
    list_items: Attribute.Component<'elements.legal-list-item', true>;
    address_lines: Attribute.Text;
    address_email: Attribute.String;
  };
}

export interface SectionsLegacy extends Schema.Component {
  collectionName: 'components_sections_legacy';
  info: {
    displayName: 'Legacy Stats';
    icon: 'award';
    description: 'Brand legacy, story and key achievements';
  };
  attributes: {
    title: Attribute.String;
    subtitle: Attribute.String;
    content: Attribute.Text;
    lede: Attribute.Text;
    stats: Attribute.Component<'elements.stat-item', true>;
  };
}

export interface SectionsLeadForm extends Schema.Component {
  collectionName: 'components_sections_lead_forms';
  info: {
    name: 'Lead form';
    displayName: 'Lead form';
    icon: 'at';
    description: '';
  };
  attributes: {
    title: Attribute.String;
    emailPlaceholder: Attribute.String;
    submitButton: Attribute.Component<'links.button'>;
    location: Attribute.String;
    description: Attribute.Text;
  };
}

export interface SectionsLaunches extends Schema.Component {
  collectionName: 'components_sections_launches';
  info: {
    displayName: 'Launches Stack';
    icon: 'layer-group';
    description: 'Featured latest property launches with repeatable cards';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    lede: Attribute.Text;
    cue: Attribute.String;
    explore_label: Attribute.String;
    register_label: Attribute.String;
    price_label: Attribute.String;
    currency: Attribute.String;
    items: Attribute.Component<'elements.launch-card', true>;
  };
}

export interface SectionsLaunchesCta extends Schema.Component {
  collectionName: 'components_sections_launches_ctas';
  info: {
    displayName: 'Launches Register CTA';
    icon: 'bullhorn';
    description: 'Latest Launches register band buttons and card button labels';
  };
  attributes: {
    eyebrow: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    primary_label: Attribute.String;
    primary_href: Attribute.String;
    secondary_label: Attribute.String;
    secondary_href: Attribute.String;
    card_register_label: Attribute.String;
    card_register_href: Attribute.String;
    card_explore_label: Attribute.String;
    tab_all_label: Attribute.String;
    tab_new_label: Attribute.String;
    tab_available_label: Attribute.String;
    stat_new_label: Attribute.String;
    stat_available_label: Attribute.String;
    stat_total_label: Attribute.String;
    see_more_label: Attribute.String;
    see_less_label: Attribute.String;
    empty_label: Attribute.String;
  };
}

export interface SectionsLargeVideo extends Schema.Component {
  collectionName: 'components_slices_large_videos';
  info: {
    name: 'LargeVideo';
    displayName: 'Large video';
    icon: 'play-circle';
  };
  attributes: {
    title: Attribute.String;
    description: Attribute.Text;
    video: Attribute.Media<'videos'> & Attribute.Required;
    poster: Attribute.Media<'images'>;
  };
}

export interface SectionsHero extends Schema.Component {
  collectionName: 'components_slices_heroes';
  info: {
    name: 'Hero';
    displayName: 'Hero Video Section';
    icon: 'play';
    description: 'Hero section with background video, mobile video, poster and headings';
  };
  attributes: {
    title: Attribute.String;
    description: Attribute.Text;
    alt: Attribute.String;
    desktop_video: Attribute.Media<'videos' | 'files'>;
    mobile_video: Attribute.Media<'videos' | 'files'>;
    desktop_poster: Attribute.Media<'images'>;
    mobile_poster: Attribute.Media<'images'>;
    video_url: Attribute.String;
    mobile_video_url: Attribute.String;
    poster: Attribute.String;
    loader_image: Attribute.Media<'images'>;
    loader_alt: Attribute.String;
    loader_tagline: Attribute.String;
  };
}

export interface SectionsHeading extends Schema.Component {
  collectionName: 'components_sections_headings';
  info: {
    displayName: 'Heading';
  };
  attributes: {
    heading: Attribute.String & Attribute.Required;
    description: Attribute.Text;
  };
}

export interface SectionsFooter extends Schema.Component {
  collectionName: 'components_sections_footers';
  info: {
    displayName: 'Footer';
    icon: 'layout';
    description: 'Site-wide footer logo, actions, columns, social links, legal links and bottom bar';
  };
  attributes: {
    logo_media: Attribute.Media<'images'>;
    logo_src: Attribute.String;
    logo_alt: Attribute.String;
    tagline: Attribute.String;
    actions: Attribute.Component<'elements.action-button', true>;
    columns: Attribute.Component<'elements.footer-column', true>;
    social: Attribute.Component<'elements.social-button', true>;
    explore_label: Attribute.String;
    explore_href: Attribute.String;
    copyright: Attribute.String;
    legal_links: Attribute.Component<'elements.crumb', true>;
    popular_searches_label: Attribute.String;
    home_faqs_label: Attribute.String;
    home_faqs: Attribute.Component<'elements.faq-item', true>;
    page_details: Attribute.JSON;
  };
}

export interface SectionsFeatures extends Schema.Component {
  collectionName: 'components_layout_features';
  info: {
    displayName: 'Features';
    description: '';
  };
  attributes: {
    heading: Attribute.String;
    description: Attribute.Text;
    feature: Attribute.Component<'elements.feature', true>;
  };
}

export interface SectionsFeaturedAwards extends Schema.Component {
  collectionName: 'components_sections_featured_awards';
  info: {
    displayName: 'Featured Awards';
    icon: 'award';
    description: 'Home page featured awards with recognition list';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    cta_label: Attribute.String;
    cta_href: Attribute.String;
    items: Attribute.Component<'elements.award-item', true>;
  };
}

export interface SectionsFeatureRowsGroup extends Schema.Component {
  collectionName: 'components_slices_feature_rows_groups';
  info: {
    name: 'FeatureRowsGroup';
    displayName: 'Feaures row group';
    icon: 'bars';
  };
  attributes: {
    features: Attribute.Component<'elements.feature-row', true>;
  };
}

export interface SectionsFeatureColumnsGroup extends Schema.Component {
  collectionName: 'components_slices_feature_columns_groups';
  info: {
    name: 'FeatureColumnsGroup';
    displayName: 'Feature columns group';
    icon: 'star-of-life';
  };
  attributes: {
    features: Attribute.Component<'elements.feature-column', true>;
  };
}

export interface SectionsFaqSection extends Schema.Component {
  collectionName: 'components_sections_faq_sections';
  info: {
    displayName: 'FAQ Section';
    icon: 'question-circle';
    description: 'FAQ category block with expandable questions or downloadable factsheets';
  };
  attributes: {
    category_number: Attribute.String;
    nav_label: Attribute.String;
    title: Attribute.String;
    lede: Attribute.Text;
    index_label: Attribute.String;
    search_label: Attribute.String;
    search_placeholder: Attribute.String;
    clear_label: Attribute.String;
    empty_title: Attribute.String;
    empty_text: Attribute.Text;
    empty_action_label: Attribute.String;
    empty_action_href: Attribute.String;
    items: Attribute.Component<'elements.faq-item', true>;
  };
}

export interface SectionsDocumentGroup extends Schema.Component {
  collectionName: 'components_sections_document_groups';
  info: {
    displayName: 'Document Group';
    icon: 'folder';
    description: 'Investor or compliance document section';
  };
  attributes: {
    group_id: Attribute.String;
    nav: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    index_label: Attribute.String;
    page_size: Attribute.Integer;
    tabs: Attribute.JSON;
    items: Attribute.JSON;
    sections: Attribute.JSON;
    doc_tabs: Attribute.Component<'elements.document-tab', true>;
    doc_items: Attribute.Component<'elements.document-item', true>;
    doc_subgroups: Attribute.Component<'elements.document-subgroup', true>;
    prev_label: Attribute.String;
    next_label: Attribute.String;
    search_placeholder: Attribute.String;
    empty_text: Attribute.String;
  };
}

export interface SectionsDevelopments extends Schema.Component {
  collectionName: 'components_sections_developments';
  info: {
    displayName: 'Developments Rail';
    icon: 'building';
    description: 'Developments and projects rail with repeatable cards';
  };
  attributes: {
    title: Attribute.String;
    kicker: Attribute.String;
    lede: Attribute.Text;
    all_label: Attribute.String;
    all_href: Attribute.String;
    explore_label: Attribute.String;
    register_label: Attribute.String;
    price_label: Attribute.String;
    currency: Attribute.String;
    items: Attribute.Component<'elements.development-card', true>;
  };
}

export interface SectionsConverse extends Schema.Component {
  collectionName: 'components_sections_converse';
  info: {
    displayName: 'Converse CTA';
    icon: 'comments';
    description: 'Call to action banner with background video and WhatsApp action';
  };
  attributes: {
    title: Attribute.String;
    lede: Attribute.Text;
    converse_video: Attribute.Media<'videos' | 'files'>;
    video_poster: Attribute.Media<'images'>;
    video_url: Attribute.String;
    cta_label: Attribute.String;
    show_chat: Attribute.Boolean & Attribute.DefaultTo<true>;
    cta_link: Attribute.String;
    speak_label: Attribute.String;
    show_speak: Attribute.Boolean & Attribute.DefaultTo<true>;
    cta_icon: Attribute.Media<'images'>;
    cta_external: Attribute.Boolean & Attribute.DefaultTo<true>;
    video_label: Attribute.String;
  };
}

export interface SectionsContactTeams extends Schema.Component {
  collectionName: 'components_sections_contact_teams';
  info: {
    displayName: 'Contact Teams & Enquiries';
    icon: 'user-friends';
    description: 'Specialist department teams and scam alerts';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    scam_title: Attribute.String;
    scam_text: Attribute.Text;
    scam_label: Attribute.String;
    scam_href: Attribute.String;
    items: Attribute.Component<'elements.team-contact', true>;
  };
}

export interface SectionsContactReach extends Schema.Component {
  collectionName: 'components_sections_contact_reach';
  info: {
    displayName: 'Contact Reach Options';
    icon: 'phone-volume';
    description: 'How to reach us contact channels (phone, WhatsApp, email)';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    items: Attribute.Component<'elements.contact-option', true>;
  };
}

export interface SectionsContactOffices extends Schema.Component {
  collectionName: 'components_sections_contact_offices';
  info: {
    displayName: 'Contact Offices List';
    icon: 'map-marked-alt';
    description: 'Global offices and sales centres listing';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    items: Attribute.Component<'elements.office-item', true>;
  };
}

export interface SectionsContactMasthead extends Schema.Component {
  collectionName: 'components_sections_contact_mastheads';
  info: {
    displayName: 'Contact Masthead';
    icon: 'phone';
    description: 'Contact page header and office numbers';
  };
  attributes: {
    title: Attribute.String;
    lede: Attribute.Text;
    toll_free: Attribute.String;
    toll_free_label: Attribute.String;
    international_phone: Attribute.String;
    intl_label: Attribute.String;
    hours_label: Attribute.String;
    hours_text: Attribute.String;
    rail_label: Attribute.String;
    breadcrumb: Attribute.Component<'elements.crumb', true>;
    actions: Attribute.Component<'links.button-link', true>;
  };
}

export interface SectionsContactForm extends Schema.Component {
  collectionName: 'components_sections_contact_forms';
  info: {
    displayName: 'Contact Form Section';
    icon: 'envelope-open-text';
    description: 'Tell us what you need enquiry form configuration';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    success_title: Attribute.String;
    success_text: Attribute.Text;
    name_label: Attribute.String;
    name_placeholder: Attribute.String;
    email_label: Attribute.String;
    email_placeholder: Attribute.String;
    phone_label: Attribute.String;
    phone_hint: Attribute.String;
    default_country_code: Attribute.String;
    topic_label: Attribute.String;
    topic_placeholder: Attribute.String;
    message_label: Attribute.String;
    message_placeholder: Attribute.String;
    consent_text: Attribute.String;
    privacy_label: Attribute.String;
    privacy_href: Attribute.String;
    submit_label: Attribute.String;
    submitting_label: Attribute.String;
    scam_notice: Attribute.Text;
    scam_label: Attribute.String;
    scam_href: Attribute.String;
    thank_you_href: Attribute.String;
    topics: Attribute.Component<'elements.filter-option', true>;
    country_codes: Attribute.Component<'elements.filter-option', true>;
  };
}

export interface SectionsCommunities extends Schema.Component {
  collectionName: 'components_sections_communities';
  info: {
    displayName: 'Communities Collage';
    icon: 'home';
    description: 'Signature communities showcase with repeatable cards';
  };
  attributes: {
    title: Attribute.String;
    subtitle: Attribute.String;
    lede: Attribute.Text;
    intro_kicker: Attribute.String;
    intro_cue: Attribute.String;
    all_label: Attribute.String;
    all_href: Attribute.String;
    discover_label: Attribute.String;
    items: Attribute.Component<'elements.community-card', true>;
  };
}

export interface SectionsCareersSection extends Schema.Component {
  collectionName: 'components_sections_careers_sections';
  info: {
    displayName: 'Careers Section';
    icon: 'briefcase';
    description: 'Leadership quote, body copy, and career application form settings';
  };
  attributes: {
    quote_text: Attribute.Text;
    quote_name: Attribute.String;
    quote_role: Attribute.String;
    body: Attribute.Text;
    cta_label: Attribute.String;
    cta_href: Attribute.String;
    form_id: Attribute.String;
    form_title: Attribute.String;
    form_text: Attribute.Text;
    form_config: Attribute.JSON;
    departments: Attribute.Component<'elements.filter-option', true>;
    locations: Attribute.Component<'elements.filter-option', true>;
    max_file_mb: Attribute.Integer & Attribute.DefaultTo<5>;
    privacy_href: Attribute.String;
    privacy_label: Attribute.String;
    required_note: Attribute.String;
    name_label: Attribute.String;
    email_label: Attribute.String;
    phone_label: Attribute.String;
    default_country_code: Attribute.String;
    country_codes: Attribute.Component<'elements.filter-option', true>;
    dept_label: Attribute.String;
    select_placeholder: Attribute.String;
    location_label: Attribute.String;
    experience_label: Attribute.String;
    resume_label: Attribute.String;
    choose_file_label: Attribute.String;
    no_file_label: Attribute.String;
    message_label: Attribute.String;
    consent_text: Attribute.Text;
    submit_label: Attribute.String;
    submitting_label: Attribute.String;
    error_text: Attribute.String;
    success_title: Attribute.String;
    success_text: Attribute.Text;
  };
}

export interface SectionsBottomActions extends Schema.Component {
  collectionName: 'components_slices_bottom_actions';
  info: {
    name: 'BottomActions';
    displayName: 'Bottom actions';
    icon: 'angle-double-right';
    description: '';
  };
  attributes: {
    title: Attribute.String;
    buttons: Attribute.Component<'links.button-link', true>;
    description: Attribute.Text;
  };
}

export interface SectionsBlogConfig extends Schema.Component {
  collectionName: 'components_sections_blog_configs';
  info: {
    displayName: 'Blog List Settings';
    icon: 'book';
    description: 'Blog listing section label, title, text and page size';
  };
  attributes: {
    label: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    page_size: Attribute.Integer & Attribute.DefaultTo<6>;
    all_stories_label: Attribute.String;
    next_label: Attribute.String;
    toc_label: Attribute.String;
    cta_label: Attribute.String;
    cta_href: Attribute.String;
    newer_label: Attribute.String;
    older_label: Attribute.String;
    more_eyebrow: Attribute.String;
    more_title: Attribute.String;
    share_label: Attribute.String;
  };
}

export interface SectionsAwardsArchive extends Schema.Component {
  collectionName: 'components_sections_awards_archives';
  info: {
    displayName: 'Awards Archive';
    icon: 'award';
    description: 'Year-by-year awards archive';
  };
  attributes: {
    index_label: Attribute.String;
    years: Attribute.Component<'elements.award-year', true>;
  };
}

export interface SectionsAboutResponsibility extends Schema.Component {
  collectionName: 'components_sections_about_responsibilities';
  info: {
    displayName: 'About Governance & ESG';
    icon: 'hand-holding-heart';
    description: 'Governance, sustainability and Emaar foundation';
  };
  attributes: {
    section_number: Attribute.String;
    nav_label: Attribute.String;
    label: Attribute.String;
    title: Attribute.String;
    cta_label: Attribute.String;
    items: Attribute.Component<'elements.responsibility-item', true>;
  };
}

export interface SectionsAboutRecord extends Schema.Component {
  collectionName: 'components_sections_about_records';
  info: {
    displayName: 'About Track Record';
    icon: 'trophy';
    description: 'Milestone delivery metrics and landmark destinations';
  };
  attributes: {
    title: Attribute.String;
    note: Attribute.String;
    stats: Attribute.Component<'elements.record-stat', true>;
    split_title: Attribute.String;
    split_text: Attribute.Text;
    split_image: Attribute.Media<'images'>;
    split_cta_label: Attribute.String;
    split_cta_href: Attribute.String;
  };
}

export interface SectionsAboutMasthead extends Schema.Component {
  collectionName: 'components_sections_about_mastheads';
  info: {
    displayName: 'About Masthead';
    icon: 'info-circle';
    description: 'About page header and overview narrative';
  };
  attributes: {
    title: Attribute.String;
    lede: Attribute.Text;
    note: Attribute.String;
    text: Attribute.Text;
    breadcrumb: Attribute.Component<'elements.crumb', true>;
    actions: Attribute.Component<'links.button-link', true>;
  };
}

export interface SectionsAboutLeadership extends Schema.Component {
  collectionName: 'components_sections_about_leaderships';
  info: {
    displayName: 'About Leadership';
    icon: 'user-tie';
    description: 'Leadership tier cards (Board of Directors, Principal Officers)';
  };
  attributes: {
    title: Attribute.String;
    items: Attribute.Component<'elements.leadership-card', true>;
  };
}

export interface SectionsAboutInternational extends Schema.Component {
  collectionName: 'components_sections_about_internationals';
  info: {
    displayName: 'About International Presence';
    icon: 'globe';
    description: 'Global presence countries and domain links';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    items: Attribute.Component<'elements.country-item', true>;
  };
}

export interface SectionsAboutFounder extends Schema.Component {
  collectionName: 'components_sections_about_founders';
  info: {
    displayName: 'About Founder';
    icon: 'user-check';
    description: 'Founder photo, quote, role and founder message link';
  };
  attributes: {
    name: Attribute.String;
    role: Attribute.String;
    quote: Attribute.Text;
    caption: Attribute.String;
    image: Attribute.Media<'images'>;
    image_alt: Attribute.String;
    action_label: Attribute.String;
    action_href: Attribute.String;
  };
}

export interface SectionsAboutBusinesses extends Schema.Component {
  collectionName: 'components_sections_about_businesses';
  info: {
    displayName: 'About Our Businesses';
    icon: 'briefcase';
    description: 'Business verticals cards (Hospitality, Retail, Destination, Leisure)';
  };
  attributes: {
    title: Attribute.String;
    items: Attribute.Component<'elements.business-card', true>;
  };
}

export interface SectionsAboutAwards extends Schema.Component {
  collectionName: 'components_sections_about_awards';
  info: {
    displayName: 'About Featured Awards';
    icon: 'award';
    description: 'Featured recognition and award list';
  };
  attributes: {
    title: Attribute.String;
    cta_label: Attribute.String;
    cta_href: Attribute.String;
    items: Attribute.Component<'elements.award-item', true>;
  };
}

export interface MetaMetadata extends Schema.Component {
  collectionName: 'components_meta_metadata';
  info: {
    name: 'Metadata';
    displayName: 'Metadata';
    icon: 'robot';
    description: '';
  };
  attributes: {
    metaTitle: Attribute.String & Attribute.Required;
    metaDescription: Attribute.Text & Attribute.Required;
  };
}

export interface LinksSocialLink extends Schema.Component {
  collectionName: 'components_links_social_links';
  info: {
    displayName: 'Social Link';
    description: '';
  };
  attributes: {
    url: Attribute.String & Attribute.Required;
    newTab: Attribute.Boolean & Attribute.DefaultTo<false>;
    text: Attribute.String & Attribute.Required;
    social: Attribute.Enumeration<['YOUTUBE', 'TWITTER', 'DISCORD', 'WEBSITE']>;
  };
}

export interface LinksLink extends Schema.Component {
  collectionName: 'components_links_links';
  info: {
    name: 'Link';
    displayName: 'Link';
    icon: 'link';
    description: '';
  };
  attributes: {
    url: Attribute.String & Attribute.Required;
    newTab: Attribute.Boolean & Attribute.DefaultTo<false>;
    text: Attribute.String & Attribute.Required;
  };
}

export interface LinksButton extends Schema.Component {
  collectionName: 'components_links_simple_buttons';
  info: {
    name: 'Button';
    displayName: 'Button';
    icon: 'fingerprint';
    description: '';
  };
  attributes: {
    text: Attribute.String;
    type: Attribute.Enumeration<['primary', 'secondary']>;
  };
}

export interface LinksButtonLink extends Schema.Component {
  collectionName: 'components_links_buttons';
  info: {
    name: 'Button-link';
    displayName: 'Button link';
    icon: 'fingerprint';
    description: '';
  };
  attributes: {
    url: Attribute.String;
    newTab: Attribute.Boolean & Attribute.DefaultTo<false>;
    text: Attribute.String;
    type: Attribute.Enumeration<['primary', 'secondary']>;
  };
}

export interface LayoutNavbar extends Schema.Component {
  collectionName: 'components_layout_navbars';
  info: {
    name: 'Navbar';
    displayName: 'Navbar';
    icon: 'map-signs';
    description: '';
  };
  attributes: {
    links: Attribute.Component<'links.link', true>;
    button: Attribute.Component<'links.button-link'>;
    navbarLogo: Attribute.Component<'layout.logo'>;
  };
}

export interface LayoutLogo extends Schema.Component {
  collectionName: 'components_layout_logos';
  info: {
    displayName: 'Logo';
    description: '';
  };
  attributes: {
    logoImg: Attribute.Media<'images' | 'files' | 'videos' | 'audios'> &
      Attribute.Required;
    logoText: Attribute.String;
  };
}

export interface LayoutFooter extends Schema.Component {
  collectionName: 'components_layout_footers';
  info: {
    displayName: 'Footer';
    description: '';
  };
  attributes: {
    footerLogo: Attribute.Component<'layout.logo'>;
    menuLinks: Attribute.Component<'links.link', true>;
    legalLinks: Attribute.Component<'links.link', true>;
    socialLinks: Attribute.Component<'links.social-link', true>;
    categories: Attribute.Relation<
      'layout.footer',
      'oneToMany',
      'api::category.category'
    >;
  };
}

export interface ElementsTestimonial extends Schema.Component {
  collectionName: 'components_slices_testimonials';
  info: {
    name: 'Testimonial';
    displayName: 'Testimonial';
    icon: 'user-check';
    description: '';
  };
  attributes: {
    picture: Attribute.Media<'images'> & Attribute.Required;
    text: Attribute.Text & Attribute.Required;
    authorName: Attribute.String & Attribute.Required;
  };
}

export interface ElementsTeamContact extends Schema.Component {
  collectionName: 'components_elements_team_contacts';
  info: {
    displayName: 'Team Contact';
    icon: 'users';
    description: 'Specialist department contact card';
  };
  attributes: {
    category: Attribute.String;
    title: Attribute.String;
    text: Attribute.Text;
    email: Attribute.String;
    href: Attribute.String;
  };
}

export interface ElementsStatItem extends Schema.Component {
  collectionName: 'components_elements_stat_items';
  info: {
    displayName: 'Stat Item';
    icon: 'chart-bar';
    description: 'Key milestone or numerical achievement statistic';
  };
  attributes: {
    label: Attribute.String;
    value: Attribute.String;
    suffix: Attribute.String;
    prefix: Attribute.String;
  };
}

export interface ElementsSocialButton extends Schema.Component {
  collectionName: 'components_elements_social_buttons';
  info: {
    displayName: 'Social Button';
    icon: 'share';
  };
  attributes: {
    name: Attribute.Enumeration<
      [
        'facebook',
        'youtube',
        'instagram',
        'linkedin',
        'whatsapp',
        'phone',
        'x',
        'mail',
        'website'
      ]
    > &
      Attribute.DefaultTo<'instagram'>;
    label: Attribute.String;
    href: Attribute.String;
    icon_media: Attribute.Media<'images'>;
  };
}

export interface ElementsShowcaseTile extends Schema.Component {
  collectionName: 'components_elements_showcase_tiles';
  info: {
    displayName: 'Showcase Tile';
    icon: 'images';
    description: 'Category or destination tile with image and link';
  };
  attributes: {
    label: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsSeoLinkGroup extends Schema.Component {
  collectionName: 'components_elements_seo_link_groups';
  info: {
    displayName: 'SEO Link Group';
    icon: 'link';
    description: "A heading and its keyword links, e.g. 'Related Projects:'.";
  };
  attributes: {
    title: Attribute.String;
    links: Attribute.Component<'elements.crumb', true>;
  };
}

export interface ElementsSeoFaqItem extends Schema.Component {
  collectionName: 'components_elements_seo_faq_items';
  info: {
    displayName: 'SEO FAQ Item';
    icon: 'question';
    description: 'One question and answer in the SEO footer.';
  };
  attributes: {
    question: Attribute.String;
    answer: Attribute.Text;
  };
}

export interface ElementsSearchFilterGroup extends Schema.Component {
  collectionName: 'components_elements_search_filter_groups';
  info: {
    displayName: 'Search Filter Group';
    icon: 'filter';
    description: 'Filter group (e.g., Property Type, City, Price Range) and its selectable options';
  };
  attributes: {
    key: Attribute.String & Attribute.Required;
    label: Attribute.String & Attribute.Required;
    bar: Attribute.Boolean & Attribute.DefaultTo<true>;
    wide: Attribute.Boolean & Attribute.DefaultTo<false>;
    options: Attribute.Component<'elements.filter-option', true>;
  };
}

export interface ElementsResponsibilityItem extends Schema.Component {
  collectionName: 'components_elements_responsibility_items';
  info: {
    displayName: 'Responsibility Item';
    icon: 'hand-holding-heart';
    description: 'Governance and ESG responsibility card';
  };
  attributes: {
    label: Attribute.String;
    text: Attribute.Text;
    href: Attribute.String;
  };
}

export interface ElementsRelatedLink extends Schema.Component {
  collectionName: 'components_elements_related_links';
  info: {
    displayName: 'Related Link';
    icon: 'link';
    description: 'Navigation link card to other sections or pages';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    href: Attribute.String;
  };
}

export interface ElementsRecordStat extends Schema.Component {
  collectionName: 'components_elements_record_stats';
  info: {
    displayName: 'Record Stat';
    icon: 'trophy';
    description: 'Milestone delivery statistic item';
  };
  attributes: {
    value: Attribute.String;
    text: Attribute.Text;
    source: Attribute.String;
  };
}

export interface ElementsPropertyStat extends Schema.Component {
  collectionName: 'components_elements_property_stats';
  info: {
    displayName: 'Property Stat';
    icon: 'clock';
  };
  attributes: {
    icon: Attribute.Media<'images'>;
    value: Attribute.String;
    label: Attribute.String;
    subtext: Attribute.String;
  };
}

export interface ElementsPropertyHighlight extends Schema.Component {
  collectionName: 'components_elements_property_highlights';
  info: {
    displayName: 'Property Highlight';
    icon: 'star';
  };
  attributes: {
    title: Attribute.String;
    text: Attribute.Text;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsPropertyFact extends Schema.Component {
  collectionName: 'components_elements_property_facts';
  info: {
    displayName: 'Property Fact';
    icon: 'check';
  };
  attributes: {
    icon: Attribute.Media<'images'>;
    text: Attribute.String;
  };
}

export interface ElementsPropertyAmenity extends Schema.Component {
  collectionName: 'components_elements_property_amenities';
  info: {
    displayName: 'Property Amenity';
    icon: 'heart';
  };
  attributes: {
    icon: Attribute.Media<'images'>;
    label: Attribute.String;
  };
}

export interface ElementsPressPerson extends Schema.Component {
  collectionName: 'components_elements_press_people';
  info: {
    displayName: 'Press Contact Person';
    icon: 'user';
  };
  attributes: {
    name: Attribute.String;
    phone: Attribute.String;
    email: Attribute.String;
  };
}

export interface ElementsPressContactGroup extends Schema.Component {
  collectionName: 'components_elements_press_contact_groups';
  info: {
    displayName: 'Press Contact Group';
    icon: 'users';
  };
  attributes: {
    org: Attribute.String;
    people: Attribute.Component<'elements.press-person', true>;
  };
}

export interface ElementsPressCard extends Schema.Component {
  collectionName: 'components_elements_press_cards';
  info: {
    displayName: 'Press Card';
    icon: 'newspaper';
    description: 'Press release or news card';
  };
  attributes: {
    title: Attribute.String;
    date: Attribute.String;
    category: Attribute.String;
    slug: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsPlan extends Schema.Component {
  collectionName: 'components_elements_plans';
  info: {
    name: 'plan';
    displayName: 'Pricing plan';
    icon: 'search-dollar';
    description: '';
  };
  attributes: {
    name: Attribute.String;
    description: Attribute.Text;
    isRecommended: Attribute.Boolean;
    price: Attribute.Decimal;
    pricePeriod: Attribute.String;
    product_features: Attribute.Relation<
      'elements.plan',
      'oneToMany',
      'api::product-feature.product-feature'
    >;
  };
}

export interface ElementsOfficeItem extends Schema.Component {
  collectionName: 'components_elements_office_items';
  info: {
    displayName: 'Office Item';
    icon: 'building';
    description: 'Office or sales centre location card';
  };
  attributes: {
    country: Attribute.String;
    city: Attribute.String;
    region: Attribute.String;
    address: Attribute.Text;
    phone: Attribute.String;
    phone_href: Attribute.String;
    hours: Attribute.String;
    email: Attribute.String;
    fax: Attribute.String;
    map_url: Attribute.String;
    map_label: Attribute.String;
  };
}

export interface ElementsNotificationBanner extends Schema.Component {
  collectionName: 'components_elements_notification_banners';
  info: {
    name: 'NotificationBanner';
    displayName: 'Notification banner';
    icon: 'exclamation';
    description: '';
  };
  attributes: {
    type: Attribute.Enumeration<['alert', 'info', 'warning']> &
      Attribute.Required;
    heading: Attribute.String & Attribute.Required;
    text: Attribute.Text & Attribute.Required;
    show: Attribute.Boolean & Attribute.DefaultTo<false>;
    link: Attribute.Component<'links.link'>;
  };
}

export interface ElementsMediaItem extends Schema.Component {
  collectionName: 'components_elements_media_items';
  info: {
    displayName: 'Media Item';
    icon: 'image';
  };
  attributes: {
    title: Attribute.String;
    date: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
    image_url: Attribute.String;
    alt: Attribute.String;
    video: Attribute.Boolean & Attribute.DefaultTo<false>;
  };
}

export interface ElementsLogos extends Schema.Component {
  collectionName: 'components_elements_logos';
  info: {
    name: 'logos';
    displayName: 'Logos';
    icon: 'apple-alt';
  };
  attributes: {
    title: Attribute.String;
    logo: Attribute.Media<'images'>;
  };
}

export interface ElementsLegalListItem extends Schema.Component {
  collectionName: 'components_elements_legal_list_items';
  info: {
    displayName: 'Legal List Item';
    icon: 'bulletList';
  };
  attributes: {
    term: Attribute.String;
    text: Attribute.Text;
  };
}

export interface ElementsLeadershipCard extends Schema.Component {
  collectionName: 'components_elements_leadership_cards';
  info: {
    displayName: 'Leadership Card';
    icon: 'user-tie';
    description: 'Leadership tier card with tag and title';
  };
  attributes: {
    tag: Attribute.String;
    title: Attribute.String;
    href: Attribute.String;
  };
}

export interface ElementsLaunchCard extends Schema.Component {
  collectionName: 'components_elements_launch_cards';
  info: {
    displayName: 'Launch Card';
    icon: 'rocket';
    description: 'Featured launch card with image and video preview';
  };
  attributes: {
    name: Attribute.String;
    city: Attribute.String;
    type: Attribute.String;
    config: Attribute.String;
    price_label: Attribute.String & Attribute.DefaultTo<'Starting From'>;
    currency: Attribute.String & Attribute.DefaultTo<'\u20B9'>;
    price_from: Attribute.String;
    slug: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
    mobile_image: Attribute.Media<'images'>;
    video: Attribute.Media<'videos'>;
    tag: Attribute.String;
    sold_out: Attribute.Boolean & Attribute.DefaultTo<false>;
    description: Attribute.Text;
  };
}

export interface ElementsHeroButton extends Schema.Component {
  collectionName: 'components_elements_hero_buttons';
  info: {
    displayName: 'Hero Button';
    icon: 'link';
    description: 'A button under the property title: opens the enquiry form, a link, or a file';
  };
  attributes: {
    label: Attribute.String & Attribute.Required;
    action: Attribute.Enumeration<['enquiry_form', 'link', 'file']> &
      Attribute.Required &
      Attribute.DefaultTo<'link'>;
    link: Attribute.String;
    file: Attribute.Media<'files' | 'images' | 'videos'>;
    style: Attribute.Enumeration<['primary', 'secondary']> &
      Attribute.DefaultTo<'secondary'>;
    new_tab: Attribute.Boolean & Attribute.DefaultTo<true>;
  };
}

export interface ElementsHeaderSearchConfig extends Schema.Component {
  collectionName: 'components_elements_header_search_configs';
  info: {
    displayName: 'Header Search Overlay Config';
    icon: 'search';
    description: 'Header search overlay labels, messages, quick links and searchable site pages';
  };
  attributes: {
    title: Attribute.String;
    close_label: Attribute.String;
    search_placeholder: Attribute.String;
    find_home_label: Attribute.String;
    drawer_kicker: Attribute.String;
    drawer_title: Attribute.String;
    reset_label: Attribute.String;
    retry_label: Attribute.String;
    loading_message: Attribute.String;
    error_message: Attribute.String;
    empty_message: Attribute.String;
    view_project_label: Attribute.String;
    enquire_project_label: Attribute.String;
    results_label: Attribute.String;
    explore_label: Attribute.String;
    discover_subtitle: Attribute.String;
    explore_pages: Attribute.Component<'elements.related-link', true>;
    searchable_pages: Attribute.Component<'elements.related-link', true>;
  };
}

export interface ElementsFooterSection extends Schema.Component {
  collectionName: 'components_links_footer_sections';
  info: {
    name: 'FooterSection';
    displayName: 'Footer section';
    icon: 'chevron-circle-down';
  };
  attributes: {
    title: Attribute.String;
    links: Attribute.Component<'links.link', true>;
  };
}

export interface ElementsFooterLink extends Schema.Component {
  collectionName: 'components_elements_footer_links';
  info: {
    displayName: 'Footer Link';
    icon: 'link';
  };
  attributes: {
    label: Attribute.String;
    href: Attribute.String;
    action_type: Attribute.Enumeration<['link', 'enquire']> &
      Attribute.DefaultTo<'link'>;
    external: Attribute.Boolean & Attribute.DefaultTo<false>;
    mobile_only: Attribute.Boolean & Attribute.DefaultTo<false>;
  };
}

export interface ElementsFooterColumn extends Schema.Component {
  collectionName: 'components_elements_footer_columns';
  info: {
    displayName: 'Footer Column';
    icon: 'list';
  };
  attributes: {
    title: Attribute.String;
    links: Attribute.Component<'elements.footer-link', true>;
  };
}

export interface ElementsFilterOption extends Schema.Component {
  collectionName: 'components_elements_filter_options';
  info: {
    displayName: 'Filter Option';
    icon: 'bulletList';
    description: 'Option value and label inside a property search filter';
  };
  attributes: {
    value: Attribute.String & Attribute.Required;
    label: Attribute.String & Attribute.Required;
  };
}

export interface ElementsFeature extends Schema.Component {
  collectionName: 'components_elements_features';
  info: {
    displayName: 'Feature';
  };
  attributes: {
    title: Attribute.String;
    description: Attribute.Text;
    media: Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    showLink: Attribute.Boolean & Attribute.DefaultTo<false>;
    newTab: Attribute.Boolean & Attribute.DefaultTo<false>;
    url: Attribute.String;
    text: Attribute.String;
  };
}

export interface ElementsFeatureRow extends Schema.Component {
  collectionName: 'components_slices_feature_rows';
  info: {
    name: 'FeatureRow';
    displayName: 'Feature row';
    icon: 'arrows-alt-h';
    description: '';
  };
  attributes: {
    title: Attribute.String & Attribute.Required;
    description: Attribute.Text;
    media: Attribute.Media<'images' | 'videos'> & Attribute.Required;
    link: Attribute.Component<'links.link'>;
  };
}

export interface ElementsFeatureColumn extends Schema.Component {
  collectionName: 'components_slices_feature_columns';
  info: {
    name: 'FeatureColumn';
    displayName: 'Feature column';
    icon: 'align-center';
    description: '';
  };
  attributes: {
    title: Attribute.String & Attribute.Required;
    description: Attribute.Text;
    icon: Attribute.Media<'images'> & Attribute.Required;
  };
}

export interface ElementsFaqItem extends Schema.Component {
  collectionName: 'components_elements_faq_items';
  info: {
    displayName: 'FAQ Item';
    icon: 'question';
    description: 'Question and answer pair or downloadable factsheet item';
  };
  attributes: {
    question: Attribute.String;
    answer: Attribute.Text;
    file_title: Attribute.String;
    file_href: Attribute.String;
    file: Attribute.Media<'files' | 'images'>;
  };
}

export interface ElementsEnquiryModalConfig extends Schema.Component {
  collectionName: 'components_elements_enquiry_modal_configs';
  info: {
    displayName: 'Enquiry Modal Config';
    icon: 'envelope';
    description: 'Labels, placeholders, validation copy and country codes for the global Get in Touch modal';
  };
  attributes: {
    title: Attribute.String;
    subtitle: Attribute.String;
    close_label: Attribute.String;
    name_label: Attribute.String;
    name_placeholder: Attribute.String;
    email_label: Attribute.String;
    email_placeholder: Attribute.String;
    phone_label: Attribute.String;
    phone_placeholder: Attribute.String;
    country_aria_label: Attribute.String;
    default_country_code: Attribute.String;
    keep_updated_label: Attribute.String;
    consent_prefix: Attribute.String;
    privacy_label: Attribute.String;
    privacy_href: Attribute.String;
    consent_suffix: Attribute.String;
    submit_label: Attribute.String;
    submitting_label: Attribute.String;
    error_message: Attribute.String;
    name_error: Attribute.String;
    email_error: Attribute.String;
    phone_error: Attribute.String;
    thank_you_href: Attribute.String;
    countries: Attribute.Component<'elements.filter-option', true>;
  };
}

export interface ElementsDocumentTab extends Schema.Component {
  collectionName: 'components_elements_document_tabs';
  info: {
    displayName: 'Document Tab';
    icon: 'archive';
  };
  attributes: {
    tab_id: Attribute.String;
    label: Attribute.String;
    tab_type: Attribute.Enumeration<['table', 'link']> &
      Attribute.DefaultTo<'table'>;
    href: Attribute.String;
    file: Attribute.Media<'files' | 'images'>;
    columns: Attribute.String;
    rows: Attribute.Component<'elements.document-row', true>;
  };
}

export interface ElementsDocumentSubgroup extends Schema.Component {
  collectionName: 'components_elements_document_subgroups';
  info: {
    displayName: 'Document Subgroup';
    icon: 'folder';
  };
  attributes: {
    subgroup_id: Attribute.String;
    title: Attribute.String;
    items: Attribute.Component<'elements.document-item', true>;
  };
}

export interface ElementsDocumentRow extends Schema.Component {
  collectionName: 'components_elements_document_rows';
  info: {
    displayName: 'Document Table Row';
    icon: 'bulletList';
  };
  attributes: {
    year: Attribute.String;
    period: Attribute.String;
    doc: Attribute.String;
    href: Attribute.String;
    file: Attribute.Media<'files' | 'images'>;
  };
}

export interface ElementsDocumentItem extends Schema.Component {
  collectionName: 'components_elements_document_items';
  info: {
    displayName: 'Document Item';
    icon: 'filePdf';
  };
  attributes: {
    title: Attribute.String;
    href: Attribute.String;
    file: Attribute.Media<'files' | 'images'>;
  };
}

export interface ElementsDockItem extends Schema.Component {
  collectionName: 'components_elements_dock_items';
  info: {
    displayName: 'Mobile Dock Item';
    icon: 'apps';
  };
  attributes: {
    key: Attribute.Enumeration<
      ['home', 'launches', 'communities', 'enquire', 'more']
    >;
    label: Attribute.String;
    item_type: Attribute.Enumeration<['link', 'enquire', 'more']> &
      Attribute.DefaultTo<'link'>;
    href: Attribute.String;
  };
}

export interface ElementsDevelopmentCard extends Schema.Component {
  collectionName: 'components_elements_development_cards';
  info: {
    displayName: 'Development Card';
    icon: 'building';
    description: 'Card item for developments and projects rail';
  };
  attributes: {
    name: Attribute.String;
    city: Attribute.String;
    type: Attribute.String;
    config: Attribute.String;
    price_label: Attribute.String & Attribute.DefaultTo<'Starting From'>;
    currency: Attribute.String & Attribute.DefaultTo<'\u20B9'>;
    price_from: Attribute.String;
    slug: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsCrumb extends Schema.Component {
  collectionName: 'components_elements_crumbs';
  info: {
    displayName: 'Breadcrumb Item';
    icon: 'link';
  };
  attributes: {
    label: Attribute.String;
    href: Attribute.String;
  };
}

export interface ElementsCountryItem extends Schema.Component {
  collectionName: 'components_elements_country_items';
  info: {
    displayName: 'Country Item';
    icon: 'globe';
    description: 'International presence country and domain link';
  };
  attributes: {
    name: Attribute.String;
    domain: Attribute.String;
    href: Attribute.String;
  };
}

export interface ElementsCookieConfig extends Schema.Component {
  collectionName: 'components_elements_cookie_configs';
  info: {
    displayName: 'Cookie & Privacy Config';
    icon: 'shield';
    description: 'Cookie consent banner and Cookie Preferences modal text, links and toggles';
  };
  attributes: {
    banner_aria_label: Attribute.String;
    banner_message_prefix: Attribute.String;
    banner_privacy_label: Attribute.String;
    banner_privacy_href: Attribute.String;
    banner_message_suffix: Attribute.String;
    accept_label: Attribute.String;
    more_info_label: Attribute.String;
    more_info_href: Attribute.String;
    trigger_label: Attribute.String;
    sitemap_label: Attribute.String;
    sitemap_href: Attribute.String;
    modal_eyebrow: Attribute.String;
    modal_title: Attribute.String;
    modal_intro: Attribute.Text;
    close_label: Attribute.String;
    essential_title: Attribute.String;
    essential_text: Attribute.Text;
    essential_badge: Attribute.String;
    analytics_title: Attribute.String;
    analytics_text: Attribute.Text;
    marketing_title: Attribute.String;
    marketing_text: Attribute.Text;
    reject_label: Attribute.String;
    save_label: Attribute.String;
    storage_error: Attribute.String;
    full_policy_label: Attribute.String;
    full_policy_href: Attribute.String;
  };
}

export interface ElementsContactOption extends Schema.Component {
  collectionName: 'components_elements_contact_options';
  info: {
    displayName: 'Contact Option';
    icon: 'phone';
    description: 'Reach-out channel option (phone, WhatsApp, email, enquiry)';
  };
  attributes: {
    icon: Attribute.Media<'images'>;
    label: Attribute.String;
    value: Attribute.String;
    note: Attribute.String;
    href: Attribute.String;
  };
}

export interface ElementsCommunityCard extends Schema.Component {
  collectionName: 'components_elements_community_cards';
  info: {
    displayName: 'Community Card';
    icon: 'home';
    description: 'Signature community card with image, video and details';
  };
  attributes: {
    name: Attribute.String;
    slug: Attribute.String;
    href: Attribute.String;
    eyebrow: Attribute.String;
    tagline: Attribute.String;
    blurb: Attribute.Text;
    image_1: Attribute.Media<'images'>;
    image_2: Attribute.Media<'images'>;
    image_3: Attribute.Media<'images'>;
    image: Attribute.Media<'images'>;
    images: Attribute.Media<'images', true>;
    video: Attribute.Media<'videos'>;
    video_poster: Attribute.Media<'images'>;
  };
}

export interface ElementsBusinessCard extends Schema.Component {
  collectionName: 'components_elements_business_cards';
  info: {
    displayName: 'Business Card';
    icon: 'briefcase';
    description: 'Business vertical card with image and link';
  };
  attributes: {
    tag: Attribute.String;
    title: Attribute.String;
    alt: Attribute.String;
    href: Attribute.String;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsAwardYear extends Schema.Component {
  collectionName: 'components_elements_award_years';
  info: {
    displayName: 'Award Year';
    icon: 'calendar';
  };
  attributes: {
    year: Attribute.String;
    items: Attribute.Text;
  };
}

export interface ElementsAwardItem extends Schema.Component {
  collectionName: 'components_elements_award_items';
  info: {
    displayName: 'Award Item';
    icon: 'award';
    description: 'Featured recognition or award item';
  };
  attributes: {
    title: Attribute.String;
    by: Attribute.String;
    image: Attribute.Media<'images'>;
  };
}

export interface ElementsActionButton extends Schema.Component {
  collectionName: 'components_elements_action_buttons';
  info: {
    displayName: 'Action Button';
    icon: 'link';
    description: 'Configurable CTA button with label, link, action mode, variant and icon or uploaded logo';
  };
  attributes: {
    label: Attribute.String;
    href: Attribute.String;
    action_type: Attribute.Enumeration<['link', 'enquire']> &
      Attribute.DefaultTo<'link'>;
    variant: Attribute.Enumeration<['solid', 'outline']> &
      Attribute.DefaultTo<'outline'>;
    icon: Attribute.Enumeration<
      [
        'none',
        'whatsapp',
        'phone',
        'instagram',
        'facebook',
        'youtube',
        'linkedin',
        'x',
        'mail'
      ]
    > &
      Attribute.DefaultTo<'none'>;
    icon_media: Attribute.Media<'images'>;
    new_tab: Attribute.Boolean & Attribute.DefaultTo<true>;
  };
}

declare module '@strapi/types' {
  export module Shared {
    export interface Components {
      'shared.video-embed': SharedVideoEmbed;
      'shared.slider': SharedSlider;
      'shared.seo': SharedSeo;
      'shared.rich-text': SharedRichText;
      'shared.quote': SharedQuote;
      'shared.media': SharedMedia;
      'sections.thank-you': SectionsThankYou;
      'sections.testimonials-group': SectionsTestimonialsGroup;
      'sections.sitemap-group': SectionsSitemapGroup;
      'sections.showcase': SectionsShowcase;
      'sections.seo-footer': SectionsSeoFooter;
      'sections.search-filter': SectionsSearchFilter;
      'sections.rich-text': SectionsRichText;
      'sections.related-links': SectionsRelatedLinks;
      'sections.property-overview': SectionsPropertyOverview;
      'sections.property-location': SectionsPropertyLocation;
      'sections.property-highlights': SectionsPropertyHighlights;
      'sections.property-gallery': SectionsPropertyGallery;
      'sections.property-detail': SectionsPropertyDetail;
      'sections.property-connectivity': SectionsPropertyConnectivity;
      'sections.property-amenities': SectionsPropertyAmenities;
      'sections.project-listing': SectionsProjectListing;
      'sections.pricing': SectionsPricing;
      'sections.press': SectionsPress;
      'sections.page-masthead': SectionsPageMasthead;
      'sections.page-body': SectionsPageBody;
      'sections.navbar': SectionsNavbar;
      'sections.nav-link': SectionsNavLink;
      'sections.nav-item': SectionsNavItem;
      'sections.nav-feature': SectionsNavFeature;
      'sections.nav-column': SectionsNavColumn;
      'sections.media-tab': SectionsMediaTab;
      'sections.listing-intro': SectionsListingIntro;
      'sections.legal-section': SectionsLegalSection;
      'sections.legacy': SectionsLegacy;
      'sections.lead-form': SectionsLeadForm;
      'sections.launches': SectionsLaunches;
      'sections.launches-cta': SectionsLaunchesCta;
      'sections.large-video': SectionsLargeVideo;
      'sections.hero': SectionsHero;
      'sections.heading': SectionsHeading;
      'sections.footer': SectionsFooter;
      'sections.features': SectionsFeatures;
      'sections.featured-awards': SectionsFeaturedAwards;
      'sections.feature-rows-group': SectionsFeatureRowsGroup;
      'sections.feature-columns-group': SectionsFeatureColumnsGroup;
      'sections.faq-section': SectionsFaqSection;
      'sections.document-group': SectionsDocumentGroup;
      'sections.developments': SectionsDevelopments;
      'sections.converse': SectionsConverse;
      'sections.contact-teams': SectionsContactTeams;
      'sections.contact-reach': SectionsContactReach;
      'sections.contact-offices': SectionsContactOffices;
      'sections.contact-masthead': SectionsContactMasthead;
      'sections.contact-form': SectionsContactForm;
      'sections.communities': SectionsCommunities;
      'sections.careers-section': SectionsCareersSection;
      'sections.bottom-actions': SectionsBottomActions;
      'sections.blog-config': SectionsBlogConfig;
      'sections.awards-archive': SectionsAwardsArchive;
      'sections.about-responsibility': SectionsAboutResponsibility;
      'sections.about-record': SectionsAboutRecord;
      'sections.about-masthead': SectionsAboutMasthead;
      'sections.about-leadership': SectionsAboutLeadership;
      'sections.about-international': SectionsAboutInternational;
      'sections.about-founder': SectionsAboutFounder;
      'sections.about-businesses': SectionsAboutBusinesses;
      'sections.about-awards': SectionsAboutAwards;
      'meta.metadata': MetaMetadata;
      'links.social-link': LinksSocialLink;
      'links.link': LinksLink;
      'links.button': LinksButton;
      'links.button-link': LinksButtonLink;
      'layout.navbar': LayoutNavbar;
      'layout.logo': LayoutLogo;
      'layout.footer': LayoutFooter;
      'elements.testimonial': ElementsTestimonial;
      'elements.team-contact': ElementsTeamContact;
      'elements.stat-item': ElementsStatItem;
      'elements.social-button': ElementsSocialButton;
      'elements.showcase-tile': ElementsShowcaseTile;
      'elements.seo-link-group': ElementsSeoLinkGroup;
      'elements.seo-faq-item': ElementsSeoFaqItem;
      'elements.search-filter-group': ElementsSearchFilterGroup;
      'elements.responsibility-item': ElementsResponsibilityItem;
      'elements.related-link': ElementsRelatedLink;
      'elements.record-stat': ElementsRecordStat;
      'elements.property-stat': ElementsPropertyStat;
      'elements.property-highlight': ElementsPropertyHighlight;
      'elements.property-fact': ElementsPropertyFact;
      'elements.property-amenity': ElementsPropertyAmenity;
      'elements.press-person': ElementsPressPerson;
      'elements.press-contact-group': ElementsPressContactGroup;
      'elements.press-card': ElementsPressCard;
      'elements.plan': ElementsPlan;
      'elements.office-item': ElementsOfficeItem;
      'elements.notification-banner': ElementsNotificationBanner;
      'elements.media-item': ElementsMediaItem;
      'elements.logos': ElementsLogos;
      'elements.legal-list-item': ElementsLegalListItem;
      'elements.leadership-card': ElementsLeadershipCard;
      'elements.launch-card': ElementsLaunchCard;
      'elements.hero-button': ElementsHeroButton;
      'elements.header-search-config': ElementsHeaderSearchConfig;
      'elements.footer-section': ElementsFooterSection;
      'elements.footer-link': ElementsFooterLink;
      'elements.footer-column': ElementsFooterColumn;
      'elements.filter-option': ElementsFilterOption;
      'elements.feature': ElementsFeature;
      'elements.feature-row': ElementsFeatureRow;
      'elements.feature-column': ElementsFeatureColumn;
      'elements.faq-item': ElementsFaqItem;
      'elements.enquiry-modal-config': ElementsEnquiryModalConfig;
      'elements.document-tab': ElementsDocumentTab;
      'elements.document-subgroup': ElementsDocumentSubgroup;
      'elements.document-row': ElementsDocumentRow;
      'elements.document-item': ElementsDocumentItem;
      'elements.dock-item': ElementsDockItem;
      'elements.development-card': ElementsDevelopmentCard;
      'elements.crumb': ElementsCrumb;
      'elements.country-item': ElementsCountryItem;
      'elements.cookie-config': ElementsCookieConfig;
      'elements.contact-option': ElementsContactOption;
      'elements.community-card': ElementsCommunityCard;
      'elements.business-card': ElementsBusinessCard;
      'elements.award-year': ElementsAwardYear;
      'elements.award-item': ElementsAwardItem;
      'elements.action-button': ElementsActionButton;
    }
  }
}
