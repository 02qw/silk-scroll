'use strict';
// Each shot carries its own speaker, point of view, painting, camera movement and exit cue.
const cut=(image,fx,view,speaker,line,action)=>({image,fx,view,speaker,line,action});
const missionReels={
 opening:()=>[
 cut('cut-1',0,'西汉 · 边地','守烽人','烽火又起了。快，传给下一座台！','看朝廷的对策'),
 cut('cut-2',1,'朝堂 · 俯视舆图','汉廷议使','大月氏曾受匈奴攻击。若能与他们联手，汉军便多一个帮手。谁愿西行？','伸手接节'),
 cut('cut-3',2,'第一人称 · 张骞','张骞','我去。先找到大月氏，问他们愿不愿与汉结盟。','记住使命'),
 cut('cut-4',3,'数百年后 · 初唐敦煌','画外观者','画工却让张骞带着另一个问题出发：甘泉宫里的两尊金人，叫什么？','随笔锋入画'),
 cut('statues',3,'壁画传说 · 甘泉宫','画中张骞','把他们的模样记下来。到了西域，我要找人问问。','向掌灯人借灯')],
 gate:()=>[
 cut('silk',1,'张骞所见 · 收绢','张骞',choices[0]?'掌灯人的话，我记下了。':'两尊像的轮廓，我带上了。','卷起窄绢'),
 cut('cut-5',4,'城门外 · 随骑','随从','跟上使君！陛下已在城外等候。','抬眼辞汉'),
 cut('scene-2',2,'使者肩后 · 宫门','张骞','盖下那人还没走。让我当面辞别。','拜别领节')],
 pass:()=>[
 cut('cut-2',1,'画外读史 · 《史记》','观者','史书里的张骞应募去联络大月氏。途中被扣留多年，他仍保存着汉节。','循节回到画中'),
 cut('cut-3',2,'手边 · 汉节','张骞','握稳了。前队，看我的节。','举节出关'),
 cut('cut-6',5,'马背上 · 迎风','随从','红旌过了山口！跟上，别让雾隔开队伍。','随旌入山'),
 cut('scene-3',5,'向导眼中 · 山谷','山中向导','马慢些。前面分成两条路了。','向他问路')],
 city:()=>[
 cut('cut-2',1,'画外读史 · 《史记》','观者','大月氏已在新地方安居，无意联兵。结盟没有谈成，张骞却带回了西域诸国的见闻。','循路入城'),
 choices[2]===0?cut('scene-3',6,'低处 · 渡口','张骞','踏过最后一块渡石，水声落在身后了。','望向城门'):cut('cut-6',5,'高处 · 岭上','张骞','在岭上只望见塔尖。下了山，城门也看清了。','下岭入城'),
 cut('cut-7',7,'守门人所见 · 远客','城门僧人','一匹马停在门外。马上人一直护着手里的绢。','走近来客'),
 cut('scene-4',7,'张骞所见 · 城下','张骞','请留步。我从甘泉宫带来一个问题。','展开窄绢')],
 return:()=>[
 cut('cut-7',7,'回望 · 大夏城门','张骞','我记下了。城门外，遇僧。','合上行记'),
 cut('cut-4',3,'画外 · 回到北壁','观者','马蹄声停了。眼前这些人，原来都在壁上。该给下一位观者写展签了。','校读展签')]
};
const cutStage=document.createElement('div');cutStage.id='cutStage';cutStage.innerHTML='<canvas aria-hidden="true"></canvas><div class="cutVignette"></div>';stage.append(cutStage);
let reel=null;
let autoCuts=!reduced;
function cutURL(key){return key.startsWith('cut-')?'assets/mission/'+key+'.webp':key.startsWith('scene-')?'assets/'+key+'.webp':'assets/ganquan/'+key+'.webp';}
function openReel(id,done){
 reel={id,shots:missionReels[id](),index:0,done,started:performance.now()};
 reel.shots.forEach(s=>loadCut(s.image));walking=false;phase='cinema';showCut();
}
function showCut(){
 const s=reel.shots[reel.index];reel.started=performance.now();reel.readTime=0;reel.last=reel.started;cutStage.style.backgroundImage='url("'+cutURL(s.image)+'")';
 palaceView(null);document.body.classList.remove('paperScene','speaking','envoySpeaks');document.body.classList.add('inCinema');
 beacon.style.display='none';hud.innerHTML='<div class="questSpeech"><small></small><b></b><p></p></div><div class="questButtons"><button></button></div>';
 hud.querySelector('small').textContent=s.view;hud.querySelector('b').textContent=s.speaker;hud.querySelector('p').textContent=s.line;
 const btn=hud.querySelector('button');btn.textContent=s.action;btn.onclick=nextCut;
 const toggle=document.createElement('button');toggle.className='cutAuto';toggle.setAttribute('aria-pressed',String(autoCuts));toggle.textContent=autoCuts?'暂停连映':'自动连映';
 toggle.onclick=()=>{autoCuts=!autoCuts;reel.last=performance.now();toggle.setAttribute('aria-pressed',String(autoCuts));toggle.textContent=autoCuts?'暂停连映':'自动连映';};
 hud.querySelector('.questButtons').append(toggle);
}
function projectCut(now){
 renderCut(now);
 const dt=Math.max(0,Math.min(150,now-reel.last));reel.last=now;
 if(autoCuts&&!document.hidden)reel.readTime+=dt;
 const duration=2900+reel.shots[reel.index].line.length*110;
 hud.style.setProperty('--cut-progress',Math.min(1,reel.readTime/duration));
 // Hold the final invitation until the player chooses to enter the scene.
 if(reel.readTime>=duration&&reel.index+1<reel.shots.length)nextCut();
}
function nextCut(){if(!reel)return;if(reel.index+1<reel.shots.length){reel.index++;showCut();}else{const done=reel.done;closeCut();done();}}
function closeCut(){reel=null;document.body.classList.remove('inCinema');}
const cineCanvas=cutStage.querySelector('canvas');
const cg=location.protocol==='file:'?null:cineCanvas.getContext('webgl',{alpha:true,antialias:false,depth:false});
const loadedCuts=new Map();
function loadCut(key){
 if(loadedCuts.has(key))return;loadedCuts.set(key,null);
 const img=new Image();img.onload=()=>{
  if(!cg)return;const tex=cg.createTexture();cg.bindTexture(cg.TEXTURE_2D,tex);
  cg.texParameteri(cg.TEXTURE_2D,cg.TEXTURE_MIN_FILTER,cg.LINEAR);
  cg.texParameteri(cg.TEXTURE_2D,cg.TEXTURE_WRAP_S,cg.CLAMP_TO_EDGE);cg.texParameteri(cg.TEXTURE_2D,cg.TEXTURE_WRAP_T,cg.CLAMP_TO_EDGE);
  cg.texImage2D(cg.TEXTURE_2D,0,cg.RGB,cg.RGB,cg.UNSIGNED_BYTE,img);loadedCuts.set(key,tex);
 };img.src=cutURL(key);
}
const renderCut=(()=>{
 if(!cg)return ()=>{};
 const v='attribute vec2 a;varying vec2 uv;void main(){uv=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
 const f=`precision mediump float;varying vec2 uv;uniform sampler2D pic,old;uniform float aspect,t,fx,move,blend;
 vec2 crop(vec2 p){return (p-.5)*vec2(min(1.,aspect/1.77778),min(1.,1.77778/aspect))+.5;}
 void main(){
 float age=min(1.,t*.23);vec2 p=crop(uv);
 float rise=1.-exp(-t*1.7);float approach=(.045*rise+.035*age)*move;
 p=(p-.5)*(1.-approach)+.5;
 float yDrift=(fx==1.?-.034:fx==4.?.035:-.014);p.y+=(age-.5)*yDrift*move;
 vec3 c=texture2D(pic,p).rgb;
 float warm=smoothstep(.08,.48,c.r-c.b)*smoothstep(.32,.87,c.r);
 if(fx==0.){p.x+=sin(p.y*42.-t*4.)*.003*warm*move;c=texture2D(pic,p).rgb;c+=vec3(.13,.061,.008)*warm*(.5+.5*sin(t*8.+p.y*20.))*move;}
 if(fx==2.||fx==5.){float red=smoothstep(.12,.4,c.r-c.g);p.y+=sin(t*3.+p.x*26.)*red*.004*move;c=texture2D(pic,p).rgb;}
 if(fx==5.||fx==6.){float fog=sin(uv.x*8.+t*.7+sin(uv.y*12.))*.5+.5;c=mix(c,vec3(.57,.68,.63),fog*.13*smoothstep(.28,.85,uv.y)*move);}
 if(fx==3.)c+=vec3(.10,.065,.018)*warm*pow(max(0.,cos(p.x*7.+p.y*3.-t*.5)),7.)*move;
 if(fx==4.)p.y+=.002*sin(t*10.)*move;
 if(fx==4.)c=texture2D(pic,p).rgb;
 float edge=uv.x*.62+uv.y*.36+.048*sin(uv.y*14.+uv.x*7.);
 if(fx==2.)edge=abs(uv.x-.5)*1.8+.05*sin(uv.y*18.);
 if(fx==5.||fx==6.)edge=uv.x+.09*sin(uv.y*9.+uv.x*4.);
 if(fx==7.)edge=abs(uv.x-.5)*2.;
 if(fx==3.)edge=uv.y*.7+uv.x*.3+.04*sin(uv.x*22.);
 float reveal=smoothstep(edge-.16,edge+.16,blend*1.4-.2);
 gl_FragColor=vec4(mix(texture2D(old,crop(uv)).rgb,c,reveal),1.);
 }`;
 function shader(type,source){const sh=cg.createShader(type);cg.shaderSource(sh,source);cg.compileShader(sh);if(!cg.getShaderParameter(sh,cg.COMPILE_STATUS))throw Error(cg.getShaderInfoLog(sh));return sh;}
 try{
 const pr=cg.createProgram();cg.attachShader(pr,shader(cg.VERTEX_SHADER,v));cg.attachShader(pr,shader(cg.FRAGMENT_SHADER,f));cg.linkProgram(pr);if(!cg.getProgramParameter(pr,cg.LINK_STATUS))throw Error('cinema program');cg.useProgram(pr);
 const buf=cg.createBuffer();cg.bindBuffer(cg.ARRAY_BUFFER,buf);cg.bufferData(cg.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),cg.STATIC_DRAW);const a=cg.getAttribLocation(pr,'a');cg.enableVertexAttribArray(a);cg.vertexAttribPointer(a,2,cg.FLOAT,false,0,0);
 const u=Object.fromEntries(['pic','old','aspect','t','fx','move','blend'].map(k=>[k,cg.getUniformLocation(pr,k)]));cg.uniform1i(u.pic,0);cg.uniform1i(u.old,1);
 return now=>{
 const s=reel.shots[reel.index],tex=loadedCuts.get(s.image);cineCanvas.hidden=!tex;if(!tex)return;
 const w=cutStage.clientWidth,h=cutStage.clientHeight;const d=Math.min(devicePixelRatio,1.35);
 if(cineCanvas.width!==Math.round(w*d)||cineCanvas.height!==Math.round(h*d)){cineCanvas.width=Math.round(w*d);cineCanvas.height=Math.round(h*d);cg.viewport(0,0,cineCanvas.width,cineCanvas.height);}
 const elapsed=(now-reel.started)/1000;cg.activeTexture(cg.TEXTURE0);cg.bindTexture(cg.TEXTURE_2D,tex);cg.activeTexture(cg.TEXTURE1);cg.bindTexture(cg.TEXTURE_2D,loadedCuts.get(reel.shots[Math.max(0,reel.index-1)].image)||tex);
 cg.uniform1f(u.aspect,w/h);cg.uniform1f(u.t,reduced?0:elapsed);cg.uniform1f(u.fx,s.fx);cg.uniform1f(u.move,reduced?0:1);cg.uniform1f(u.blend,reduced?1:Math.min(1,elapsed/.82));cg.drawArrays(cg.TRIANGLE_STRIP,0,4);
 };
 }catch(e){console.warn(e.message);return ()=>{};}
})();

