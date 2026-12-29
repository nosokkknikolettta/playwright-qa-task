/** Converts "$1,200.50" or " 1200.50 " to a number. Throws instead of returning NaN. */
export function parsePrice(text: string): number {
  const match = text.replace(/,/g, '').match(/\d+(\.\d+)?/);
  if (!match) throw new Error(`Cannot parse price from "${text}"`);
  return Number(match[0]);
}

export function parseInteger(text: string): number {
  const match = text.match(/\d+/);
  if (!match) throw new Error(`Cannot parse integer from "${text}"`);
  return Number(match[0]);
}
