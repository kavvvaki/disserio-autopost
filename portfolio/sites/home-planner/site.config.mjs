export default {
  id: 'home-planner',
  host: 'planner.disserio.com',
  brand: { name: 'Home Planner', short: 'Planner', logo: 'logo.svg', themeColor: '#2b2a27' },
  locales: ['en', 'ru'],
  defaultLocale: 'en',
  indexable: true, // flip to false to send noindex on every page
  contentProfile: 'interactive-tool',
  support: { inboxKey: 'home-planner' },
  analytics: { cfBeacon: null, ga4: null }, // filled after accounts are approved
  ads: { adsenseClient: null, slots: {} },
  sections: { app: true },
};
