import { Schema } from 'effect';

import {
  ExhibitionItemSchema,
  WorkItemSchema,
  type ExhibitionItem,
  type WorkItem,
} from '../shared/schemas';

/**
 * Contact details shown on the site. The Instagram handle is María's real
 * profile; the email address is still a placeholder.
 */
export const CONTACT = {
  email: 'hello@mariadelao.art',
  instagram: 'mariadelao.dc',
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
      ca: 'Arquitectura de la Quietud',
    },
    medium: {
      en: 'Classical Ballet · Solo Study',
      es: 'Ballet Clásico · Estudio Solista',
      ca: 'Ballet Clàssic · Estudi Solista',
    },
    description: {
      en: 'An inquiry into classical line, suspension, and breath—translating pointe geometry into sculptural shadow across bare space.',
      es: 'Una investigación sobre la línea clásica, la suspensión y la respiración: traduciendo la geometría de puntas en sombra escultórica.',
      ca: 'Una investigació sobre la línia clàssica, la suspensió i la respiració: traduint la geometria de puntes en ombra escultòrica.',
    },
    image: '/images/hero-movement.jpg',
    alt: {
      en: 'Flowing silk casting a sculptural shadow across a warm limestone wall',
      es: 'Seda en movimiento proyectando una sombra escultórica sobre un muro de piedra cálida',
      ca: 'Seda en moviment projectant una ombra escultòrica sobre un mur de pedra càlida',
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
      ca: 'Nocturn en Llum Diagonal',
    },
    medium: {
      en: 'Contemporary Dance · Stage Work',
      es: 'Danza Contemporánea · Obra Escénica',
      ca: 'Dansa Contemporània · Obra Escènica',
    },
    description: {
      en: 'Floorwork, weight transfer, and quiet velocity composed for sparse theatrical lighting and natural linen drapery.',
      es: 'Trabajo de suelo, transferencia de peso y velocidad serena compuestos para iluminación teatral minimalista y lino natural.',
      ca: 'Treball de terra, transferència de pes i velocitat serena compostos per a una il·luminació teatral minimalista i lli natural.',
    },
    image: '/images/stage-study.jpg',
    alt: {
      en: 'A single diagonal beam of stage light falling on draped linen on a dark floor',
      es: 'Un haz diagonal de luz escénica sobre lino drapeado en un suelo oscuro',
      ca: 'Un feix diagonal de llum escènica sobre lli drapejat en un terra fosc',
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
      ca: 'Traç Coreogràfic IV',
    },
    medium: {
      en: 'Mineral Plaster, Charcoal & Ink on Raw Linen',
      es: 'Yeso Mineral, Carbón y Tinta sobre Lino Crudo',
      ca: 'Guix Mineral, Carbó i Tinta sobre Lli Cru',
    },
    description: {
      en: 'Gestural canvases created from full-body movement notation—recording arc, friction, and rhythm directly onto unprimed Belgian linen.',
      es: 'Lienzos gestuales nacidos de la notación corporal: registrando arco, fricción y ritmo directamente sobre lino belga sin imprimar.',
      ca: 'Llenços gestuals nascuts de la notació corporal: registrant arc, fricció i ritme directament sobre lli belga sense imprimar.',
    },
    image: '/images/studio-canvas.jpg',
    alt: {
      en: 'Gestural mixed-media canvas in ochre, terracotta and black on raw linen',
      es: 'Lienzo gestual de técnica mixta en ocre, terracota y negro sobre lino crudo',
      ca: 'Llenç gestual de tècnica mixta en ocre, terracota i negre sobre lli cru',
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
      ca: 'Cos i Cub Blanc',
    },
    medium: {
      en: 'Gallery Curation & Spatial Programming',
      es: 'Curaduría de Galería y Programación Espacial',
      ca: 'Comissariat de Galeria i Programació Espacial',
    },
    description: {
      en: 'Bridging live movement and exhibition design—curating quiet dialogues between contemporary visual works and spatial presence.',
      es: 'Tendiendo puentes entre el movimiento vivo y el diseño expositivo: curando diálogos serenos entre obra visual y presencia espacial.',
      ca: 'Tendint ponts entre el moviment viu i el disseny expositiu: comissariant diàlegs serens entre obra visual i presència espacial.',
    },
    image: '/images/gallery-space.jpg',
    alt: {
      en: 'Sunlit gallery room with framed ink works and stone plinths',
      es: 'Sala de galería iluminada por el sol con obras en tinta enmarcadas y pedestales de piedra',
      ca: 'Sala de galeria il·luminada pel sol amb obres en tinta emmarcades i pedestals de pedra',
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
      ca: 'Pràctica en Galeria i Coordinació Curatorial',
    },
    role: {
      en: 'Art Gallery · [Gallery Name]',
      es: 'Galería de Arte · [Nombre de la Galería]',
      ca: "Galeria d'Art · [Nom de la Galeria]",
    },
    venue: '[City]',
  },
  {
    id: 'ex-02',
    year: '2025',
    title: {
      en: 'Choreographies of Paper & Stone',
      es: 'Coreografías de Papel y Piedra',
      ca: 'Coreografies de Paper i Pedra',
    },
    role: {
      en: 'Exhibition & Live Activation · [Venue]',
      es: 'Exposición y Activación en Vivo · [Espacio]',
      ca: 'Exposició i Activació en Directe · [Espai]',
    },
    venue: '[City]',
  },
  {
    id: 'ex-03',
    year: '2024',
    title: {
      en: 'Contemporary Repertoire & Solo Commissions',
      es: 'Repertorio Contemporáneo y Encargos Solistas',
      ca: 'Repertori Contemporani i Encàrrecs Solistes',
    },
    role: {
      en: 'Performance · [Company / Festival]',
      es: 'Interpretación · [Compañía / Festival]',
      ca: 'Interpretació · [Companyia / Festival]',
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
