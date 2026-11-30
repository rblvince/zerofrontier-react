// Every word on the site lives here (SPEC §6, i18n). The Italian file comes at LAUNCH.
const en = {
  brand: { name: 'Zero Frontier', home: 'Zero Frontier, home' },
  nav: {
    label: 'Main',
    missions: 'Missions',
    projects: 'Projects',
    propose: 'Propose',
    me: 'My desk',
  },
  footer: {
    line: 'Here be pioneers.',
    sheet: 'Sheet 1 · first survey',
  },
  home: {
    motto: 'The map ends here. Keep walking.',
    lead: 'An open-source collective of volunteers. Pick a square of the map, deliver it, sign the credits.',
    cta: 'See the open missions',
  },
  pages: {
    missions: { title: 'Missions', lead: 'Open missions, filtered by role and size.' },
    projects: { title: 'Projects', lead: 'Published projects, by category and language.' },
    project: { title: 'Project' },
    propose: { title: 'Propose a project', lead: 'Your project and its first missions.' },
    me: { title: 'My desk', lead: 'Your key, your level, your missions and your review queue.' },
    curator: { title: 'Curator', lead: 'Projects to publish, orphaned reviews, captain handover.' },
  },
  soon: 'Surveyed in the next stage.',
  load: {
    loading: 'Taking soundings…',
    offline: 'The API did not answer. Is the server running?',
  },
  filters: { any: 'Any', role: 'Role', size: 'Size', category: 'Category', language: 'Language' },
  missions: {
    size: 'Size {size}',
    count: '{total} open on the chart',
    none: 'No open missions match. The map is waiting for new squares.',
  },
  projects: {
    captain: 'Captain',
    open: '{count} open missions',
    none: 'No published project matches.',
  },
  project: {
    home: 'Home of the project',
    board: 'Board',
    credits: 'Credits',
    noCredits: 'No square delivered yet.',
  },
  status: { OPEN: 'Open', TAKEN: 'Taken', IN_REVIEW: 'In review', DONE: 'Done' },
  licenses: { MIT: 'MIT', APACHE_2: 'Apache 2.0', CC_BY_4: 'CC BY 4.0', CC_BY_SA_4: 'CC BY-SA 4.0' },
  languages: { en: 'English', it: 'Italian', es: 'Spanish', fr: 'French', de: 'German', pt: 'Portuguese' },
  notFound: {
    title: 'Limit of survey',
    lead: 'Nobody has charted this page yet.',
    back: 'Back to the chart',
  },
};

export default en;
