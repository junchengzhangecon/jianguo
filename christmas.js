(function(root){
  'use strict';
  const title='Merry Christmas',night='#08122b',cream='#fff3dc',gold='#ffd176';
  // 5×7 lettering, with real lowercase glyphs rather than small capitals.
  const letters={M:[17,27,21,21,17,17,17],e:[0,0,14,17,31,16,15],r:[0,0,22,25,16,16,16],y:[0,0,17,17,15,1,14],C:[14,17,16,16,16,17,14],h:[16,16,22,25,17,17,17],i:[4,0,12,4,4,4,14],s:[0,0,15,16,14,1,30],t:[8,8,30,8,8,9,6],m:[0,0,26,21,21,21,21],a:[0,0,14,1,15,17,15]};
  const suit={d:'#872b4e',r:'#e85367',l:'#ff7890',w:'#fff3dc',b:'#c2d8ef',s:'#ffc5a2',p:'#eb8e83',k:'#312341',g:'#ffd176'};
  const santa=[
    '......rrrlww......','....rrrlrrrwb.....','...rrlrrrrrr......','..rrlrrrrrrrd.....',
    '..wwwwwwwwwwb.....','...wsspsssbw......','...wskssksbw......','..wwsspssswwb.....',
    '..wwwwwwwwwwb.....','..bwwwwwwwbbb.....','..rrbwwwwbrrrd....','..rlrrbbrrrrrd....',
    '.rrlrrrrrrrrrd....','.wwrrrrrrrrrww....','..wrrrrrrrrrwb....','..rkkkkgkkkkrd....',
    '..rlrrrggrrrrd....','..rlrrrrrrrrrd....','..wwwwwwwwwwwb....','...rrrd.rrrrd.....',
    '...kkkk.kkkk......','..kkkkk.kkkkk.....'
  ];
  const santaCoat=santa.slice(0,19);
  const treeX=40,route={cycle:18500,stop:6700,stepOff:7600,atTree:10000,place:10800,headBack:11600,board:13900,depart:14600,fade:17500};
  const antlers='#e9b575',coat='#ce8750',shade='#9d5942',hoof='#312341';
  const reindeer=[
    '...............a..a...', '..............a...a...', '...............a.aa...', '...............aaaa...',
    '..............eaa.....', '..............east....', '...............ttkt...', '..............stttmm..',
    '..............stmmmmn.', '..s..........stmmss...', '...s........stgg......', '...ttttttttttsgg......',
    '....ttttttttttt.......', '....sstttttttss.......', '.....sssssssss........', '......s.....s.........'
  ];
  const fur={a:antlers,t:coat,s:shade,m:'#ffe0b2',e:'#eeb382',k:hoof,g:'#6ed0ad'};
  const leadFur={...fur,n:'#ff536a',g:'#eaa45d'},trailFur={...fur,n:hoof};
  const ornaments=[[-1,-47],[-5,-40],[5,-37],[-10,-31],[1,-29],[10,-27],[-15,-21],[-5,-19],[6,-17],[15,-14],[-20,-10],[-8,-9],[3,-8],[13,-7]];
  const palette=['#ff8ba5',gold,'#87eaea','#b7f49b'];
  function layout(w,h,classic=false){
    const wide=w/h>=1.55,landHeight=classic?120:158;
    const width=wide?Math.min(classic?326:380,Math.max(classic?222:245,Math.round(landHeight*w/h))):128;
    const height=wide?landHeight:Math.min(320,Math.max(classic?220:247,Math.round(128*h/w)));
    const scale=Math.min(w/width,h/height),drawWidth=width*scale,drawHeight=height*scale;
    return {width,height,drawWidth,drawHeight,x:(w-drawWidth)/2,y:(h-drawHeight)/2,orientation:wide?'landscape':'portrait',wide};
  }
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
  function sprite(c,data,palette,x,y,scale=1){
    data.forEach((row,j)=>{for(let i=0;i<row.length;){let end=i+1;while(row[end]===row[i])end++;if(palette[row[i]])rect(c,palette[row[i]],x+i*scale,y+j*scale,(end-i)*scale,scale);i=end;}});
  }
  function star(c,x,y,r,color,core){
    rect(c,color,x-r,y,2*r+1,1);rect(c,color,x,y-r,1,2*r+1);
    if(r>2){rect(c,color,x-1,y-1,3,3);rect(c,core||cream,x,y,1,1);}
  }
  function word(c,str,x,y,scale,color,shadow){
    const left=Math.round(x-(str.length*6-1)*scale/2);
    for(const [ox,oy,ink] of [[1,2,shadow],[0,0,color]]){
      c.fillStyle=ink;
      Array.from(str).forEach((char,i)=>letters[char].forEach((bits,j)=>{for(let k=0;k<5;k++)if(bits&(16>>k))c.fillRect(left+(6*i+k)*scale+ox,y+j*scale+oy,scale,scale);}));
    }
  }
  function gift(c,x,y,w,h,color,ribbon){
    rect(c,'#152746',x-1,y+h,w+2,2);rect(c,color,x,y,w,h);
    rect(c,ribbon,x+Math.floor(w/2),y,2,h);rect(c,ribbon,x-1,y,w+2,2);
    rect(c,ribbon,x+Math.floor(w/2)-3,y-2,3,1);rect(c,ribbon,x+Math.floor(w/2)+2,y-2,3,1);
  }
  const deliveryBox=(c,x,y)=>gift(c,x,y,9,12,'#916adf',cream);
  function drawTree(c,x,y,t){
    const grown=value=>Math.round(value*1.46);
    rect(c,'#90506a',x-4,y-11,8,12);rect(c,'#ce8a71',x-3,y-10,2,10);
    for(const [start,length,w] of [[-55,23,13],[-45,25,18],[-35,26,23],[-25,21,26]]){
      for(let i=0;i<length;i++){
        const half=grown(Math.floor(1+i*w/length)),top=grown(start+i),rows=grown(start+i+1)-top;
        rect(c,i<length-5?'#177a65':'#115044',x-half,y+top,2*half+1,rows);
        rect(c,'#2ab18b',x-half+Math.floor(half/5),y+top,Math.ceil(half*.76),rows);
        if(i===length-3){rect(c,'#b5e4dc',x-half,y+top,Math.min(6,half),1);rect(c,'#5aaf9f',x+half-7,y+top,5,1);}
      }
    }
    ornaments.forEach(([dx,dy],i)=>{
      const lit=(Math.floor(t/500)+i)%5!==0,color=palette[i%palette.length];
      rect(c,lit?color:'#548b73',x+grown(dx),y+grown(dy),2,2);
      if(lit&&i%3===0)rect(c,cream,x+grown(dx),y+grown(dy),1,1);
    });
    star(c,x,y+grown(-58),4,gold,cream);
    gift(c,x+grown(-17),y-7,11,8,'#e05f78',gold);gift(c,x+grown(10),y-10,13,11,'#7974cb','#b9f4da');
  }
  function drawClassicSanta(c,x,y,t){
    const raised=Math.floor(t/460)%4!==1,off=raised?0:4;
    rect(c,'#21395a',x-16,y+1,38,3);sprite(c,santa,suit,x-14,y-43,2);
    rect(c,suit.d,x+10,y-22,9,7);rect(c,suit.r,x+12,y-26+off,7,10-off);
    rect(c,suit.w,x+14,y-30+off,6,3);rect(c,suit.r,x+14,y-34+off,6,4);
    rect(c,suit.l,x+13,y-32+off,2,2);
    if(raised){rect(c,'#8cc6e4',x+22,y-35,2,3);rect(c,'#8cc6e4',x+24,y-31,2,1);}
  }
  function deer(c,x,y,t,lead){
    const phase=(Math.floor(t/155)+(lead?1:0))%4,bob=phase===1||phase===3?1:0;
    const strides=[-3,0,3,0];
    for(const [i,leg] of [7,14,8,15].entries()){
      const swing=strides[(phase+(i%2)*2+(i>=2?1:0))%4],tip=x+leg+swing,knee=x+leg+Math.sign(swing);
      rect(c,i<2?shade:coat,x+leg,y-9-bob,2,5);
      rect(c,i<2?shade:coat,knee,y-5-bob,2,3);
      rect(c,hoof,tip,y-2-bob,3,2);
    }
    sprite(c,reindeer,lead?leadFur:trailFur,x,y-24-bob);
  }
  function rein(c,x,y,end,rise){
    let prev=y;
    for(let i=0;i<5;i++){
      const start=x+Math.floor((end-x)*i/5),stop=x+Math.floor((end-x)*(i+1)/5);
      const row=y+Math.round(rise*i/4);
      if(row!==prev)rect(c,'#c08a64',start,Math.min(prev,row),1,Math.abs(row-prev)+1);
      rect(c,'#c08a64',start,row,stop-start+1,1);prev=row;
    }
  }
  function drawConvoy(c,x,y,t,{rider=true,loaded=true,resting=false}={}){
    // All offsets are whole virtual pixels, including the runners and gait.
    rect(c,'#37587f',x+2,y+4,104,2);
    rein(c,x+43,y-(rider?26:17),x+73,rider?12:3);rein(c,x+70,y-16,x+101,1);
    deer(c,x+55,y,resting?0:t,false);deer(c,x+83,y,resting?0:t,true);
    rect(c,'#5d3156',x+1,y-21,4,12);rect(c,'#5d3156',x+4,y-13,35,6);
    if(rider){
      sprite(c,santa,suit,x+16,y-49,2);
      const wave=Math.floor(t/460)%4!==1,hand=y-(wave?34:26);
      rect(c,suit.r,x+40,hand,5,y-16-hand);rect(c,suit.w,x+41,hand-1,5,3);rect(c,suit.r,x+42,hand-5,5,4);
    }
    if(loaded)deliveryBox(c,x+4,y-25);
    gift(c,x+13,y-22,9,9,'#3caa8b',gold);
    gift(c,x+7,y-17,10,7,'#e4608c',gold);
    // Raised bow, gilded trim, struts, and upturned runner tips.
    rect(c,'#b93463',x+1,y-14,41,7);rect(c,'#b93463',x+40,y-18,6,8);
    rect(c,'#6b2b51',x+4,y-8,35,4);rect(c,'#ff798b',x+2,y-14,38,2);
    rect(c,gold,x+40,y-18,6,2);rect(c,gold,x+4,y-11,34,1);
    rect(c,'#bd8467',x+8,y-5,3,6);rect(c,'#bd8467',x+33,y-5,3,6);
    rect(c,gold,x+2,y+1,44,2);rect(c,gold,x+45,y-1,3,3);rect(c,gold,x+47,y-3,3,3);
  }
  const fraction=(t,from,to)=>Math.max(0,Math.min(1,(t-from)/(to-from)));
  const mix=(a,b,u)=>Math.round(a+(b-a)*u);
  function drawCourier(c,x,y,t,{returning,running,carrying,crouch}){
    const step=running?Math.floor(t/135)%4:0,bob=running&&step%2?2:0;
    const swing=running?[3,-1,-3,1][step]:0;
    rect(c,'#37587f',x-13,y+1,26,2);
    c.save();c.translate(x,y);c.scale(returning?1:-1,1);
    for(const side of [-1,1]){
      const boot=side*(5+swing),lift=running&&side*swing>0?2:0;
      rect(c,suit.d,side*6-2,-9,6,7-lift);rect(c,suit.k,boot-3,-4-lift,8,4);
    }
    sprite(c,santaCoat,suit,-16,-45+crouch-bob,2);
    if(carrying){rect(c,suit.r,10,-24+crouch,8,5);rect(c,suit.w,16,-23+crouch,5,4);}
    c.restore();
  }
  function drawSleighScene(c,w,wide,ground,treeY,ms,t,preset){
    const park=preset==='park',local=ms%route.cycle;
    const start=wide?Math.min(w-113,Math.round(w*.78)-53):17;
    const stop=wide?Math.max(77,Math.round(w*.30)-26):6;
    const approaching=local<route.stop,departing=local>=route.depart;
    const ride=fraction(local,0,route.stop),travel=ride*ride*(3-2*ride);
    const x=park?(wide?Math.max(73,Math.round(w*.56)-53):6):mix(start,stop,travel)-Math.round((wide?14:4)*fraction(local,route.depart,route.fade));
    const fade=local>=route.fade?1-fraction(local,route.fade,route.cycle):ms>=route.cycle&&local<440?local/440:1;
    const bounce=!park&&(approaching||departing)?Math.round(1.5*Math.sin(t/250)):0,runnerY=ground-1+bounce;
    c.save();c.globalAlpha=park?1:fade;c.translate(x+107,runnerY);c.scale(-1,1);
    drawConvoy(c,0,0,t,{rider:park||local<route.stepOff||local>=route.board,loaded:park||approaching,resting:!park&&!approaching&&!departing});
    c.restore();
    if(park||approaching)return;

    const dropped=local>=route.place,byTreeX=treeX-5,byTreeY=treeY-10;
    if(dropped){
      c.save();c.globalAlpha=fade;deliveryBox(c,byTreeX,byTreeY);
      if(local<route.place+700)star(c,byTreeX+12,byTreeY-4,2,gold);
      c.restore();
    }
    if(local>=route.board)return;
    const seatX=x+76,walkToX=byTreeX+22,walkToY=treeY+2;
    if(local<route.stepOff){
      const lift=fraction(local,route.stop,route.stepOff);
      deliveryBox(c,mix(x+94,seatX-20,lift),mix(runnerY-25,runnerY-29,lift));return;
    }
    const returning=local>=route.headBack;
    const walk=fraction(local,returning?route.headBack:route.stepOff,returning?route.board:route.atTree);
    const santaX=returning?mix(walkToX,seatX,walk):mix(seatX,walkToX,walk);
    const stepY=ground+3,seatY=runnerY-5;
    const santaY=returning?mix(walkToY,stepY,walk)+mix(0,seatY-stepY,fraction(walk,.80,1)):
      mix(stepY,walkToY,walk)+mix(seatY-stepY,0,fraction(walk,0,.22));
    const placing=fraction(local,route.atTree,route.place),crouch=Math.round(5*Math.sin(Math.PI*placing));
    drawCourier(c,santaX,santaY,t,{returning,running:walk<1,carrying:!dropped,crouch});
    if(!dropped){
      const giftX=mix(santaX-20,byTreeX,placing),giftY=mix(santaY-24,byTreeY,placing);
      deliveryBox(c,giftX,giftY);
    }
  }
  function treeBank(c,y,ground){
    // In the tall layout the tree stands on a small drift connected to the road.
    for(let x=0;x<100;x+=3){
      const rise=Math.round(((x-treeX)/9)**2),edge=y+2+rise;
      if(edge>=ground-5)continue;
      rect(c,'#395b85',x,edge,3,ground-edge-5);
      rect(c,'#7898bc',x,edge,3,1);
    }
  }
  function wrap(c,value,max){
    if(c.measureText(value).width<=max)return [value];
    const chars=Array.from(value);let best=1,score=Infinity;
    for(let i=1;i<chars.length;i++){
      const a=c.measureText(chars.slice(0,i).join('').trim()).width,b=c.measureText(chars.slice(i).join('').trim()).width;
      const penalty=(chars[i]===' '||chars[i-1]===' '?0:10)+Math.abs(a-b)+Math.max(0,Math.max(a,b)-max)*4;
      if(penalty<score){score=penalty;best=i;}
    }
    return [chars.slice(0,best).join('').trim(),chars.slice(best).join('').trim()].filter(Boolean);
  }
  function prepareStatus(c,note,fontReady){
    const max=104;
    const font='12px '+(fontReady?'Pixel, monospace':'monospace');c.font=font;
    const lines=wrap(c,note,max-12),wide=Math.min(max,Math.max(54,Math.ceil(Math.max(...lines.map(line=>c.measureText(line).width)))+12));
    return {font,lines,wide};
  }
  function drawStatus(c,{font,lines,wide},x,y){
    c.font=font;c.textAlign='center';c.textBaseline='middle';
    const left=Math.round(x-wide/2),h=lines.length>1?26:17;
    rect(c,'#487d8f',left+2,y,wide-4,h);rect(c,'#487d8f',left,y+2,wide,h-4);
    rect(c,'#122b46',left+2,y+1,wide-4,h-2);rect(c,'#122b46',left+1,y+3,wide-2,h-6);
    c.fillStyle='#aeeedc';lines.forEach((line,i)=>c.fillText(line,x,y+(lines.length===1?9:8+i*11),wide-10));
  }
  // Repeatable positions avoid random flicker and keep title, tree and face clear.
  const stars=Array.from({length:36},(_,i)=>({x:(i*89+17)%251,y:(i*37+9)%103,size:i%7===0?2:1,phase:i*223}));
  const flakes=Array.from({length:42},(_,i)=>({x:(i*61+13)%251,y:(i*29+5)%167,speed:4+(i%6)*2,size:i%11===0?2:1}));
  const rightFlakes=Array.from({length:29},(_,i)=>({x:(i*61+13)%101,y:(i*47+8)%173,speed:6+(i%5)*2,size:i%5===0?2:i%3===0?1:0}));
  function scene(c,l,ms,status,extent,preset){
    const classic=preset==='classic',{width:w,height:h,wide}=l,x=Math.floor(w/2);
    const extra=wide?0:h-(classic?220:247),shift=Math.floor(extra*(classic ? .49 : .38));
    const ground=wide?(classic?101:147):(classic?188:229)+Math.floor(extra*(classic ? .69 : .76)),t=ms%240000;
    const treeY=ground+(wide?1:classic?9:-33);
    const {left,top,right,bottom}=extent,skyWidth=right-left,skyHeight=ground-top;
    rect(c,night,left,top,skyWidth,bottom-top);
    const sky=c.createLinearGradient(0,top,0,ground);sky.addColorStop(0,night);sky.addColorStop(1,'#213c64');rect(c,sky,left,top,skyWidth,skyHeight);
    for(const s of stars){
      const sx=left+5+Math.floor(s.x*(skyWidth-10)/251),sy=top+7+Math.floor(s.y*(skyHeight-20)/103),light=(Math.floor((t+s.phase)/480)%5);
      const color=light<2?'#4e719e':light===4?'#ffe6a7':'#8eafd2';
      if(s.size===2)star(c,sx,sy,2,color);else rect(c,color,sx,sy,1,1);
    }
    // Two stepped drifts and a restrained rim frame anchor the low-res scene.
    for(let i=left;i<right;i+=4){
      const ridge=Math.round(4*Math.sin(i*.032)+2*Math.sin(i*.08));
      rect(c,'#345580',i,ground-6+ridge,4,bottom-ground+6-ridge);
      rect(c,'#8eaccd',i,ground+Math.round(3*Math.sin(i*.058)),4,2);
      const bank=ground+2+Math.round(3*Math.sin(i*.058));
      rect(c,'#55769e',i,bank,4,bottom-bank);
      if(!wide){const slope=ground+14+Math.round(6*Math.sin(i*.065))+Math.floor(extra*.12);rect(c,'#39557f',i,slope,4,Math.max(0,bottom-slope));}
    }
    // Snow runs behind the illustrations and lettering.
    for(const f of flakes){const y=top+3+Math.floor((f.y+t*f.speed/1000)%(skyHeight-5)),sx=left+3+Math.floor((f.x+4+3*Math.sin(t/1150+f.y))%(skyWidth-6));rect(c,f.size===2?'#b6d5ec':'#6889b3',sx,y,f.size,f.size);}
    const snowStart=Math.floor(w*.60),snowWidth=right-snowStart-10;
    for(const f of rightFlakes){
      const span=skyHeight-9,sx=snowStart+5+Math.round(f.x*snowWidth/101+2*Math.sin(t/1040+f.y));
      const sy=top+4+Math.floor((f.y*span/173+t*f.speed/1000)%span);
      if(f.size)star(c,sx,sy,f.size,f.size===2?'#d2e9ff':'#a3c6e5');else rect(c,'#7d9ec4',sx,sy,1,1);
    }
    for(let i=0;i<15;i++){const px=left+5+(i*37)%(skyWidth-12),py=ground+7+i*11%Math.max(1,bottom-ground-9);rect(c,i%3===0?'#7b9abf':'#47648c',px,py,2+i%3,1);}
    if(!wide&&!classic)treeBank(c,treeY,ground);
    drawTree(c,treeX,treeY,t);
    if(classic)drawClassicSanta(c,wide?w-37:92,ground,t);
    else drawSleighScene(c,w,wide,ground,treeY,ms,t,preset);
    const starY=wide?12:20+shift;
    rect(c,'#57678d',x-21,starY,12,1);rect(c,'#57678d',x+9,starY,12,1);
    star(c,x,starY,4,gold,cream);star(c,x-26,starY,1,'#a1c9ed');star(c,x+26,starY,1,'#a1c9ed');
    const [merry,christmas]=title.split(' ');
    word(c,merry,x,wide?20:31+shift,3,gold,'#89455a');
    word(c,christmas,x,wide?45:58+shift,2,cream,'#6b4c7b');
    if(status)drawStatus(c,status,x,wide?68:81+shift);
    else {rect(c,'#5c779c',x-16,wide?75:87+shift,32,1);star(c,x,wide?75:87+shift,2,'#9dcbbf');}
    for(const px of [4,w-13]){rect(c,'#7191b5',px,5,9,1);rect(c,'#7191b5',px===4?px:px+8,5,1,7);}
  }
  function composition(w,h,insets,classic){
    if(!insets){const l=layout(w,h,classic);return {l,ox:0,oy:0,bw:l.width,bh:l.height};}
    const pad=(v,limit)=>Math.min(Math.max(0,v),limit/4);
    const left=pad(insets.left,w),top=pad(insets.top,h),right=pad(insets.right,w),bottom=pad(insets.bottom,h);
    const l=layout(w-left-right,h-top-bottom,classic);l.x+=left;l.y+=top;
    const s=l.drawWidth/l.width;
    // Extend the same virtual pixel grid into the margins. One extra pixel
    // overscans edges at fractional device pixel ratios (e.g. 1.25).
    const ox=Math.ceil(l.x/s)+1,oy=Math.ceil(l.y/s)+1;
    const bw=ox+l.width+Math.ceil((w-l.x-l.drawWidth)/s)+1;
    const bh=oy+l.height+Math.ceil((h-l.y-l.drawHeight)/s)+1;
    return {l,ox,oy,bw,bh};
  }
  function createRenderer(){
    const buffer=document.createElement('canvas'),c=buffer.getContext('2d',{alpha:false});
    let priorNote,priorFont,status;
    return function draw(ctx,w,h,ms,note,fontReady,insets,preset='patrol'){
      const {l,ox,oy,bw,bh}=composition(w,h,insets,preset==='classic'),s=l.drawWidth/l.width;
      if(buffer.width!==bw||buffer.height!==bh){buffer.width=bw;buffer.height=bh;}
      if(priorNote!==note||priorFont!==fontReady){priorNote=note;priorFont=fontReady;status=note.trim()?prepareStatus(c,note.trim(),fontReady):null;}
      c.setTransform(1,0,0,1,ox,oy);scene(c,l,ms,status,{left:-ox,top:-oy,right:bw-ox,bottom:bh-oy},preset);
      ctx.save();ctx.imageSmoothingEnabled=false;rect(ctx,night,0,0,w,h);
      ctx.drawImage(buffer,l.x-ox*s,l.y-oy*s,bw*s,bh*s);ctx.restore();
      return l.orientation;
    };
  }
  const api={title,layout,createRenderer};root.JianguoChristmas=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
