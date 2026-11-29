import type { UiCopy } from './types';

export const es: UiCopy = {
  meta: {
    title: 'María de la O (La O) — Ballet, danza contemporánea y artes visuales',
    description:
      'Portafolio de María de la O (La O) — bailarina profesional de ballet y danza contemporánea, artista visual y colaboradora de galerías de arte.',
    ogTitle: 'María de la O (La O)',
    ogDescription:
      'Bailarina de ballet y danza contemporánea, artista visual y colaboradora de galerías de arte.',
    ogLocale: 'es_ES',
    ogImageAlt:
      'Seda en movimiento proyectando una sombra escultórica sobre un muro de piedra cálida',
    jobTitles: [
      'Bailarina de ballet',
      'Bailarina de danza contemporánea',
      'Artista visual',
      'Colaboradora de galería de arte',
    ],
  },
  skipToContent: 'Saltar al contenido',
  menuLabel: 'Menú',
  closeLabel: 'Cerrar',
  a11y: {
    home: 'Inicio',
    primaryNav: 'Navegación principal',
    siteNav: 'Navegación del sitio',
    language: 'Idioma',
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
  renderError: 'Algo ha fallado. Vuelve a cargar la página.',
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
      success: (referenceId) => `Gracias: hemos recibido tu consulta (referencia ${referenceId}).`,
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
};
