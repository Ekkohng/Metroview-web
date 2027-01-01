// Run with Node and Playwright installed. Set BROWSER_CHANNEL=msedge to use Edge.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || undefined});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768},hasTouch:true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.DEMO_URL || pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    const view = page.locator('metro-view');
    const selected = async i => assert.equal(await view.evaluate(v => v.selectedIndex), i);
    async function dimensions(strip = 64, gap = 10, radius = 6) {
      const data = await view.evaluate(v => ({
        width:v.clientWidth, page:document.documentElement.scrollWidth, window:innerWidth,
        cards:v.items.map(item => ({
          active:item.active, width:item.getBoundingClientRect().width,
          radius:parseFloat(getComputedStyle(item).borderRadius), inert:item.page.inert
        }))
      }));
      assert.ok(data.page <= data.window,JSON.stringify(data));
      assert.equal(data.cards.filter(c => c.active).length,1);
      for (const card of data.cards) {
        const target = card.active ? data.width - (strip+gap)*(data.cards.length-1) : strip;
        assert.ok(Math.abs(card.width-target) < 1,JSON.stringify(data));
        assert.equal(card.radius,radius);
        assert.notEqual(card.inert,card.active);
      }
    }
    await selected(0);
    await dimensions();
    await view.evaluate(v => v.addEventListener('metro-change', e => v.dataset.event = e.detail.item.header));
    await page.click('metro-item[active] .next');
    await page.waitForTimeout(320);
    const middle = await view.evaluate(v => v.items.map(item=>item.offsetWidth));
    assert.ok(middle[0]>64 && middle[1]>64 && middle[2]===64);
    await page.waitForTimeout(400);
    await selected(1);
    await dimensions();
    assert.equal(await view.getAttribute('data-event'),'Live tiles');
    await page.click('#packing');
    await page.check('#check input >> nth=0');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('progress').getAttribute('value'),'1');
    await page.keyboard.press('ArrowRight');
    // Nested controls retain native keyboard behavior.
    await selected(1);
    await page.getByRole('button',{name:'Show Gallery'}).click();
    await selected(2);
    await page.click('.gallery button >> nth=0');
    assert.ok(await page.locator('#lightbox').isVisible());
    await page.keyboard.press('Escape');
    await view.focus();
    await page.keyboard.press('ArrowRight');
    await selected(0);
    await page.keyboard.press('End');
    await selected(2);
    await page.keyboard.press('ArrowLeft');
    await selected(1);
    await page.keyboard.press('Home');
    await selected(0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.click('#settingsButton');
    for (const [id,n] of [['spacing',18],['radius',22],['stripWidth',70]]) {
      await page.locator('#'+id).evaluate((el,value) => {
        el.value = value; el.dispatchEvent(new Event('input',{bubbles:true}));
      },n);
    }
    await dimensions(70,18,22);
    assert.ok((await page.locator('code').textContent()).includes('strip-width="70"'));
    await page.getByText('Reset defaults').click();
    await page.getByText('Done',{exact:true}).click();
    for (const width of [1920,1280,1024,820,412,375,320]) {
      await page.setViewportSize({width,height:840});
      await page.waitForTimeout(60);
      for (let i=0;i<3;i++) {
        await view.evaluate((v,n) => v.select(n),i);
        await dimensions();
      }
    }
    await page.click('[data-mode=dark]');
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.click('#expand');
    await page.waitForSelector('#demo:is(:fullscreen,.expanded)');
    await page.click('#expand');
    await page.waitForSelector('#demo:is(:fullscreen,.expanded)',{state:'detached'});
    await view.evaluate(v => v.selectedIndex=0);
    await view.scrollIntoViewIfNeeded();
    const box = await view.boundingBox();
    const cdp = await page.context().newCDPSession(page);
    async function swipe(x,dx) {
      const point = offset => ({x:box.x+x+offset,y:box.y+box.height*0.4});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(0)]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(dx)]});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await page.waitForTimeout(100);
    }
    await swipe(116,-80);
    await selected(1);
    await swipe(100,78);
    await selected(0);
    await view.evaluate(v => {
      const item = document.createElement('metro-item');
      item.header='Fourth'; v.append(item); v.select(item);
    });
    await selected(3);
    await view.evaluate(v => v.selectedItem.remove());
    await selected(2);
    await view.evaluate(v => v.replaceChildren());
    await selected(-1);
    assert.deepEqual(errors,[]);
    console.log('Passed navigation, transitions, resizing, settings, themes, dialogs, touch and collection changes.');
  } finally { await browser.close(); }
})().catch(e => {console.error(e);process.exitCode=1});
