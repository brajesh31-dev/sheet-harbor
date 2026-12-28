import {validateCatalogue,inputGeometry,plan} from './model.mjs';

const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
let data;
const fields = ['width','height','margin','gap'];
const number = n => (n / 10).toFixed(1).replace(/\.0$/, '');
const area = n => (n / 100).toFixed(2) + ' mm²';

function element(tag, attrs, text) {
  const el = document.createElementNS(svgNS, tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
  if (text !== undefined) el.textContent = text;
  return el;
}

function option(parent, id, name) {
  const opt = document.createElement('option');
  opt.value = id;
  opt.textContent = name;
  parent.append(opt);
}

function stock() {
  return data.stock.find(s => s.id === $('stock').value);
}

function clearResult() {
  $('receipt').hidden = true;
  $('plate').replaceChildren();
  // SVGElement does not reflect the HTMLElement.hidden property.
  $('plate').setAttribute('hidden', '');
  $('empty').hidden = true;
  $('stock-size').textContent = '';
  $('row-ledger').replaceChildren();
}

function draw(g, result) {
  const svg = $('plate');
  svg.replaceChildren();
  svg.removeAttribute('hidden');
  svg.setAttribute('viewBox', '0 0 ' + g.stockWidth + ' ' + g.stockHeight);
  const desc = result.count + ' inserts arranged in ' + result.rows.length + ' horizontal rows.';
  svg.append(element('title',{id:'plate-title'},'Sheet layout'));
  svg.append(element('desc',{id:'plate-desc'},desc));
  svg.append(element('rect',{
    x:0,y:0,width:g.stockWidth,height:g.stockHeight,fill:'#fffdf5'
  }));
  svg.append(element('rect',{
    x:g.margin,y:g.margin,width:g.stockWidth-2*g.margin,height:g.stockHeight-2*g.margin,
    fill:'none',stroke:'#657b6a','stroke-width':5,'stroke-dasharray':'18 12'
  }));
  result.pieces.forEach((p,i) => {
    svg.append(element('rect',{
      x:p.x,y:p.y,width:p.width,height:p.height,
      fill:p.orientation==='Rotated'?'#e2a97f':'#9bbfa9',
      stroke:'#315f52','stroke-width':4,'data-piece':i+1
    }));
  });
}

function ledger(rows) {
  const list = $('row-ledger');
  list.replaceChildren();
  if (!rows.length) {
    list.textContent = 'No rows allocated.';
    return;
  }
  rows.forEach((row,i) => {
    const item = document.createElement('div');
    item.className = 'row-item';
    const ix = document.createElement('b');
    ix.textContent = 'R' + String(i+1).padStart(2,'0');
    const info = document.createElement('span');
    info.textContent = row.orientation + ' · top ' + number(row.y) + ' mm · ' +
      number(row.height) + ' mm tall';
    const count = document.createElement('b');
    count.textContent = row.count + ' ×';
    item.append(ix,info,count);
    list.append(item);
  });
}

function calculate() {
  $('pending').hidden = true;
  $('error').hidden = true;
  clearResult();
  try {
    const s = stock();
    const values = fields.map(f => $(f).value);
    const g = inputGeometry(s,...values,$('rotate').checked);
    const result = plan(g);
    $('stock-size').textContent = number(g.stockWidth) + ' × ' +
      number(g.stockHeight) + ' mm';
    $('count').textContent = result.count;
    $('original-grid').textContent = result.original;
    $('rotated-grid').textContent = result.rotated;
    $('best-grid').textContent = result.bestGrid;
    $('gain').textContent = result.count-result.bestGrid;
    $('utilization').textContent = result.utilization.toFixed(2)+'%';
    $('blank').textContent = area(result.blankArea);
    $('upper').textContent = result.areaUpperBound;
    $('empty').hidden = result.count !== 0;
    $('receipt').hidden = false;
    $('live').textContent = result.count + ' inserts; ' + result.rows.length +
      ' rows; ' + result.utilization.toFixed(2) + '% of stock area filled.';
    draw(g,result);
    ledger(result.rows);
  } catch (error) {
    $('error').textContent = error.message;
    $('error').hidden = false;
  }
}

function showStock() {
  $('sheet-source').textContent = stock().source;
}

function applyPreset() {
  const preset = data.presets.find(p => p.id === $('preset').value);
  $('stock').value = preset.stock;
  fields.forEach(f => { $(f).value = preset[f]; });
  $('rotate').checked = preset.rotate;
  showStock();
  calculate();
}

function pending() {
  $('pending').hidden = false;
}

async function load() {
  $('loading').hidden = false;
  $('load-error').hidden = true;
  $('lab').hidden = true;
  try {
    const response = await fetch('./catalogue.json');
    if (!response.ok) throw new Error('Catalogue HTTP error.');
    data = validateCatalogue(await response.json());
    $('stock').replaceChildren();
    $('preset').replaceChildren();
    data.stock.forEach(s => option($('stock'),s.id,s.name));
    data.presets.forEach(p => option($('preset'),p.id,p.name));
    applyPreset();
    $('lab').hidden = false;
  } catch {
    $('load-error').hidden = false;
  } finally {
    $('loading').hidden = true;
  }
}

$('stock').addEventListener('change',() => {showStock(); pending();});
$('preset').addEventListener('change',applyPreset);
$('reset').addEventListener('click',applyPreset);
$('arrange').addEventListener('click',calculate);
$('retry').addEventListener('click',load);
$('rotate').addEventListener('change',pending);
fields.forEach(f => $(f).addEventListener('input',pending));
load();
