(()=>{var d=`precision highp float;
varying vec2 v;uniform vec2 c,par;uniform float asp,tm,wa,wb,mixr;
float h1(float n){float p=fract(n*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}
float pine(float x,float s){float i=floor(x*s),f=fract(x*s)-.5,t=.45+.55*h1(i+s);float a=1.-abs(f)*2.2;a=max(a,0.);return t*(floor(a*7.)/7.*.72+fract(a*7.)*.07+a*.22);}
// height of a ridge line: world, x, layer
float ridge(int w,float x,float l){float s=l*17.3;
 if(w==0){float a=x*(1.5-l*.22)+s;return .10*pow(1.-abs(sin(a+.5*sin(a*.7))),1.35)+.05*n1(a*1.3);}
 if(w==1){float r=0.,a=.17,q=x*(2.1-l*.25)+s;for(int i=0;i<5;i++){r+=a*(1.-abs(2.*n1(q)-1.));q=q*2.07+3.1;a*=.47;}return r*(1.15-l*.22);}
 if(w==2)return .06*n1(x*1.7+s)+max(pine(x+s,24.-l*4.5),pine(x+s+.31,17.-l*3.)*.85)*(.075+l*.032);
 float k=5.5-l*.9,i=floor(x*k+s),b=h1(i+l*9.);float f=fract(x*k+s);return .07+.24*b*(1.-l*.16)+(f>.42&&f<.45&&b>.6?.035:0.);}
vec3 world(int w,vec2 u){vec2 p=vec2((u.x-c.x)*asp,u.y);
 vec3 top,hor,sun,near;float sy;
 if(w==0){top=vec3(.17,.105,.085);hor=vec3(.80,.47,.22);sun=vec3(1.,.80,.50);near=vec3(.055,.030,.020);sy=.56;}
 else if(w==1){top=vec3(.045,.065,.095);hor=vec3(.36,.45,.53);sun=vec3(.86,.92,.96);near=vec3(.030,.040,.052);sy=.74;}
 else if(w==2){top=vec3(.050,.065,.050);hor=vec3(.42,.46,.29);sun=vec3(.95,.93,.70);near=vec3(.016,.024,.017);sy=.62;}
 else{top=vec3(.070,.045,.062);hor=vec3(.62,.27,.17);sun=vec3(1.,.62,.36);near=vec3(.026,.017,.020);sy=.50;}
 float y=clamp((p.y-.22)/.78,0.,1.);vec3 k=mix(hor,top,pow(y,.62));
 float cl=fb(vec2(p.x*1.1+tm*.012+par.x*.05,p.y*4.2)+float(w)*9.);k=mix(k,mix(k,hor,.75),smoothstep(.50,.82,cl)*(1.-y*.5)*.6);
 vec2 sp=p-vec2(0.,sy)+par*.015;float d=length(sp);k+=sun*exp(-d*4.6)*.42;k=mix(k,sun,smoothstep(.108,.103,d)*(w==2?.35:.92));
 if(w==1||w==3){vec2 g=floor(u*vec2(asp,1.)*90.);float st=step(.988,h(g));vec2 f=fract(u*vec2(asp,1.)*90.)-.5;k+=st*smoothstep(.28,.0,length(f))*(.5+.5*sin(tm*1.5+h(g+3.)*40.))*y*.8;}
 for(int i=0;i<4;i++){float l=float(i),x=p.x+par.x*(.02+l*.035)+tm*(.0025+l*.002);
  float b=.40-l*.105+par.y*(.006+l*.010),r=b+ridge(w,x,l);float a=smoothstep(r+.0015,r-.0015,p.y);
  if(a>0.){vec3 q=mix(mix(hor,top,.35)*.72,near,pow((l+1.)/4.,.62));float dep=r-p.y;
   if(w==0){float e=ridge(0,x+.012,l)-ridge(0,x,l);q*=1.+clamp(e*75.,-.45,.75)*exp(-dep*13.);q+=hor*.05*smoothstep(.55,1.,ns(vec2(x*7.,p.y*170.)));}
   if(w==1){float jx=x+dep*.75+.05*(fb(vec2(x*9.,p.y*9.))-.5);float e=smoothstep(-.012,.012,ridge(1,jx+.03,l)-ridge(1,jx-.01,l));float sn=smoothstep(.17,.0,dep+.07*(ns(vec2(x*28.,p.y*28.))-.5));q=mix(q,sun*(.62-l*.13)*mix(1.,.38,e),sn*.70);}
   if(w==2)q=mix(q,hor*.75,.34*smoothstep(.02,.20,dep)*(1.-l*.28));
   if(w==3){float kk=5.5-l*.9,s=l*17.3,ii=floor(x*kk+s);vec2 g=vec2((x*kk+s)*7.,p.y*(62.-l*9.));vec2 id=floor(g),f=fract(g);float on=step(.70,h(id+l*3.))*step(.22,f.x)*step(f.x,.74)*step(.25,f.y)*step(f.y,.72)*step(.012,dep);on*=.75+.25*sin(tm*.8+h(id)*30.);q=mix(q,vec3(.95,.62,.30)*(.55+.45*h1(ii)),on*(.30+l*.14));}
   q=mix(q,hor*.8,(1.-l*.27)*.22*smoothstep(.0,.25,dep));k=mix(k,q,a);}
 }
 // particles: sand, snow, fireflies, rain
 for(int i=0;i<4;i++){float l=float(i),s=6.+l*4.5;vec2 q=vec2((u.x-c.x)*asp,u.y)+par*vec2(.12,-.06)/(1.+l);
  if(w==0)q=q*vec2(.42,1.)+vec2(-tm*(.16-l*.02),tm*.006+.012*sin(q.x*3.+tm));
  if(w==1)q+=vec2(.03*sin(tm*.5+q.y*4.+l),tm*(.085-l*.012));
  if(w==2)q+=.05*vec2(sin(tm*.24+l*2.),cos(tm*.19+l));
  if(w==3)q=q*vec2(1.,.13)+vec2(q.y*.05,tm*(.17-l*.015));
  vec2 g=q*s+l*13.7,id=floor(g),f=fract(g)-.5;float r=h(id);vec2 o=(vec2(h(id+1.7),h(id+4.1))-.5)*.7;
  float rad=w==3?.022:w==2?.045:.03+.035*h(id+9.);float pt=smoothstep(rad,rad*(w==1?.35:.1),length((f-o)*(w==3?vec2(1.,.09):vec2(1.))));
  if(w==2)pt+=smoothstep(.26,0.,length(f-o))*.22;
  float al=w==0?.42*step(.35,r):w==1?.75*step(.30,r):w==2?step(.62,r)*(.5+.5*sin(tm*(.8+r)+r*60.)):.20*step(.35,r);
  vec3 pc=w==0?vec3(1.,.82,.55):w==1?vec3(.90,.95,1.):w==2?vec3(.98,.86,.42):vec3(.85,.78,.78);k+=pc*pt*al*(1.-l*.16)*.6;}
 return k;}
void main(){vec3 k=world(int(wa+.5),v);
 if(mixr>0.){float e=fb(v*vec2(asp,1.)*3.2)*.55+(1.-v.x)*0.;float m=mixr;if(m>0.)k=mix(k,world(int(wb+.5),v),m);}
 k*=1.12;vec2 d=(v-.5);k*=1.-dot(d,d)*.75;
 gl_FragColor=vec4(k+(h(gl_FragCoord.xy+fract(tm))-.5)*.028,1.);}
`;var w=o=>document.getElementById(o),A=matchMedia("(prefers-reduced-motion:reduce)").matches;function E(o){let e=o.getContext("webgl",{antialias:!1,alpha:!1});if(!e)return null;let i=(t,v)=>{let l=e.createShader(t);if(e.shaderSource(l,v),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(l));return l},n=e.createProgram();e.attachShader(n,i(e.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}")),e.attachShader(n,i(e.FRAGMENT_SHADER,d)),e.linkProgram(n),e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let h=e.getAttribLocation(n,"a");e.enableVertexAttribArray(h),e.vertexAttribPointer(h,2,e.FLOAT,!1,0,0);let r={};["c","par","asp","tm","wa","wb","mixr"].forEach(t=>r[t]=e.getUniformLocation(n,t));let c=1,f=1,m=1,s=0,p=()=>{let t=Math.min(devicePixelRatio||1,1.5)*m;o.width=Math.max(1,c*t),o.height=Math.max(1,f*t),e.viewport(0,0,o.width,o.height)};return{size(t,v){c=t,f=v,p()},pace(t){t>400||(s=t>30?s+1:Math.max(0,s-1.5),s>25&&m>.4&&(m*=.75,s=0,p()))},draw(t){e.uniform2f(r.c,t.cx,.5),e.uniform2f(r.par,t.px,t.py||0),e.uniform1f(r.asp,c/f),e.uniform1f(r.tm,t.t),e.uniform1f(r.wa,t.a),e.uniform1f(r.wb,t.b),e.uniform1f(r.mixr,t.m),e.drawArrays(e.TRIANGLES,0,3)}}}var F=o=>(o=Math.max(0,Math.min(1,o)),o*o*(3-2*o)),g=!!window.holdAll,y=[];{let o=w("title"),e=w("scene"),i=E(e);if(i){let r=0,c=0,f=0,m=0,s=0,p=0,t=0,v=!0,l=()=>{let a=Math.floor(f/14);i.draw({cx:r/c<1?.68:.72,px:p,py:t,t:f+20,a:a%4,b:(a+1)%4,m:F((f%14-10)/4)})},x=()=>{r=o.clientWidth,c=o.clientHeight,r&&(i.size(r,c),l())};addEventListener("pointermove",a=>{m=a.clientX/innerWidth-.5,s=a.clientY/innerHeight-.5},{passive:!0}),y.push((a,b)=>{!v||!r||A||(i.pace(b),f+=a,p+=(m-p)*.03,t+=(s-t)*.03,l())}),new IntersectionObserver(a=>v=a[0].isIntersecting).observe(o),new ResizeObserver(x).observe(o),x(),e.classList.add("on"),window.heroPose=a=>{g=!0,f=a,p=t=0,l()}}}var u=0,q=o=>{let e=o-u;u=o,!g&&!document.hidden&&y.forEach(i=>i(Math.min(.05,e/1e3),e)),requestAnimationFrame(q)};requestAnimationFrame(q);})();
