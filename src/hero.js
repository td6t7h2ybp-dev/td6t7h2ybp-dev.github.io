// The cover: four landscapes that slowly fade into each other.
// Plain WebGL, no libraries. Build:
// npx esbuild src/hero.js --bundle --minify --format=iife --loader:.glsl=text --outfile=art/hero.js
import frag from './worlds.glsl';
const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;

function scene(cv){const g=cv.getContext('webgl',{antialias:false,alpha:false});if(!g)return null;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,frag));g.linkProgram(P);g.useProgram(P);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 const u={};['c','par','asp','tm','wa','wb','mixr'].forEach(n=>u[n]=g.getUniformLocation(P,n));let W=1,H=1,q=1,slow=0;
 const fit=()=>{const d=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.max(1,W*d);cv.height=Math.max(1,H*d);g.viewport(0,0,cv.width,cv.height)};
 return{size(w,h){W=w;H=h;fit()},
  // drop the resolution a step at a time if the computer can't keep up
  pace(ms){if(ms>400)return;slow=ms>30?slow+1:Math.max(0,slow-1.5);if(slow>25&&q>.4){q*=.75;slow=0;fit()}},
  draw(s){g.uniform2f(u.c,s.cx,.5);g.uniform2f(u.par,s.px,s.py||0);g.uniform1f(u.asp,W/H);g.uniform1f(u.tm,s.t);g.uniform1f(u.wa,s.a);g.uniform1f(u.wb,s.b);g.uniform1f(u.mixr,s.m);g.drawArrays(g.TRIANGLES,0,3)}}}
const ease=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f)};
let hold=!!window.holdAll;const jobs=[];

/* cover */
{const box=$('title'),cv=$('scene'),S=scene(cv);if(S){const HOLD=14,FADE=4;let W=0,H=0,T=0,mx=0,my=0,sx=0,sy=0,seen=true;
 const draw=()=>{const n=Math.floor(T/HOLD);S.draw({cx:W/H<1?.68:.72,px:sx,py:sy,t:T+20,a:n%4,b:(n+1)%4,m:ease((T%HOLD-(HOLD-FADE))/FADE)})};
 const size=()=>{W=box.clientWidth;H=box.clientHeight;if(W){S.size(W,H);draw()}};
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 jobs.push((dt,ms)=>{if(!seen||!W||still)return;S.pace(ms);T+=dt;sx+=(mx-sx)*.03;sy+=(my-sy)*.03;draw()});
 new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(box);new ResizeObserver(size).observe(box);size();cv.classList.add('on');
 window.heroPose=t=>{hold=true;T=t;sx=sy=0;draw()}}}

let prev=0;const loop=t=>{const ms=t-prev;prev=t;if(!hold&&!document.hidden)jobs.forEach(f=>f(Math.min(.05,ms/1000),ms));requestAnimationFrame(loop)};requestAnimationFrame(loop);
