/** Conserva la puntuacion y los literales bidi de Intl; solo los digitos se vuelven ruedas. */
export function numberParts(formatter, value) {
  const resolved = formatter.resolvedOptions();
  const digits = new Intl.NumberFormat(resolved.locale, {
    useGrouping: false,
    numberingSystem: resolved.numberingSystem,
  });
  const glyphs = Array.from({ length: 10 }, (_, digit) => digits.format(digit));
  const parts = formatter.formatToParts(value);
  const integerLength = parts
    .filter((part) => part.type === 'integer')
    .reduce((length, part) => length + Array.from(part.value).length, 0);

  let integer = integerLength;
  let fraction = 0;
  const occurrences = {};

  return parts.flatMap((part) => {
    if (part.type === 'integer' || part.type === 'fraction') {
      return Array.from(part.value).map((text) => {
        const digit = glyphs.indexOf(text);
        const key = part.type === 'integer' ? `integer:${integer--}` : `fraction:${fraction++}`;
        return { key, text, ...(digit < 0 ? {} : { digit, glyphs }) };
      });
    }
    const occurrence = occurrences[part.type] ?? 0;
    occurrences[part.type] = occurrence + 1;
    return [{ key: `${part.type}:${occurrence}`, text: part.value }];
  });
}

/** Elige el siguiente digito que coincide sin reiniciar una posicion fraccionaria interrumpida. */
export function rollingTarget(current, digit, direction) {
  const cycle = Math.floor(current / 10) * 10;
  let target = cycle + digit;
  if (direction >= 0 && target < current - 1e-7) target += 10;
  if (direction < 0 && target > current + 1e-7) target -= 10;
  return target;
}

export function mixNumber(from, to, progress) {
  if (progress >= 1) return to;
  if (progress <= 0) return from;
  return Math.sign(from) === Math.sign(to)
    ? from + (to - from) * progress
    : from * (1 - progress) + to * progress;
}
