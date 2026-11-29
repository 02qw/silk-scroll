'use strict';
const scenes=[
  {title:'甘泉礼金',no:'壹',en:'THE GOLDEN FIGURES',place:'甘泉宫',poem:'甘泉宫中，两尊金人肃然而立。<br>帝与群臣焚香礼拜，欲知其名。',detail:'壁画以甘泉宫的一问起卷。殿内两尊金人并立，武帝与臣属在殿前行礼。请看重檐下的庭院，这场礼拜为随后持节西行的故事埋下缘起。',x:.66,y:.57,focus:'66% 62%'},
  {title:'持节辞汉',no:'贰',en:'FAREWELL TO THE COURT',place:'送行仪仗',poem:'一节在手，辞别汉廷。<br>曲柄华盖之下，西行自此启程。',detail:'原画里武帝骑马临送，侍从高举曲柄华盖。张骞跪地辞别，身后有人持节牵马。画中的旌节标明使者身份，朱色仪仗将视线从宫门引向山间。',x:.585,y:.57,focus:'57% 56%'},
  {title:'西行山河',no:'叁',en:'THROUGH THE MOUNTAINS',place:'山间使团',poem:'使节越重岭，马蹄过长河。<br>云开一线，山径又向西延伸。',detail:'第三组画面描绘张骞行进途中。沿山径寻找那一列使团，人物与马匹的尺度让山显得更高。河道和云带绕过崖壁，下一段路才在眼前展开。',x:.64,y:.60,focus:'64% 64%'},
  {title:'大夏问佛',no:'肆',en:'AT THE WESTERN GATES',place:'西域佛塔',poem:'远城浮金塔，二僧候于门。<br>万里所问，至此入画。',detail:'第四组画面以城郭、城内佛塔与门外两位僧人收束全卷。在这则传说中，使者远来问佛。顺着队伍望向城门，朱衣与金塔成为旅程最后的落点。',x:.52,y:.43,focus:'70% 61%'}
];
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const images=scenes.map((s,i)=>{const img=new Image();img.src='assets/scene-'+(i+1)+'.webp';return img;});
const paint=makeLandscape($('land'),$('fallback'),images,reduced);
const chapters=document.querySelector('.chapters'), caption=document.querySelector('.caption');
const panel=$('panel'), stage=$('stage'), mouse={x:0,y:0};
let position=0,destination=0,active=0,intro=true,playing=false,displayKey='',drag=null;
const mod=n=>((n%4)+4)%4;
function setPlay(value){
  playing=value;$('auto').setAttribute('aria-pressed',String(value));$('autoLabel').textContent=value?'暂停行卷':'自动行卷';
  $('auto').querySelector('use').setAttribute('href',value?'#pause':'#play');
}
function go(index){
  const cycle=Math.floor(destination/4)*4;
  const choices=[cycle+index-4,cycle+index,cycle+index+4];
  destination=choices.reduce((a,b)=>Math.abs(a-position)<=Math.abs(b-position)?a:b);
  intro=false;setPlay(false);if(panel.open)panel.close();
}
scenes.forEach((s,i)=>{
  if(i)chapters.append(document.createElement('i'));
  const b=document.createElement('button');b.className='chapter';b.style.setProperty('--thumbnail','url('+images[i].src+')');b.innerHTML='<span class="number">'+s.no+'</span><span>'+s.title+'</span>';b.onclick=()=>go(i);chapters.append(b);
});
const nodes=[...chapters.querySelectorAll('button')];
function updateStory(){
  const nearest=Math.floor(position+.5);active=mod(nearest);
  const distance=position-nearest;
  if(Math.abs(position)>.12)intro=false;
  const s=scenes[active],key=active+'-'+intro;
  if(displayKey!==key){
    displayKey=key;
    $('title').textContent=intro?'寻佛西行':s.title;
    $('english').textContent=intro?'THE WESTWARD QUEST':s.en;
    $('kind').textContent=intro?'初唐':'第'+s.no+'幕';
    $('where').textContent=intro?'莫高窟第 323 窟':'莫高窟 · 北壁故事';
    $('poem').innerHTML=intro?'一卷青绿山河，四幕寻佛传说。<br>循张骞足迹，重游千年前的丝路。':s.poem;
    $('advance').querySelector('span').textContent='执节入画';
    $('landLabel').textContent=s.place;$('landmark').setAttribute('aria-label','细看'+s.place);
    $('folioNo').textContent='0'+(active+1);
    nodes.forEach((b,i)=>{b.classList.toggle('active',i===active);if(i===active)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  }
  const fade=Math.max(0,Math.min(1,(.49-Math.abs(distance))/.17));
  caption.style.opacity=fade;
  const mobile=stage.clientWidth<=700;
  $('landmark').style.left=((mobile?(active===3?.32:.67):s.x)-distance*1.2)*100+'%';
  $('landmark').style.top=(mobile?(active===3?.42:.41):s.y)*100+'%';
  $('landmark').style.opacity=fade;
  $('landmark').style.visibility=fade>.35?'visible':'hidden';
}
$('advance').onclick=()=>{if(intro){intro=false;destination=.08;}else{destination=Math.floor(position+.5)+1;}setPlay(false);};
$('auto').onclick=()=>setPlay(!playing);
function travel(delta){setPlay(false);destination+=delta;}
stage.addEventListener('wheel',e=>{
  e.preventDefault();const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  const unit=e.deltaMode===1?16:e.deltaMode===2?stage.clientWidth:1;
  travel(Math.max(-.48,Math.min(.48,d*unit/Math.max(680,stage.clientWidth*.88))));
},{passive:false});
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button'))return;
  setPlay(false);drag={x:e.clientX,from:position,id:e.pointerId};destination=position;
  stage.setPointerCapture(e.pointerId);stage.classList.add('grabbing');
});
stage.addEventListener('pointermove',e=>{
  const r=stage.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=(e.clientY-r.top)/r.height*2-1;
  if(drag&&e.pointerId===drag.id)destination=drag.from+(drag.x-e.clientX)/(r.width*.92);
});
function release(e){if(drag&&e.pointerId===drag.id){drag=null;stage.classList.remove('grabbing');}}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',release);
document.addEventListener('keydown',e=>{
  if(panel.open)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();intro=false;setPlay(false);destination=Math.round(destination)+(e.key==='ArrowRight'?1:-1);}
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();setPlay(!playing);}
});
const body=$('panelBody');
function show(content,nav='roam'){
  setPlay(false);body.innerHTML=content;
  document.querySelectorAll('.naventry').forEach(b=>b.classList.toggle('selected',b.id===nav));
  panel.setAttribute('aria-labelledby','dialogTitle');panel.showModal();$('closePanel').focus();
}
function head(label,title){return '<span class="sub">'+label+'</span><h2 id="dialogTitle">'+title+'</h2>';}
$('catalog').onclick=()=>{
  show(head('SCROLL CONTENTS','四幕卷目')+'<div class="cataloggrid">'+scenes.map((s,i)=>'<button data-idx="'+i+'"><img src="'+images[i].src+'" alt=""><span><b class="smallNo">'+s.no+'</b>'+s.title+'</span></button>').join('')+'</div>','catalog');
  body.querySelectorAll('[data-idx]').forEach(b=>b.onclick=()=>go(Number(b.dataset.idx)));
};
$('about').onclick=()=>show(head('COLOPHON','创作题记')+'<p>《寻佛西行》取意于初唐莫高窟第 323 窟北壁西侧的《张骞出使西域图》。画工将四个场面排成凹字形，以甘泉宫、送行仪仗、行旅和佛塔讲述西行问佛的传说。</p><p>本卷用青绿山水将四幕横向连缀。山峦、殿宇和城郭由 Seedream 5.5 重新绘制，属于当代艺术演绎。历史上的张骞首次出使，旨在联络大月氏；寻佛缘起来自壁画传说。</p><p><a href="https://www.dha.ac.cn/info/1425/3576.htm" target="_blank" rel="noopener">参阅敦煌研究院《莫高窟第323窟》 ↗</a></p>','about');
$('landmark').onclick=()=>{
  const s=scenes[active];
  show(head('卷'+s.no+'　/　画中细读',s.place)+'<img class="detailImg" src="'+images[active].src+'" alt="'+s.title+'画面局部" style="object-position:'+s.focus+'"><p>'+s.detail+'</p>');
};
$('closePanel').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel)panel.close();});
panel.addEventListener('close',()=>document.querySelectorAll('.naventry').forEach(b=>b.classList.toggle('selected',b.id==='roam')));
$('roam').onclick=()=>{if(panel.open)panel.close();setPlay(false);destination=position=0;intro=true;};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{ $('fullscreen').title='当前窗口不支持全屏'; }};
document.addEventListener('fullscreenchange',()=>{const label=document.fullscreenElement?'退出全屏':'全屏观卷';$('fullscreen').title=label;$('fullscreen').setAttribute('aria-label',label);});
let audio=null,notes=null,note=0;
function buildAudio(){
  const ctx=new AudioContext(),master=ctx.createGain();master.gain.value=.19;master.connect(ctx.destination);
  const windBuffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=windBuffer.getChannelData(0);
  let last=0;for(let i=0;i<samples.length;i++){last=(last+.035*(Math.random()*2-1))/1.035;samples[i]=last;}
  const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter();wind.buffer=windBuffer;wind.loop=true;filter.type='lowpass';filter.frequency.value=620;wind.connect(filter);filter.connect(master);wind.start();
  function pluck(){
    const freq=[196,293.66,329.63,246.94,220,392,293.66,220][note++%8];
    [1,2,3].forEach((harmonic,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=freq*harmonic;
      const t=ctx.currentTime;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.13/(harmonic*harmonic),t+.035);gain.gain.exponentialRampToValueAtTime(.0001,t+3.8-i*.6);osc.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+4);});
  }
  return {ctx,pluck};
}
$('sound').onclick=async()=>{
  audio??=buildAudio();const on=$('sound').getAttribute('aria-pressed')!=='true';
  if(on){await audio.ctx.resume();audio.pluck();notes=setInterval(audio.pluck,2850);}else{clearInterval(notes);await audio.ctx.suspend();}
  $('sound').setAttribute('aria-pressed',String(on));$('sound').setAttribute('aria-label',on?'关闭环境声':'开启环境声');$('sound').title=on?'关闭环境声':'开启环境声';
};
const dust=$('dust'),ctx=dust.getContext('2d');
function drawDust(time){
  if(reduced)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(dust.width!==w||dust.height!==h){dust.width=w;dust.height=h;}
  ctx.clearRect(0,0,w,h);
  for(let i=0;i<23;i++){
    const x=(i*179.31+time*(2+i%4)-position*23)%(w+100);
    const y=(i*115.67+h*.2+Math.sin(time*.14+i)*11)%(h+10);
    ctx.fillStyle='rgba(249,224,161,'+(.10+.16*(1+Math.sin(time*.5+i))/2)+')';ctx.beginPath();ctx.arc(x,y,.65+i%3*.28,0,Math.PI*2);ctx.fill();
  }
}
let lastTime=0;
function frame(now){
  const dt=Math.min(.06,(now-lastTime)/1000);lastTime=now;
  if(playing&&!document.hidden)destination+=dt*.046;
  position+=(destination-position)*(reduced?1:1-Math.exp(-dt*(drag?26:9)));
  if(Math.abs(destination-position)<.00005)position=destination;
  tickQuest(now,dt);updateStory();paint(position,now/1000,mouse);drawDust(now/1000);
  requestAnimationFrame(frame);
}



