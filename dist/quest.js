'use strict';
const acts=[
 {who:'掌灯侍者',ask:'殿中金人无名。使君西行，打算带什么去问？',opts:['摹下金人容貌','录下宫人所述'],items:['金人摹本','宫人手记'],reply:['这幅素绢给你。先描眉眼，金人的神情最难记。','我把宫人的话念给你听。到了西域，拿这卷竹简去问。'],spot:'上前问侍者'},
 {who:'执节郎',ask:'关山道远。红旌与通关牒，哪一样放在鞍前？',opts:['举起汉节','收好关牒'],items:['朱旌','关牒'],reply:['举高些！让后队也看见节旄，大伙儿就跟得上你。','印信已齐。过关时出示这封牒书，莫让雨水打湿。'],spot:'拜别领节'},
 {who:'山中向导',ask:'雾正漫过河谷。走古渡，还是翻过山脊？',opts:['沿河寻渡','登岭望塔'],items:['古渡水路','葱岭山道'],reply:['听见桨声了么？牵好马，船家就在雾里等我们。','跟紧我。翻过前面那道岭，就能望见城里的塔。'],spot:'向导问路'},
 {who:'城门僧人',ask:'远来的使君，想以何事相问？',opts:['请教金人名号','询问东传之路'],items:['问名','问路'],reply:['使君且进塔来，让我细看你从汉地带来的凭据。','请记下今日相逢。等你回到东方，这条路就又多了一位知者。'],spot:'城门会僧'}
];
const rider=document.createElement('div');rider.id='rider';rider.setAttribute('aria-hidden','true');stage.append(rider);
const beacon=document.createElement('button');beacon.id='beacon';stage.append(beacon);
const hud=document.createElement('section');hud.id='questHud';hud.setAttribute('aria-live','polite');document.body.append(hud);
const portrait=document.createElement('img');portrait.id='speakerPortrait';portrait.alt='';stage.append(portrait);
let quest=false,act=0,phase='approach',walking=false,path=0,gait=0,choices=[];
function startQuest(){
 quest=true;document.body.classList.add('inQuest');intro=false;act=0;path=0;phase='approach';choices=[];position=destination=0;walking=false;setPlay(false);refreshQuest();
}
function exitQuest(){quest=false;walking=false;document.body.classList.remove('inQuest','riverPath','ridgePath','speaking');intro=true;position=destination=0;displayKey='';}
function refreshQuest(){
 const a=acts[act];let line='',actions=[];
 if(phase==='approach'){line='前往'+scenes[act].place+'，'+a.spot+'。';actions=[[walking?'勒马停步':'策马上前',toggleRide]];}
 if(phase==='talk'){line=(act===3?'你取出'+acts[0].items[choices[0]]+'。':'')+a.ask;actions=a.opts.map((t,i)=>[t,()=>choose(i)]);}
 if(phase==='answer'){line=a.reply[choices[act]];actions=[[act===3?'收录行记':'启程西行',depart]];}
 if(phase==='cross'){line=(walking?'马蹄渐远，':'你停马回望，')+'前方是'+scenes[act+1].title+'。';actions=[[walking?'勒马停步':'继续赶路',toggleRide]];}
 if(phase==='end'){line='你携'+acts[0].items[choices[0]]+'、持'+acts[1].items[choices[1]]+'，经'+acts[2].items[choices[2]]+'抵达大夏。此行以「'+acts[3].items[choices[3]]+'」记入归卷。';actions=[['重走此路',startQuest],['回到卷首',exitQuest]];}
 const speaking=phase==='talk'||phase==='answer';
 document.body.classList.toggle('speaking',speaking);
 if(speaking)portrait.src='assets/speaker-'+act+'.webp';
 const name=phase==='end'?'西域行记':phase==='talk'||phase==='answer'?a.who:'张骞';
 hud.innerHTML='<div class="questMark">卷'+scenes[act].no+'<small>'+scenes[act].title+'</small></div><div class="questSpeech"><b>'+name+'</b><p>'+line+'</p></div><div class="questButtons"></div>';
 actions.forEach(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;hud.lastChild.append(b);});
 beacon.textContent='◇　'+a.spot;beacon.style.display=phase==='approach'?'block':'none';
}
function toggleRide(){walking=!walking;refreshQuest();}
function choose(i){choices[act]=i;phase='answer';if(act===2)document.body.classList.add(i?'ridgePath':'riverPath');refreshQuest();}
function depart(){path=0;if(act===3){phase='end';}else{phase='cross';walking=true;}refreshQuest();}
beacon.onclick=()=>{walking=true;refreshQuest();};
function tickQuest(now,dt){
 let x=.45,y=.93,move=false;
 if(quest){
  if(walking&&!panel.open){path=Math.min(1,path+dt*(phase==='cross'?.32:.49));move=true;}
  x=phase==='approach'?.17+.37*path:phase==='cross'?.54-.37*path:.54;
  if(phase==='cross'){destination=act+path;if(act===2)y-=Math.sin(path*Math.PI)*(choices[2]?.11:.025);}
  if(walking&&path>=1){walking=false;if(phase==='cross'){act++;phase='approach';path=0;}else{phase='talk';}refreshQuest();}
 }else{x=.43+.09*Math.sin(now/13000);move=!reduced;}
 if(move&&!reduced)gait+=dt*5.5;
 rider.style.left=(100*x)+'%';rider.style.top=(100*y)+'%';
 rider.style.backgroundPosition=(Math.floor(gait)%4)*100/3+'% 0';
 rider.style.transform='translate(-50%,-100%) translateY('+(reduced?0:Math.sin(move?gait*3:now/1250)*(move?1.6:.65))+'px)';
}
$('advance').onclick=startQuest;
const back=document.createElement('button');back.id='leaveQuest';back.textContent='退出剧情';back.onclick=exitQuest;stage.append(back);
stage.addEventListener('wheel',e=>{if(quest){e.stopImmediatePropagation();e.preventDefault();if((phase==='approach'||phase==='cross')&&!walking){walking=true;refreshQuest();}}},{capture:true,passive:false});
stage.addEventListener('pointerdown',e=>{if(quest&&!e.target.closest('button')){e.stopImmediatePropagation();if(phase==='approach'||phase==='cross')toggleRide();}},true);
document.addEventListener('keydown',e=>{if(!quest||panel.open)return;if(e.key==='Escape'){exitQuest();return;}if(['ArrowRight','ArrowLeft',' '].includes(e.key)&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();if(phase==='approach'||phase==='cross')toggleRide();}},true);

updateStory();requestAnimationFrame(frame);
