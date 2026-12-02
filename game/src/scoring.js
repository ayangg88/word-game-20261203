export function scoreWord(tiles, chain, lastSecondCount = 0) {
  const nextChain = chain + 1;
  const multiplier = Math.max(1, nextChain);
  const base = tiles.length * tiles.length * 10;
  const goldBonus = tiles.filter(tile => tile.golden).length;
  const lastSecondBonus = lastSecondCount > 0;
  const multipliers = (lastSecondBonus ? 2 : 1) * (goldBonus ? 2 : 1);
  const points = Math.round(base * multiplier * multipliers);
  return { points, base, multiplier, goldBonus, lastSecondBonus, nextChain, multipliers };
}
export const crumblePenalty = (count = 1) => -15 * count;
