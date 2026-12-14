(function(){
  'use strict';
  const C=window.JianguoCore,D=window.JianguoDisplay,E=window.JianguoEmoji,X=window.JianguoChristmas,$=id=>document.getElementById(id);
  const labels={text:['像素文字','TEXT MODE'],clock:['像素时钟','CLOCK MODE'],timer:['倒计时','COUNTDOWN'],pomodoro:['番茄钟','POMODORO'],status:['工作状态','STATUS MODE'],badge:['电子工牌','ID BADGE'],nailong:['奶龙模式','NAILONG · SILENT'],business:['营业状态','BUSINESS STATUS'],christmas:['圣诞模式','HOLIDAY EDITION']};
  let laughStarted=null;
  let storageOK=true,phase='work',count=0,presenting=false,audio=null;
  function read(k){try{return JSON.parse(localStorage.getItem(k));}catch(_){storageOK=false;return null;}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(_){storageOK=false;}}
  let saved=read('jianguo.state.v1'),state=C.normalize(saved);
  const imported=location.hash.startsWith('#s=')?C.decode(location.hash.slice(3)):null;
  if(imported)state=imported;
  const runtime=read('jianguo.timers.v1');
  if(runtime&&!imported){phase=runtime.phase==='rest'?'rest':'work';count=Number.isInteger(runtime.count)&&runtime.count>=0?runtime.count:0;}
  let timer=C.restoreTimer(!imported&&runtime&&runtime.timer,state.minutes*60000);
  let pomo=C.restoreTimer(!imported&&runtime&&runtime.pomo,state[phase]*60000);
  if(imported){persist();try{history.replaceState(null,'',location.href.split('#')[0]);}catch(_){location.hash='';}}
  let toastID;
  function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastID);toastID=setTimeout(()=>$('toast').classList.remove('show'),4200);}
  function persist(){write('jianguo.state.v1',state);write('jianguo.timers.v1',{timer,pomo,phase,count});}
  const fieldIDs=['text','color','size','speed','scroll','direction','dots','minutes','work','rest','name','role','organization','status','note','sound','businessLang','businessNote','businessEmoji','christmasNote','christmasMotion','christmasScene'];
  const isScrolling=()=>state.mode==='business'?state.businessScroll:state.scroll;
  function icon(value){const img=document.createElement('img'),token=E.tokenize(value).find(t=>t.type==='emoji');img.alt='';img.width=img.height=24;img.className='pixel-emoji';img.hidden=true;if(token)E.pixelURL(token.key).then(url=>{img.src=url;img.hidden=false;},()=>{img.title='表情未加载，请重新打开页面';});return img;}
  C.businessPresets.forEach(p=>{const b=document.createElement('button');b.type='button';b.dataset.business=p.id;b.append(icon(p.emoji));const label=document.createElement('span'),zh=document.createElement('strong'),en=document.createElement('small');zh.textContent=p.zh;en.textContent=p.en;label.append(zh,en);b.append(label);$('businessPresets').append(b);});
  $('businessPresets').addEventListener('click',e=>{const b=e.target.closest('[data-business]');if(!b)return;state.businessState=b.dataset.business;updatePanels();invalidate();persist();});
  const emojiOptions=[['🙂','微笑'],['😂','大笑'],['🥰','开心'],['😴','睡觉'],['🤔','思考'],['😎','酷'],['👍','赞'],['👋','挥手'],['❤️','爱心'],['✨','闪亮'],['🔥','火'],['☕','咖啡'],['📚','书本'],['💻','电脑'],['🍅','番茄'],['🎉','庆祝'],['🟢','绿灯'],['🔴','红灯'],['🌙','月亮'],['⏸️','暂停']];
  emojiOptions.forEach(([value,label])=>{const b=document.createElement('button');b.type='button';b.dataset.emoji=value;b.title=label;b.setAttribute('aria-label','插入'+label);b.append(icon(value));$('emojiPicker').append(b);});
  $('emojiPicker').addEventListener('click',e=>{const b=e.target.closest('[data-emoji]');if(!b)return;const input=$('text'),start=input.selectionStart,end=input.selectionEnd;input.value=input.value.slice(0,start)+b.dataset.emoji+input.value.slice(end);input.dispatchEvent(new Event('input',{bubbles:true}));input.value=state.text;input.focus();input.setSelectionRange(Math.min(input.value.length,start+b.dataset.emoji.length),Math.min(input.value.length,start+b.dataset.emoji.length));});
  function paintControls(){
    fieldIDs.forEach(id=>{const el=$(id);if(el.type==='checkbox')el.checked=state[id];else el.value=state[id];});
    // Imported custom statuses remain editable, even when absent from presets.
    if($('status').value!==state.status){const option=document.createElement('option');option.value=option.textContent=state.status;$('status').append(option);$('status').value=state.status;}
    updatePanels();
  }
  function updatePanels(){
    document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===state.mode);b.setAttribute('aria-pressed',b.dataset.mode===state.mode?'true':'false');});
    document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==state.mode);
    $('modeLabel').textContent=labels[state.mode][1];$('charCount').textContent=Array.from(state.text).length+' / 600';
    $('colorLabel').textContent=state.color.toUpperCase();$('sizeLabel').textContent=state.size;$('speedLabel').textContent=state.speed;
    $('scroll').checked=isScrolling();$('scrollOptions').hidden=!isScrolling();
    document.querySelectorAll('[data-business]').forEach(b=>{const active=b.dataset.business===state.businessState;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
    document.querySelectorAll('[data-christmas-note]').forEach(b=>{const active=b.dataset.christmasNote===state.christmasNote;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});
    const character=state.mode==='nailong',festive=state.mode==='christmas';$('textAppearance').hidden=character||festive;$('dotsRow').hidden=festive;
    if(festive)document.body.classList.add('christmas-mode');else document.body.classList.remove('christmas-mode');
    $('display').setAttribute('role',character?'button':'img');
    if(character){$('display').tabIndex=0;$('display').setAttribute('aria-label','奶龙待机，点击大笑（无声）');}
    else $('display').removeAttribute('tabindex');
    document.querySelectorAll('[data-color]').forEach(b=>b.classList.toggle('selected',b.dataset.color===state.color));
    const timing=state.mode==='timer'||state.mode==='pomodoro';$('timerActions').hidden=!timing;$('soundRow').hidden=!timing;
    const t=state.mode==='pomodoro'?pomo:timer;
    $('timerStart').textContent=t.status==='running'?'暂停':t.status==='paused'?'继续计时':t.status==='done'?'已完成':'开始计时';
    $('timerStart').disabled=t.status==='done';$('nextPhase').hidden=state.mode!=='pomodoro';
    $('nextPhase').textContent=phase==='work'?'进入休息':'开始下一轮';
    $('timerState').textContent=(state.mode==='pomodoro'?(phase==='work'?'专注阶段':'休息阶段')+' · 已完成 '+count+' 轮 · ':'')+({idle:'准备开始',running:'计时中',paused:'已暂停',done:'时间到'}[t.status]);
  }
  fieldIDs.forEach(id=>$(id).addEventListener('input',()=>{
    const el=$(id),value=el.type==='checkbox'?el.checked:el.type==='range'||el.type==='number'?Number(el.value):el.value;
    // Allow temporarily empty numeric input while typing; normalize on blur.
    if(el.type==='number'&&el.value==='')return;
    state=C.normalize({...state,[id==='scroll'&&state.mode==='business'?'businessScroll':id]:value});
    if(id==='minutes')timer=C.newTimer(state.minutes*60000);
    if(id==='work'||id==='rest'){pomo=C.newTimer(state[phase]*60000);}
    if(id==='sound'&&state.sound)unlockAudio();
    updatePanels();invalidate();persist();
  }));
  ['minutes','work','rest'].forEach(id=>$(id).addEventListener('change',()=>{$(id).value=state[id];}));
  $('christmasPresets').addEventListener('click',e=>{const b=e.target.closest('[data-christmas-note]');if(!b)return;$('christmasNote').value=state.christmasNote=b.dataset.christmasNote;updatePanels();invalidate();persist();});
  $('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b)return;state.mode=b.dataset.mode;laughStarted=null;updatePanels();invalidate();persist();});
  $('swatches').addEventListener('click',e=>{const b=e.target.closest('[data-color]');if(!b)return;state.color=b.dataset.color;$('color').value=state.color;updatePanels();invalidate();persist();});
  document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>{
    const p=b.dataset.preset;
    if(p==='focus')state=C.normalize({...state,mode:'status',status:'专注中',note:'认真工作，好好生活',color:'#b8f56b',scroll:false});
    if(p==='hello')state=C.normalize({...state,mode:'text',text:'HELLO, WORLD!  今天也要开心呀',color:'#ffca73',scroll:true});
    if(p==='name')state=C.normalize({...state,mode:'badge',color:'#bfb2f5',scroll:false});
    paintControls();invalidate();persist();
  }));
  $('resetSettings').addEventListener('click',()=>{if(!confirm('恢复显示设置，并重置倒计时和番茄钟？'))return;state=C.normalize(null);phase='work';count=0;timer=C.newTimer(state.minutes*60000);pomo=C.newTimer(state.work*60000);paintControls();invalidate();persist();toast('已恢复默认设置');});
  function unlockAudio(){try{if(!audio){const A=window.AudioContext||window.webkitAudioContext;if(A)audio=new A();}if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});}catch(_){}}
  function bell(){if(!state.sound||!audio||audio.state!=='running')return;try{[0,.23,.46].forEach(delay=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=660;o.connect(g);g.connect(audio.destination);const at=audio.currentTime+delay;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.12,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+.2);o.start(at);o.stop(at+.21);});}catch(_){}}
  $('timerStart').addEventListener('click',()=>{unlockAudio();const now=Date.now();if(state.mode==='pomodoro')pomo=pomo.status==='running'?C.pause(pomo,now):C.start(pomo,now);else timer=timer.status==='running'?C.pause(timer,now):C.start(timer,now);updatePanels();invalidate();persist();});
  $('timerReset').addEventListener('click',()=>{if(state.mode==='pomodoro')pomo=C.newTimer(state[phase]*60000);else timer=C.newTimer(state.minutes*60000);updatePanels();invalidate();persist();});
  $('nextPhase').addEventListener('click',()=>{phase=C.nextPhase(phase);pomo=C.newTimer(state[phase]*60000);updatePanels();invalidate();persist();});
  function checkTimers(){
    const now=Date.now(),a=C.tick(timer,now),b=C.tick(pomo,now);timer=a.timer;pomo=b.timer;
    if(a.finished||b.finished){if(b.finished&&phase==='work')count++;persist();updatePanels();bell();toast(b.finished?'番茄钟阶段结束，休息一下吧':'倒计时结束');}
  }
  setInterval(()=>{checkTimers();if(['clock','timer','pomodoro'].includes(state.mode))dirty=true;},250);
  // Pixel rendering uses one cached text raster; scrolling moves lit pixels only.
  const canvas=$('display'),ctx=canvas.getContext('2d'),raster=document.createElement('canvas'),rctx=raster.getContext('2d',{willReadFrequently:true}),characterImage=$('nailongSprite');
  let width=0,height=0,pitch=4,dirty=true,cacheKey='',points=[],emojiPoints=[],rasterW=0,rasterH=0,bgPattern=null,scrollOrigin=performance.now(),lastFrame=0,fontReady=false,renderPitch=4;
  const drawEmoji=E.createPainter(()=>{dirty=true;},()=>toast('表情素材加载失败，请重新加载或下载新版离线版'));
  const drawChristmas=X.createRenderer(),reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let christmasInsets=null;
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',invalidate);else if(reducedMotion.addListener)reducedMotion.addListener(invalidate);
  function invalidate(){dirty=true;cacheKey='';scrollOrigin=performance.now();}
  function characterReady(){return characterImage.complete&&characterImage.naturalWidth===1536&&characterImage.naturalHeight===2288;}
  characterImage.addEventListener('load',()=>{invalidate();if(!characterReady())toast('奶龙素材尺寸不正确，请重新下载离线版或联网更新');});
  characterImage.addEventListener('error',()=>{invalidate();toast('奶龙素材加载失败，请联网重试或重新下载离线版');});
  function resize(){const rect=canvas.getBoundingClientRect();width=Math.max(1,Math.round(rect.width));height=Math.max(1,Math.round(rect.height));const dpr=Math.min(2,window.devicePixelRatio||1),pixelsWide=Math.round(width*dpr),pixelsHigh=Math.round(height*dpr);if(canvas.width!==pixelsWide)canvas.width=pixelsWide;if(canvas.height!==pixelsHigh)canvas.height=pixelsHigh;ctx.setTransform(dpr,0,0,dpr,0,0);pitch=Math.max(2.8,Math.min(6,width/170,height/75));const pattern=document.createElement('canvas');pattern.width=pattern.height=Math.round(pitch*dpr);const p=pattern.getContext('2d');p.fillStyle='#b5ce8620';const dot=Math.max(.6,pitch*dpr*.15);p.fillRect(0,0,dot,dot);bgPattern=ctx.createPattern(pattern,'repeat');dirty=true;cacheKey='';
    christmasInsets=null;
    if(presenting&&state.mode==='christmas'){
      const safe=$('christmasSafeArea').getBoundingClientRect();
      christmasInsets={left:safe.left-rect.left,top:safe.top-rect.top,right:rect.right-safe.right,bottom:rect.bottom-safe.bottom};
    }
    // Resizing resets canvas pixels; repaint this background in the same frame.
    if(state.mode==='christmas')paintChristmas(performance.now(),christmasMoving());
  }
  if(window.ResizeObserver)new ResizeObserver(resize).observe($('screen'));
  window.addEventListener('resize',resize);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);
  function content(){
    if(state.mode==='text')return state.text||' ';
    if(state.mode==='clock'){const d=new Date();return d.toLocaleTimeString('en-GB',{hour12:false})+'\n'+d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')+'  '+['星期日','星期一','星期二','星期三','星期四','星期五','星期六'][d.getDay()];}
    if(state.mode==='timer')return timer.status==='done'?'时间到\n休息一下吧':C.formatTime(C.remaining(timer,Date.now()));
    if(state.mode==='pomodoro')return (pomo.status==='done'?'阶段完成':phase==='work'?'专注时间':'休息时间')+'\n'+C.formatTime(C.remaining(pomo,Date.now()));
    if(state.mode==='status')return state.status+(state.note?'\n'+state.note:'');
    if(state.mode==='business')return C.businessText(state);
    return state.name+'\n'+state.role+(state.organization?'\n'+state.organization:'');
  }
  function makeRaster(text){
    const scroll=isScrolling(),key=[text,state.mode,state.size,scroll,width,height,fontReady].join('|');if(key===cacheKey)return;cacheKey=key;
    const family=fontReady?'Pixel':'monospace';
    const measure=(s,size)=>{rctx.font=size+'px '+family;return E.tokenize(s).reduce((n,t)=>n+(t.type==='emoji'?size:rctx.measureText(t.value).width),0);};
    const layout=D.layout(text,{width,height,size:state.size,mode:state.mode,scroll,units:s=>E.tokenize(s).map(t=>t.value)},measure);
    $('displayHint').textContent=layout.crowded?'内容较长，建议开启滚动或减少换行':'原生像素文字 · 彩色像素表情';
    renderPitch=layout.pitch;rasterW=layout.width;rasterH=layout.height;raster.width=rasterW;raster.height=rasterH;
    rctx.fillStyle='#fff';rctx.textBaseline='top';
    emojiPoints=[];
    for(const row of layout.rows){rctx.font=row.size+'px '+family;let x=scroll?4:(rasterW-row.width)/2;for(const token of E.tokenize(row.text)){if(token.type==='emoji'){emojiPoints.push({key:token.key,x,y:row.y,size:row.size});x+=row.size+row.spacing;}else{rctx.fillText(token.value,Math.round(x),row.y);x+=rctx.measureText(token.value).width+row.spacing;}}}
    const data=rctx.getImageData(0,0,rasterW,rasterH).data;points=[];
    for(let y=0;y<rasterH;y++)for(let x=0;x<rasterW;x++)if(data[(y*rasterW+x)*4+3]>100)points.push([x,y]);
    $('screenReader').textContent=text;canvas.setAttribute('aria-label',labels[state.mode][0]+'：'+text.replace(/\n/g,'，'));
  }
  function startLaugh(){if(state.mode!=='nailong')return;if(!characterReady()){toast('奶龙素材尚未加载成功，请稍候或重新加载页面');return;}laughStarted=performance.now();dirty=true;}
  $('laugh').addEventListener('click',startLaugh);
  const christmasMoving=()=>state.christmasMotion&&!reducedMotion.matches;
  function paintChristmas(now,moving){
    canvas.dataset.christmasLayout=drawChristmas(ctx,width,height,moving?Math.max(0,now-scrollOrigin):0,state.christmasNote,fontReady,christmasInsets,state.christmasScene);
  }
  function frame(now){requestAnimationFrame(frame);const festive=state.mode==='christmas';if(document.hidden||now-lastFrame<(festive?62:48))return;lastFrame=now;
    if(festive){
      const moving=christmasMoving();if(!dirty&&!moving)return;
      paintChristmas(now,moving);
      if(dirty){
        delete canvas.dataset.animation;
        const note=state.christmasNote.trim(),label=X.title+(note?' · '+note:'');
        canvas.setAttribute('aria-label',label);$('screenReader').textContent=label;
        const sceneLabel=({patrol:'送礼巡游',park:'原地动画',classic:'经典无鹿'})[state.christmasScene];
        $('previewInfo').textContent=moving?'圣诞模式 · '+sceneLabel:'圣诞模式 · 静态展示';$('displayHint').textContent='像素圣诞贺卡 · 可自定义状态';
      }
      dirty=false;return;
    }
    delete canvas.dataset.christmasLayout;
    if(!dirty&&!(state.mode==='nailong'?laughStarted!==null:isScrolling()))return;
    ctx.fillStyle=state.background;ctx.fillRect(0,0,width,height);
    if(state.dots&&bgPattern){ctx.fillStyle=bgPattern;ctx.fillRect(0,0,width,height);}
    if(state.mode==='nailong'){
      const animation=D.laugh(laughStarted,now);if(!animation.active)laughStarted=null;
      const ready=D.drawNailong(ctx,characterImage,width,height,animation,window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      canvas.dataset.animation=ready?(animation.active?'laughing':'idle'):(characterImage.complete?'error':'loading');canvas.setAttribute('aria-label',!ready?'奶龙素材尚未加载成功':animation.active?'奶龙正在无声大笑，点击重播':'奶龙待机，点击大笑（无声）');
      $('screenReader').textContent=canvas.getAttribute('aria-label');$('previewInfo').textContent='奶龙模式 · 无声 · 点击大笑';$('displayHint').textContent='点击角色即可大笑，笑完自动回到待机';dirty=false;return;
    }
    delete canvas.dataset.animation;
    const text=content();makeRaster(text);
    const y0=(height-rasterH*renderPitch)/2;let x0=(width-rasterW*renderPitch)/2;
    if(isScrolling()){const gridW=width/renderPitch,cycle=rasterW+Math.max(20,gridW*.35),offset=((now-scrollOrigin)/1000*state.speed/3)%cycle;x0=state.direction==='left'?-offset*renderPitch:(offset-cycle)*renderPitch;
      draw(x0,y0);draw(x0+cycle*renderPitch,y0);if(cycle<gridW)draw(x0+cycle*2*renderPitch,y0);
    }else draw(x0,y0);
    $('previewInfo').textContent=isScrolling()?'滚动显示 · '+state.speed+' 速度':'静态显示 · 自适应字号';dirty=false;
  }
  function draw(x0,y0){ctx.fillStyle=state.color;const size=renderPitch*.72;ctx.beginPath();for(const [x,y] of points){const px=x0+x*renderPitch,py=y0+y*renderPitch;if(px>=-renderPitch&&px<width&&py>=-renderPitch&&py<height)ctx.rect(px,py,size,size);}ctx.fill();for(const p of emojiPoints){const x=x0+p.x*renderPitch,y=y0+p.y*renderPitch,s=p.size*renderPitch;if(x+s>=0&&x<width)drawEmoji(ctx,p.key,x,y,s,p.size,Math.min(2,window.devicePixelRatio||1));}}
  async function loadFont(){try{if(document.fonts){await document.fonts.load('12px Pixel');fontReady=document.fonts.check('12px Pixel');}}catch(_){}invalidate();if(!fontReady)toast('像素字体加载失败，已使用系统字体');}
  let presentHide;
  let keepAwakeMode=read('jianguo.wake.v1');if(!['auto','compat','off'].includes(keepAwakeMode))keepAwakeMode='auto';
  const nativeWakeAvailable=Boolean(window.isSecureContext&&navigator.wakeLock&&typeof navigator.wakeLock.request==='function');
  const wakeController=window.JianguoWake.createController({
    isVisible:()=>!document.hidden,
    requestNative:nativeWakeAvailable?()=>navigator.wakeLock.request('screen'):undefined,
    makeVideo:()=>{
      const v=document.createElement('video');v.id='keepAwakeVideo';v.className='wake-video';v.muted=true;v.defaultMuted=true;v.volume=0;v.loop=true;v.playsInline=true;v.preload='auto';v.tabIndex=-1;
      v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.disableRemotePlayback=true;
      let failedSources=0;
      for(const type of ['webm','mp4']){const s=document.createElement('source');s.type='video/'+type;s.src=$('wakeMedia').dataset[type];s.addEventListener('error',()=>{if(++failedSources===2)v.dispatchEvent(new Event('error'));});v.append(s);}
      v.addEventListener('timeupdate',()=>{if(v.duration>1&&v.currentTime>.5){try{v.currentTime=.1;}catch(_){}}});
      document.body.append(v);return v;
    },
    onStatus:s=>{
      const descriptions={off:'防息屏已关闭',paused:'页面不在前台，已暂停保活',pending:'正在申请常亮 / 启动兼容播放…',native:'标准常亮已取得',dual:'标准常亮 + 兼容保活播放中',video:'兼容保活播放中（需真机确认效果）','needs-gesture':'需要点击「应用 / 重试」启动兼容保活',failed:'常亮未生效：请重试或切换增强兼容'};
      const short={off:'常亮已关闭',paused:'保活已暂停',pending:'正在申请常亮',native:'标准常亮有效',dual:'标准 + 兼容保活',video:'兼容保活播放中','needs-gesture':'点击常亮重试',failed:'常亮未生效，请重试'};
      $('wakeStatus').textContent=s.mode==='compat'&&s.method==='native'&&!s.videoError?'标准常亮已取得；兼容视频待点击「应用 / 重试」':descriptions[s.method];$('wakeStatus').dataset.method=s.method;$('wakeState').textContent=short[s.method];
      $('wakeDiagnostics').textContent='标准接口：'+(s.nativeSupported?'可用':'不支持')+' · 页面：'+(window.isSecureContext?'安全上下文':'非 HTTPS')+' · '+(document.hidden?'后台':'前台')+(s.nativeError?' · 系统：'+s.nativeError:'')+(s.videoError?' · 视频：'+s.videoError:'');
    }
  });
  $('keepAwakeMode').value=keepAwakeMode;
  $('keepAwakeMode').addEventListener('change',()=>{keepAwakeMode=$('keepAwakeMode').value;write('jianguo.wake.v1',keepAwakeMode);wakeController.setMode(keepAwakeMode,{gesture:true});});
  $('wakeRetry').addEventListener('click',()=>wakeController.resume({gesture:true}));
  $('wakeRetryPresent').addEventListener('click',()=>{showPresentBar();wakeController.resume({gesture:true});});
  function showPresentBar(){if(!presenting)return;$('presentBar').classList.remove('dim');clearTimeout(presentHide);presentHide=setTimeout(()=>$('presentBar').classList.add('dim'),4000);}
  let nativeEntered=false,fullscreenAttempt=0,fullscreenTimer;
  const inNativeFullscreen=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement||document.webkitCurrentFullScreenElement||document.webkitIsFullScreen);
  function displayFullscreenState(value){
    $('fullscreenState').dataset.state=value;
    $('fullscreenState').textContent=({pending:'正在尝试全屏',native:'系统全屏',viewport:'仅铺满网页'})[value];
  }
  function syncFullscreen(){
    if(!presenting)return;
    if(inNativeFullscreen()){clearTimeout(fullscreenTimer);nativeEntered=true;displayFullscreenState('native');resize();}
    else if(nativeEntered)exitPresent();
  }
  $('present').addEventListener('click',()=>{
    presenting=true;nativeEntered=false;const attempt=++fullscreenAttempt;
    document.body.classList.add('present');$('presentBar').hidden=false;displayFullscreenState('pending');
    const root=document.documentElement,standard=root.requestFullscreen,request=standard||root.webkitRequestFullscreen||root.webkitRequestFullScreen;
    const fallback=()=>{if(!presenting||attempt!==fullscreenAttempt)return;if(inNativeFullscreen()){syncFullscreen();return;}displayFullscreenState('viewport');};
    if(request){
      fullscreenTimer=setTimeout(fallback,1200);
      try{
        let result;
        if(standard){try{result=request.call(root,{navigationUI:'hide'});}catch(_){result=request.call(root);}}
        else result=request.call(root);
        if(result&&result.then)result.then(()=>{if(presenting&&attempt===fullscreenAttempt)syncFullscreen();},fallback);
        syncFullscreen();
      }catch(_){fallback();}
    }else fallback();
    wakeController.resume({gesture:true});unlockAudio();showPresentBar();resize();
  });
  async function exitPresent(){
    presenting=false;nativeEntered=false;fullscreenAttempt++;clearTimeout(fullscreenTimer);clearTimeout(presentHide);
    document.body.classList.remove('present');$('presentBar').hidden=true;
    const exit=document.fullscreenElement?document.exitFullscreen:document.webkitExitFullscreen||document.webkitCancelFullScreen;
    if(exit&&inNativeFullscreen()){try{await exit.call(document);}catch(_){}}
    resize();
  }
  $('exitPresent').addEventListener('click',exitPresent);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&presenting)exitPresent();});
  document.addEventListener('fullscreenchange',syncFullscreen);
  document.addEventListener('webkitfullscreenchange',syncFullscreen);
  canvas.addEventListener('click',()=>{startLaugh();showPresentBar();wakeController.resume({gesture:true});});
  canvas.addEventListener('keydown',e=>{if(state.mode==='nailong'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();startLaugh();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkTimers();invalidate();wakeController.resume();}else wakeController.suspend();});
  window.addEventListener('pagehide',()=>{persist();wakeController.suspend();});
  window.addEventListener('pageshow',()=>wakeController.resume());
  window.addEventListener('focus',()=>wakeController.resume());
  $('share').addEventListener('click',()=>{
    const base=location.protocol==='file:'?'https://junchengzhangecon.github.io/jianguo/':location.href.split('#')[0];
    $('shareUrl').value=base+'#s='+C.encode(state);
    const dialog=$('shareDialog');if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
  });
  $('closeShare').addEventListener('click',()=>$('shareDialog').close?$('shareDialog').close():$('shareDialog').removeAttribute('open'));
  $('copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('shareUrl').value);toast('配置链接已复制');}catch(_){$('shareUrl').select();toast('请长按或按 ⌘C / Ctrl+C 复制链接');}});
  $('download').addEventListener('click',()=>{if(location.protocol==='file:'){toast('这就是离线版，直接把此 HTML 文件传给手机即可');return;}const a=document.createElement('a');a.href='坚果像素屏-离线版.html';a.download='坚果像素屏-离线版.html';a.click();});
  async function initOffline(){
    if(location.protocol==='file:'){$('connection').textContent='单文件离线版 · 无需网络';$('offlineTitle').textContent='你正在使用完全离线版';$('offlineHelp').textContent='字体与程序均在此文件中。手机文件管理器需允许用浏览器打开 HTML；常亮和设置保存取决于浏览器支持。';return;}
    $('onlineUpdate').hidden=false;
    if(!('serviceWorker'in navigator)||!window.isSecureContext){$('offlineHelp').textContent='当前环境不支持离线缓存，请下载单文件离线版。线上版使用 HTTPS 可启用缓存。';return;}
    try{
      const registration=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready;
      const updateNotice=()=>{if(registration.waiting&&navigator.serviceWorker.controller)toast('新版本已下载；点页面底部「更新网页」即可切换');};
      updateNotice();registration.addEventListener('updatefound',()=>{const worker=registration.installing;if(worker)worker.addEventListener('statechange',updateNotice);});
      async function status(){try{const keys=await caches.keys();const key=keys.find(k=>k.startsWith('jianguo-pixel-v'));if(!key)return;const cache=await caches.open(key);const assets=await cache.keys();const paths=assets.map(r=>new URL(r.url).pathname);if(paths.some(p=>p.endsWith('/app.js'))&&paths.some(p=>p.endsWith('/pixel.woff2'))){$('connection').textContent=navigator.onLine?'已缓存 · 可断网使用':'离线运行 · 内容已保存在本机';$('offlineTitle').textContent='已准备好离线使用';$('offlineHelp').textContent='页面和中文像素字体已缓存。关闭网络后仍可打开此网址；也可下载单文件离线版。';}}
      catch(_){} }
      navigator.serviceWorker.addEventListener('message',status);await status();setTimeout(status,1000);
    }catch(_){$('offlineHelp').textContent='浏览器未能建立离线缓存，请使用单文件离线版。';}
  }
  paintControls();resize();loadFont();requestAnimationFrame(frame);checkTimers();initOffline();wakeController.setMode(keepAwakeMode);
  window.addEventListener('online',()=>{if(location.protocol!=='file:')$('connection').textContent='网络已连接 · 设置保存在本机';});
  window.addEventListener('offline',()=>{$('connection').textContent='离线模式 · 本机运行中';});
  if(!storageOK)toast('浏览器未允许保存设置；当前可用，但关闭后可能无法恢复');
})();
