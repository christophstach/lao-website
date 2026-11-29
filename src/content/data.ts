/**
 * Site content — the single place to edit text, credits and works.
 * Everything here is validated at startup against `./schema.ts` (Effect Schema),
 * so a typo in a year or a missing translation fails loudly in development.
 *
 * NOTE: Credits, venues and works below are placeholder copy written for the
 * initial build. Replace them with María's real CV before launch.
 */
export const rawContent: unknown = {
  profile: {
    firstName: "María",
    particle: "de la",
    lastName: "O",
    nickname: "La O",
    roles: [
      { en: "Ballet dancer", es: "Bailarina clásica" },
      { en: "Contemporary dancer", es: "Bailarina contemporánea" },
      { en: "Visual artist", es: "Artista visual" },
    ],
    base: { en: "Based in Berlin & Seville", es: "Entre Berlín y Sevilla" },
    email: "hello@lao.studio",
    instagram: "la.o.dance",
    statement: {
      en: "I paint the way I dance — with the whole body, in one breath, leaving a trace of the movement rather than a picture of it.",
      es: "Pinto como bailo: con todo el cuerpo, en una sola respiración, dejando la huella del movimiento y no su retrato.",
    },
    bio: [
      {
        en: "María de la O — “La O” to everyone who has ever shared a studio with her — is a dancer trained in classical ballet who found her second language in contemporary dance. Her work moves between the discipline of the barre and the freedom of the floor.",
        es: "María de la O —“La O” para quien haya compartido estudio con ella— es una bailarina de formación clásica que encontró en la danza contemporánea su segunda lengua. Su trabajo se mueve entre la disciplina de la barra y la libertad del suelo.",
      },
      {
        en: "Alongside the stage she keeps a painting practice: large gestural works on paper and canvas, made with pigment, charcoal and rosin, often traced directly by the body in motion.",
        es: "Junto al escenario mantiene una práctica pictórica: grandes obras gestuales sobre papel y lienzo, hechas con pigmento, carbón y resina, trazadas a menudo directamente por el cuerpo en movimiento.",
      },
      {
        en: "She also works at a contemporary art gallery, where she accompanies artists, collectors and visitors — a daily conversation with art that feeds both of her practices.",
        es: "Además trabaja en una galería de arte contemporáneo, donde acompaña a artistas, coleccionistas y visitantes: una conversación diaria con el arte que alimenta sus dos prácticas.",
      },
    ],
    gallery: {
      name: "Galería Contemporánea",
      city: "Berlin",
      role: { en: "Gallery associate", es: "Asociada de galería" },
      description: {
        en: "At the gallery María works on exhibitions, artist relations and visitor programmes — including movement-led tours where the body becomes a way of looking at art.",
        es: "En la galería María trabaja en exposiciones, relación con artistas y programas para el público, incluidas visitas guiadas desde el movimiento, donde el cuerpo se convierte en una manera de mirar el arte.",
      },
    },
  },

  performances: [
    {
      year: 2026,
      title: "Umbral",
      choreographer: "Collective creation",
      company: "Compañía La O",
      venue: "Sophiensæle, Berlin",
      role: { en: "Choreographer & performer", es: "Coreógrafa e intérprete" },
      discipline: "contemporary",
    },
    {
      year: 2025,
      title: "Giselle",
      choreographer: "after Jean Coralli & Jules Perrot",
      company: "Ballet de Cámara",
      venue: "Teatro de la Maestranza, Seville",
      role: { en: "Myrtha, Queen of the Wilis", es: "Myrtha, reina de las Willis" },
      discipline: "ballet",
    },
    {
      year: 2025,
      title: "Peso / Weight",
      choreographer: "Lucía Ferrer",
      company: "Danza Sur",
      venue: "Mercat de les Flors, Barcelona",
      role: { en: "Soloist", es: "Solista" },
      discipline: "contemporary",
    },
    {
      year: 2024,
      title: "Trace",
      choreographer: "María de la O",
      company: "Solo",
      venue: "Galería Contemporánea, Berlin",
      role: { en: "Live painting performance", es: "Performance de pintura en vivo" },
      discipline: "performance",
    },
    {
      year: 2024,
      title: "Swan Lake",
      choreographer: "after Marius Petipa & Lev Ivanov",
      company: "Ballet de Cámara",
      venue: "Gran Teatro, Córdoba",
      role: { en: "Pas de trois", es: "Pas de trois" },
      discipline: "ballet",
    },
    {
      year: 2023,
      title: "Respira",
      choreographer: "Andrés Molina",
      company: "Danza Sur",
      venue: "Teatros del Canal, Madrid",
      role: { en: "Ensemble", es: "Elenco" },
      discipline: "contemporary",
    },
    {
      year: 2022,
      title: "The Nutcracker",
      choreographer: "after Lev Ivanov",
      company: "Ballet de Cámara",
      venue: "Teatro Cervantes, Málaga",
      role: { en: "Snow Queen", es: "Reina de las Nieves" },
      discipline: "ballet",
    },
  ],

  artworks: [
    {
      slug: "port-de-bras-i",
      title: { en: "Port de bras I", es: "Port de bras I" },
      year: 2026,
      series: "Port de bras",
      medium: { en: "Charcoal and rosin on paper", es: "Carbón y resina sobre papel" },
      dimensions: "150 × 110 cm",
      seed: 11,
      style: "gesture",
      available: true,
    },
    {
      slug: "fouette",
      title: { en: "Fouetté (32)", es: "Fouetté (32)" },
      year: 2026,
      series: "Giros",
      medium: { en: "Ink on canvas", es: "Tinta sobre lienzo" },
      dimensions: "120 × 120 cm",
      seed: 32,
      style: "orbit",
      available: false,
    },
    {
      slug: "sevilla-noon",
      title: { en: "Seville, noon", es: "Sevilla, mediodía" },
      year: 2025,
      series: "Campos",
      medium: { en: "Oil on linen", es: "Óleo sobre lino" },
      dimensions: "140 × 100 cm",
      seed: 7,
      style: "field",
      available: true,
    },
    {
      slug: "en-pointe",
      title: { en: "En pointe", es: "En pointe" },
      year: 2025,
      series: "Huellas",
      medium: {
        en: "Pigment traced by pointe shoes",
        es: "Pigmento trazado con zapatillas de punta",
      },
      dimensions: "200 × 150 cm",
      seed: 4,
      style: "pointe",
      available: false,
    },
    {
      slug: "port-de-bras-ii",
      title: { en: "Port de bras II", es: "Port de bras II" },
      year: 2025,
      series: "Port de bras",
      medium: { en: "Charcoal on paper", es: "Carbón sobre papel" },
      dimensions: "150 × 110 cm",
      seed: 23,
      style: "gesture",
      available: true,
    },
    {
      slug: "chaine",
      title: { en: "Chaîné", es: "Chaîné" },
      year: 2024,
      series: "Giros",
      medium: { en: "Ink and gouache on paper", es: "Tinta y gouache sobre papel" },
      dimensions: "70 × 70 cm",
      seed: 58,
      style: "orbit",
      available: true,
    },
    {
      slug: "berlin-dusk",
      title: { en: "Berlin, dusk", es: "Berlín, anochecer" },
      year: 2024,
      series: "Campos",
      medium: { en: "Oil on linen", es: "Óleo sobre lino" },
      dimensions: "140 × 100 cm",
      seed: 91,
      style: "field",
      available: false,
    },
    {
      slug: "adagio",
      title: { en: "Adagio", es: "Adagio" },
      year: 2024,
      series: "Huellas",
      medium: { en: "Pigment on raw canvas", es: "Pigmento sobre lienzo crudo" },
      dimensions: "180 × 130 cm",
      seed: 17,
      style: "pointe",
      available: true,
    },
  ],

  exhibitions: [
    {
      period: "2026",
      title: { en: "Bodies of Work — group show", es: "Bodies of Work — colectiva" },
      note: {
        en: "Co-curated movement programme and opening performance.",
        es: "Co-comisariado del programa de movimiento y performance inaugural.",
      },
    },
    {
      period: "2025",
      title: { en: "Trace — solo presentation", es: "Trace — presentación individual" },
      note: {
        en: "Paintings made live during a 3-hour durational performance.",
        es: "Pinturas creadas en directo durante una performance de 3 horas.",
      },
    },
    {
      period: "2024",
      title: { en: "Slow Looking — tours", es: "Mirar despacio — visitas" },
      note: {
        en: "Monthly movement-led tours through the gallery's exhibitions.",
        es: "Visitas mensuales desde el movimiento por las exposiciones de la galería.",
      },
    },
  ],

  training: [
    {
      period: "2014 — 2020",
      title: {
        en: "Professional Degree in Classical Ballet",
        es: "Grado Profesional de Danza Clásica",
      },
      place: "Conservatorio Profesional de Danza, Seville",
    },
    {
      period: "2020 — 2022",
      title: { en: "BA Contemporary Dance", es: "Grado en Danza Contemporánea" },
      place: "Berlin",
    },
    {
      period: "2023",
      title: { en: "Residency — movement & drawing", es: "Residencia — movimiento y dibujo" },
      place: "Lisbon",
    },
  ],

  press: [
    {
      quote: {
        en: "She dances as if drawing in the air — every line finished, every line still breathing.",
        es: "Baila como si dibujara en el aire: cada línea terminada, cada línea todavía respirando.",
      },
      source: "Dance review",
    },
    {
      quote: {
        en: "Her canvases hold the memory of a body that has just left the room.",
        es: "Sus lienzos guardan la memoria de un cuerpo que acaba de salir de la sala.",
      },
      source: "Art press",
    },
  ],
};
