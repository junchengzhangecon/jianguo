const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');

test('圣诞配置独立保存、分享，状态可以留空',()=>{
  const s=C.decode(C.encode({mode:'christmas',christmasNote:'Working',christmasMotion:false,text:'原来的内容',scroll:true}));
  assert.equal(s.mode,'christmas');
  assert.equal(s.christmasNote,'Working');
  assert.equal(s.christmasMotion,false);
  assert.equal(s.text,'原来的内容');assert.equal(s.scroll,true);
  assert.equal(C.normalize({christmasNote:'',christmasMotion:0}).christmasNote,'');
  assert.equal(C.normalize({christmasMotion:0}).christmasMotion,true);
  assert.equal(Array.from(C.normalize({christmasNote:'节'.repeat(80)}).christmasNote).length,32);
});

test('雪橇慢速巡游、原地动画和经典无鹿可以保存并通过链接分享',()=>{
  for(const christmasScene of ['patrol','park','classic']){
    const s=C.decode(C.encode({mode:'christmas',christmasScene,christmasMotion:false}));
    assert.equal(s.christmasScene,christmasScene);
    assert.equal(s.christmasMotion,false);
  }
  assert.equal(C.normalize({mode:'christmas'}).christmasScene,'patrol');
  assert.equal(C.normalize({christmasScene:'unknown'}).christmasScene,'patrol');
});

test('标题大小写固定，横屏和竖屏使用不同布局且保持等比',()=>{
  const X=require('../christmas.js');
  assert.equal(X.title,'Merry Christmas');
  for(const [w,h,want] of [[936,432,'landscape'],[608,328,'landscape'],[390,820,'portrait'],[270,260,'portrait'],[500,310,'landscape']]){
    const l=X.layout(w,h);
    assert.equal(l.orientation,want);
    assert.ok(Math.abs(l.drawWidth/l.width-l.drawHeight/l.height)<1e-10);
    assert.ok(l.x>=0&&l.y>=0&&l.x+l.drawWidth<=w+1e-8&&l.y+l.drawHeight<=h+1e-8);
  }
});
