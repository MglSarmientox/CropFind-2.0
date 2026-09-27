/** Una particion rectangular completa. Coordenadas y medidas en celdas enteras. */

export const bentoTemplates = ['Editorial', 'Dashboard', 'Gallery', 'Showcase'];

const defaults = [
  'Make room for ideas',
  'In progress',
  'A little perspective',
  'Things worth keeping',
  'Next chapter',
  'Stay curious',
].map((label, i) => ({ id: `tile-${i + 1}`, label }));

export function validateBento(layout) {
  if (
    ![layout.columns, layout.rows].every((n) => Number.isInteger(n) && n >= 2 && n <= 8) ||
    !Number.isSafeInteger(layout.seed)
  ) {
    return 'Usa entre 2 y 8 filas y columnas enteras, con una semilla entera.';
  }

  const cells = new Set();
  const ids = new Set();

  for (const tile of layout.tiles) {
    if (!tile.id || ids.has(tile.id) || typeof tile.label !== 'string') {
      return 'Cada cuadro necesita una identidad unica y un texto.';
    }
    ids.add(tile.id);
    if (
      ![tile.x, tile.y, tile.width, tile.height].every(Number.isInteger) ||
      tile.x < 0 ||
      tile.y < 0 ||
      tile.width < 1 ||
      tile.height < 1 ||
      tile.x + tile.width > layout.columns ||
      tile.y + tile.height > layout.rows
    ) {
      return 'Los cuadros deben quedar dentro de la grilla y ocupar al menos una celda.';
    }
    for (let y = tile.y; y < tile.y + tile.height; y++) {
      for (let x = tile.x; x < tile.x + tile.width; x++) {
        const cell = `${x},${y}`;
        if (cells.has(cell)) return 'Los cuadros no pueden superponerse.';
        cells.add(cell);
      }
    }
  }

  return cells.size === layout.columns * layout.rows
    ? null
    : 'Los cuadros deben cubrir toda la grilla.';
}

function random(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function generateBento(columns = 6, rows = 4, seed = 17, content = defaults, template = 'Editorial') {
  if (
    ![columns, rows].every((n) => Number.isInteger(n) && n >= 2 && n <= 8) ||
    !Number.isSafeInteger(seed)
  ) {
    throw new Error('Usa entre 2 y 8 filas y columnas enteras.');
  }
  if (!content.length || content.length > columns * rows) {
    throw new Error('Esta grilla no alcanza para todos los cuadros. Amplia sus dimensiones.');
  }

  const next = random(seed + bentoTemplates.indexOf(template) * 7919);
  const rectangles = [{ x: 0, y: 0, width: columns, height: rows }];

  while (rectangles.length < content.length) {
    const candidates = rectangles
      .map((tile, index) => ({
        tile,
        index,
        score: tile.width * tile.height * (template === 'Gallery' ? 1 : 0.65 + next() * 0.7),
      }))
      .filter(({ tile }) => tile.width > 1 || tile.height > 1)
      .sort((a, b) => b.score - a.score);

    const { tile, index } = candidates[0];
    const vertical =
      tile.height === 1 ||
      (tile.width > 1 &&
        (template === 'Dashboard'
          ? tile.width >= tile.height
          : next() < tile.width / (tile.width + tile.height)));
    const length = vertical ? tile.width : tile.height;
    const cut = template === 'Gallery' ? Math.floor(length / 2) : 1 + Math.floor(next() * (length - 1));

    rectangles.splice(
      index,
      1,
      ...(vertical
        ? [
            { ...tile, width: cut },
            { ...tile, x: tile.x + cut, width: tile.width - cut },
          ]
        : [
            { ...tile, height: cut },
            { ...tile, y: tile.y + cut, height: tile.height - cut },
          ]),
    );
  }

  rectangles.sort((a, b) => a.y - b.y || a.x - b.x);

  const layout = {
    columns,
    rows,
    seed,
    tiles: rectangles.map((tile, i) => ({
      ...tile,
      id: content[i].id,
      label: content[i].label,
    })),
  };

  const error = validateBento(layout);
  if (error) throw new Error(error);
  return layout;
}

export function swapBentoTiles(layout, first, second) {
  const a = layout.tiles.find((t) => t.id === first);
  const b = layout.tiles.find((t) => t.id === second);
  if (!a || !b) return layout;
  return {
    ...layout,
    tiles: layout.tiles.map((t) =>
      t === a ? { ...t, id: b.id, label: b.label } : t === b ? { ...t, id: a.id, label: a.label } : t,
    ),
  };
}

/** Borde cubico canonico. El recorrido inverso reutiliza los mismos controles. */
export function bentoEdge(x1, y1, x2, y2, seed, outer) {
  if (x1 > x2 || y1 > y2) {
    const points = bentoEdge(x2, y2, x1, y1, seed, outer);
    return [points[3], points[2], points[1], points[0]];
  }
  const dx = x2 - x1;
  const dy = y2 - y1;
  const amplitude = outer
    ? 0
    : (random(seed + x1 * 73856093 + y1 * 19349663 + (dx ? 83492791 : 0))() - 0.5) * 0.42;
  return [
    [x1, y1],
    [x1 + dx / 3 + dy * amplitude, y1 + dy / 3 + dx * amplitude],
    [x1 + (dx * 2) / 3 + dy * amplitude, y1 + (dy * 2) / 3 + dx * amplitude],
    [x2, y2],
  ];
}

export function bentoTilePath(tile, layout) {
  const { x, y, width: w, height: h } = tile;
  let path = `M ${x} ${y}`;

  const append = (a, b, c, d) => {
    const p = bentoEdge(
      a,
      b,
      c,
      d,
      layout.seed,
      (a === c && (a === 0 || a === layout.columns)) ||
        (b === d && (b === 0 || b === layout.rows)),
    );
    path += ` C ${p[1].join(' ')} ${p[2].join(' ')} ${p[3].join(' ')}`;
  };

  for (let i = 0; i < w; i++) append(x + i, y, x + i + 1, y);
  for (let i = 0; i < h; i++) append(x + w, y + i, x + w, y + i + 1);
  for (let i = w; i > 0; i--) append(x + i, y + h, x + i - 1, y + h);
  for (let i = h; i > 0; i--) append(x, y + i, x, y + i - 1);

  return path + ' Z';
}
