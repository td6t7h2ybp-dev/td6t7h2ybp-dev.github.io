// First screen: a 3D head whose eyes and face follow the pointer.
// Model: "Man Head" from mint.gg (CC0). Build: npx esbuild src/hero.js --bundle --minify --format=iife --loader:.glsl=text --outfile=art/hero.js
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import worlds from './worlds.glsl';

const box=document.getElementById('title'),cv=document.getElementById('head'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new T.Scene(),cam=new T.PerspectiveCamera(20,1,.1,50),piv=new T.Group();S.add(piv);
const U={gaze:{value:new T.Vector2()},lid:{value:0},talk:{value:0},mood:{value:new T.Color()},c:{value:new T.Vector2(.7,.5)},asp:{value:1.6},par:{value:new T.Vector2()},tm:{value:0},wa:{value:0},wb:{value:0},mixr:{value:0}};

// Backdrop: four living game worlds (desert, snow, forest, city) with depth and particles.
const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,toneMapped:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:worlds}));
back.frustumCulled=false;back.renderOrder=-1;S.add(back);

const key=new T.DirectionalLight(0xffd9ae,3.1);key.position.set(-2.6,1.5,2.6);S.add(key);
const fill=new T.HemisphereLight(0x8d97a6,0x2a1c12,.42);S.add(fill);
const rim=new T.DirectionalLight(0xffffff,4.2);rim.position.set(2.4,1.3,-2.1);S.add(rim);
const rim2=new T.DirectionalLight(0xffffff,1.3);rim2.position.set(-2.6,.8,-2.4);S.add(rim2);
// The light on him matches the world behind him.
const M=[0xf0a860,0xa6c6e0,0xb4bf84,0xe08a5c].map(x=>new T.Color(x));

const eyes=`
 {vec3 q=vP;float whit=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));
 // even out the pale patches painted on the cheeks, and give him a dark shirt
 float neck=vP.y+.876+.614*vP.z;
 float sh=1.-smoothstep(.10,.17,neck);
 float pale=smoothstep(.34,.72,whit)*step(-.75,vP.y);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.29,.205),pale*.85);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.015),sh);
 // the opening between his lips while he speaks
 {float d=-.212-.39*vP.x*vP.x-vP.y,o=1.-pow(abs(vP.x)/.125,2.);if(vP.z>.3&&abs(vP.x)<.2)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.075,.058),smoothstep(.022,.0,abs(d+.004))*.8);if(o>0.&&vP.z>.3){float m=smoothstep(-.003,.002,d)*smoothstep(.017*o+.002,.010*o,d)*smoothstep(.05,.35,talk);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.008,.007),m);}}
 float sd=vP.x<0.?-1.:1.;vec2 e=vec2(vP.x-.197*sd,vP.y-.1965)/.0325;float ux=e.x*sd/1.8;
 float up=.66-1.14*pow(abs(ux),3.4)+gaze.y*.10,lo=-1.07+.32*ux*ux;
 eyeM=step(.35,vP.z)*step(abs(ux),1.02)*smoothstep(-.03,.09,up-e.y)*smoothstep(-.03,.10,e.y-lo);
 if(eyeM>0.){vec2 g=e-vec2(gaze.x,gaze.y+.02);g.x/=1.-.10*abs(gaze.x);float r=length(g),a=atan(g.y,g.x);
  vec3 w=vec3(.50,.43,.40)*(1.-.34*ux*ux);w=mix(w,vec3(.36,.15,.12),smoothstep(.72,1.05,abs(ux))*.6);
  float fb=.5+.5*sin(a*31.+sin(a*13.)*2.2),f2=.5+.5*sin(a*67.+r*7.);
  vec3 ir=mix(vec3(.045,.12,.15),vec3(.17,.31,.34),smoothstep(.95,.45,r)*(.45+.55*fb));ir+=vec3(.10,.085,.045)*smoothstep(.62,.40,r)*(.5+.5*f2);
  ir*=1.+.45*smoothstep(.1,-.7,g.y);ir=mix(ir,vec3(.010,.022,.028),smoothstep(.76,.99,r));
  ir=mix(vec3(.003),ir,smoothstep(.36,.43,r));
  vec3 k=mix(ir,w,smoothstep(.94,1.05,r));
  k*=mix(.30,1.,smoothstep(0.,.62,up-e.y));k*=mix(.72,1.,smoothstep(0.,.3,e.y-lo));
  // blink
  float lidY=mix(up+.1,lo-.02,lid);float cl=smoothstep(-.05,.05,e.y-lidY)*step(.001,lid);
  vec3 sk=vec3(.40,.205,.145)*(.72+.28*smoothstep(0.,.5,e.y-lidY));k=mix(k,sk,cl);
  vec2 cat=e-vec2(-.30+gaze.x*.45,.20+gaze.y*.4);glint=(smoothstep(.17,.07,length(cat*vec2(1.,1.15)))+.22*smoothstep(.12,.03,length(e-vec2(.34+gaze.x*.45,-.38+gaze.y*.4))))*(1.-cl)*eyeM*step(cat.y+.2+gaze.y*.4,up-.02);
  diffuseColor.rgb=mix(diffuseColor.rgb,k,eyeM);}
 }`;
let ready=false,head;
new GLTFLoader().load('art/head.glb',o=>{o.scene.traverse(m=>{if(m.isMesh)head=m});const mt=head.material;mt.envMapIntensity=0;
 [mt.map,mt.normalMap,mt.roughnessMap].forEach(t=>t&&(t.anisotropy=8));mt.metalness=0;mt.normalScale.set(.55,.55);
 mt.onBeforeCompile=s=>{Object.assign(s.uniforms,{gaze:U.gaze,lid:U.lid,talk:U.talk});
  s.vertexShader='varying vec3 vP;uniform float talk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;{float d=-.212-.39*position.x*position.x-position.y;transformed.y-=talk*.034*smoothstep(0.,.026,d)*smoothstep(.62,.30,-position.y-.02)*smoothstep(.02,.30,position.z)*smoothstep(.42,.12,abs(position.x));}');
  s.fragmentShader='varying vec3 vP;uniform vec2 gaze;uniform float lid,talk;float eyeM=0.,glint=0.;\n'+s.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>'+eyes)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor,.42,1.),.6,eyeM);')
   .replace('#include <opaque_fragment>',`outgoingLight+=vec3(1.,.93,.82)*glint*.85+diffuseColor.rgb*eyeM*.10;
    // light bleeding through skin at the shadow edge
    outgoingLight.r*=1.05;
    #include <opaque_fragment>`)};
 head.position.set(0,.55,.12);piv.add(head);ready=true;born=performance.now();size();frame(performance.now());cv.classList.add('on');dispatchEvent(new Event('guide'));if(!still)requestAnimationFrame(loop)});

let q=1,slow=0,prev=0,W=0,H=0,cx=.7,cy=.46;
function size(){W=box.clientWidth;H=box.clientHeight;if(!W)return;const tall=W<=760,mid=W<=1100&&!tall;
 R.setPixelRatio(Math.min(devicePixelRatio||1,tall?2:1.5)*q);R.setSize(W,H,false);cam.aspect=W/H;
 const view=tall?Math.max(3.5,1.9*H/W):mid?2.5:Math.max(2.16,3.2*H/W); // world units visible top to bottom
 cam.position.set(0,0,view/2/Math.tan(cam.fov*Math.PI/360));cx=tall?.5:mid?.74:.715;cy=tall?.265:.525;
 cam.setViewOffset(W,H,(.5-cx)*W,(.5-cy)*H,W,H);cam.updateProjectionMatrix();piv.position.y=-.55+.10-(tall?0:.02);
 U.c.value.set(cx,1-cy);U.asp.value=W/H;if(still&&ready)frame(0)}

const P={x:0,y:0,at:-1e9},A={yaw:-.25,pit:0,ty:0,tp:0,bl:0,next:2600};
addEventListener('pointermove',e=>{const b=box.getBoundingClientRect();P.x=(e.clientX-b.left)/W-cx;P.y=(e.clientY-b.top)/H-(cy-.07);P.at=performance.now()},{passive:true});
const tabs=[...document.querySelectorAll('#worlds button')];let talking=false,tour=0;
// the page's dialogue calls these
window.guide={talk:v=>talking=v,world:i=>{picked=true;go(i)},tour(){picked=true;let n=0;clearInterval(tour);tour=setInterval(()=>{go((U.wa.value+1)%4);if(++n>3)clearInterval(tour)},1900)}};
let to=-1,born=0,picked=false;
function go(i){if(to>=0||i===U.wa.value)return;to=i;U.wb.value=i;born=performance.now();A.next=Math.min(A.next,born+500);tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}
tabs.forEach((b,i)=>b.addEventListener('click',()=>{clearInterval(tour);picked=true;go(i);if(still&&ready)frame(born)}));
let hold=false,last=0,seen=true,idle=[-.3,0],idleAt=0;
function frame(t,dry){const dt=Math.min(.05,(t-last)/1000||.016);last=t;let ty,tp;
 if(t-P.at<3500){ty=Math.atan(P.x*W/H*1.25)*.95;tp=Math.atan(P.y*1.1)*.75}
 else{if(t>idleAt){idleAt=t+1800+Math.random()*2600;idle=Math.random()<.45?[-.05,0]:[(Math.random()-.62)*1.0,(Math.random()-.5)*.3]}[ty,tp]=talking?[-.06,0]:idle}
 if(still){ty=-.22;tp=.02;A.yaw=-.22}
 ty=Math.max(-.85,Math.min(.62,ty));tp=Math.max(-.32,Math.min(.38,tp));
 const e=1-Math.exp(-dt*14),h=1-Math.exp(-dt*2.6);A.ty+=(ty-A.ty)*e;A.tp+=(tp-A.tp)*e;A.yaw+=(ty*.72-A.yaw)*h;A.pit+=(tp*.62-A.pit)*h;
 piv.rotation.set(A.pit+Math.sin(t/1900)*.008,A.yaw,Math.sin(t/2700)*.010-A.yaw*.05);
 {const v=talking&&!still?Math.max(0,.45+.4*Math.sin(t/52)+.35*Math.sin(t/31+1)):0;U.talk.value+=(Math.min(1,v)-U.talk.value)*(1-Math.exp(-dt*24))}
 U.gaze.value.set(Math.max(-.72,Math.min(.72,(A.ty-A.yaw)*2.0)),Math.max(-.34,Math.min(.30,-(A.tp-A.pit)*1.9)));
 if(t>A.next){A.bl=t;A.next=t+2400+Math.random()*3800}const b=(t-A.bl)/190;U.lid.value=still||b>1||!A.bl?0:Math.sin(Math.PI*b);
 // worlds: change by themselves every 9 s until someone picks one
 if(!still&&!picked&&!dry&&t-born>9000)go((U.wa.value+1)%4);
 if(to>=0){const k=still?1:Math.min(1,(t-born)/1300);U.mixr.value=k*k*(3-2*k);if(k>=1){U.wa.value=to;U.mixr.value=0;to=-1}}
 U.mood.value.copy(M[U.wa.value]).lerp(M[U.wb.value],to<0?0:U.mixr.value);rim.color.copy(U.mood.value);rim2.color.copy(U.mood.value);
 U.tm.value=still?3:t/1000%3600;const pr=U.par.value,q=1-Math.exp(-dt*3);pr.x+=((t-P.at<3500?P.x:0)-pr.x)*q;pr.y+=((t-P.at<3500?P.y:0)-pr.y)*q;
 key.position.x=-2.6+A.yaw*.8;if(!dry)R.render(S,cam)}
// drop the resolution a step at a time if the computer can't keep up
function loop(t){const d=t-prev;prev=t;if(!hold&&seen&&W&&d<400){slow=d>30?slow+1:Math.max(0,slow-1.5);if(slow>25&&q>.4){q*=.75;slow=0;size()}}if(!hold&&seen&&W&&!document.hidden)frame(t);requestAnimationFrame(loop)}
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(box);new ResizeObserver(size).observe(box);
// Freeze on one pose (used to take the still picture).
window.heroPose=(x,y,w=0,t=4e3,k=0)=>{hold=true;talking=false;to=-1;U.wa.value=U.wb.value=w;U.mixr.value=0;P.x=x;P.y=y;P.at=t+1e6;A.next=1e12;for(let i=0;i<150;i++){last=t-50;if(i==149)U.talk.value=k*3.3;frame(t,i<149)}};
