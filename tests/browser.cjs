const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname,'../site');
const types = {
  '.html':'text/html','.css':'text/css','.mjs':'text/javascript',
  '.json':'application/json','.svg':'image/svg+xml'
};
const server = http.createServer((request,response) => {
  let route = new URL(request.url,'http://localhost').pathname;
  if (route.startsWith('/sheet-harbor/')) route = route.slice('/sheet-harbor'.length);
  let file = path.resolve(root,'.'+(route==='/'?'/index.html':route));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    file=path.join(root,'404.html');
    response.statusCode=404;
  }
  response.setHeader('Content-Type',types[path.extname(file)]||'text/plain');
  response.end(fs.readFileSync(file));
});

async function equal(page,selector,value) {
  assert.equal(await page.locator(selector).textContent(),String(value));
}

async function overflow(page) {
  const result=await page.evaluate(() => {
    const width=document.documentElement.clientWidth;
    return {
      scroll:document.documentElement.scrollWidth,width,
      offenders:[...document.querySelectorAll('body *')].filter(e => {
        const r=e.getBoundingClientRect();
        return r.width && (r.right>width+1 || r.left<-1);
      }).slice(0,8).map(e=>({tag:e.tagName,id:e.id,rect:e.getBoundingClientRect().toJSON()}))
    };
  });
  assert.ok(result.scroll<=result.width,JSON.stringify(result));
}

async function exercise(browser,url,width,reducedMotion) {
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.locator('#lab').waitFor({state:'visible'});
  await equal(page,'#count',21);
  await equal(page,'#original-grid',18);
  await equal(page,'#rotated-grid',20);
  await equal(page,'#gain',1);
  await equal(page,'#utilization','67.34%');
  assert.equal(await page.locator('#plate').isVisible(),true);
  assert.equal(await page.locator('#plate').getAttribute('hidden'),null);
  assert.equal(await page.locator('[data-piece]').count(),21);
  assert.equal(await page.locator('#row-ledger .row-item').count(),6);
  await overflow(page);

  await page.locator('#rotate').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#pending').isVisible(),true);
  await equal(page,'#count',21);
  await page.locator('#arrange').focus();
  await page.keyboard.press('Enter');
  await equal(page,'#count',18);
  await equal(page,'#gain',0);
  assert.equal(await page.locator('[data-piece]').count(),18);

  await page.locator('#width').fill('300');
  await page.locator('#height').fill('300');
  await page.locator('#arrange').click();
  await equal(page,'#count',0);
  assert.equal(await page.locator('#empty').isVisible(),true);
  assert.equal(await page.locator('[data-piece]').count(),0);
  await equal(page,'#row-ledger','No rows allocated.');
  await overflow(page);

  await page.locator('#width').fill('1e2');
  await page.locator('#arrange').click();
  assert.match(await page.locator('#error').textContent(),/whole number/);
  assert.equal(await page.locator('#receipt').isVisible(),false);
  assert.equal(await page.locator('#plate').isVisible(),false);
  assert.equal(await page.locator('#plate').getAttribute('hidden'),'');
  assert.equal(await page.locator('#plate').locator('*').count(),0);
  assert.equal(await page.locator('#row-ledger .row-item').count(),0);

  await page.locator('#reset').click();
  await equal(page,'#count',21);
  assert.equal(await page.locator('#plate').isVisible(),true);
  assert.equal(await page.locator('#plate').getAttribute('hidden'),null);
  assert.equal(await page.locator('[data-piece]').count(),21);
  await page.locator('#preset').selectOption('notes');
  await equal(page,'#stock-size','215.9 × 279.4 mm');
  assert.match(await page.locator('#sheet-source').textContent(),/Library of Congress/);
  await page.locator('#stock').selectOption('offcut');
  assert.equal(await page.locator('#pending').isVisible(),true);
  assert.match(await page.locator('#sheet-source').textContent(),/Fictional/);
  await page.locator('#arrange').click();
  await equal(page,'#stock-size','170 × 230 mm');
  await overflow(page);
  assert.deepEqual(errors,[]);
  await page.close();
}

async function failureAnd404(browser,url) {
  const page=await browser.newPage();
  await page.route('**/catalogue.json',route=>route.fulfill({status:503,body:'unavailable'}));
  await page.goto(url);
  await page.locator('#load-error').waitFor({state:'visible'});
  assert.equal(await page.locator('#lab').isVisible(),false);
  await page.unroute('**/catalogue.json');
  await page.locator('#retry').click();
  await page.locator('#lab').waitFor({state:'visible'});
  await equal(page,'#count',21);
  const response=await page.goto(url+'missing');
  assert.equal(response.status(),404);
  assert.match(await page.title(),/Page not found/);
  await page.close();
}

async function main() {
  const executablePath=process.env.CHROMIUM_PATH;
  assert.ok(executablePath && fs.existsSync(executablePath),'Existing browser required');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/sheet-harbor/';
  const browser=await chromium.launch({executablePath,headless:true,args:['--no-sandbox']});
  try {
    for (const width of [1280,768,390,320]) {
      for (const motion of ['no-preference','reduce']) {
        await exercise(browser,url,width,motion);
        console.log('PASS',width,motion);
      }
    }
    await failureAnd404(browser,url);
    console.log('PASS catalogue retry and actual 404');
  } finally {
    await browser.close();
    server.close();
  }
}
main().catch(e=>{console.error(e);server.close();process.exitCode=1;});
