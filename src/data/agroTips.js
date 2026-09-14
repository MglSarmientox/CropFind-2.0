// Banco de datos y tips reales del agro para el saludo de bienvenida.
// Los datos provienen de cifras y prácticas ampliamente documentadas del
// sector agroindustrial y agroexportador (Colombia y el mundo).

export const agroTips = [
  {
    kind: 'dato',
    text: '¿Sabías que de una sola mazorca de cacao se obtienen entre 20 y 50 almendras, con las que se produce apenas poco más de una barra de chocolate?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que se necesitan casi 100 cerezas de café (cada una con 2 granos) para preparar una sola taza?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que Colombia es el tercer productor mundial de café, detrás de Brasil y Vietnam?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que un cafeto tarda entre 3 y 4 años en dar su primera cosecha después de la siembra?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que el aguacate Hass es una de las estrellas de la exportación agrícola colombiana, con Europa como principal mercado?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que Colombia es el segundo exportador de flores del mundo, después de los Países Bajos?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que una abeja obrera produce menos de una cucharadita de miel durante toda su vida?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que las abejas polinizan cerca del 75 % de los cultivos que alimentan al mundo?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que la uchuva colombiana es una de las más cotizadas en los mercados europeos por su calidad y calibre?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que la pitahaya amarilla colombiana se exporta como fruta premium, principalmente a Asia y Europa?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que el cacao colombiano se cosecha en dos temporadas al año: la cosecha principal y la "mitaca"?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que Colombia figura entre los mayores exportadores de banano del mundo, con Europa como principal destino?',
  },
  {
    kind: 'dato',
    text: '¿Sabías que la palma de aceite puede producir fruto durante más de 25 años gracias a los climas tropicales?',
  },
  {
    kind: 'tip',
    text: 'Consejo agronómico: mantén el pH del suelo entre 5,5 y 7,0. En suelos muy ácidos, el aluminio se vuelve tóxico y "bloquea" el fósforo para tus cultivos.',
  },
  {
    kind: 'tip',
    text: 'Tip de campo: riega temprano en la mañana para reducir la evaporación y prevenir enfermedades fungosas en tus cultivos.',
  },
  {
    kind: 'tip',
    text: 'Consejo: un suelo con 3-5 % de materia orgánica retiene mejor el agua y los nutrientes. El compost es tu mejor aliado.',
  },
  {
    kind: 'tip',
    text: 'Tip para exportar: la trazabilidad de cada lote (origen, fechas y condiciones) es requisito de entrada en casi todos los mercados internacionales.',
  },
  {
    kind: 'tip',
    text: '¿Sabías que certificaciones como GlobalG.A.P. u Orgánico USDA abren las puertas a cadenas de supermercados en Europa y Norteamérica?',
  },
  {
    kind: 'tip',
    text: 'Consejo poscosecha: cosechar en el punto óptimo de madurez puede evitar hasta un 30 % de pérdidas después de la cosecha.',
  },
  {
    kind: 'tip',
    text: 'Tip de negocio: publica precios claros y disponibilidad real de tus productos; los compradores prefieren responder a catálogos confiables.',
  },
];

export function randomAgroTip() {
  return agroTips[Math.floor(Math.random() * agroTips.length)];
}

export function timeGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Buenos días';
  if (h >= 12 && h < 18) return 'Buenas tardes';
  return 'Buenas noches';
}