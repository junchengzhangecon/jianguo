const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.JIANGUO_TEST_URL||'http://localhost:4173/jianguo/';
async function run(){
  const browser=await chromium.launch({executablePath:process.env.JIANGUO_BROWSER_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
  try{
    for(const kind of ['normal','missing','blocked','legacy']){
      const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:862,height:399},deviceScaleFactor:2.75,serviceWorkers:'block'});
      if(kind!=='normal')await context.addInitScript(kind=>{
        if(kind==='blocked'){Element.prototype.requestFullscreen=()=>Promise.reject(new DOMException('blocked','NotAllowedError'));return;}
        Element.prototype.requestFullscreen=undefined;Element.prototype.webkitRequestFullscreen=undefined;Element.prototype.webkitRequestFullScreen=undefined;
        if(kind==='legacy'){
          let active=null;Object.defineProperty(document,'webkitCurrentFullScreenElement',{get:()=>active});
          Element.prototype.webkitRequestFullScreen=function(){active=this;document.dispatchEvent(new Event('webkitfullscreenchange'));};
          document.webkitExitFullscreen=undefined;
          document.webkitCancelFullScreen=()=>{active=null;document.dispatchEvent(new Event('webkitfullscreenchange'));};
        }
      },kind);
      const p=await context.newPage(),errors=[];p.on('pageerror',error=>errors.push(error.message));
      await p.goto(url,{waitUntil:'domcontentloaded'});
      await p.locator('[data-mode=christmas]').tap({timeout:5000});await p.locator('#present').tap({timeout:5000});
      const want=kind==='normal'||kind==='legacy'?'native':'viewport';
      try{await p.waitForFunction(want=>document.querySelector('#fullscreenState')?.dataset.state===want,want,{timeout:5000});}
      catch(error){const actual=await p.locator('#fullscreenState').getAttribute('data-state');throw new Error(`${kind}: expected ${want}, got ${actual}; page errors: ${errors.join('; ')}`,{cause:error});}
      const bounds=await p.locator('#display').boundingBox();assert.deepEqual(bounds,{x:0,y:0,width:862,height:399});
      await p.locator('#exitPresent').tap({timeout:5000});
      await p.waitForFunction(()=>!document.body.classList.contains('present')&&!document.fullscreenElement&&!document.webkitCurrentFullScreenElement,null,{timeout:5000});
      console.log(`${kind}: ${want}, 四边贴合，退出正常`);
      await context.close();
    }
    console.log('手机全屏模式通过：原生接口、旧 WebKit 接口、缺失接口、拒绝全屏，均保留无黑边网页展示');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
