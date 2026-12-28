export function validateCatalogue(data) {
  if (!data || !Array.isArray(data.stock) || !Array.isArray(data.presets)) {
    throw new Error('Invalid local catalogue.');
  }
  const ids = new Set();
  for (const item of data.stock) {
    if (typeof item.id !== 'string' || ids.has(item.id) ||
        !Number.isInteger(item.width) || !Number.isInteger(item.height) ||
        item.width < 100 || item.width > 4200 || item.height < 100 || item.height > 4200 ||
        typeof item.name !== 'string' || typeof item.source !== 'string') {
      throw new Error('Invalid stock definition.');
    }
    ids.add(item.id);
  }
  if (!data.stock.length || !data.presets.length) throw new Error('Empty local catalogue.');
  for (const preset of data.presets) {
    if (!ids.has(preset.stock) || typeof preset.id !== 'string' ||
        typeof preset.name !== 'string' || typeof preset.rotate !== 'boolean') {
      throw new Error('Invalid preset definition.');
    }
    for (const key of ['width','height','margin','gap']) {
      if (!Number.isInteger(preset[key])) throw new Error('Invalid preset input.');
    }
  }
  return data;
}

export function mmInteger(value, name, min, max) {
  if (!/^\d{1,3}$/.test(String(value))) {
    throw new Error(name + ' must be a whole number of millimetres.');
  }
  const n = Number(value);
  if (n < min || n > max) throw new Error(name + ' must be ' + min + '–' + max + ' mm.');
  return n * 10;
}

export function inputGeometry(stock, width, height, margin, gap, rotate) {
  return {
    stockWidth: stock.width, stockHeight: stock.height,
    width: mmInteger(width, 'Insert width', 10, 300),
    height: mmInteger(height, 'Insert height', 10, 300),
    margin: mmInteger(margin, 'Edge margin', 0, 40),
    gap: mmInteger(gap, 'Gutter', 0, 20),
    rotate: Boolean(rotate)
  };
}

function rowType(width, height, available, gap, name) {
  const count = Math.floor((available + gap) / (width + gap));
  return {width, height, count, cost: height + gap, name};
}

function better(candidate, best) {
  return candidate.count > best.count ||
    (candidate.count === best.count && candidate.used < best.used) ||
    (candidate.count === best.count && candidate.used === best.used && candidate.rows < best.rows);
}

function solve(types, capacity) {
  // At-most capacity dynamic programming, with a stable orientation tie break.
  const dp = Array.from({length: capacity + 1}, () => ({
    count: 0, used: 0, rows: 0, choice: null
  }));
  for (let c = 1; c <= capacity; c++) {
    for (const type of types) {
      if (!type.count || type.cost > c) continue;
      const prev = dp[c - type.cost];
      const candidate = {
        count: prev.count + type.count,
        used: prev.used + type.cost,
        rows: prev.rows + 1,
        choice: type
      };
      if (better(candidate, dp[c])) dp[c] = candidate;
    }
  }
  return dp;
}

export function plan(g) {
  for (const k of ['stockWidth','stockHeight','width','height','margin','gap']) {
    if (!Number.isInteger(g[k]) || g[k] < 0 || g[k] > 4200) {
      throw new Error('Geometry outside supported bounds.');
    }
  }
  if (!g.width || !g.height || !g.stockWidth || !g.stockHeight) {
    throw new Error('Dimensions must be positive.');
  }
  const innerW = g.stockWidth - 2 * g.margin;
  const innerH = g.stockHeight - 2 * g.margin;
  if (innerW <= 0 || innerH <= 0) throw new Error('Margins consume the sheet.');
  const a = rowType(g.width, g.height, innerW, g.gap, 'Original');
  const b = rowType(g.height, g.width, innerW, g.gap, 'Rotated');
  const cap = innerH + g.gap;
  const grid = t => t.count * Math.floor(cap / t.cost);
  const original = grid(a), rotated = grid(b);
  const types = g.rotate && g.width !== g.height ? [a,b] : [a];
  const dp = solve(types, cap);
  const count = dp[cap].count;
  const rows = [], pieces = [];
  let c = cap, y = g.margin;
  while (dp[c].choice) {
    const t = dp[c].choice;
    rows.push({y, height: t.height, count: t.count, orientation: t.name});
    for (let i = 0; i < t.count; i++) {
      pieces.push({
        x: g.margin + i * (t.width + g.gap), y,
        width: t.width, height: t.height, orientation: t.name
      });
    }
    y += t.cost;
    c -= t.cost;
  }
  const usedArea = count * g.width * g.height;
  const stockArea = g.stockWidth * g.stockHeight;
  return {
    count, rows, pieces, original, rotated,
    bestGrid: g.rotate ? Math.max(original, rotated) : original,
    usedArea, stockArea, blankArea: stockArea - usedArea,
    utilization: usedArea / stockArea * 100,
    areaUpperBound: Math.floor(innerW * innerH / (g.width * g.height))
  };
}
