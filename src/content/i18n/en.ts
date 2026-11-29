import type { UiCopy } from './types';

export const en: UiCopy = {
  meta: {
    title: 'María de la O (La O) — Ballet, Contemporary Dance & Visual Art',
    description:
      'Portfolio of María de la O (La O) — professional ballet and contemporary dancer, visual artist, and art gallery collaborator.',
    ogTitle: 'María de la O (La O)',
    ogDescription: 'Ballet & contemporary dancer, visual artist, and art gallery collaborator.',
    ogLocale: 'en_US',
    ogImageAlt: 'Flowing silk casting a sculptural shadow across a warm limestone wall',
    jobTitles: [
      'Ballet dancer',
      'Contemporary dancer',
      'Visual artist',
      'Art gallery collaborator',
    ],
  },
  skipToContent: 'Skip to content',
  menuLabel: 'Menu',
  closeLabel: 'Close',
  a11y: {
    home: 'Home',
    primaryNav: 'Primary navigation',
    siteNav: 'Site navigation',
    language: 'Language',
    switchTheme: 'Switch between Gallery (light) and Stage (dark) theme',
    filterWorks: 'Filter works by discipline',
    inspect: 'View larger',
    lightbox: 'Artwork viewer',
  },
  lightbox: { prev: '← Prev', next: 'Next →' },
  footer: { tagline: 'Ballet · Contemporary Dance · Visual Art · Art Gallery', top: 'Top ↑' },
  renderError: 'Something went wrong. Please reload the page.',
  notFound: {
    title: 'Page not found — María de la O (La O)',
    heading: 'Page not found',
    text: 'This page does not exist or has moved.',
    home: 'Back to the portfolio →',
  },
  nav: [
    { index: '01', id: 'home', label: 'Home' },
    { index: '02', id: 'movement', label: 'Movement' },
    { index: '03', id: 'studio', label: 'Studio Art' },
    { index: '04', id: 'gallery', label: 'Gallery' },
    { index: '05', id: 'about', label: 'La O' },
    { index: '06', id: 'contact', label: 'Contact' },
  ],
  hero: {
    eyebrow: 'María de la O · Known as La O',
    subtitle:
      'Professional ballet and contemporary dancer, visual artist, and art gallery collaborator—working at the quiet threshold between choreography, raw linen, and exhibition space.',
    links: [
      { href: '#movement', label: 'Stage & Movement →' },
      { href: '#studio', label: 'Visual Works →' },
      { href: '#gallery', label: 'Gallery Practice →' },
      { href: '#contact', label: 'Get in touch →' },
    ],
    plateCaption: 'Plate 01 · Study in Motion & Light',
  },
  sections: {
    movement: {
      index: '02 / Selected Repertoire & Works',
      title: 'Movement & Visual Archive',
      intro:
        'Filter across classical ballet, contemporary stage work, visual art, and gallery projects. Select any plate to inspect in full screen.',
    },
    studio: {
      index: '03 / Studio Practice',
      title: 'Gesture Translated to Surface',
      intro:
        'Outside the rehearsal studio, movement becomes physical mark—mineral plaster, charcoal, and ink on unprimed linen.',
      quote:
        '“Every brushstroke carries the tempo of an adagio or the sudden suspension of a turn.”',
      body: 'Working directly on the floor with raw Belgian linen, mineral earth pigments, and charcoal, La O translates choreographic scores into tactile visual works.',
      cta: 'View the canvas →',
    },
    gallery: {
      index: '04 / Art Gallery Practice',
      title: 'Curating Space & Presence',
      intro:
        'Working inside an art gallery informs how La O reads architecture, sightlines, and silence—on stage and within the white cube.',
      body: 'Selected gallery, exhibition and performance credits.',
    },
    about: {
      index: '05 / María de la O (La O)',
      title: 'Between Stage & Gallery',
      quote:
        '“Dance is drawing in time; painting and curating are choreography held still in space.”',
      bio: 'María de la O—known artistically as La O—unites classical ballet rigor with contemporary floorwork, visual art making, and hands-on art gallery work. [Insert full artist biography, conservatory training, and current city here.]',
      practices: [
        {
          label: 'Discipline 01',
          title: 'Ballet & Contemporary Dance',
          text: 'Classical precision paired with contemporary improvisation, solo creation, and site-specific performance.',
        },
        {
          label: 'Discipline 02',
          title: 'Visual Art',
          text: 'Tactile studies on raw linen and archival paper exploring line, gravity, and bodily rhythm.',
        },
        {
          label: 'Discipline 03',
          title: 'Art Gallery',
          text: 'Exhibition coordination, collector dialogue, and spatial curation connecting contemporary artists with live audiences.',
        },
      ],
    },
    contact: {
      index: '06 / Inquiries & Representation',
      title: 'Start a Conversation',
      intro:
        'For performance bookings, choreographic commissions, studio visits, or gallery collaborations.',
      directLabel: 'Or write directly',
      nameLabel: 'Your Name',
      emailLabel: 'Email Address',
      categoryLabel: 'Inquiry Type',
      messageLabel: 'Project or Message',
      submitLabel: 'Send Inquiry →',
      sendingLabel: 'Sending…',
      honeypotLabel: 'Leave this field empty',
      categories: {
        performance: 'Performance / Stage Booking',
        commission: 'Visual Art Commission',
        gallery: 'Art Gallery & Curatorial',
        press: 'Press & Residency',
      },
      success: (referenceId) =>
        `Thank you — your inquiry has been received (reference ${referenceId}).`,
      errors: {
        name: 'Please enter your name (at least 2 characters).',
        email: 'Please enter a valid email address.',
        message: 'Please write a message of at least 10 characters.',
        network: 'The message could not be sent. Please check your connection or write by email.',
        timeout: 'The server took too long to answer. Please try again.',
        rejected: 'Something went wrong on our side. Please try again or write by email.',
        rateLimited: 'Too many messages in a short time. Please try again a little later.',
      },
    },
  },
  filters: {
    all: 'All',
    ballet: 'Ballet',
    contemporary: 'Contemporary',
    visual: 'Visual Art',
    gallery: 'Gallery',
  },
};
