// First chapter: each line owns a camera position, a subject and a visible action.
const palaceShots = {
  welcome: ['welcome','灯前 · 对视','抬头看'],
  statues: ['statues','张骞所见','看向侍者'],
  witness: ['witness','越肩 · 问名','低头看绢'],
  shadow: ['silk','张骞所见','请她移灯'],
  moved: ['silk','桌边 · 移灯','记下所见'],
  choice: ['silk','张骞所见',''],
  trace: ['silk','笔下 · 摹像','留出空行'],
  note: ['silk','笔下 · 记言','留出空行'],
  finish: ['silk','窄绢 · 待问','携绢出宫']
};
const palace=document.createElement('div');palace.id='palaceFilm';palace.setAttribute('aria-hidden','true');
palace.innerHTML='<div class="palacePlate"></div><div class="palacePlate"></div><div class="lampLight"></div><img class="lampShadow" alt=""><img class="handLamp" alt=""><div class="silkMark"><img alt=""><span>甘泉宫有金人两尊<br><small>掌灯人述</small></span><i>名号　＿＿＿</i></div>';
stage.append(palace);
const plates=[...palace.querySelectorAll('.palacePlate')];
const shotAsset=n=>'assets/ganquan/'+n+'.webp';
palace.querySelectorAll('.handLamp,.lampShadow').forEach(img=>img.src=shotAsset('lamp'));
palace.querySelector('.silkMark img').src=shotAsset('tracing');
let currentPlate='',frontPlate=0;
function warmPalace(){
 for(const asset of ['welcome','statues','witness','silk']){const img=new Image();img.src=shotAsset(asset);}
}
function palaceView(key){
 document.body.classList.toggle('palaceMode',Boolean(key));
 if(!key){palace.removeAttribute('data-shot');currentPlate='';return;}
 const asset=palaceShots[key][0];
 if(asset!==currentPlate){
   frontPlate=1-frontPlate;
   const next=plates[frontPlate];
   next.style.backgroundImage='url("'+shotAsset(asset)+'")';
   next.dataset.asset=asset;next.classList.add('visible');
   plates[1-frontPlate].classList.remove('visible');currentPlate=asset;
 }
 palace.dataset.shot=key;
 palace.dataset.record=choices[0]===1?'note':'trace';
}
stage.addEventListener('pointermove',e=>{
 if(!document.body.classList.contains('palaceMode')||reduced)return;
 const r=stage.getBoundingClientRect();
 palace.style.setProperty('--look',((e.clientX-r.left)/r.width-.5)*1.2+'deg');
});


const lampHandle=palace.querySelector('.handLamp');
lampHandle.draggable=false;
let grip=null;
lampHandle.addEventListener('pointerdown',e=>{
 if(palace.dataset.shot!=='shadow')return;
 e.preventDefault();e.stopPropagation();grip=e.clientX;lampHandle.setPointerCapture(e.pointerId);
});
lampHandle.addEventListener('pointermove',e=>{
 if(grip===null)return;
 const distance=Math.max(0,e.clientX-grip);
 palace.style.setProperty('--sweep',Math.min(1,distance/(stage.clientWidth*.12)));
 if(distance>stage.clientWidth*.1){grip=null;advanceLine();}
});
function releaseLamp(){grip=null;palace.style.removeProperty('--sweep');}
lampHandle.addEventListener('pointerup',releaseLamp);
lampHandle.addEventListener('lostpointercapture',releaseLamp);
