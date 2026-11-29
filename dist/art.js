/* A continuous strip of painted silk. Adjacent paintings overlap in their outer margins. */
function makeLandscape(canvas, backdrop, images, reducedMotion) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  let strip;
  const fallback = (position) => {
    if (!strip) {
      strip = Array.from({length: 4}, () => {
        const el = document.createElement('div');
        el.className = 'painted-panel';
        backdrop.append(el);
        return el;
      });
    }
    const base = Math.floor(position);
    strip.forEach((el, i) => {
      const scene = base + i - 1;
      const index = ((scene % 4) + 4) % 4;
      if (el.dataset.scene !== String(index)) {
        el.style.backgroundImage = 'url("' + images[index].src + '")';
        el.dataset.scene = index;
      }
      el.style.left = ((scene - position) * 120 - 20) + '%';
    });
  };
  if (!gl || location.protocol === 'file:') return fallback;
  const vert = 'attribute vec2 xy; varying vec2 uv; void main(){ uv=vec2(xy.x*.5+.5,.5-xy.y*.5); gl_Position=vec4(xy,0.,1.); }';
  const frag = `precision highp float;
  varying vec2 uv;
  uniform sampler2D tex0,tex1,tex2,tex3;
  uniform float aspect,position,clock,mobile,motion;
  uniform vec2 pointer;
  uniform sampler2D horse;
  uniform vec4 actorRect;
  uniform float gaitFrame, journeyMist;
  vec3 ink(float id,vec2 p){
    float n=mod(id,4.);
    if(n<.5)return texture2D(tex0,p).rgb;
    if(n<1.5)return texture2D(tex1,p).rgb;
    if(n<2.5)return texture2D(tex2,p).rgb;
    return texture2D(tex3,p).rgb;
  }
  vec3 pane(float id,float local){
    float extent=mix(1.18,1.44,mobile);
    float frame=aspect*extent;
    vec2 cover=vec2(min(1.,frame/1.7777778),min(1.,1.7777778/frame));
    float focusX=mod(id,4.)<.5?.655:.58;
    vec2 focus=vec2(mix(.5,focusX,mobile),mix(cover.y*.5+.025*(1.-cover.y),.5,mobile));
    float offset=local-.6;
    float edge=1.-.18*(1.-mobile)*smoothstep(.40,.71,abs(offset));
    vec2 p=focus+(vec2(offset*edge/extent,uv.y-.5))*cover;
    vec3 source=ink(id,p);
    // The dark lower contours sit closest to the viewer. Gold edges catch grazing light.
    float depth=smoothstep(.1,.85,p.y)*(1.-dot(source,vec3(.24,.56,.20)));
    float travel=sin((position-id)*1.5708);
    p.x+=motion*depth*travel*.015;
    p+=pointer*vec2(.006,.004)*depth;
    float light=smoothstep(.48,.83,source.r)*smoothstep(.10,.30,source.r-source.b);
    p.x+=sin(clock*.21+p.y*17.+id)*.00042*light;
    vec3 pigment=ink(id,p);
    float gilt=smoothstep(.20,.44,pigment.r-pigment.b)*smoothstep(.38,.76,pigment.g);
    float sheen=pow(max(0.,sin(p.x*10.+p.y*5.+clock*.24+position*.6)),9.);
    return pigment+vec3(.082,.057,.017)*gilt*sheen*motion;
  }
  void main(){
    float world=uv.x+.1+position*1.2;
    float cell=floor((world+.11)/1.2);
    float local=world-cell*1.2;
    vec3 c=pane(cell,local);
    if(local<.11){
      float ridge=sin(uv.y*11.+cell*2.)*.018+sin(uv.y*29.)*.01;
      float blend=smoothstep(-.105,.105,local+ridge);
      c=mix(pane(cell-1.,local+1.2),c,blend);
    }
    float mist=sin(uv.x*13.+clock*.54+sin(uv.y*17.))*.5+.5;
    c=mix(c,vec3(.59,.72,.68),journeyMist*mist*.32*smoothstep(.35,.82,uv.y));
    vec2 sprite=(uv-actorRect.xy)/max(actorRect.zw,vec2(.0001));
    if(actorRect.z>0. && all(greaterThan(sprite,vec2(.006))) && all(lessThan(sprite,vec2(.994)))){
      float silk=(1.-smoothstep(.06,.44,sprite.y))*smoothstep(.36,.54,sprite.x);
      sprite.x+=motion*silk*.009*sin(clock*4.5+sprite.y*16.);
      vec4 figure=texture2D(horse,vec2((sprite.x+gaitFrame)*.25,sprite.y));
      c=mix(c,figure.rgb,figure.a);
    }
    gl_FragColor=vec4(c,1.);
  }`;
  function compile(type, source) {
    const shader=gl.createShader(type); gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  let program;
  try {
    program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vert));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  } catch(error) { console.warn('Landscape uses its painted fallback.',error);return fallback; }
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const xy=gl.getAttribLocation(program,'xy');gl.enableVertexAttribArray(xy);gl.vertexAttribPointer(xy,2,gl.FLOAT,false,0,0);
  let ready=0,lost=false;
  canvas.addEventListener('webglcontextlost',()=>{lost=true;canvas.style.opacity='0';});
  images.forEach((img,i)=>{
    const tex=gl.createTexture();
    function upload(){
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);gl.uniform1i(gl.getUniformLocation(program,'tex'+i),i);ready++;
    }
    if(img.complete&&img.naturalWidth)upload();else img.addEventListener('load',upload,{once:true});
  });
  const horseTexture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,horseTexture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
  gl.uniform1i(gl.getUniformLocation(program,'horse'),4);
  let horseReady=false;
  const sheet=new Image();sheet.onload=()=>{
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,horseTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);horseReady=true;
  };sheet.src='assets/rider.webp';
  canvas.addEventListener('webglcontextlost',()=>{rider.style.opacity='1';});
  const uni=Object.fromEntries(['aspect','position','clock','mobile','pointer','motion','actorRect','gaitFrame','journeyMist'].map(k=>[k,gl.getUniformLocation(program,k)]));
  return (position,seconds,mouse)=>{
    if(ready!==4||lost){fallback(position);return;}
    if(strip){backdrop.replaceChildren();strip=null;}
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(devicePixelRatio,1.5);
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.uniform1f(uni.motion,reducedMotion?0:1);gl.uniform1f(uni.aspect,width/height);gl.uniform1f(uni.position,position%4);gl.uniform1f(uni.clock,reducedMotion?0:seconds);
    gl.uniform1f(uni.mobile,width<=700?1:0);gl.uniform2f(uni.pointer,reducedMotion?0:mouse.x,reducedMotion?0:mouse.y);
    if(horseReady){
      const rect=rider.getBoundingClientRect(),view=canvas.getBoundingClientRect();
      gl.uniform4f(uni.actorRect,(rect.x-view.x)/width,(rect.y-view.y)/height,rect.width/width,rect.height/height);
      gl.uniform1f(uni.gaitFrame,Math.floor(gait)%4);rider.style.opacity='0';
    }
    gl.uniform1f(uni.journeyMist,quest&&act===2&&phase==='cross'&&choices[2]===0?Math.sin(path*Math.PI):0);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  };
}
