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
  uniform float aspect,position,clock,mobile;
  uniform vec2 pointer;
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
    vec2 focus=vec2(mix(.5,.655,mobile),mix(cover.y*.5+.025*(1.-cover.y),.60,mobile));
    float offset=local-.6;
    float edge=1.-.18*(1.-mobile)*smoothstep(.40,.71,abs(offset));
    vec2 p=focus+(vec2(offset*edge/extent,uv.y-.5))*cover;
    vec3 source=ink(id,p);
    float depth=1.-dot(source,vec3(.24,.56,.20));
    p+=pointer*vec2(.0019,.0014)*depth;
    float light=smoothstep(.48,.83,source.r)*smoothstep(.10,.30,source.r-source.b);
    p.x+=sin(clock*.21+p.y*17.+id)*.00042*light;
    return ink(id,p);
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
  const uni=Object.fromEntries(['aspect','position','clock','mobile','pointer'].map(k=>[k,gl.getUniformLocation(program,k)]));
  return (position,seconds,mouse)=>{
    if(ready!==4||lost){fallback(position);return;}
    if(strip){backdrop.replaceChildren();strip=null;}
    const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(devicePixelRatio,1.5);
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.uniform1f(uni.aspect,width/height);gl.uniform1f(uni.position,position%4);gl.uniform1f(uni.clock,reducedMotion?0:seconds);
    gl.uniform1f(uni.mobile,width<=700?1:0);gl.uniform2f(uni.pointer,reducedMotion?0:mouse.x,reducedMotion?0:mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  };
}
