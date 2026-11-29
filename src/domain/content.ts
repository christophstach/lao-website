import { Schema } from 'effect';

import {
  ExhibitionItemSchema,
  WorkItemSchema,
  type ExhibitionItem,
  type InquiryCategory,
  type Locale,
  type WorkItem,
} from './schemas';

/**
 * Contact details shown on the site. Placeholders — replace with María's real
 * address and handle before launch.
 */
export const CONTACT = {
  email: 'hello@mariadelao.art',
  instagram: 'lao.art',
} as const;

const RAW_WORKS = [
  {
    id: 'study-01',
    index: '01',
    discipline: 'ballet',
    year: '2026',
    title: {
      en: 'Architecture of Stillness',
      es: 'Arquitectura de la Quietud',
    },
    medium: {
      en: 'Classical Ballet · Solo Study',
      es: 'Ballet Clásico · Estudio Solista',
    },
    description: {
      en: 'An inquiry into classical line, suspension, and breath—translating pointe geometry into sculptural shadow across bare space.',
      es: 'Una investigación sobre la línea clásica, la suspensión y la respiración: traduciendo la geometría de puntas en sombra escultórica.',
    },
    image: '/images/hero-movement.jpg',
    alt: {
      en: 'Flowing silk casting a sculptural shadow across a warm limestone wall',
      es: 'Seda en movimiento proyectando una sombra escultórica sobre un muro de piedra cálida',
    },
    portrait: true,
  },
  {
    id: 'study-02',
    index: '02',
    discipline: 'contemporary',
    year: '2026',
    title: {
      en: 'Nocturne in Diagonal Light',
      es: 'Nocturno en Luz Diagonal',
    },
    medium: {
      en: 'Contemporary Dance · Stage Work',
      es: 'Danza Contemporánea · Obra Escénica',
    },
    description: {
      en: 'Floorwork, weight transfer, and quiet velocity composed for sparse theatrical lighting and natural linen drapery.',
      es: 'Trabajo de suelo, transferencia de peso y velocidad serena compuestos para iluminación teatral minimalista y lino natural.',
    },
    image: '/images/stage-study.jpg',
    alt: {
      en: 'A single diagonal beam of stage light falling on draped linen on a dark floor',
      es: 'Un haz diagonal de luz escénica sobre lino drapeado en un suelo oscuro',
    },
    portrait: false,
  },
  {
    id: 'study-03',
    index: '03',
    discipline: 'visual',
    year: '2025',
    title: {
      en: 'Choreographic Trace IV',
      es: 'Trazo Coreográfico IV',
    },
    medium: {
      en: 'Mineral Plaster, Charcoal & Ink on Raw Linen',
      es: 'Yeso Mineral, Carbón y Tinta sobre Lino Crudo',
    },
    description: {
      en: 'Gestural canvases created from full-body movement notation—recording arc, friction, and rhythm directly onto unprimed Belgian linen.',
      es: 'Lienzos gestuales nacidos de la notación corporal: registrando arco, fricción y ritmo directamente sobre lino belga sin imprimar.',
    },
    image: '/images/studio-canvas.jpg',
    alt: {
      en: 'Gestural mixed-media canvas in ochre, terracotta and black on raw linen',
      es: 'Lienzo gestual de técnica mixta en ocre, terracota y negro sobre lino crudo',
    },
    portrait: true,
  },
  {
    id: 'study-04',
    index: '04',
    discipline: 'gallery',
    year: '2025',
    title: {
      en: 'Body & White Cube',
      es: 'Cuerpo y Cubo Blanco',
    },
    medium: {
      en: 'Gallery Curation & Spatial Programming',
      es: 'Curaduría de Galería y Programación Espacial',
    },
    description: {
      en: 'Bridging live movement and exhibition design—curating quiet dialogues between contemporary visual works and spatial presence.',
      es: 'Tendiendo puentes entre el movimiento vivo y el diseño expositivo: curando diálogos serenos entre obra visual y presencia espacial.',
    },
    image: '/images/gallery-space.jpg',
    alt: {
      en: 'Sunlit gallery room with framed ink works and stone plinths',
      es: 'Sala de galería iluminada por el sol con obras en tinta enmarcadas y pedestales de piedra',
    },
    portrait: false,
  },
] satisfies ReadonlyArray<typeof WorkItemSchema.Encoded>;

const RAW_ARCHIVE = [
  {
    id: 'ex-01',
    year: '2026',
    title: {
      en: 'Gallery Practice & Curatorial Coordination',
      es: 'Práctica en Galería y Coordinación Curatorial',
    },
    role: {
      en: 'Art Gallery · [Gallery Name]',
      es: 'Galería de Arte · [Nombre de la Galería]',
    },
    venue: '[City]',
  },
  {
    id: 'ex-02',
    year: '2025',
    title: {
      en: 'Choreographies of Paper & Stone',
      es: 'Coreografías de Papel y Piedra',
    },
    role: {
      en: 'Exhibition & Live Activation · [Venue]',
      es: 'Exposición y Activación en Vivo · [Espacio]',
    },
    venue: '[City]',
  },
  {
    id: 'ex-03',
    year: '2024',
    title: {
      en: 'Contemporary Repertoire & Solo Commissions',
      es: 'Repertorio Contemporáneo y Encargos Solistas',
    },
    role: {
      en: 'Performance · [Company / Festival]',
      es: 'Interpretación · [Compañía / Festival]',
    },
    venue: '[City]',
  },
] satisfies ReadonlyArray<typeof ExhibitionItemSchema.Encoded>;

/** Content is decoded once at startup: a typo or missing translation fails loudly. */
export const PORTFOLIO_WORKS: ReadonlyArray<WorkItem> = Schema.decodeSync(
  Schema.Array(WorkItemSchema),
)(RAW_WORKS);

export const GALLERY_ARCHIVE: ReadonlyArray<ExhibitionItem> = Schema.decodeSync(
  Schema.Array(ExhibitionItemSchema),
)(RAW_ARCHIVE);

export interface UiCopy {
  /** Document head: `<title>`, meta description and Open Graph text. */
  readonly meta: {
    readonly title: string;
    readonly description: string;
    readonly ogTitle: string;
    readonly ogDescription: string;
    /** Open Graph locale, e.g. `en_US`. */
    readonly ogLocale: string;
  };
  readonly skipToContent: string;
  readonly menuLabel: string;
  readonly closeLabel: string;
  readonly themeGallery: string;
  readonly themeStage: string;
  readonly a11y: {
    readonly home: string;
    readonly primaryNav: string;
    readonly siteNav: string;
    readonly switchLanguage: string;
    readonly switchTheme: string;
    readonly filterWorks: string;
    readonly inspect: string;
    readonly lightbox: string;
  };
  readonly lightbox: { readonly prev: string; readonly next: string };
  readonly footer: { readonly tagline: string; readonly top: string };
  /** The page for any path that is not a language page (HTTP 404). */
  readonly notFound: {
    readonly title: string;
    readonly heading: string;
    readonly text: string;
    readonly home: string;
  };
  readonly nav: ReadonlyArray<{
    readonly index: string;
    readonly id: string;
    readonly label: string;
  }>;
  readonly hero: {
    readonly eyebrow: string;
    readonly subtitle: string;
    readonly links: ReadonlyArray<{ readonly href: string; readonly label: string }>;
    readonly plateCaption: string;
  };
  readonly sections: {
    readonly movement: { readonly index: string; readonly title: string; readonly intro: string };
    readonly studio: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly quote: string;
      readonly body: string;
      readonly cta: string;
    };
    readonly gallery: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly body: string;
    };
    readonly about: {
      readonly index: string;
      readonly title: string;
      readonly quote: string;
      readonly bio: string;
      readonly practices: ReadonlyArray<{
        readonly label: string;
        readonly title: string;
        readonly text: string;
      }>;
    };
    readonly contact: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly directLabel: string;
      readonly nameLabel: string;
      readonly emailLabel: string;
      readonly categoryLabel: string;
      readonly messageLabel: string;
      readonly submitLabel: string;
      readonly sendingLabel: string;
      readonly honeypotLabel: string;
      readonly categories: Readonly<Record<InquiryCategory, string>>;
      readonly success: (referenceId: string) => string;
      readonly errors: {
        readonly name: string;
        readonly email: string;
        readonly message: string;
        readonly network: string;
        readonly timeout: string;
        readonly rejected: string;
        readonly rateLimited: string;
      };
    };
  };
  readonly filters: Readonly<
    Record<'all' | 'ballet' | 'contemporary' | 'visual' | 'gallery', string>
  >;
}

export const UI_COPY: Readonly<Record<Locale, UiCopy>> = {
  en: {
    meta: {
      title: 'María de la O (La O) — Ballet, Contemporary Dance & Visual Art',
      description:
        'Portfolio of María de la O (La O) — professional ballet and contemporary dancer, visual artist, and art gallery collaborator.',
      ogTitle: 'María de la O (La O)',
      ogDescription: 'Ballet & contemporary dancer, visual artist, and art gallery collaborator.',
      ogLocale: 'en_US',
    },
    skipToContent: 'Skip to content',
    menuLabel: 'Menu',
    closeLabel: 'Close',
    themeGallery: 'Gallery',
    themeStage: 'Stage',
    a11y: {
      home: 'Home',
      primaryNav: 'Primary navigation',
      siteNav: 'Site navigation',
      switchLanguage: 'Cambiar a español',
      switchTheme: 'Switch between Gallery (light) and Stage (dark) theme',
      filterWorks: 'Filter works by discipline',
      inspect: 'View larger',
      lightbox: 'Artwork viewer',
    },
    lightbox: { prev: '← Prev', next: 'Next →' },
    footer: { tagline: 'Ballet · Contemporary Dance · Visual Art · Art Gallery', top: 'Top ↑' },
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
  },
  es: {
    meta: {
      title: 'María de la O (La O) — Ballet, danza contemporánea y artes visuales',
      description:
        'Portafolio de María de la O (La O) — bailarina profesional de ballet y danza contemporánea, artista visual y colaboradora de galerías de arte.',
      ogTitle: 'María de la O (La O)',
      ogDescription:
        'Bailarina de ballet y danza contemporánea, artista visual y colaboradora de galerías de arte.',
      ogLocale: 'es_ES',
    },
    skipToContent: 'Saltar al contenido',
    menuLabel: 'Menú',
    closeLabel: 'Cerrar',
    themeGallery: 'Galería',
    themeStage: 'Escena',
    a11y: {
      home: 'Inicio',
      primaryNav: 'Navegación principal',
      siteNav: 'Navegación del sitio',
      switchLanguage: 'Switch to English',
      switchTheme: 'Cambiar entre el tema Galería (claro) y Escena (oscuro)',
      filterWorks: 'Filtrar obras por disciplina',
      inspect: 'Ver en grande',
      lightbox: 'Visor de obras',
    },
    lightbox: { prev: '← Anterior', next: 'Siguiente →' },
    footer: {
      tagline: 'Ballet · Danza Contemporánea · Arte Visual · Galería de Arte',
      top: 'Arriba ↑',
    },
    notFound: {
      title: 'Página no encontrada — María de la O (La O)',
      heading: 'Página no encontrada',
      text: 'Esta página no existe o se ha movido.',
      home: 'Volver al portafolio →',
    },
    nav: [
      { index: '01', id: 'home', label: 'Inicio' },
      { index: '02', id: 'movement', label: 'Movimiento' },
      { index: '03', id: 'studio', label: 'Obra Visual' },
      { index: '04', id: 'gallery', label: 'Galería' },
      { index: '05', id: 'about', label: 'La O' },
      { index: '06', id: 'contact', label: 'Contacto' },
    ],
    hero: {
      eyebrow: 'María de la O · Conocida como La O',
      subtitle:
        'Bailarina profesional de ballet y danza contemporánea, artista visual y colaboradora en galería de arte: creando en el umbral entre la coreografía, el lino crudo y el espacio expositivo.',
      links: [
        { href: '#movement', label: 'Escena y Movimiento →' },
        { href: '#studio', label: 'Obra Visual →' },
        { href: '#gallery', label: 'Práctica en Galería →' },
        { href: '#contact', label: 'Contacto →' },
      ],
      plateCaption: 'Lámina 01 · Estudio de Movimiento y Luz',
    },
    sections: {
      movement: {
        index: '02 / Repertorio y Obras',
        title: 'Archivo de Movimiento y Obra',
        intro:
          'Filtra entre ballet clásico, danza contemporánea, obra visual y proyectos de galería. Selecciona cualquier lámina para verla a pantalla completa.',
      },
      studio: {
        index: '03 / Práctica de Estudio',
        title: 'El Gesto Traducido a la Superficie',
        intro:
          'Fuera de la sala de ensayo, el movimiento se vuelve huella física: yeso mineral, carbón y tinta sobre lino sin imprimar.',
        quote: '«Cada pincelada conserva el tempo de un adagio o la suspensión exacta de un giro.»',
        body: 'Trabajando directamente sobre el suelo con lino belga crudo, pigmentos minerales y carbón, La O traduce partituras coreográficas en obra plástica.',
        cta: 'Ver el lienzo →',
      },
      gallery: {
        index: '04 / Práctica en Galería de Arte',
        title: 'Curando el Espacio y la Presencia',
        intro:
          'Su labor en galería de arte transforma la manera en que La O lee la arquitectura, las líneas de visión y el silencio.',
        body: 'Selección de créditos en galería, exposiciones y escena.',
      },
      about: {
        index: '05 / María de la O (La O)',
        title: 'Entre el Escenario y la Galería',
        quote:
          '«La danza es dibujar en el tiempo; pintar y curar es coreografía suspendida en el espacio.»',
        bio: 'María de la O —conocida artísticamente como La O— une el rigor del ballet clásico con el lenguaje contemporáneo, la creación plástica y el trabajo curatorial en galería. [Añade aquí su biografía completa, formación y ciudad actual.]',
        practices: [
          {
            label: 'Disciplina 01',
            title: 'Ballet y Danza Contemporánea',
            text: 'Precisión clásica combinada con improvisación contemporánea, creación solista y piezas site-specific.',
          },
          {
            label: 'Disciplina 02',
            title: 'Arte Visual',
            text: 'Estudios táctiles sobre lino crudo y papel de archivo explorando línea, gravedad y ritmo corporal.',
          },
          {
            label: 'Disciplina 03',
            title: 'Galería de Arte',
            text: 'Coordinación de exposiciones, diálogo con coleccionistas y curaduría espacial.',
          },
        ],
      },
      contact: {
        index: '06 / Consultas y Colaboraciones',
        title: 'Iniciar una Conversación',
        intro:
          'Para funciones escénicas, encargos coreográficos, visitas de estudio o colaboraciones con galerías.',
        directLabel: 'O escribe directamente',
        nameLabel: 'Tu Nombre',
        emailLabel: 'Correo Electrónico',
        categoryLabel: 'Tipo de Consulta',
        messageLabel: 'Proyecto o Mensaje',
        submitLabel: 'Enviar Consulta →',
        sendingLabel: 'Enviando…',
        honeypotLabel: 'Deja este campo vacío',
        categories: {
          performance: 'Función / Escenario',
          commission: 'Encargo de Obra Visual',
          gallery: 'Galería y Curaduría',
          press: 'Prensa y Residencias',
        },
        success: (referenceId) =>
          `Gracias: hemos recibido tu consulta (referencia ${referenceId}).`,
        errors: {
          name: 'Introduce tu nombre (al menos 2 caracteres).',
          email: 'Introduce un correo electrónico válido.',
          message: 'Escribe un mensaje de al menos 10 caracteres.',
          network: 'No se pudo enviar el mensaje. Revisa tu conexión o escribe por correo.',
          timeout: 'El servidor tardó demasiado en responder. Inténtalo de nuevo.',
          rejected: 'Algo ha fallado por nuestra parte. Inténtalo de nuevo o escribe por correo.',
          rateLimited: 'Demasiados mensajes en poco tiempo. Inténtalo un poco más tarde.',
        },
      },
    },
    filters: {
      all: 'Todo',
      ballet: 'Ballet',
      contemporary: 'Contemporáneo',
      visual: 'Arte Visual',
      gallery: 'Galería',
    },
  },
};
