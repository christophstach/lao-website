import type { ExhibitionItem, Locale, WorkItem } from './schemas';

export const PORTFOLIO_WORKS: readonly WorkItem[] = [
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
    portrait: false,
  },
];

export const GALLERY_ARCHIVE: readonly ExhibitionItem[] = [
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
];

export interface UiCopy {
  readonly skipToContent: string;
  readonly menuLabel: string;
  readonly closeLabel: string;
  readonly themeGallery: string;
  readonly themeStage: string;
  readonly nav: ReadonlyArray<{ readonly index: string; readonly id: string; readonly label: string }>;
  readonly hero: {
    readonly eyebrow: string;
    readonly subtitle: string;
    readonly links: ReadonlyArray<{ readonly href: string; readonly label: string }>;
    readonly plateCaption: string;
  };
  readonly sections: {
    readonly movement: { readonly index: string; readonly title: string; readonly intro: string };
    readonly studio: { readonly index: string; readonly title: string; readonly intro: string };
    readonly gallery: { readonly index: string; readonly title: string; readonly intro: string; readonly body: string };
    readonly about: {
      readonly index: string;
      readonly title: string;
      readonly quote: string;
      readonly bio: string;
      readonly practices: ReadonlyArray<{ readonly label: string; readonly title: string; readonly text: string }>;
    };
    readonly contact: {
      readonly index: string;
      readonly title: string;
      readonly intro: string;
      readonly note: string;
      readonly nameLabel: string;
      readonly emailLabel: string;
      readonly categoryLabel: string;
      readonly messageLabel: string;
      readonly submitLabel: string;
      readonly categories: Readonly<Record<'performance' | 'commission' | 'gallery' | 'press', string>>;
    };
  };
  readonly filters: Readonly<Record<'all' | 'ballet' | 'contemporary' | 'visual' | 'gallery', string>>;
}

export const UI_COPY: Readonly<Record<Locale, UiCopy>> = {
  en: {
    skipToContent: 'Skip to content',
    menuLabel: 'Menu',
    closeLabel: 'Close',
    themeGallery: 'Gallery',
    themeStage: 'Stage',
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
      },
      gallery: {
        index: '04 / Art Gallery Practice',
        title: 'Curating Space & Presence',
        intro:
          'Working inside an art gallery informs how La O reads architecture, sightlines, and silence—on stage and within the white cube.',
        body: 'Replace the bracketed archive entries below with María de la O’s exact gallery affiliation, exhibition dates, and performance credits.',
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
        note: 'Direct studio email: [hello@mariadelao.art] · Instagram: [@lao.art]',
        nameLabel: 'Your Name',
        emailLabel: 'Email Address',
        categoryLabel: 'Inquiry Type',
        messageLabel: 'Project or Message',
        submitLabel: 'Send Inquiry →',
        categories: {
          performance: 'Performance / Stage Booking',
          commission: 'Visual Art Commission',
          gallery: 'Art Gallery & Curatorial',
          press: 'Press & Residency',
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
    skipToContent: 'Saltar al contenido',
    menuLabel: 'Menú',
    closeLabel: 'Cerrar',
    themeGallery: 'Galería',
    themeStage: 'Escena',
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
      },
      gallery: {
        index: '04 / Práctica en Galería de Arte',
        title: 'Curando el Espacio y la Presencia',
        intro:
          'Su labor en galería de arte transforma la manera en que La O lee la arquitectura, las líneas de visión y el silencio.',
        body: 'Sustituye los campos entre corchetes por la galería actual, fechas de exposición y créditos exactos de María de la O.',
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
        note: 'Correo directo: [hello@mariadelao.art] · Instagram: [@lao.art]',
        nameLabel: 'Tu Nombre',
        emailLabel: 'Correo Electrónico',
        categoryLabel: 'Tipo de Consulta',
        messageLabel: 'Proyecto o Mensaje',
        submitLabel: 'Enviar Consulta →',
        categories: {
          performance: 'Función / Escenario',
          commission: 'Encargo de Obra Visual',
          gallery: 'Galería y Curaduría',
          press: 'Prensa y Residencias',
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
