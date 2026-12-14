const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const url=process.env.JIANGUO_TEST_URL||'http://localhost:4173/jianguo/';
const output=path.resolve(__dirname,'../test-results');

async function label(page,want){await page.waitForFunction(want=>document.querySelector('#display').getAttribute('aria-label')===want,want);}
async function picture(page){return page.locator('#display').evaluate(c=>c.toDataURL());}
async function orientation(page,want){await page.waitForFunction(want=>document.querySelector('#display').dataset.christmasLayout===want,want);}
async function convoy(page,ms=null,preset='patrol',onboard=true,view={width:936,height:432}){
  const art=await page.locator('#display').evaluate((c,{ms,preset,view})=>{
    if(ms!==null){
      c=document.createElement('canvas');c.width=view.width;c.height=view.height;
      JianguoChristmas.createRenderer()(c.getContext('2d'),c.width,c.height,ms,'Working',true,null,preset);
    }
    const {width:w,height:h}=c,rgba=c.getContext('2d').getImageData(0,0,w,h).data;
    const deer=new Uint8Array(w),bounds={};let snowLeft=0,snowRight=0;
    for(let i=0;i<rgba.length;i+=4){
      const r=rgba[i],g=rgba[i+1],b=rgba[i+2],x=(i/4)%w,y=Math.floor(i/4/w);
      const key=r===206&&g===135&&b===80?'deer':r===185&&g===52&&b===99?'sled':r===145&&g===106&&b===223?'gift':r===232&&g===83&&b===103?'santa':
        (r===42&&g===177&&b===139||r===17&&g===80&&b===68||r===23&&g===122&&b===101)?'tree':null;
      if(r===210&&g===233&&b===255){if(x>w/2)snowRight++;else snowLeft++;}
      if(!key)continue;if(key==='deer')deer[x]=1;
      if(!bounds[key])bounds[key]={left:x,right:x,top:y,bottom:y};
      const bnd=bounds[key];bnd.left=Math.min(bnd.left,x);bnd.right=Math.max(bnd.right,x);bnd.top=Math.min(bnd.top,y);bnd.bottom=Math.max(bnd.bottom,y);
    }
    let deerCount=0;for(let x=0;x<w;x++)if(deer[x]&&!deer[x-1])deerCount++;
    const hooves=[];
    if(bounds.deer){const {left,right,top,bottom}=bounds.deer;for(let y=Math.floor((top+bottom)/2);y<=bottom+4;y++)for(let x=left;x<=right;x++){
      const i=(y*w+x)*4;if(rgba[i]===49&&rgba[i+1]===35&&rgba[i+2]===65)hooves.push(i);
    }}
    const l=JianguoChristmas.layout(w,h,preset==='classic');
    return {bounds,deerCount,hooves,scale:l.drawHeight/l.height,snowLeft,snowRight};
  },{ms,preset,view});
  const {bounds:{deer,sled,gift,santa},deerCount}=art;
  if(preset==='classic'){
    assert.ok(santa&&!sled&&!gift&&deerCount===0,'经典版应保留独立的圣诞老人，不显示鹿或雪橇');
    return art;
  }
  if(onboard)assert.equal(deerCount,2,'雪橇前方应有两只独立的小鹿');
  // While delivering, Santa runs in front of the reindeer and may briefly cover one.
  assert.ok(sled&&gift&&deer&&deer.right<sled.left,'左侧小鹿应拉着右侧雪橇');
  if(onboard)assert.ok(gift.left>=sled.left&&gift.right<=sled.right&&gift.bottom<sled.bottom,'礼物应在车上');
  assert.ok(santa&&santa.bottom-santa.top>(deer.bottom-deer.top)*1.55,'放大的圣诞老人应明显高于小鹿的棕色轮廓');
  return art;
}
(async()=>{
  await fs.mkdir(output,{recursive:true});
  const browser=await chromium.launch({executablePath:process.env.JIANGUO_BROWSER_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  const errors=[];
  try{
    const context=await browser.newContext({viewport:{width:936,height:432},deviceScaleFactor:1.25}),p=await context.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);await p.locator('[data-mode=christmas]').click({timeout:5000});
    await label(p,'Merry Christmas');
    await convoy(p);
    const start=await convoy(p,0),middle=await convoy(p,3500),arrival=await convoy(p,6500),loop=await convoy(p,19100),secondArrival=await convoy(p,25000);
    const classic=await convoy(p,1000,'classic');
    for(const {bounds:{tree},scale} of [start,classic]){
      const dimensions=[(tree.right-tree.left+1)/scale,(tree.bottom-tree.top+1)/scale];
      assert.ok(dimensions.every(n=>n>=70&&n<=78),'树冠应明显加高、加宽');
    }
    assert.ok(start.bounds.sled.left>middle.bounds.sled.left+8&&middle.bounds.sled.left>arrival.bounds.sled.left+8,'雪橇先慢慢向中央移动，3.5 秒后仍在前进');
    assert.ok(loop.bounds.sled.left>arrival.bounds.sled.left+8,'一轮结束后在右侧开始下一轮');
    assert.equal(secondArrival.bounds.sled.left,arrival.bounds.sled.left,'第二轮也应完整抵达中央');
    for(const view of [{width:936,height:432},{width:390,height:844}]){
      const seated=await convoy(p,6500,'patrol',true,view);
      const carrying=await convoy(p,9300,'patrol',false,view);
      const delivered=await convoy(p,11100,'patrol',false,view);
      const returned=await convoy(p,14300,'patrol',false,view);
      const {tree,gift}=delivered.bounds;
      assert.ok(carrying.bounds.santa.left<seated.bounds.santa.left-8&&carrying.bounds.gift.right<carrying.bounds.sled.left,'圣诞老人下车把车上的礼物抱向树');
      assert.ok(gift.left>tree.left&&gift.right<tree.right&&gift.bottom>=tree.bottom,'礼物应留在树下');
      assert.deepEqual(returned.bounds.gift,gift,'老人回车后，礼物仍留在原地');
      assert.ok(returned.bounds.santa.left>delivered.bounds.santa.left+8,'老人送完礼物后应回到雪橇');
      assert.ok(delivered.snowRight>20&&delivered.snowRight>3*delivered.snowLeft,'右侧应多一片醒目的雪花');
    }
    const park=await convoy(p,0,'park'),trot=await convoy(p,310,'park');
    assert.deepEqual(park.bounds.sled,trot.bounds.sled,'原地模式的雪橇应保持固定位置');
    assert.notDeepEqual(park.hooves,trot.hooves,'原地模式的鹿蹄仍应动');
    assert.equal(await p.locator('#christmasScene').inputValue(),'patrol');
    await p.locator('#christmasScene').selectOption('classic');await p.waitForTimeout(150);await convoy(p,null,'classic');
    await p.locator('#christmasScene').selectOption('park');
    for(const preset of ['Working','Not available','Back soon','']){
      await p.locator(`[data-christmas-note="${preset}"]`).click();
      await label(p,preset?'Merry Christmas · '+preset:'Merry Christmas');
      assert.equal(await p.locator('#christmasNote').inputValue(),preset);
    }
    await p.locator('#christmasNote').fill('写作中 · Writing');await label(p,'Merry Christmas · 写作中 · Writing');
    await p.locator('#share').click();const share=await p.locator('#shareUrl').inputValue();await p.locator('#closeShare').click();
    const fresh=await browser.newContext({reducedMotion:'reduce'}),shared=await fresh.newPage();
    await shared.goto(share);await label(shared,'Merry Christmas · 写作中 · Writing');
    assert.equal(await shared.locator('#christmasScene').inputValue(),'park');
    await shared.evaluate(()=>document.fonts.ready);await shared.waitForTimeout(200);
    const reduced=await picture(shared);await shared.waitForTimeout(350);assert.equal(await picture(shared),reduced);
    await fresh.close();
    await p.locator('#christmasMotion').uncheck();await p.reload();
    assert.equal(await p.locator('#christmasNote').inputValue(),'写作中 · Writing');assert.equal(await p.locator('#christmasMotion').isChecked(),false);
    assert.equal(await p.locator('#christmasScene').inputValue(),'park');
    await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(180);
    const still=await picture(p);await p.waitForTimeout(320);assert.equal(await picture(p),still);
    await p.locator('#christmasMotion').check();const moving=await picture(p);await p.waitForTimeout(410);assert.notEqual(await picture(p),moving);
    await p.locator('[data-christmas-note="Working"]').click();
    await p.locator('#present').click();await orientation(p,'landscape');
    for(const view of [{width:936,height:432},{width:640,height:360},{width:390,height:844},{width:1200,height:320},{width:320,height:1000}]){
      await p.setViewportSize(view);await orientation(p,view.width>view.height?'landscape':'portrait');
      await p.waitForFunction(()=>document.getElementById('presentBar').classList.contains('dim'));
      // Resizing clears a canvas before its next paint. Prove the visible scene
      // has actually returned, including the tree, Santa and gold lettering.
      await p.waitForFunction(()=>{
        const c=document.getElementById('display'),b=c.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
        if(c.width!==Math.round(Math.round(b.width)*dpr)||c.height!==Math.round(Math.round(b.height)*dpr))return false;
        const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        let tree=0,santa=0,gold=0;
        for(let i=0;i<d.length;i+=16){const r=d[i],g=d[i+1],b=d[i+2];if(r===42&&g===177&&b===139)tree++;if(r===232&&g===83&&b===103)santa++;if(r===255&&g===209&&b===118)gold++;}
        return tree>20&&santa>20&&gold>20;
      });
      await p.screenshot({path:path.join(output,`christmas-${view.width}.png`)});
      await convoy(p);
      const bounds=await p.locator('#display').boundingBox();assert.deepEqual(bounds,{x:0,y:0,...view},'圣诞全屏画布应贴合四边');
      const corners=await p.locator('#display').evaluate(c=>{
        const ctx=c.getContext('2d');return [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data]);
      });
      assert.ok(corners.slice(0,2).every(([r,g,b,a])=>b>r&&b>g&&a===255),`屏幕上缘应是蓝色夜空：${corners}`);
      assert.ok(corners.slice(2).every(([r,g,b,a])=>b>=100&&b>g&&g>r&&a===255),`屏幕下缘应是雪地，不是纯色补边：${corners}`);
    }
    // Simulate asymmetric device insets, including a deep left-side cutout.
    await p.addStyleTag({content:'body.present.christmas-mode #christmasSafeArea{left:80px;right:38px;top:35px;bottom:29px}'});
    await p.setViewportSize({width:920,height:416});await orientation(p,'landscape');
    await p.waitForFunction(()=>{
      const c=document.getElementById('display'),safe=document.getElementById('christmasSafeArea').getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
      if(c.width!==Math.round(innerWidth*dpr)||c.height!==Math.round(innerHeight*dpr))return false;
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      let art=0;
      for(let i=0;i<pixels.length;i+=16){
        const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
        if(!(r===42&&g===177&&b===139)&&!(r===232&&g===83&&b===103)&&!(r===255&&g===209&&b===118)&&
           !(r===206&&g===135&&b===80)&&!(r===185&&g===52&&b===99)&&!(r===145&&g===106&&b===223))continue;
        const x=(i/4%c.width)/dpr,y=Math.floor(i/4/c.width)/dpr;
        if(x<safe.left||x>=safe.right||y<safe.top||y>=safe.bottom)return false;
        art++;
      }
      return art>100;
    });
    await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.body.classList.contains('present'));
    await p.locator('[data-mode=business]').click();assert.equal(await p.locator('[data-panel=business]').isVisible(),true);
    await p.locator('#present').click();const ordinary=await p.locator('#display').boundingBox();assert.ok(ordinary.x>=16&&ordinary.y>=16,'其他模式仍保留原安全边距');
    await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.body.classList.contains('present'));
    await p.locator('[data-mode=christmas]').click();await label(p,'Merry Christmas · Working');
    await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await context.setOffline(true);await p.reload();await label(p,'Merry Christmas · Working');await context.close();

    const offline=await browser.newContext({offline:true}),file=await offline.newPage(),requests=[];
    file.on('pageerror',e=>errors.push(e.message));file.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    await file.goto(pathToFileURL(path.resolve(__dirname,'../dist/坚果像素屏-离线版.html')).href);
    await file.locator('[data-mode=christmas]').click();await file.locator('[data-christmas-note="Not available"]').click();await label(file,'Merry Christmas · Not available');
    await convoy(file);
    assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
    console.log('圣诞验收通过：取礼物、跑到树下放好并返回循环／右侧飘雪与大树／原地动画与经典无鹿／5 种比例和离线缓存');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
