/* A mesma tinta do site do Thiago Vitamina, em fundo transparente, com duas passagens:
   cobrir(p) alaga a tela e abrir(p) recolhe a tinta para mostrar o filme. */
(()=>{
const VS=`#version 300 es
in vec2 aPos;uniform vec2 uTexel;out vec2 vUv,vL,vR,vT,vB;
void main(){vUv=aPos*.5+.5;vL=vUv-vec2(uTexel.x,0.);vR=vUv+vec2(uTexel.x,0.);vT=vUv+vec2(0.,uTexel.y);vB=vUv-vec2(0.,uTexel.y);gl_Position=vec4(aPos,0.,1.);}`;
const P='#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 vUv,vL,vR,vT,vB;out vec4 o;\n';
const FS={
 splat:P+`uniform sampler2D uTarget;uniform float uAspect,uRadius;uniform vec2 uPoint;uniform vec3 uColor;
  void main(){vec2 p=vUv-uPoint;p.x*=uAspect;o=vec4(texture(uTarget,vUv).xyz+exp(-dot(p,p)/uRadius)*uColor,1.);}`,
 advect:P+`uniform sampler2D uVelocity,uSource;uniform vec2 uVelTexel;uniform float uDt,uDiss;
  void main(){o=uDiss*texture(uSource,vUv-uDt*texture(uVelocity,vUv).xy*uVelTexel);}`,
 curl:P+`uniform sampler2D uVelocity;void main(){o=vec4(.5*(texture(uVelocity,vR).y-texture(uVelocity,vL).y-texture(uVelocity,vT).x+texture(uVelocity,vB).x),0.,0.,1.);}`,
 vort:P+`uniform sampler2D uVelocity,uCurl;uniform float uCurlK,uDt;
  void main(){float L=texture(uCurl,vL).x,R=texture(uCurl,vR).x,T=texture(uCurl,vT).x,B=texture(uCurl,vB).x,C=texture(uCurl,vUv).x;
  vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=uCurlK*C;f.y*=-1.;o=vec4(clamp(texture(uVelocity,vUv).xy+f*uDt,-1000.,1000.),0.,1.);}`,
 div:P+`uniform sampler2D uVelocity;void main(){float L=texture(uVelocity,vL).x,R=texture(uVelocity,vR).x,T=texture(uVelocity,vT).y,B=texture(uVelocity,vB).y;
  vec2 C=texture(uVelocity,vUv).xy;if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;o=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
 clear:P+`uniform sampler2D uTex;uniform float uVal;void main(){o=uVal*texture(uTex,vUv);}`,
 press:P+`uniform sampler2D uPressure,uDiv;void main(){o=vec4((texture(uPressure,vL).x+texture(uPressure,vR).x+texture(uPressure,vB).x+texture(uPressure,vT).x-texture(uDiv,vUv).x)*.25,0.,0.,1.);}`,
 grad:P+`uniform sampler2D uPressure,uVelocity;void main(){float L=texture(uPressure,vL).x,R=texture(uPressure,vR).x,T=texture(uPressure,vT).x,B=texture(uPressure,vB).x;o=vec4(texture(uVelocity,vUv).xy-vec2(R-L,T-B),0.,1.);}`,
 show:P+`uniform sampler2D uDye;uniform float uFlood,uOpen,uAspect,uTime;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
   vec2 q=vec2(vUv.x*uAspect,vUv.y);
   vec2 wq=q+.10*vec2(n(q*3.+uTime*.22),n(q*3.+9.-uTime*.18));
   float a=n(wq*2.6+uTime*.10)*.75+n(wq*5.+4.)*.25;
   float d=texture(uDye,vUv).r*(1.-uOpen)+uFlood*1.75-(uFlood>0.?a*.75:0.);
   if(uOpen>0.){float b=n(wq*2.1+31.)*.7+n(wq*4.6+17.)*.3;float r=length((vUv-.5)*vec2(uAspect,1.));d=min(d,.75-uOpen*2.6+b*1.1+r*1.5);}
   float w=max(fwidth(d)*.9,.0015);
   float m=smoothstep(.42-w,.42+w,d),core=smoothstep(.54-w,.54+w,d);
   vec3 c=mix(vec3(.333,.102,.545),vec3(.894,.839,.969),core);
   o=vec4(c*m,m);}`
};
window.Tinta=function(cv){
  const gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
  if(!gl||!gl.getExtension('EXT_color_buffer_float'))return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
  const progs={};for(const k in FS){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS[k]));gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);
    const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name;u[nm]=gl.getUniformLocation(p,nm)}progs[k]={p,u}}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=(w,h,i,f,fl)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,fl));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,gl.HALF_FLOAT,null);return t};
  const fbo=(w,h,i,f,fl)=>{const t=tex(w,h,i,f,fl),q=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,q);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return {t,f:q,w,h,tx:[1/w,1/h]}};
  const dbl=(...a)=>{let x=fbo(...a),y=fbo(...a);return {get r(){return x},get w(){return y},swap(){[x,y]=[y,x]}}};
  const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);return u};
  const blit=t=>{if(t){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.viewport(0,0,t.w,t.h)}else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height)}gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  const use=(k,tx)=>{const g=progs[k];gl.useProgram(g.p);if(g.u.uTexel)gl.uniform2f(g.u.uTexel,tx[0],tx[1]);return g.u};
  let W,H,vel,dye,prs,divT,curlT,on=false,last=0,idle=0,t0=performance.now();
  const S={flood:0,open:0,diss:.996};
  function init(){W=cv.clientWidth;H=cv.clientHeight;const D=Math.min(2,devicePixelRatio||1);cv.width=Math.round(W*D);cv.height=Math.round(H*D);
    const a=W/H,res=b=>a>1?[Math.round(b*a),b]:[b,Math.round(b/a)],[sw,s2]=res(96),[dw,dh]=res(360);
    vel=dbl(sw,s2,gl.RG16F,gl.RG,gl.LINEAR);dye=dbl(dw,dh,gl.R16F,gl.RED,gl.LINEAR);prs=dbl(sw,s2,gl.R16F,gl.RED,gl.NEAREST);divT=fbo(sw,s2,gl.R16F,gl.RED,gl.NEAREST);curlT=fbo(sw,s2,gl.R16F,gl.RED,gl.NEAREST)}
  function splat(x,y,dx,dy,amt,rad){
    let u=use('splat',vel.r.tx);gl.uniform1i(u.uTarget,bind(0,vel.r.t));gl.uniform1f(u.uAspect,W/H);gl.uniform2f(u.uPoint,x,y);gl.uniform3f(u.uColor,dx,dy,0);gl.uniform1f(u.uRadius,rad*.6);blit(vel.w);vel.swap();
    u=use('splat',dye.r.tx);gl.uniform1i(u.uTarget,bind(0,dye.r.t));gl.uniform1f(u.uAspect,W/H);gl.uniform2f(u.uPoint,x,y);gl.uniform3f(u.uColor,amt,0,0);gl.uniform1f(u.uRadius,rad);blit(dye.w);dye.swap();wake()}
  function step(dt){
    let u=use('curl',vel.r.tx);gl.uniform1i(u.uVelocity,bind(0,vel.r.t));blit(curlT);
    u=use('vort',vel.r.tx);gl.uniform1i(u.uVelocity,bind(0,vel.r.t));gl.uniform1i(u.uCurl,bind(1,curlT.t));gl.uniform1f(u.uCurlK,9);gl.uniform1f(u.uDt,dt);blit(vel.w);vel.swap();
    u=use('div',vel.r.tx);gl.uniform1i(u.uVelocity,bind(0,vel.r.t));blit(divT);
    u=use('clear',prs.r.tx);gl.uniform1i(u.uTex,bind(0,prs.r.t));gl.uniform1f(u.uVal,.8);blit(prs.w);prs.swap();
    u=use('press',prs.r.tx);gl.uniform1i(u.uDiv,bind(1,divT.t));for(let i=0;i<14;i++){gl.uniform1i(u.uPressure,bind(0,prs.r.t));blit(prs.w);prs.swap()}
    u=use('grad',vel.r.tx);gl.uniform1i(u.uPressure,bind(0,prs.r.t));gl.uniform1i(u.uVelocity,bind(1,vel.r.t));blit(vel.w);vel.swap();
    u=use('advect',vel.r.tx);gl.uniform2f(u.uVelTexel,...vel.r.tx);gl.uniform1i(u.uVelocity,bind(0,vel.r.t));gl.uniform1i(u.uSource,bind(0,vel.r.t));gl.uniform1f(u.uDt,dt);gl.uniform1f(u.uDiss,.985);blit(vel.w);vel.swap();
    u=use('advect',dye.r.tx);gl.uniform2f(u.uVelTexel,...vel.r.tx);gl.uniform1i(u.uVelocity,bind(0,vel.r.t));gl.uniform1i(u.uSource,bind(1,dye.r.t));gl.uniform1f(u.uDt,dt);gl.uniform1f(u.uDiss,S.diss);blit(dye.w);dye.swap()}
  function render(){const u=use('show',[1/cv.width,1/cv.height]);gl.uniform1i(u.uDye,bind(0,dye.r.t));gl.uniform1f(u.uFlood,S.flood);gl.uniform1f(u.uOpen,S.open);gl.uniform1f(u.uAspect,W/H);gl.uniform1f(u.uTime,(performance.now()-t0)/1000);blit(null)}
  function loop(now){const real=Math.min(.25,(now-last)/1000||.016);last=now;step(Math.min(.0166,real));render();idle+=real;
    if(idle<7||(S.flood>0&&S.open<1))requestAnimationFrame(loop);else on=false}
  function wake(){idle=0;if(!on){on=true;last=performance.now();requestAnimationFrame(loop)}}
  function anim(k,to,ms,lin){return new Promise(r=>{const a=S[k],t=performance.now();wake();const f=n=>{const p=Math.min(1,Math.max(0,(n-t)/ms)),e=lin?p:p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;S[k]=a+(to-a)*e;idle=0;p<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
  init();render();
  addEventListener('resize',()=>{if(Math.abs(cv.clientWidth-W)>2||Math.abs(cv.clientHeight-H)>90){init();render();wake()}});
  return {splat,cobrir:ms=>anim('flood',1,ms),abrir:ms=>anim('open',1,ms,true),zera(){S.flood=S.open=0;init();render()}};
};
})();
