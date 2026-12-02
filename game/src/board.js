const LETTERS = 'eeeeeeeeaaaaaaaaiiiiiiinnnnnoooooorrrrrrttttttsssslllluuuudddggbbccmmppffhhvvwwyykjxqz';
let serial = 0;
function drawLetter(rng) { return LETTERS[Math.floor(rng() * LETTERS.length)].toUpperCase(); }
function makeTile(rng, now, golden = false) { return { id: ++serial, letter: golden ? '?' : drawLetter(rng), golden, born: now, selected: false }; }
export function createBoard(rng = Math.random, now = 0) { serial = 0; return Array.from({ length: 7 }, () => []); }
export function spawnRow(columns, rng, now, options = {}) {
  for (let i = 0; i < 7; i++) {
    const chance = options.goldenChance ?? 0.025;
    columns[i].push(makeTile(rng, now, rng() < chance));
  }
  return columns.some(column => column.length >= 8);
}
export function ageBand(tile, now) { const age = now - tile.born; return age >= 8 ? 'hot' : age >= 5 ? 'warm' : 'cool'; }
export function fuseSeconds(tile, now) { return Math.max(0, 12 - (now - tile.born)); }
export function crumbleExpired(columns, now) {
  const lost = [];
  columns.forEach((column, c) => {
    for (let r = column.length - 1; r >= 0; r--) if (now - column[r].born >= 12) lost.push({ column: c, row: r, tile: column[r] });
  });
  for (const item of lost) columns[item.column].splice(item.row, 1);
  return lost;
}
export function removeTiles(columns, tiles) {
  for (const tile of tiles) for (const column of columns) { const at = column.findIndex(item => item.id === tile.id); if (at !== -1) { column.splice(at, 1); break; } }
  // Columns are bottom-up stacks: removing any level lets every tile above settle into the gap.
  return columns.reduce((count, column) => count + column.length, 0);
}
export function pickTile(columns, id) { for (let c = 0; c < columns.length; c++) { const row = columns[c].findIndex(tile => tile.id === id); if (row !== -1) return { column: c, row, tile: columns[c][row] }; } return null; }
export function boardIsFull(columns) { return columns.some(column => column.length >= 8); }
