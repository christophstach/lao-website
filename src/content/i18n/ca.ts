import type { UiCopy } from './types';

export const ca: UiCopy = {
  meta: {
    title: 'María de la O (La O) — Ballet, dansa contemporània i arts visuals',
    description:
      "Portafoli de María de la O (La O) — ballarina professional de ballet i dansa contemporània, artista visual i col·laboradora de galeries d'art.",
    ogTitle: 'María de la O (La O)',
    ogDescription:
      "Ballarina de ballet i dansa contemporània, artista visual i col·laboradora de galeries d'art.",
    ogLocale: 'ca_ES',
    ogImageAlt: 'Seda en moviment projectant una ombra escultòrica sobre un mur de pedra càlida',
    jobTitles: [
      'Ballarina de ballet',
      'Ballarina de dansa contemporània',
      'Artista visual',
      "Col·laboradora de galeria d'art",
    ],
  },
  skipToContent: 'Salta al contingut',
  menuLabel: 'Menú',
  closeLabel: 'Tanca',
  a11y: {
    home: 'Inici',
    primaryNav: 'Navegació principal',
    siteNav: 'Navegació del lloc',
    language: 'Llengua',
    switchTheme: 'Canvia entre el tema Galeria (clar) i Escena (fosc)',
    filterWorks: 'Filtra les obres per disciplina',
    inspect: 'Mostra en gran',
    lightbox: "Visor d'obres",
  },
  lightbox: { prev: '← Anterior', next: 'Següent →' },
  footer: {
    tagline: "Ballet · Dansa Contemporània · Art Visual · Galeria d'Art",
    top: 'Amunt ↑',
  },
  renderError: 'Alguna cosa ha fallat. Torna a carregar la pàgina.',
  notFound: {
    title: 'Pàgina no trobada — María de la O (La O)',
    heading: 'Pàgina no trobada',
    text: "Aquesta pàgina no existeix o s'ha mogut.",
    home: 'Torna al portafoli →',
  },
  nav: [
    { index: '01', id: 'home', label: 'Inici' },
    { index: '02', id: 'movement', label: 'Moviment' },
    { index: '03', id: 'studio', label: 'Obra Visual' },
    { index: '04', id: 'gallery', label: 'Galeria' },
    { index: '05', id: 'about', label: 'La O' },
    { index: '06', id: 'contact', label: 'Contacte' },
  ],
  hero: {
    eyebrow: 'María de la O · Coneguda com La O',
    subtitle:
      "Ballarina professional de ballet i dansa contemporània, artista visual i col·laboradora de galeria d'art: creant al llindar entre la coreografia, el lli cru i l'espai expositiu.",
    links: [
      { href: '#movement', label: 'Escena i Moviment →' },
      { href: '#studio', label: 'Obra Visual →' },
      { href: '#gallery', label: 'Pràctica en Galeria →' },
      { href: '#contact', label: 'Contacte →' },
    ],
    plateCaption: 'Làmina 01 · Estudi de Moviment i Llum',
  },
  sections: {
    movement: {
      index: '02 / Repertori i Obres',
      title: 'Arxiu de Moviment i Obra',
      intro:
        'Filtra entre ballet clàssic, dansa contemporània, obra visual i projectes de galeria. Selecciona qualsevol làmina per veure-la a pantalla completa.',
    },
    studio: {
      index: "03 / Pràctica d'Estudi",
      title: 'El Gest Traduït a la Superfície',
      intro:
        "Fora de la sala d'assaig, el moviment esdevé empremta física: guix mineral, carbó i tinta sobre lli sense imprimar.",
      quote: "«Cada pinzellada conserva el tempo d'un adagi o la suspensió exacta d'un gir.»",
      body: 'Treballant directament a terra amb lli belga cru, pigments minerals i carbó, La O tradueix partitures coreogràfiques en obra plàstica.',
      cta: 'Mostra el llenç →',
    },
    gallery: {
      index: "04 / Pràctica en Galeria d'Art",
      title: "Comissariant l'Espai i la Presència",
      intro:
        "La seva feina en galeria d'art transforma la manera com La O llegeix l'arquitectura, les línies de visió i el silenci.",
      body: 'Selecció de crèdits en galeria, exposicions i escena.',
    },
    about: {
      index: '05 / María de la O (La O)',
      title: "Entre l'Escenari i la Galeria",
      quote:
        "«La dansa és dibuixar en el temps; pintar i comissariar és coreografia suspesa en l'espai.»",
      bio: 'María de la O —coneguda artísticament com La O— uneix el rigor del ballet clàssic amb el llenguatge contemporani, la creació plàstica i el treball curatorial en galeria. [Afegeix aquí la seva biografia completa, formació i ciutat actual.]',
      practices: [
        {
          label: 'Disciplina 01',
          title: 'Ballet i Dansa Contemporània',
          text: 'Precisió clàssica combinada amb improvisació contemporània, creació solista i peces site-specific.',
        },
        {
          label: 'Disciplina 02',
          title: 'Art Visual',
          text: "Estudis tàctils sobre lli cru i paper d'arxiu que exploren la línia, la gravetat i el ritme corporal.",
        },
        {
          label: 'Disciplina 03',
          title: "Galeria d'Art",
          text: "Coordinació d'exposicions, diàleg amb col·leccionistes i comissariat espacial.",
        },
      ],
    },
    contact: {
      index: '06 / Consultes i Col·laboracions',
      title: 'Comença una Conversa',
      intro:
        "Per a funcions escèniques, encàrrecs coreogràfics, visites d'estudi o col·laboracions amb galeries.",
      directLabel: 'O escriu directament',
      nameLabel: 'El teu Nom',
      emailLabel: 'Correu Electrònic',
      categoryLabel: 'Tipus de Consulta',
      messageLabel: 'Projecte o Missatge',
      submitLabel: 'Envia la Consulta →',
      sendingLabel: 'Enviant…',
      honeypotLabel: 'Deixa aquest camp buit',
      categories: {
        performance: 'Funció / Escenari',
        commission: "Encàrrec d'Obra Visual",
        gallery: 'Galeria i Comissariat',
        press: 'Premsa i Residències',
      },
      success: (referenceId) => `Gràcies: hem rebut la teva consulta (referència ${referenceId}).`,
      errors: {
        name: 'Introdueix el teu nom (com a mínim 2 caràcters).',
        email: 'Introdueix un correu electrònic vàlid.',
        message: "Escriu un missatge d'almenys 10 caràcters.",
        network: "No s'ha pogut enviar el missatge. Revisa la connexió o escriu per correu.",
        timeout: 'El servidor ha trigat massa a respondre. Torna-ho a provar.',
        rejected: 'Alguna cosa ha fallat per part nostra. Torna-ho a provar o escriu per correu.',
        rateLimited: 'Massa missatges en poc temps. Torna-ho a provar una mica més tard.',
      },
    },
  },
  filters: {
    all: 'Tot',
    ballet: 'Ballet',
    contemporary: 'Contemporani',
    visual: 'Art Visual',
    gallery: 'Galeria',
  },
};
