'use strict';
const rider=document.createElement('div');rider.id='rider';rider.setAttribute('aria-hidden','true');stage.append(rider);
const beacon=document.createElement('button');beacon.id='beacon';stage.append(beacon);
const hud=document.createElement('section');hud.id='questHud';hud.setAttribute('aria-live','polite');document.body.append(hud);
const portrait=document.createElement('img');portrait.id='speakerPortrait';portrait.alt='';stage.append(portrait);
let quest=false,act=0,phase='approach',walking=false,path=0,gait=0,choices=[];
const paperNotes=['汉廷招募使者联络大月氏，希望合力对付匈奴，张骞应募。途中遭扣留多年，仍保存汉节。','等张骞抵达，大月氏已在新的地方安居。结盟没有谈成。张骞仍带回沿途诸国的见闻，《史记》把他亲自到过的地方与听说的地方分开记。'];
const silkNotes=[['两尊立像的轮廓','掌灯人的口述'],['送者与行者','见与闻'],['亲至渡口','岭上望塔'],['城门一问','门内还有路']];
const spots=['借灯看像','向执节郎辞行','与向导辨路','城门会僧'];
const hero=document.createElement('img');hero.id='envoyPortrait';hero.src='assets/envoy.webp';hero.alt='';stage.append(hero);
const silk=document.createElement('aside');silk.id='silk';stage.append(silk);
let queue=[],cursor=0,quiz=0,retry=false;
function enter(next){phase=next;refreshQuest();}
function startQuest(){warmPalace();exitQuest();quest=true;document.body.classList.add('inQuest');intro=false;act=0;choices=[];path=0;quiz=0;retry=false;setPlay(false);openReel('opening',conversation);}
function exitQuest(){closeCut();palaceView(null);quest=false;walking=false;document.body.classList.remove('inQuest','riverPath','ridgePath','speaking','paperScene','envoySpeaks');position=destination=0;intro=true;displayKey='';}
function conversation(){
 closeCut();
 const beats=chaptersOfSilk[act].beats.map(lines=>lines.slice());
 if(act===3){
   beats[1]=choices[0]===0?beats[1].slice(0,2):beats[1].slice(2);
   beats[2]=[beats[2][choices[2]],beats[2][2]];
 }
 queue=beats.flat();cursor=0;enter('talk');
}
function choose(i){
 choices[act]=i;queue=[...chaptersOfSilk[act].branches[i].lines];
 if(act===2)document.body.classList.add(i?'ridgePath':'riverPath');
 if(act===3)queue.push(['掌灯侍者 · 画外','底下那一行，写满了吗？'],['张骞','给你带回一句有来处的话。还空着的地方，也给你看。']);
 cursor=0;enter('answer');
}
function depart(){
 openReel(['gate','pass','city'][act],()=>{act++;position=destination=act;path=0;conversation();});
}
function advanceLine(){
 if(cursor+1<queue.length){cursor++;refreshQuest();return;}
 if(phase==='talk'){enter('choice');return;}
 if(act===3)openReel('return',()=>enter('echo'));else depart();
}
function refreshQuest(){
 const chapter=chaptersOfSilk[act];
 const dialogue=['talk','choice','answer'].includes(phase);
 const shot=act===0&&dialogue?(phase==='choice'?'choice':queue[cursor][2]):null;
 palaceView(shot);
 const paper=['prologue','record','echo','quiz','end'].includes(phase);
 let name='张骞',line='',actions=[],extra='';
 if(phase==='approach'||phase==='cross'){line=phase==='approach'?'前往'+scenes[act].place+'，'+spots[act]+'。':'前方是'+scenes[act+1].title+'。';actions=[[walking?'勒马停步':'策马前行',toggleRide]];}
 if(dialogue){
   [name,line]=queue[cursor];
   if(phase==='choice'){name='张骞';line='这一刻，你决定……';actions=chapter.branches.map((b,i)=>[b.label,()=>choose(i)]);}
   else actions=[[cursor===queue.length-1&&phase==='talk'?'作出选择':'继续',advanceLine]];
   portrait.src='assets/speaker-'+(name.includes('画外')?0:act)+'.webp';
 }
 if(phase==='prologue'){name='展签少了几个字';line='“汉代，张骞奉命到西域寻佛。”';extra='<p>这句话，是在说张骞去做了什么，还是在说这面墙画了什么？</p>';actions=[['带着疑问入画',()=>enter('approach')]];}
 if(phase==='record'){name=act===1?'汉使另有使命':'一场没有谈成的结盟';line=paperNotes[act-1];extra='<a target="_blank" rel="noopener" href="https://ctext.org/shiji/da-wan-lie-zhuan/zhs">读《史记·大宛列传》原文 ↗</a>';actions=[['合上史书，回到画中',depart]];}
 if(phase==='echo'){name='回到北壁';line=choices[1]===0?'站远些，马上帝王和跪辞使者的动作还是认得出来。':'当初要是写了“必能得其名”，这句话今天就没法交代了。';actions=[['为展签署明出处',()=>enter('quiz')]];}
 if(phase==='quiz'){
   name=quiz===0?'张骞西行问佛':'大月氏没有应允结盟';
   line=retry?paperNotes[quiz]:'这句话的依据在哪里？';
   const labels=quiz===0?['初唐壁画所讲的传说','西汉首次出使的使命']:['城门外二僧的对白','《史记》记述的出使经历'];
   actions=labels.map((label,i)=>[label,()=>{if(i!==quiz){retry=true;refreshQuest();return;}retry=false;quiz++;enter(quiz===2?'end':'quiz');}]);
 }
 if(phase==='end'){name='留一行空白';line='初唐的敦煌画工，在莫高窟第323窟北壁画下张骞西行问佛的传说。甘泉宫里的礼拜、宫外的辞别、山间的行旅和远处的佛塔，把疑问接成了一段路。再往前翻到西汉，张骞首次出使的使命是联络大月氏。盟约未成，他带回的西域见闻仍留在史书里。';extra='<p>我的窄绢　'+choices.map((v,i)=>silkNotes[i][v]).join(' · ')+'</p><a href="https://www.dha.ac.cn/info/1425/3576.htm" target="_blank" rel="noopener">参阅敦煌研究院洞窟说明 ↗</a>';actions=[['回看画卷',exitQuest],['重新校读',startQuest]];}
 document.body.classList.toggle('speaking',dialogue);document.body.classList.toggle('paperScene',paper);document.body.classList.toggle('envoySpeaks',name==='张骞');
 silk.textContent='窄绢　'+(choices.length?choices.map((v,i)=>silkNotes[i][v]).join(' · '):'留白待记');
 if(shot){
   if(phase==='choice')line='我带什么上路？';
   else actions=[[palaceShots[shot][2],advanceLine]];
 }
 const eyebrow=shot?'甘泉宫　／　'+palaceShots[shot][1]:phase==='prologue'?'序 · 待校展签':phase==='record'?'画外 · 史书记载':phase==='end'?'校订展签':paper?'尾声 · 观者手记':'卷'+scenes[act].no+' · '+scenes[act].title;
 hud.innerHTML='<div class="questSpeech"><small>'+eyebrow+'</small><b>'+name+'</b><p>'+line+'</p>'+extra+'</div><div class="questButtons"></div>';
 if(phase==='prologue'||phase==='echo'||phase==='end'){
   const map=document.createElement('div');map.className='wallPlan';map.setAttribute('aria-label','北壁四组故事位置示意，据第323窟重绘');
   const notes=['甘泉宫中两像并立，殿前有人礼拜。','马上帝王临送，张骞跪地辞行。','使团行进在群山之间。','远处城内见塔，门外有二僧。'];
   const note=document.createElement('p');note.className='wallNote';note.textContent='北壁四组位置示意 · 据第323窟重绘';
   scenes.forEach((scene,i)=>{const button=document.createElement('button');button.textContent=scene.no+' '+scene.title;button.style.backgroundImage='linear-gradient(0deg,#102324d9,transparent),url(assets/scene-'+(i+1)+'.webp)';button.onclick=()=>{note.textContent=notes[i];};map.append(button);});
   hud.firstChild.append(map,note);
 }
 actions.forEach(([title,fn])=>{const b=document.createElement('button');b.textContent=title;b.onclick=fn;hud.lastChild.append(b);});
 beacon.textContent='◇　'+spots[act];beacon.style.display=phase==='approach'?'block':'none';
}
function toggleRide(){walking=!walking;refreshQuest();}

beacon.onclick=()=>{walking=true;refreshQuest();};
function tickQuest(now,dt){
 let x=.45,y=.93,move=false;
 if(quest){
  if(walking&&!panel.open){path=Math.min(1,path+dt*(phase==='cross'?.32:.49));move=true;}
  x=phase==='approach'?.17+.37*path:phase==='cross'?.54-.37*path:.54;
  if(phase==='cross'){destination=act+path;if(act===2)y-=Math.sin(path*Math.PI)*(choices[2]?.11:.025);}
  if(walking&&path>=1){walking=false;if(phase==='cross'){act++;phase='approach';path=0;}else{conversation();}refreshQuest();}
 }else{x=.43+.09*Math.sin(now/13000);move=!reduced;}
 if(move&&!reduced)gait+=dt*5.5;
 rider.style.left=(100*x)+'%';rider.style.top=(100*y)+'%';
 rider.style.backgroundPosition=(Math.floor(gait)%4)*100/3+'% 0';
 rider.style.transform='translate(-50%,-100%) translateY('+(reduced?0:Math.sin(move?gait*3:now/1250)*(move?1.6:.65))+'px)';
}
$('advance').onclick=startQuest;
const back=document.createElement('button');back.id='leaveQuest';back.textContent='退出剧情';back.onclick=exitQuest;stage.append(back);
stage.addEventListener('wheel',e=>{if(quest){e.stopImmediatePropagation();e.preventDefault();if((phase==='approach'||phase==='cross')&&!walking){walking=true;refreshQuest();}}},{capture:true,passive:false});
stage.addEventListener('pointerdown',e=>{if(quest&&!e.target.closest('button,.handLamp')){e.stopImmediatePropagation();if(phase==='approach'||phase==='cross')toggleRide();}},true);
document.addEventListener('keydown',e=>{if(!quest||panel.open)return;if(e.key==='Escape'){exitQuest();return;}if(['ArrowRight','ArrowLeft',' '].includes(e.key)&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();if(phase==='approach'||phase==='cross')toggleRide();}},true);

updateStory();requestAnimationFrame(frame);

if(new URLSearchParams(location.search).get('chapter')==='1'){startQuest();conversation();}else{startQuest();}
