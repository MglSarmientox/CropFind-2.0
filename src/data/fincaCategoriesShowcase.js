// ── Identidad sensorial y fotográfica por categoría de finca ────────────────
// Cada capítulo en el Mercado de Fincas tiene su atmósfera, relato de origen
// y collage de fotografías reales del campo colombiano.

export const FINCA_CATEGORY_SHOWCASE = [
  {
    id: 'Café',
    matchCategories: ['Café'],
    badge: 'Aroma de Cordillera',
    title: 'Fincas Cafeteras',
    headline: 'Tostado al alba, neblina de ladera y café que se huele desde la vereda',
    story:
      'En las montañas del Huila y Antioquia, las familias caficultoras cogen cada cereza roja en su punto exacto de madurez, despulpan el mismo día y secan al sol sobre marquesinas. Notas dulces de panela, caramelo y fruta madura nacen aquí antes de llegar a tu taza.',
    origin: 'Pitalito, Huila · 1.750 msnm',
    notes: ['Cosecha manual selectiva', 'Secado al sol en finca', 'Geisha, Castillo & Honey'],
    thumb:
      'https://images.unsplash.com/photo-1717459056562-5ed534cd997a?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1642613630414-1d9938f4fe02?auto=format&fit=crop&w=1000&q=80',
        alt: 'Manos campesinas recogiendo cerezas maduras de café en la mata',
        caption: 'Recolección manual grano a grano',
      },
      {
        src: 'https://images.unsplash.com/photo-1717459056562-5ed534cd997a?auto=format&fit=crop&w=800&q=80',
        alt: 'Rama cargada de cerezas de café madurando al sol',
        caption: 'Maduración lenta en altura',
      },
      {
        src: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80',
        alt: 'Granos de café tostados de aroma intenso',
        caption: 'Tostión y fragancia de origen',
      },
    ],
    theme: {
      panel: 'from-[#23120B] via-[#3A1E13] to-[#190D08]',
      border: 'border-amber-700/35',
      pill: 'border-amber-300/30 bg-amber-400/15 text-amber-200',
      accentText: 'text-amber-300',
      notePill: 'border-white/15 bg-white/10 text-amber-100',
      softLight: 'bg-amber-50/70 border-amber-200/70',
    },
  },
  {
    id: 'Cacao',
    matchCategories: ['Cacao'],
    badge: 'Fermento & Madera',
    title: 'Fincas Cacaoteras',
    headline: 'Mazorcas abiertas bajo sombra, fermento lento y aroma profundo de cacao',
    story:
      'Bajo árboles nativos del Valle del Cauca, el cacao se cosecha uno por uno, se fermenta en cajones escalonados de madera y se voltea al sol hasta despertar sus notas cálidas a fruto seco, flor y chocolate honesto.',
    origin: 'Tuluá, Valle del Cauca · Cacao Fino',
    notes: ['Cajones de madera escalonados', 'Secado en marquesina', 'Grano, nibs y manteca'],
    thumb:
      'https://images.unsplash.com/photo-1781453641037-8fda1ecdb2d1?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1781453640199-b37c09897dd0?auto=format&fit=crop&w=1000&q=80',
        alt: 'Trabajador del campo cosechando mazorcas de cacao maduro',
        caption: 'Cosecha directa bajo sombra',
      },
      {
        src: 'https://images.unsplash.com/photo-1781453641037-8fda1ecdb2d1?auto=format&fit=crop&w=800&q=80',
        alt: 'Granos de cacao fermentado secándose al sol en finca',
        caption: 'Secado artesanal en patio rural',
      },
      {
        src: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=800&q=80',
        alt: 'Cacao fino procesado con aroma intenso',
        caption: 'Derivados puros de cacao',
      },
    ],
    theme: {
      panel: 'from-[#26140D] via-[#452417] to-[#1D0F0A]',
      border: 'border-orange-700/35',
      pill: 'border-orange-300/30 bg-orange-400/15 text-orange-200',
      accentText: 'text-orange-300',
      notePill: 'border-white/15 bg-white/10 text-orange-100',
      softLight: 'bg-orange-50/60 border-orange-200/70',
    },
  },
  {
    id: 'Frutas',
    matchCategories: ['Frutas'],
    badge: 'Rocío de Montaña',
    title: 'Fincas Frutícolas',
    headline: 'Huertas caminadas al amanecer con frutos jugosos cortados en su punto exacto',
    story:
      'En laderas antioqueñas llenas de sol y neblina, cada mañana se recorren los surcos para escoger aguacate Hass, uchuva, pitahaya y maracuyá por calibre natural, conservando el frescor intacto del campo.',
    origin: 'Antioquia · Pisos térmicos andinos',
    notes: ['Corte temprano por calibre', 'Cosecha fresca semanal', 'Fruta tropical y andina'],
    thumb:
      'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1523741543316-beb7fc7023d8?auto=format&fit=crop&w=1000&q=80',
        alt: 'Cultivos verdes en laderas y valles agrícolas soleados',
        caption: 'Huertas de montaña abierta',
      },
      {
        src: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=800&q=80',
        alt: 'Canasta tejida con frutas frescas recién cosechadas',
        caption: 'Fruta vibrante de temporada',
      },
      {
        src: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
        alt: 'Parcelas agrícolas productivas bajo cielo despejado',
        caption: 'Suelos fértiles en producción',
      },
    ],
    theme: {
      panel: 'from-[#0D2818] via-[#194228] to-[#0B1E12]',
      border: 'border-emerald-700/35',
      pill: 'border-lime-300/30 bg-lime-400/15 text-lime-200',
      accentText: 'text-lime-300',
      notePill: 'border-white/15 bg-white/10 text-emerald-50',
      softLight: 'bg-emerald-50/60 border-emerald-200/70',
    },
  },
  {
    id: 'Hortalizas',
    matchCategories: ['Hortalizas'],
    badge: 'Tierra Negra & Rocío',
    title: 'Huertas y Hortalizas',
    headline: 'Del surco húmedo de la mañana directo a la cocina y la agroindustria',
    story:
      'Tomate chonto brillante, zanahorias, cebollas y vegetales cultivados en tierra negra del Valle del Cauca. Se lavan con agua limpia de finca y salen clasificados antes de que suba el calor del mediodía.',
    origin: 'Valle del Cauca · Labranza limpia',
    notes: ['Cosecha con rocío matutino', 'Selección por tamaño', 'Rotación sana de suelos'],
    thumb:
      'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&w=1000&q=80',
        alt: 'Hortalizas frescas recién cosechadas sobre tela de yute',
        caption: 'Recién sacadas del surco',
      },
      {
        src: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
        alt: 'Tomates frescos en rama con gotas de rocío',
        caption: 'Frescura y color natural',
      },
      {
        src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
        alt: 'Plantas verdes brotando en surcos de tierra negra',
        caption: 'Brotes en tierra fértil',
      },
    ],
    theme: {
      panel: 'from-[#0E2613] via-[#1B4521] to-[#0B1E0F]',
      border: 'border-lime-700/35',
      pill: 'border-lime-300/30 bg-lime-400/15 text-lime-200',
      accentText: 'text-lime-300',
      notePill: 'border-white/15 bg-white/10 text-lime-50',
      softLight: 'bg-lime-50/70 border-lime-200/70',
    },
  },
  {
    id: 'Lácteos',
    matchCategories: ['Lácteos'],
    badge: 'Pradera & Obrador',
    title: 'Hatos y Lácteos Rurales',
    headline: 'Ordeño al despuntar el alba, praderas verdes y quesos cortados a mano',
    story:
      'En la sabana boyacense la leche llega tibia al obrador desde el primer ordeño. Entre pasturas de altura y tradición campesina nacen quesos frescos, arequipes de cuchara de palo y lácteos con sabor a campo.',
    origin: 'Boyacá · Praderas de alta montaña',
    notes: ['Ganado en pradera abierta', 'Ordeño de madrugada', 'Quesería tradicional campesina'],
    thumb:
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1000&q=80',
        alt: 'Ganado bovino en pradera verde al atardecer',
        caption: 'Hatos criados en pradera',
      },
      {
        src: 'https://images.unsplash.com/photo-1780417865773-c2b9e4b9f7fd?auto=format&fit=crop&w=800&q=80',
        alt: 'Vacas pastando en potreros verdes rodeados de árboles',
        caption: 'Pastoreo limpio en sabana',
      },
      {
        src: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=800&q=80',
        alt: 'Quesos artesanales elaborados en finca campesina',
        caption: 'Quesos y sabor de antaño',
      },
    ],
    theme: {
      panel: 'from-[#10242B] via-[#1B3A44] to-[#0C1B20]',
      border: 'border-sky-700/35',
      pill: 'border-yellow-300/30 bg-yellow-400/15 text-yellow-200',
      accentText: 'text-yellow-300',
      notePill: 'border-white/15 bg-white/10 text-stone-100',
      softLight: 'bg-sky-50/60 border-sky-200/70',
    },
  },
  {
    id: 'Insumos',
    matchCategories: ['Insumos', 'Maquinaria'],
    badge: 'Tierra Sana & Oficio',
    title: 'Insumos Vivos y Maquinaria',
    headline: 'Bioabonos, semillas y herramientas hechas para el ritmo real de la finca',
    story:
      'Si el suelo está vivo, toda la cosecha florece. Productores agroecológicos y aliados de maquinaria comparten bioabonos, sustratos y equipos pensados para aliviar la jornada en el surco sin maltratar la tierra.',
    origin: 'Boyacá & Bogotá D.C. · Respaldo al productor',
    notes: ['Manejo agroecológico ICA', 'Bioabonos y semillas vivas', 'Equipos para el lote'],
    thumb:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=320&q=75',
    photos: [
      {
        src: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80',
        alt: 'Cultivos jóvenes creciendo en suelo oscuro rico en nutrientes',
        caption: 'Suelos vivos y fértiles',
      },
      {
        src: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
        alt: 'Campos agrícolas trabajados en franjas verdes y doradas',
        caption: 'Productividad en cada lote',
      },
      {
        src: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
        alt: 'Amanecer sobre extensos sembrados en el campo',
        caption: 'Jornadas desde el alba',
      },
    ],
    theme: {
      panel: 'from-[#1B2310] via-[#2F3B1A] to-[#151B0C]',
      border: 'border-agro-600/40',
      pill: 'border-lime-300/30 bg-lime-400/15 text-lime-200',
      accentText: 'text-lime-300',
      notePill: 'border-white/15 bg-white/10 text-stone-100',
      softLight: 'bg-agro-50/70 border-agro-200/70',
    },
  },
];

export const findShowcaseForCategory = (categoryName) =>
  FINCA_CATEGORY_SHOWCASE.find(
    (item) => item.id === categoryName || item.matchCategories.includes(categoryName),
  ) || null;
