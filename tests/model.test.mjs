import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateCatalogue,inputGeometry,mmInteger,plan} from '../site/model.mjs';

const data = validateCatalogue(JSON.parse(fs.readFileSync(new URL('../site/catalogue.json',import.meta.url))));
const preset = id => {
  const p = data.presets.find(p => p.id === id);
  const s = data.stock.find(s => s.id === p.stock);
  return inputGeometry(s,p.width,p.height,p.margin,p.gap,p.rotate);
};

// Independent two-variable exhaustive count oracle, rather than row recurrence.
function oracle(g) {
  const W = g.stockWidth - 2*g.margin + g.gap;
  const H = g.stockHeight - 2*g.margin + g.gap;
  const a = Math.floor(W/(g.width+g.gap));
  const b = Math.floor(W/(g.height+g.gap));
  let max = 0;
  for (let i=0; i*(g.height+g.gap)<=H; i++) {
    const remaining = H-i*(g.height+g.gap);
    const maxB = g.rotate ? Math.floor(remaining/(g.width+g.gap)) : 0;
    max = Math.max(max,i*a+maxB*b);
  }
  return max;
}

function verify(g,r) {
  assert.equal(r.pieces.length,r.count);
  assert.equal(r.rows.reduce((n,row)=>n+row.count,0),r.count);
  assert.equal(r.usedArea,r.count*g.width*g.height);
  assert.equal(r.blankArea+r.usedArea,r.stockArea);
  assert.ok(r.count<=r.areaUpperBound);
  assert.ok(r.count>=r.bestGrid);
  for (const p of r.pieces) {
    assert.ok(p.x>=g.margin && p.y>=g.margin);
    assert.ok(p.x+p.width<=g.stockWidth-g.margin);
    assert.ok(p.y+p.height<=g.stockHeight-g.margin);
    assert.ok((p.width===g.width && p.height===g.height) ||
      (g.rotate && p.width===g.height && p.height===g.width));
  }
  for (let i=0; i<r.pieces.length; i++) {
    const a = r.pieces[i];
    for (let j=i+1;j<r.pieces.length;j++) {
      const b = r.pieces[j];
      assert.ok(a.x+a.width+g.gap<=b.x || b.x+b.width+g.gap<=a.x ||
        a.y+a.height+g.gap<=b.y || b.y+b.height+g.gap<=a.y);
    }
  }
}

test('source dimensions exact, classroom offcut separately labeled',() => {
  assert.deepEqual(data.stock.map(s=>[s.id,s.width,s.height]),[
    ['a4',2100,2970],['letter',2159,2794],['offcut',1700,2300]
  ]);
  assert.equal(85*254/10,2159);
  assert.equal(11*254,2794);
  assert.match(data.stock[2].source,/Fictional/);
});

test('known mixed-row result beats both single grids by one',() => {
  const g=preset('labels'), r=plan(g);
  assert.deepEqual([r.original,r.rotated,r.bestGrid,r.count],[18,20,20,21]);
  assert.equal(r.rows.length,6);
  assert.equal(r.usedArea,4200000);
  assert.equal(r.blankArea,2037000);
  assert.equal(r.utilization.toFixed(2),'67.34');
  verify(g,r);
});

test('rotation switch gives original grid, deterministic receipt',() => {
  const g=preset('labels');
  const a=plan({...g,rotate:false});
  assert.equal(a.count,18);
  assert.equal(a.bestGrid,18);
  assert.ok(a.pieces.every(p=>p.orientation==='Original'));
  assert.deepEqual(plan(g),plan(g));
  verify({...g,rotate:false},a);
});

test('864 exhaustive row oracle cases and nonoverlap certificates',() => {
  let n=0;
  for (const stock of data.stock) {
    for (const w of [40,50,75,110,145,200]) {
      for (const h of [30,50,80,120]) {
        for (const margin of [0,5,20]) {
          for (const gap of [0,3]) {
            for (const rotate of [false,true]) {
              const g=inputGeometry(stock,w,h,margin,gap,rotate);
              const r=plan(g);
              assert.equal(r.count,oracle(g));
              verify(g,r);
              n++;
            }
          }
        }
      }
    }
  }
  assert.equal(n,864);
});

test('zero fit and stock edges; no trailing gutter required',() => {
  const g={stockWidth:1000,stockHeight:1000,width:500,height:500,margin:0,gap:0,rotate:true};
  assert.equal(plan(g).count,4);
  assert.equal(plan({...g,width:1001}).count,0);
  assert.equal(plan({...g,width:1000,height:1000,gap:100}).count,1);
  assert.equal(plan({...g,width:400,height:400,gap:100}).count,4);
});

test('bounded input and geometry rejection',() => {
  for (const v of ['1.5','-1','1e2','', '1000',' 10']) {
    assert.throws(()=>mmInteger(v,'Width',10,300));
  }
  assert.throws(()=>mmInteger('301','Width',10,300));
  assert.equal(mmInteger('10','Width',10,300),100);
  assert.throws(()=>plan({...preset('labels'),margin:2000}),/Margins/);
  assert.throws(()=>plan({...preset('labels'),width:0}),/positive/);
});

test('catalogue rejects missing, duplicate and malformed stock',() => {
  assert.throws(()=>validateCatalogue({}));
  assert.throws(()=>validateCatalogue({stock:[],presets:[]}));
  assert.throws(()=>validateCatalogue({...data,stock:[...data.stock,data.stock[0]]}));
  assert.throws(()=>validateCatalogue({...data,stock:[{...data.stock[0],width:'2100'}]}));
});

const canonicalUrl = 'https://brajesh31-dev.github.io/sheet-harbor/';

function assertCanonical(html) {
  // Match the authored link structure, then compare its entire literal URL.
  // Do not use a partial hostname regular expression as validation.
  const links = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.equal(links.length,1,'Exactly one canonical link is required');
  assert.equal(links[0][1],canonicalUrl,'Canonical URL must match exactly');
}

test('canonical regression rejects deceptive host, path and duplicate link',() => {
  const link = href => '<link rel="canonical" href="' + href + '">';
  assert.doesNotThrow(()=>assertCanonical(link(canonicalUrl)));
  for (const wrong of [
    'https://brajesh31-devXgithubYio/sheet-harbor/',
    'https://brajesh31-dev.github.io.example/sheet-harbor/',
    'https://brajesh31-dev.github.io/other/',
    'https://brajesh31-dev.github.io/sheet-harbor/?other=1'
  ]) {
    assert.throws(()=>assertCanonical(link(wrong)),/Canonical URL must match exactly/);
  }
  assert.throws(()=>assertCanonical(link(canonicalUrl)+link(canonicalUrl)),/Exactly one/);
  assert.throws(()=>assertCanonical('<p>'+canonicalUrl+'</p>'),/Exactly one/);
});

test('static CSP, canonical and source-only package',() => {
  const read = p => fs.readFileSync(new URL(p,import.meta.url),'utf8');
  const html=read('../site/index.html');
  assert.match(html,/default-src 'none'/);
  assertCanonical(html);
  assert.match(html,/\.\/app\.mjs/);
  assert.equal(JSON.parse(read('../package.json')).private,true);
});
