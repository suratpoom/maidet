/* ภูเขาไฟ: ลูกปิงปองคือระเบิดเวลา
   ชนวนนับเป็นวินาที เห็นทั้งสองฝั่ง (เลขบนลูก เชือกข้างโต๊ะ สีลูก เสียงติ๊ก ร่องพื้นเรืองแสง)
   หมดเวลาตอนลูกอยู่ฝั่งไหนของเน็ต ฝั่งนั้นเสีย 2 แต้ม ตีเบาคือถ่วงให้ลูกค้างฝั่งเขา ส่วนการตบเผาชนวนให้หดลง 1 วิ
   สองอย่างนี้แก้กันเอง: ถ่วงโด่งเกินไปก็โดนตบเผาชนวนกลับ
   ทุกครั้งที่ระเบิดใส่คู่แข่ง ไข่ไดโนของเราฟักหนึ่งฟอง */
const FUSE=[5,6,7,8],SEG=9,DT=1/240,BURN=1,OVER=.08; /* ตบแล้วชนวนหด BURN วิ แต่ไม่ระเบิดก่อนลูกข้ามเน็ตไปแล้ว OVER วิ */
let unash=()=>{}; /* คืนสีตัวละครที่โดนขี้เถ้า */
const aliveT=(S,G)=>S.lit?Math.max(0,S.end-G.clk):S.fuse;
/* ฟิสิกส์ชุดเดียวกับเกม ใช้ให้คอมพิวเตอร์กะลูกโด่งถ่วงเวลา */
const acc=(E,v,w,o)=>{const s=E.kd*Math.hypot(v.x,v.y,v.z),m=E.km;o.x=-s*v.x+m*(w.y*v.z-w.z*v.y);o.y=-E.G-s*v.y+m*(w.z*v.x-w.x*v.z);o.z=-s*v.z+m*(w.x*v.y-w.y*v.x);return o};
const fly=(E,p,v,w,n,stop)=>{const a={},c={},m={};p={...p};v={...v};let net=9;for(let i=0;i<n;i++){acc(E,v,w,a);m.x=v.x+a.x*DT/2;m.y=v.y+a.y*DT/2;m.z=v.z+a.z*DT/2;acc(E,m,w,c);const z=p.z,y=p.y;p.x+=m.x*DT;p.y+=m.y*DT;p.z+=m.z*DT;v.x+=c.x*DT;v.y+=c.y*DT;v.z+=c.z*DT;if(z*p.z<=0&&net===9)net=p.y;if(stop&&y>stop&&p.y<=stop)break}return{p,net}};
function lob(G,side,T){const E=G.E,b=G.ball,top=G.H+G.R,s=side?-1:1,q=fly(E,b.p,b.v,b.w,700,top);
  if(q.net<G.H+E.net+G.R||q.p.z*s>-.05||Math.abs(q.p.z)>G.L/2||Math.abs(q.p.x)>G.W/2)return false; /* ลูกที่พลาดอยู่แล้วปล่อยให้พลาด */
  const tf=G.clamp(T-.4,.88,1.12),n=Math.round(tf/DT),tx=G.clamp(q.p.x,-.5,.5),tz=-s*.92,w={x:-s*60,y:0,z:0},p=b.p,v={x:(tx-p.x)/tf,y:(top-p.y)/tf+E.G*tf/2,z:(tz-p.z)/tf};
  for(let i=0;i<8;i++){const e=fly(E,p,v,w,n).p;v.x+=(tx-e.x)/tf;v.y+=(top-e.y)/tf;v.z+=(tz-e.z)/tf}
  Object.assign(b.v,v);Object.assign(b.w,w);return true}
function boom(G,{p}){const S=G.s,q=G.ball.p,l=p.z>0?0:1,w=1-l,on=G.mode!=='menu';
  S.boom={t:G.t,x:p.x,y:Math.max(p.y,G.H+.05),z:p.z,w,l,n:(S.boom?.n||0)+1};S.lit=false;S.fuse=0;S.bomb=true;
  G.burst(p,3);G.alpha=()=>0;q.y=9;G.ball.v.y=6;G.ball.v.x=G.ball.v.z=0; /* ลูกหายไปกับระเบิด */
  if(on){const s=G.snd;s.noise(900,.5,.55,.95,'lowpass');s.noise(2600,.8,.16,.5);s.tone(190,34,.6,.95);s.tone(95,28,.85,.6,'triangle');G.shake(2);
    G.splat(l,{color:'#2a1c2e',n:7,size:1.1,sec:1.5});
    G.later(1.04,()=>{const m=G.men?.[l];if(m)for(const y of[.75,1.05,1.35])G.dust({x:m.x,y,z:m.z});s.noise(1500,.8,.16,.2)});const k=S.egg[w]=Math.min(3,S.egg[w]+1);S.hatch={t:G.t+.5,w,k};S.won[w]++;
    if(S.won[w]<=3)G.later(.55,()=>{s.noise(3000,2,.05,.3);s.tone(700,1500,.11,.2,'triangle');s.tone(1100,1900,.14,.18,'triangle',.13)})}
  G.give(w,'')}
/* ลูกตบ: นับจากตอนไม้โดนลูก คนกับคอมพิวเตอร์รู้ชนิดลูกช้าเร็วไม่เท่ากัน (ของคนรู้หลังจบวง 0.1-0.17 วิ) */
function burn(G){const S=G.s,a=S.hit;if(G.t-a.t>.3||!G.online&&G.type&&G.type!=='smash'){S.hit=null;return}if(G.type!=='smash')return;
  const {p,v}=G.ball,k=a.side?-1:1,over=p.z*k>0&&v.z*k<0?-p.z/v.z*1.06:0,end=Math.max(S.end-BURN,G.clk+over+OVER);if(S.end-end<.15){S.hit=null;return}
  if(G.act('burn',{side:a.side,end,th:end-a.c,p:a.p,sup:!!a.sup}))S.hit=null}
function burnt(G,a){const S=G.s;S.end=a.end;S.th=a.th;S.hit=null;S.nt=G.t;S.hot=true;S.fizz={t:G.t,...a.p};
  const s=G.snd;s.noise(2600,.9,.42,.42,'bandpass',0,.05,7800);s.tone(420,1900,.26,.16,'sawtooth');G.shake(.8);
  if(a.sup)return; /* ชื่อท่าไม้ตายกำลังขึ้นอยู่ */
  G.msg(a.side,'ตบเผาชนวน!',.75);G.msg(1-a.side,(G.two?'โดน':G.men?.[a.side]?.def?.name||'โดน')+'เผาชนวน!',.75)}

export default {
id:'volcano', name:'ภูเขาไฟ', bg:'#5a1f3c',
light:{sun:0xffe6c8,sunI:2.35,pos:[-3.6,7.8,3.4],sky:0xffc6a4,ground:0xa8465a,hemi:1.3},
fog:{color:'#f0733c',near:17,far:80},
table:{top:'#0f6a90',line:'#fff3d6',side:0x0b3a58,leg:0x3a2f55,net:'rgba(255,240,214,.8)',tape:'#fff3d6',noLegs:true},
ball:0xffe23a,
rule:{
  title:'ลูกระเบิดเวลา',
  text:'ตูมฝั่งไหน ฝั่งนั้นเสีย 2 แต้ม ตีเบาให้ลูกค้างฝั่งเขา ลูกมาสูงให้ตบ ชนวนหดทันที 1 วิ',
  mission:{text:'ตูมใส่คู่แข่ง 2 ครั้ง ให้ไข่ไดโนฟัก 2 ฟอง',done:G=>(G.s.won?.[0]||0)>=2},
  bot:{k:.42},lob:.16,
  acts:['burn','boom'],burn:burnt,boom,
  start(G){unash();Object.assign(G.s,{lit:false,fuse:6,end:0,bomb:false,boom:null,egg:[0,0],won:[0,0],hatch:null,nt:0,tk:0,pulse:0,th:9,n:-1,hit:null,hot:false,fizz:null,rush:[false,false]})},
  point(G){const S=G.s;S.fuse=FUSE[Math.min(FUSE.length-1,G.dice('f')*FUSE.length|0)];S.lit=false;S.bomb=false;S.pulse=0;S.th=9;S.n=-1;S.hit=null;S.hot=S.rush[0]=S.rush[1]=false;G.alpha=null;G.hint('ชนวนยาว '+S.fuse+' วิ')},
  hit(G,e){const S=G.s,T=S.th=aliveT(S,G),on=G.mode!=='menu';S.rush[e.side]=T>.75&&T<2&&/top|drive|block|smash/.test(e.type);S.hot=false;S.hit=S.lit&&on?{t:G.t,c:G.clk,side:e.side,p:e.p,sup:e.sup}:null;
    if(on&&!e.human&&!e.sup&&e.type!=='smash'&&T>.85&&T<1.6&&Math.random()<this.lob&&lob(G,e.side,T)){G.msg(1-e.side,(G.men?.[e.side]?.def?.name||'คู่แข่ง')+'ถ่วงเวลา',.8);S.hit=null}
    if(on&&T<1.3)G.snd.tone(1500,380,Math.max(.12,T),.09)},
  score(G){return G.s.bomb?2:1},
  end(G,e){const S=G.s,w=e.w,l=1-w,T=S.th,mine=G.last===w;G.hint('');if(!S.bomb)return;
    G.msg(w,mine&&S.hot?'ตบเผาชนวน ได้ 2':mine&&T<.5?'ส่งทันเฉียดฉิว ได้ 2':mine&&T>.95?'ถ่วงเวลาสวย ได้ 2':'ตูม! ได้ 2 แต้ม',1.25);G.msg(l,!mine?'ส่งไม่ทัน เสีย 2':S.hot?'โดนเผาชนวน เสีย 2':T>.95?'โดนถ่วงเวลา เสีย 2':S.rush[l]?'ส่งเร็วไป ลูกย้อนมาตูม':'ตูมฝั่งเรา เสีย 2',1.25);G.meter(l,.12)},
  tick(G,dt){const S=G.s,p=G.phase,on=G.mode!=='menu';if(S.fuse===undefined)return;S.pulse=Math.max(0,S.pulse-dt*4.5);
    if(p!=='rally'){if(S.lit&&!S.bomb)S.lit=false,S.fuse=Math.max(0,S.end-G.clk);return}
    if(!S.lit){if(S.bomb)return;S.lit=true;S.end=G.clk+S.fuse;S.nt=G.t;S.tk=0;if(on)G.snd.noise(4200,1.5,.5,.12)}
    if(S.hit)burn(G);const T=S.end-G.clk;if(T<=0){G.act('boom',{p:G.ball.p});return}
    if(G.t>=S.nt){const hot=G.clamp(1-T/6,0,1);S.nt=G.t+.1+.13*T;S.pulse=1;S.tk++;if(on){const f=(S.tk%2?1500:1180)*(1+hot*.55);G.snd.tone(f,f*.8,.035,.13+hot*.17,'triangle');G.snd.noise(5200,4,.018,.08+hot*.1);if(T<1.6)G.snd.tone(2100,2100,.05,.1,'square')}}
    if(on){const n=Math.ceil(T);if(n!==S.n){S.n=n;G.hint('ระเบิดใน '+n+' วิ')}}}
},

build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,lathe,limb,add,lerp,clamp,L,W,H,calm}=K,root=K.root,PI=Math.PI,V=THREE.Vector3;
let sd=23;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
const at=(g,x,y,z)=>g.translate(x,y,z),both=g=>merge([g,g.clone().rotateY(PI)]);         /* ฉากสองฝั่งเหมือนกัน หมุนครึ่งรอบ */
const paint=(l,two)=>{for(const [e] of l)if(!e.attributes.normal)e.computeVertexNormals();const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}
  if(!two){g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}const d=both(g);d.setAttribute('color',new THREE.Float32BufferAttribute([...c,...c],3));return d};
const vc=()=>toon(0xffffff,{vertexColors:true}),face=m=>{m.flatShading=true;return m};
const ball=(R,x,y,z,a=1,b=1,c=1,n=10)=>new THREE.SphereGeometry(R,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
/* วัตถุซ้ำพร้อมเส้นขอบ */
const inkI=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.003}},vertexShader:'uniform float t;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);p.xyz+=n*t*clamp(-p.z,1.,9.);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.075,.09,.16,1.);}'});
const inst=(g,m,n,q={})=>{const a=new THREE.InstancedMesh(g,m,n);a.frustumCulled=false;a.castShadow=!!q.cast;a.receiveShadow=!!q.recv;if(q.ink){const b=new THREE.InstancedMesh(g,inkI,n);b.instanceMatrix=a.instanceMatrix;b.frustumCulled=false;a.add(b)}root.add(a);return a};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V(),S1=new V(),put=(m,i,x,y,z,rx,ry,rz,a,b=a,c=a)=>m.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S1.set(a,b,c)));
const uT={value:0},M2=new THREE.Matrix4(),FLIP=new THREE.Matrix4().makeRotationY(PI);
/* ประกายไฟ ก้อนลาวา ควัน คำนวณบนการ์ดจอทั้งหมด */
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const quads=(n,f,{burst=false,g=0,drag=0,order=0}={})=>{const p=[],a=[],b=[],c=[],k=[];for(let i=0;i<n;i++){const q=f(i);for(const [x,y] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x,y,0);a.push(...q.a);b.push(...q.b);c.push(q.ph,q.life,q.size,+q.ring||0);k.push(...rgb(q.c))}}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(p,3));e.setAttribute('a',new THREE.Float32BufferAttribute(a,3));e.setAttribute('b',new THREE.Float32BufferAttribute(b,3));e.setAttribute('c',new THREE.Float32BufferAttribute(c,4));e.setAttribute('k',new THREE.Float32BufferAttribute(k,3));
  const u={T:uT,T0:{value:-99},O:{value:new V()},g:{value:g},D:{value:drag},Z:{value:1}},m=new THREE.Mesh(e,new THREE.ShaderMaterial({uniforms:u,vertexShader:`uniform float T,T0,g,D,Z;uniform vec3 O;attribute vec3 a,b,k;attribute vec4 c;varying vec2 vP;varying vec3 vC;varying float vR;
void main(){float u=${burst?'(T-T0-c.x)/c.y':'fract(T/c.y+c.x)'};float s=step(0.,u)*step(u,1.)*c.z*Z*smoothstep(0.,.14,u)*(1.-smoothstep(.5,1.,u));u=clamp(u,0.,1.);float tt=u*c.y,dd=D>0.?c.y*(1.-exp(-D*u))/D:tt;
vec4 m=modelViewMatrix*vec4(O+a+b*dd+vec3(0.,-.5*g*tt*tt,0.),1.);m.xy+=position.xy*s;gl_Position=projectionMatrix*m;vP=position.xy;vC=k;vR=c.w;}`,
    fragmentShader:'varying vec2 vP;varying vec3 vC;varying float vR;void main(){float d=length(vP);if(d>1.)discard;vec3 c=vC;if(vR>.3){if(d>(vR<.8?.88:.8))c=vec3(.075,.09,.16);else if(vR<.8){float q=length(vP-vec2(-.26,.32));c*=q<.52?1.32:q<1.04?1.:.74;}else if(length(vP-vec2(-.28,.34))<.24)c=mix(c,vec3(1.),.6);}gl_FragColor=vec4(c,1.);}'}));
  m.frustumCulled=false;m.userData.play=true;m.raycast=()=>{};m.renderOrder=order;root.add(m);return u};
/* ตัวหนังสือต้องรอฟอนต์โหลด */
const redo=[],text=(w,h,f)=>{const t=cvs(w,h,f);redo.push(()=>{const c=t.image.getContext('2d');c.clearRect(0,0,w,h);f(c,w,h);t.needsUpdate=true});return t};
const font=(c,s)=>{c.font='800 italic '+s+'px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'};
document.fonts?.load?.('800 italic 120px Kanit','ตูมฟู่!0123456789')?.then(()=>redo.forEach(f=>f())).catch(()=>{});

/* ---------- ฟ้าแดงส้ม ดวงอาทิตย์ใหญ่ เมฆควัน ---------- */
{const t=cvs(2048,1024,(c,w,h)=>{const ey=e=>(60-e)/80*h,ax=a=>w*(.5-a/180),g=c.createLinearGradient(0,0,0,h);
    [[60,'#30133a'],[38,'#4d1b47'],[22,'#8c2646'],[12,'#cf3b3a'],[5,'#f05f35'],[0,'#ff8f3f'],[-4,'#ffc45c'],[-20,'#ffc45c']].forEach(([e,k])=>g.addColorStop((60-e)/80,k));c.fillStyle=g;c.fillRect(0,0,w,h);
    const sx=ax(19),sy=ey(-.4);for(const [q,k] of[[92,'rgba(255,214,110,.35)'],[70,'#ffe58c'],[58,'#fff3bd']]){c.fillStyle=k;c.beginPath();c.arc(sx,sy,q,0,7);c.fill()}
    const cloud=(a,e,s,n,k1,k2)=>{const x=ax(a),y=ey(e),p=[...Array(n)].map((_,j)=>[(j-(n-1)/2)*s*1.05,-r()*s*.35,s*(.62+r()*.42)]);for(const [k,d,q] of[[k2,s*.24,1],[k1,0,.98]])for(const b of p){c.fillStyle=k;c.beginPath();c.ellipse(x+b[0],y+b[1]+d,b[2]*1.25*q,b[2]*.55*q,0,0,7);c.fill()}};
    for(const [a,e,s,n] of[[-62,7,30,6],[-38,3.2,20,5],[-3,8,26,6],[33,5.6,24,6],[60,3,22,5],[82,9,30,6],[48,13,34,7],[-28,14,36,7],[8,2.6,13,5]])cloud(a,e,s,n,e>6?'#7d2348':'#b53a45',e>6?'#e2553c':'#ffb050')});
  t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;add(root,new THREE.SphereGeometry(76,36,14,0,PI*2,PI/6,PI*4/9),flat(0xffffff,{map:t,side:THREE.BackSide,depthWrite:false,fog:false})).renderOrder=-5}

/* ---------- ลาวา ---------- */
const lavaT=cvs(512,512,(c,w)=>{c.fillStyle='#ffd34d';c.fillRect(0,0,w,w);const n=4,s=w/n,J=[...Array(n)].map(()=>[...Array(n)].map(()=>[(r()-.5)*.62,(r()-.5)*.62])),pt=(i,j)=>{const q=J[(i+n*2)%n][(j+n*2)%n];return[(i+q[0]+((j&1)?.45:0))*s,(j+q[1])*s]};
    for(let i=-2;i<=n;i++)for(let j=-1;j<=n;j++){const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],m=[0,1].map(k=>q.reduce((a,b)=>a+b[k],0)/4),cell=(f,k,dx=0,dy=0)=>{const z=q.map(a=>[m[0]+(a[0]-m[0])*f+dx,m[1]+(a[1]-m[1])*f+dy]);c.fillStyle=k;c.beginPath();z.forEach((a,e)=>{const b=z[(e+1)%4],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;if(!e){const l=z[3];c.moveTo((l[0]+a[0])/2,(l[1]+a[1])/2)}c.quadraticCurveTo(a[0],a[1],x,y)});c.closePath();c.fill()};
      const big=((i+n)%n*7+((j+n)%n)*3)%5;cell(1.1,'#ff9226');cell(.92,'#f7611c');if(big<3)cell(.6,'#d93a1b');if(big<1)cell(.38,'#a9252a')}});
lavaT.wrapS=lavaT.wrapT=THREE.RepeatWrapping;const lava=flat(0xffffff,{map:lavaT}),TILE=3.4;
{const g=new THREE.CircleGeometry(16.5,40).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/TILE,p.getZ(i)/TILE);add(root,at(g,0,-1.05,0),lava)}

/* ---------- เสาหินหกเหลี่ยม: พื้นสนามกับแนวหินรอบ ๆ ---------- */
const HR=.5,HS=HR*1.055,inside=(x,z)=>Math.abs(z)<5.75&&Math.abs(x)<3.2-Math.max(0,Math.abs(z)-3.3)*.32;
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
const colTop=(x,z)=>{if(z>.01||z>-.01&&x>0){x=-x;z=-z}const h=hash(Math.round(x*9),Math.round(z*9)),ax=Math.abs(x);if(inside(x,z))return 0;
  if(z<-5.7&&z>-7.6&&ax<3.5)return .42+.5*h+.05*ax*ax-(z+6.6)*.18;
  if(x<-3.5&&x>-7.4&&z<-4.3&&z>-8.6)return h<.12?null:-.1+(1.15*h+.12*(-x-3.5))*(z<-5.6?1:.55);
  if(x>3.4&&x<7.2&&z<-4.1&&z>-8)return h<.12?null:-.25+(.95*h+.1*(x-3.4))*(z<-5.4?1:.5);
  if(inside(x*.8,z*.9))return h<.3?null:-.62+.5*h;
  if(ax<9.5&&z>-9.5)return h<.075?-.9+5*h:null;return null};
{const flr=[],out=[],top=new THREE.Color(),warm=new THREE.Color(0xb83a34);for(let j=-15;j<=15;j++)for(let i=-13;i<=13;i++){const x=(i+(j&1?.5:0))*Math.sqrt(3)*HS,z=j*1.5*HS,h=colTop(x,z);if(h!==null)(inside(x,z)?flr:out).push([x,h,z])}
  const g=lathe([[HR,-1],[HR,-.045],[HR*.9,0],[0,0]],6),n=g.attributes.position,c=[],a=new THREE.Color(0xffffff),b=new THREE.Color(0x9a8fbe);for(let i=0;i<n.count;i++){const q=n.getY(i)>-.01?a:b;c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const f=inst(g,face(vc()),flr.length,{recv:true}),o=inst(g,face(vc()),out.length,{recv:true,ink:true});
  flr.forEach((a,i)=>{put(f,i,a[0],0,a[2],0,0,0,1,.7,1);f.setColorAt(i,top.set([0x5a4d86,0x63558f,0x52467b,0x5e518a][(hash(Math.round(a[0]*9),Math.round(a[2]*9))*4)|0]).lerp(warm,.4*clamp((Math.hypot(a[0]/3.1,a[2]/5.6)-.5)/.55,0,1)))});
  out.forEach((a,i)=>{put(o,i,a[0],a[1],a[2],0,0,0,1,Math.max(.6,a[1]+1.3),1);o.setColorAt(i,top.set([0x574a80,0x65558f,0x4b3f71][(hash(Math.round(a[2]*7),Math.round(a[0]*7))*3)|0]))})}
/* แสงลาวาลอดร่องหิน: ยิ่งใกล้ระเบิดยิ่งสว่าง */
const crackH=flat(0xffa632,{transparent:true,opacity:0,depthWrite:false,fog:false}),crack=flat(0xffffff,{map:cvs(256,512,(c,w,h)=>{c.fillStyle='#ff8a2c';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(1,h/w);const g=c.createRadialGradient(0,0,10,0,0,w*.5);[[0,'#4a1b3c'],[.4,'#7a2436'],[.66,'#e0522a'],[1,'#ffb03c']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);c.restore()})});
{const s=new THREE.Shape([[3.05,3.3],[2.2,5.7],[-2.2,5.7],[-3.05,3.3],[-3.05,-3.3],[-2.2,-5.7],[2.2,-5.7],[3.05,-3.3]].map(a=>new THREE.Vector2(...a))),g=new THREE.ShapeGeometry(s),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/6.2+.5,q.getY(i)/11.6+.5);add(root,g,crack,{rot:[-PI/2,0,0],at:[0,-.05,0]});add(root,g,crackH,{rot:[-PI/2,0,0],at:[0,-.044,0]})}

/* ---------- ภูเขาไฟลูกใหญ่ ---------- */
const VX=-7.2,VZ=-27,prof=[[2.05,1.55],[2.35,1.85],[2.75,1.6],[3.2,.75],[4,-.6],[5.2,-2.2],[7,-4.2],[10,-7]];
const vr=(y,a)=>{let i=1;while(i<prof.length-2&&prof[i+1][1]>y)i++;const [r0,y0]=prof[i],[r1,y1]=prof[i+1],q=lerp(r0,r1,clamp((y-y0)/(y1-y0),0,1));return q*(1+(.05*Math.sin(7*a)+.03*Math.sin(12*a+1.3))*clamp((1.9-y)/2.5,.25,1))};
{const n=36,l=[],tri=(k,...p)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(p.length*2).fill(0),2));l.push([g,k])};
  const pt=(i,a)=>{const y=prof[i][1],q=i<2?prof[i][0]*(1+.03*Math.sin(5*a)):vr(y,a);return[Math.sin(a)*q,y+(i<3?.12*Math.sin(3*a+.6):0),Math.cos(a)*q]},K1=[0xd8502f,0xa83a48,0x86324f,0x6d2b50,0x5b264d,0x4d2148,0x421d43];
  for(let i=0;i<prof.length-1;i++)for(let j=0;j<n;j++){const a=j/n*PI*2,b=(j+1)/n*PI*2,p=pt(i,a),q=pt(i,b),s=pt(i+1,a),t=pt(i+1,b);tri(K1[Math.min(6,i+(i>1&&hash(i,j)<.3?1:0))],p,s,q,q,s,t)}
  const g=paint(l,false);{const p=g.attributes.position,c=new Map(),N=[],A=new V(),B=new V(),C=new V();const key=i=>p.getX(i).toFixed(2)+p.getY(i).toFixed(2)+p.getZ(i).toFixed(2);for(let i=0;i<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);B.cross(C);for(let j=0;j<3;j++){const k=key(i+j),v=c.get(k)||new V();v.add(B);c.set(k,v)}}for(let i=0;i<p.count;i++){const v=c.get(key(i)).clone().normalize();N.push(v.x,v.y,v.z)}g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3))}
  g.translate(VX,0,VZ);const cc=g.attributes.color.array,d=both(g);d.setAttribute('color',new THREE.Float32BufferAttribute([...cc,...cc],3));add(root,d,face(vc()),{ink:true})}
/* ธารลาวาไหลลงเขา */
{const fv=Math.atan2(-VX,-VZ+4.75),strip=(a0,y1,w,ph,up,wd)=>{const n=16,p=[],u=[],N=[],row=i=>{const t=i/n,y=lerp(1.98,y1,t),a=a0+Math.sin(y*1.15+ph)*.1*t*2,q=vr(y,a)+up,k=(wd+w*(1+.35*Math.sin(y*2.2+ph)))*Math.sqrt(Math.max(0,1-Math.pow(t,6))),dx=Math.cos(a)*k,dz=-Math.sin(a)*k,x=Math.sin(a)*q,z=Math.cos(a)*q;return[[x-dx,y+up*.6,z-dz,0,-t*(2-y1)/2.4],[x+dx,y+up*.6,z+dz,w*.7,-t*(2-y1)/2.4]]};
    for(let i=0;i<n;i++){const [a,b]=row(i),[c,d]=row(i+1);for(const v of[a,c,b,b,c,d]){p.push(v[0],v[1],v[2]);u.push(v[3],v[4]);N.push(0,0,1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g.translate(VX,0,VZ)};
  const S=[[fv-.12,-6.5,.62,0],[fv+.52,-2.6,.42,2],[fv-.8,-4.6,.4,4],[fv+1.05,-5.5,.36,1]];
  add(root,both(merge(S.map(a=>strip(a[0],a[1]-.12,a[2],a[3],.1,.13)))),flat(0x2a1330));add(root,both(merge(S.map(a=>strip(...a,.17,0)))),lava)}
const dome=add(root,both(at(lathe([[1.95,-.25],[2.02,0],[1.8,.32],[1.2,.6],[.5,.72],[0,.74]],24),VX,0,VZ)),flat(0xffc53d,{fog:false}),{at:[0,1.72,0],ink:INKF});
/* ควันพวยพุ่ง */
{const l=[];for(const [x,y,z,s] of[[.1,2.9,0,.95],[1.1,3.6,-.4,1.25],[-.7,3.9,.2,1.15],[2.5,4.5,0,1.7],[.6,5,.4,1.8],[4.4,5.2,-.4,2.1],[2.2,6.2,0,2.3]]){l.push([ball(s,VX+x,y,VZ+z,1.12,.86,1,9),0x8c3350],[ball(s*.97,VX+x+.05,y-s*.2,VZ+z+.12,1.06,.74,1,9),0xf0793f])}add(root,paint(l,true),vc(),{ink:INKF})}
/* วงควัน */
const RN=3,rings=inst(new THREE.TorusGeometry(1,.24,6,16),toon(0xf6b48a),RN*2,{ink:true});
/* ก้อนลาวาเล็กพุ่งเป็นระยะ กับตอนระเบิด */
const VS=[[VX,VZ],[-VX,-VZ]],HOT=[0xffd84a,0xff9a2a,0xff6a1f];
quads(20,i=>{const [x,z]=VS[i%2],a=r()*7,q=r()*1.4;return{a:[x+Math.cos(a)*q,2,z+Math.sin(a)*q],b:[Math.cos(a)*(.5+r()),3+r()*1.9,Math.sin(a)*(.5+r())],ph:r(),life:1.9+r()*.9,size:.2+r()*.16,ring:true,c:HOT[i%3]}},{g:3.6});
const erupt=quads(64,i=>{const [x,z]=VS[i%2],a=r()*7,q=1.2+r()*3.4;return{a:[x,2.2,z],b:[Math.cos(a)*q,3.4+r()*5,Math.sin(a)*q],ph:r()*.55,life:1.7+r()*1.1,size:.26+r()*.36,ring:true,c:HOT[i%3]}},{burst:true,g:4.6});
/* ประกายไฟลอยขึ้นจากลาวา */
quads(calm?14:44,i=>{const s=i%2?1:-1,x=s*(3.5+r()*4.5),z=(r()*2-1)*8.5;return{a:[x,-1,z],b:[(r()-.5)*.5,.45+r()*.5,(r()-.5)*.4],ph:r(),life:4+r()*3,size:.022+r()*.028,c:HOT[i%2]}});

/* ---------- เทือกเขาไกล ---------- */
{const l=[],hill=(d,a,w,top,k)=>l.push([new THREE.CylinderGeometry(w*(.1+r()*.16),w,14,9,1,true).rotateY(r()*3).scale(1,1,.7).translate(0,top-7,0).rotateY(0).translate(Math.sin(a)*d,0,-Math.cos(a)*d),k]);
  for(let i=0;i<15;i++){const a=-PI/2+(i+.3+r()*.4)/15*PI;hill(38,a,5+r()*3,-1.1+r()*1.9,0x7c3055);hill(56,a+.1,8+r()*4,.4+r()*2.7,0xa8433f)}
  const sh=[];for(let i=0;i<13;i++){const a=-PI/2+(i+r()*.5)/13*PI,s=1.1+r()*.6;sh.push([ball(s*1.7,Math.sin(a)*16.6,-1.25,-Math.cos(a)*16.6,1.3,.38+r()*.24,1,7),r()<.5?0x47315f:0x55396a])}
  add(root,paint(l,true),face(vc()),{});add(root,paint(sh,true),face(vc()),{ink:INKF})}

/* ---------- เฟิร์นยักษ์ ---------- */
const frond=(len,wid,e0,e1)=>{const n=4,sp=[];let x=0,y=0;for(let i=0;i<=n;i++){sp.push([x,y]);const e=lerp(e0,e1,i/n);x+=Math.cos(e)*len/n;y+=Math.sin(e)*len/n}
  const p=[],N=[],u=[],C=[],a=new THREE.Color(0x2fa06a),b=new THREE.Color(0x8ed14f),w=t=>wid*Math.sin(PI*(.12+.86*t))*(1-.25*t),push=(v,m,k)=>{p.push(...v);N.push(...m);u.push(0,0);C.push(k.r,k.g,k.b)};
  for(let i=0;i<n;i++){const t=i/n,c0=sp[i],c1=sp[i+1],nx=(c1[0]-c0[0])*.75,ny=(c1[1]-c0[1])*.75;for(const s of[-1,1])for(const f of[1,-1]){const dy=f*.014,up=[0,f,0],sd=[0,f*.45,s*.9];
      const A=[c0[0],c0[1]+dy+.02,0],B=[c1[0],c1[1]+dy+.02,0],Z=[c0[0]+nx*1.25,c0[1]+ny*1.25-w(t)*.28+dy,s*w(t+.08)],A1=[c0[0],c0[1]-w(t)*.08+dy,s*w(t)*.3],B1=[c1[0],c1[1]-w(t)*.08+dy,s*w(t+1/n)*.3];
      const tr=(...q)=>{if(s*f>0)q=[q[0],q[2],q[1]];for(const v of q)push(v,v===A||v===B?up:sd,f<0?a:v===A||v===B?b:v===Z?b:a)};tr(A,Z,A1);tr(A,B,Z);tr(B,B1,Z)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
{const fr=[];for(let i=0;i<6;i++)fr.push(frond(1.05+r()*.2,.245,1.25-(i%2)*.35,-.55-(i%2)*.25).rotateY(i/6*PI*2+r()*.25));const cc=fr.flatMap(g=>[...g.attributes.color.array]),g=merge(fr);g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));
  const A=[[-3.55,-4.75,1.05],[-4.8,-5.7,1.3],[3.2,-5.75,.9],[5.3,-5.4,1.15],[-3.95,-1.7,.75]],trees=[[-6.7,-7.9,.8,1.5],[8.1,-7.6,.7,1.4]];
  const base=(x,z)=>{let b=-1.05,m=9;for(let j=-15;j<=15;j++)for(let i=-13;i<=13;i++){const cx=(i+(j&1?.5:0))*Math.sqrt(3)*HS,cz=j*1.5*HS,d=Math.hypot(cx-x,cz-z);if(d<m){const h=colTop(cx,cz);if(h!==null&&d<.6){m=d;b=h}}}return b};
  const all=[];for(const [x,z,s] of A)all.push([x,base(x,z)-.03,z,s]);const tk=[];for(const [x,z,h,s] of trees){const b=base(x,z);tk.push([x,b,z,h]);all.push([x+.12*h,b+h*.97,z,s])}
  const f=inst(g,toon(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),all.length*2,{ink:true});all.forEach((a,i)=>{const q=r()*6;put(f,i*2,a[0],a[1],a[2],0,q,0,a[3]);put(f,i*2+1,-a[0],a[1],-a[2],0,q+PI,0,a[3])});
  const tg=[];for(let i=0;i<6;i++)tg.push([at(new THREE.CylinderGeometry(.13-.008*i,.185-.012*i,.2,7),.12*(i+.5)/6,(i+.5)/6,0),i%2?0x8a4a4f:0x74394a]);
  const k=inst(paint(tg),vc(),tk.length*2,{ink:true});tk.forEach((a,i)=>{put(k,i*2,a[0],a[1],a[2],0,0,0,1,a[3],1);put(k,i*2+1,-a[0],a[1],-a[2],0,PI,0,1,a[3],1)})}

/* ---------- กระดูกยักษ์ กะโหลก ขาโต๊ะกระดูก ---------- */
const BONE=0xfff0d2,BSH=0xe8c79c,HOLE=0x4a2440;
{const l=[],arc=(R,w,a0,a1,k)=>{const n=9,p=[];for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);p.push(new V(k*Math.cos(a)*R,Math.sin(a)*R*1.12,0))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),7,w,5),q=g.attributes.position;const crv=new THREE.CatmullRomCurve3(p);for(let i=0;i<=7;i++){const cv=crv.getPointAt(i/7),f=1-.72*Math.pow(i/7,1.6);for(let j=0;j<=5;j++){const e=i*6+j;q.setXYZ(e,cv.x+(q.getX(e)-cv.x)*f,cv.y+(q.getY(e)-cv.y)*f,q.getZ(e)*f)}}l.push([g,BONE])};
  /* ซี่โครงโค้งโผล่พ้นลาวา */
  const rg=[];for(let i=0;i<6;i++){const s=[.8,1,1.12,1.1,.95,.75][i],n=l.length;arc(1.5*s,.17,PI*.5,-.12,1);arc(1.5*s,.17,PI*.5,-.12,-1);for(const e of l.slice(n))e[0].translate(0,0,i*.92-2.3);l.push([ball(.27*s,0,1.72*s,i*.92-2.3,1,.8,1.25,7),BSH]);rg.push(1)}
  for(const e of l)e[0].rotateX(-.08).rotateY(.12).scale(1.3,1.42,1.2).translate(8.1,-.9,-11);
  /* กะโหลกไดโนสามเขา แผงคอใหญ่ */
  const s0=l.length,B=(w,h,d,q,x,y,z,k=BONE)=>l.push([rbox(w,h,d,q,2).translate(x,y,z),k]),D=(R,x,y,z,a,b,c)=>l.push([ball(R,x,y,z,a,b,c,7),HOLE]),horn=(R,h,x,y,z,rx,rz)=>l.push([new THREE.ConeGeometry(R,h,7).translate(0,h*.45,0).rotateX(rx).rotateZ(rz).translate(x,y,z),0xffffff]);
  l.push([ball(.72,0,0,0,1,.84,.16,14).rotateX(-.3).translate(0,.98,-.4),BONE],[ball(.5,0,0,.08,1,.84,.12,10).rotateX(-.3).translate(0,1.02,-.4),0xd9a986]);
  for(let i=0;i<9;i++){const a=(i-4)*.36;l.push([new THREE.ConeGeometry(.12,.24,5).translate(0,.75,0).scale(1,.86,1).rotateZ(-a).rotateX(-.3).translate(0,.98,-.4),BONE])}
  B(.62,.52,.74,.2,0,.64,.02);B(.42,.38,.62,.15,0,.45,.5);l.push([ball(.18,0,.33,.82,.95,1.25,.8,8),BSH]);B(.42,.12,.66,.05,0,.13,.34,BSH);
  for(const s of[-1,1]){D(.13,s*.285,.7,.2,.5,1,1.1);D(.055,s*.19,.55,.64,.5,1,1.1);horn(.105,.78,s*.2,.86,.12,.78,-s*.22)}horn(.085,.34,0,.6,.66,.35,0);
  for(const e of l.slice(s0))e[0].rotateX(-.04).rotateY(-.66).scale(1.12,1.12,1.12).translate(3.85,-.12,-4.7);
  /* กระดูกกระจาย */
  const bn=(len,R,x,y,z,rx,ry,rz)=>{for(const [g,k] of[[new THREE.CylinderGeometry(R*.62,R*.62,len,7),BONE],...[-1,1].flatMap(s=>[-1,1].map(q=>[ball(R,q*R*.72,s*len/2,0,1,.95,1,7),BONE]))])l.push([g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z),k])};
  bn(.62,.1,-1.62,.09,-5.0,PI/2,.9,0);
  add(root,paint(l,true),vc(),{cast:true,ink:true});
  const t=[],leg=(len,R,x,y,z,rz,rx=0)=>{for(const g of[new THREE.CylinderGeometry(R*.66,R*.66,len,10),...[-1,1].flatMap(s=>[-1,1].map(q=>ball(R,q*R*.7,s*len/2,0,1,.95,1,7)))])t.push([g.rotateZ(rz).rotateX(rx).translate(x,y,z),BONE])};
  for(const z of[-.95,.95]){for(const x of[-.56,.56])leg(.56,.075,x,.37,z,x*.12);leg(.98,.06,0,.3,z,PI/2)}add(root,paint(t),vc(),{cast:true,ink:true}).userData.play=true}

/* ---------- รังไข่ไดโน: แดงของฝั่ง 1 น้ำเงินของฝั่ง 2 เห็นครบทั้งสองมุม ---------- */
const NEST=[[-2.32,-3.0,0],[2.32,-3.0,1],[2.32,3.0,1],[-2.32,3.0,0]],EG=[[-.19,-.06,.95],[.19,-.08,1],[0,.19,1.06]];
{const l=[];for(const [x,z,t] of NEST){for(let i=0;i<10;i++){const a=i/10*PI*2;l.push([rbox(.26,.1,.1,.04,1).rotateZ((i%3-1)*.22).rotateY(-a+PI/2+(i%2?.3:-.25)).translate(x+Math.cos(a)*.42,.07+(i%2)*.07,z+Math.sin(a)*.42),i%2?0x9a6238:0x7c4a30])}
    l.push([new THREE.CylinderGeometry(.4,.42,.06,14).translate(x,.03,z),0x5a3428]);l.push([at(new THREE.CylinderGeometry(.018,.018,.72,6),x-.4*(x<0?1:-1),.4,z-.12*Math.sign(z)*-1),0xfff0d2],[at(rbox(.3,.19,.02,.008,1),x-.4*(x<0?1:-1)+.15*(x<0?1:-1),.68,z+.12*Math.sign(z)),t?0x2f6bea:0xe8323c])}
  add(root,paint(l),vc(),{cast:true,ink:INKF})}
const eggP=[[0,0],[.07,.012],[.125,.06],[.148,.13],[.136,.2],[.1,.27],[.05,.312],[0,.322]];
const eggG=(()=>{const l=[[lathe(eggP,10),0xffffff]];for(const [a,y] of[[.3,.17],[1.5,.24],[2.6,.13],[3.7,.22],[4.8,.12],[5.6,.25],[1.1,.09]]){const q=y<.2?.147:y<.23?.13:.112,g=new THREE.CircleGeometry(.036+.01*Math.sin(a*5),7);g.rotateX(-(y-.13)*3.4);g.translate(0,0,q+.004);g.rotateY(a);l.push([g.translate(0,y,0),0x7a6a96])}return paint(l)})();
const cupG=(()=>{const n=12,p=[],u=[],N=[],ro=(i,k)=>{const a=i/n*PI*2,y=k===0?0:k===1?.06:i%2?.17:.11,q=k===0?.05:k===1?.125:i%2?.144:.141;return[Math.sin(a)*q,y,Math.cos(a)*q]};for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=ro(i,k),b=ro(i+1,k),c=ro(i,k+1),d=ro(i+1,k+1);for(const v of[a,b,c,c,b,d]){p.push(...v);u.push(0,0);const m=Math.hypot(v[0],v[2])||1;N.push(v[0]/m,-.1,v[2]/m)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));return g})();
/* ลูกไดโนใส่เปลือกไข่เป็นหมวก */
const babyG=(()=>{const A=0x9be04f,B=0xfff2c4,l=[[ball(.095,0,.1,0,1,1.05,.95,8),A],[ball(.07,0,.1,.04,1,1,.9,6),B],[ball(.115,0,.27,.015,1.05,.92,1,9),A],[ball(.07,0,.24,.1,1.05,.72,1,7),A]];
  for(const s of[-1,1])l.push([ball(.036,s*.055,.305,.093,1,1.15,.7,7),0xffffff],[ball(.019,s*.052,.305,.117,1,1.2,.6,5),0x1b2233],[new THREE.ConeGeometry(.024,.1,5).rotateZ(s*1.0).translate(s*.105,.14,.035),A]);
  l.push([new THREE.ConeGeometry(.05,.15,7).rotateX(-1.9).translate(0,.07,-.12),A]);
  const z=[];for(let i=0;i<12;i++){const a=i/12*PI*2,b=(i+1)/12*PI*2,ya=i%2?.31:.345,yb=i%2?.345:.31,f=q=>[Math.sin(q)*.127,0,Math.cos(q)*.127];const p=f(a),q=f(b);z.push([p[0],ya,p[2]],[q[0],yb,q[2]],[0,.44,-.01])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(z.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(z.length*2).fill(0),2));g.computeVertexNormals();l.push([g,0xfff6e2]);return paint(l)})();
const TEAM=[0xffb4a2,0xa6d4ff].map(h=>new THREE.Color(h)),eggs=inst(eggG,vc(),12,{ink:true,cast:true}),cups=inst(cupG,toon(0xffffff,{side:THREE.DoubleSide}),12,{ink:true}),baby=inst(babyG,vc(),12,{ink:true,cast:true});
for(let i=0;i<12;i++){eggs.setColorAt(i,TEAM[0]);cups.setColorAt(i,TEAM[0])}
const tally=(m,n)=>{m.count=m.children[0].count=n};tally(cups,0);tally(baby,0);

/* ---------- เทอโรซอร์ ---------- */
const pbG=paint([[ball(.2,0,0,0,.85,.8,1.7,8),0x4b2f6e],[ball(.13,0,.12,.42,.9,.9,1.2,7),0x4b2f6e],[new THREE.ConeGeometry(.075,.55,6).rotateX(PI/2).translate(0,.09,.78),0xffc24a],[new THREE.ConeGeometry(.07,.42,6).rotateX(-1.95).translate(0,.24,.2),0x2ab0a4],[new THREE.ConeGeometry(.05,.3,5).rotateX(-PI/2).translate(0,-.02,-.45),0x4b2f6e]]);
const pwG=(()=>{const s=new THREE.Shape();s.moveTo(0,.2);s.quadraticCurveTo(.6,.42,1.45,-.05);s.quadraticCurveTo(1.0,0,.86,-.26);s.quadraticCurveTo(.62,-.12,.46,-.36);s.quadraticCurveTo(.25,-.16,0,-.3);const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false,curveSegments:5}).rotateX(PI/2);return g})();
const PN=3,pb=inst(pbG,vc(),PN*2,{ink:true}),pw=inst(pwG,toon(0x7a4a94),PN*4,{ink:true});

/* ---------- ภูเขาไฟจิ๋วที่เสาเน็ต กับเชือกชนวนข้างโต๊ะ ---------- */
const VPX=W/2+.155,RX=W/2+.036,RY=H-.012,RZ=[.17,L/2-.01],SL=(RZ[1]-RZ[0])/SEG;
{const l=[];for(const s of[-1,1]){l.push([at(lathe([[0,-.13],[.12,-.13],[.135,-.1],[.052,.11],[.03,.09],[0,.08]],14),s*VPX,H+.0,0),0x7a3a5c],[at(lathe([[.058,.075],[.062,.1],[.05,.128],[0,.135]],12),s*VPX,H,0),0xffb02e],[at(ball(.026,.055,.05,.03,1,1.7,.8,8),s*VPX,H,0),0xffb02e],[at(ball(.022,-.05,.045,.05,1,1.9,.8,8),s*VPX,H,0),0xff7a1f]);l.push([at(rbox(.16,.05,.1,.02,2),s*(W/2+.03),H-.075,0),0x4a3a6a])}
  const m=add(root,paint(l),vc(),{ink:INKF,cast:true});m.userData.play=true}
const rope=inst((()=>{const l=[[new THREE.CylinderGeometry(.023,.023,.9,7).rotateX(PI/2),0xffffff]];return paint(l)})(),vc(),SEG*4,{ink:true});rope.userData.play=true;
{const c=new THREE.Color();for(let q=0;q<4;q++)for(let k=0;k<SEG;k++)rope.setColorAt(q*SEG+k,c.set(k<3?(k%2?0xff7a2a:0xf23a2a):k%2?0xffd24a:0xfff3d6))}
const spark=quads(28,i=>{const q=i%4,a=r()*7;return{a:[(q&1?1:-1)*RX,RY+.01,q&2?1:-1],b:[Math.cos(a)*.35,.25+r()*.6,Math.sin(a)*.2],ph:r(),life:.22+r()*.2,size:.016+r()*.03,c:[0xfff6c8,0xffd23f,0xff8a2a][i%3]}},{g:2.5});const sparkM=root.children[root.children.length-1];
const ropeZ=[[-1,-1],[1,-1],[-1,1],[1,1]],ropeV=new Float32Array(SEG).fill(-1);
function setRope(T){let ch=false;for(let k=0;k<SEG;k++){const f=clamp(T-k,0,1);if(Math.abs(f-ropeV[k])<.004)continue;ropeV[k]=f;ch=true;for(let q=0;q<4;q++){const [sx,sz]=ropeZ[q],z=RZ[0]+SL*(k+f/2);put(rope,q*SEG+k,sx*RX,RY,sz*z,0,0,0,f>.02?1:0,f>.02?1:0,Math.max(.0001,SL*f))}}if(ch)rope.instanceMatrix.needsUpdate=true}

/* ---------- เลขนับถอยหลังบนลูก แสงรอบลูก และแรงระเบิด ---------- */
const digT=text(1600,200,(c,w,h)=>{font(c,176);for(let i=0;i<10;i++){const x=i*160+76;c.lineWidth=34;c.strokeStyle='#1b2233';c.strokeText(i,x,h*.54);c.fillStyle=i<4?'#ff4a2e':'#ffe23a';c.fillText(i,x,h*.54)}});digT.repeat.set(.1,1);
const spr=(map,q={})=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,...q}));s.visible=false;s.userData.play=true;s.raycast=()=>{};root.add(s);return s};
const dig=spr(digT,{depthTest:false,sizeAttenuation:false});dig.renderOrder=9;dig.center.set(.5,-.1);
const fizzT=text(384,256,(c,w,h)=>{const st=(R,k,o)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<22;i++){const a=i/22*6.2832+o,q=i%2?R*.74:R*(.9+((i*5)%7)*.022);c.lineTo(w/2+Math.cos(a)*q*1.45,h/2+Math.sin(a)*q)}c.fill()};st(124,'#1b2233',.05);st(112,'#ff6a1f',.05);st(88,'#ffd84a',.18);font(c,112);c.save();c.translate(w/2,h/2+8);c.rotate(-.1);c.lineWidth=26;c.strokeStyle='#1b2233';c.strokeText('ฟู่!',0,0);c.fillStyle='#fff';c.fillText('ฟู่!',0,0);c.restore()});
const fz=spr(fizzT,{depthTest:false});fz.renderOrder=8;
const glowT=cvs(128,128,c=>{const g=c.createRadialGradient(64,64,8,64,64,63);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.32,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}),halo=spr(glowT);halo.renderOrder=4;
const boomT=text(768,640,(c,w,h)=>{const st=(R,k,o)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<28;i++){const a=i/28*6.2832+o,q=i%2?R*.72:R*(.9+((i*5)%7)*.022);c.lineTo(w/2+Math.cos(a)*q*1.12,h/2+Math.sin(a)*q*.92)}c.fill()};st(318,'#1b2233',.05);st(292,'#ff4a24',.05);st(238,'#ffa22a',.18);st(184,'#ffe65a',.05);font(c,210);c.save();c.translate(w/2,h/2+26);c.rotate(-.09);c.lineWidth=42;c.strokeStyle='#1b2233';c.strokeText('ตูม!',0,0);c.fillStyle='#ffffff';c.fillText('ตูม!',0,0);c.restore()});
const sign=spr(boomT,{depthTest:false});sign.renderOrder=10;
const puff=quads(34,i=>{const a=r()*7,e=r()*1.7-.45,q=1.2+r()*2.2,k=i%3;return{a:[0,0,0],b:[Math.cos(a)*Math.cos(e)*q,Math.sin(e)*q+.5,Math.sin(a)*Math.cos(e)*q],ph:r()*.06,life:k?.5+r()*.3:.6+r()*.3,size:k?.05+r()*.06:.11+r()*.1,ring:k?1:.6,c:k?HOT[i%2]:i%2?0x54405a:0x74505c}},{burst:true,drag:3.2,g:-.4});
const spit=quads(24,i=>{const s=i%2?1:-1,a=r()*7,q=.25+r()*.7;return{a:[s*VPX,H+.13,0],b:[Math.cos(a)*q,1.3+r()*1.7,Math.sin(a)*q],ph:r()*.35,life:.6+r()*.4,size:.018+r()*.03,ring:true,c:HOT[i%3]}},{burst:true,g:5});
const wave=add(root,new THREE.RingGeometry(.9,1,44),flat(0xfff0b0,{transparent:true,depthWrite:false}),{rot:[-PI/2,0,0]});wave.visible=false;wave.renderOrder=3;wave.userData.play=true;
const soot=add(root,(()=>{const s=new THREE.Shape();for(let i=0;i<22;i++){const a=i/22*PI*2,q=i%2?.55:.85+((i*7)%5)*.05;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new THREE.ShapeGeometry(s)})(),flat(0x0a2430,{transparent:true,depthWrite:false}),{rot:[-PI/2,0,0]});soot.visible=false;soot.renderOrder=2;soot.userData.play=true;

/* ฝั่งที่ลูกอยู่ตอนใกล้ระเบิด ครึ่งโต๊ะนั้นติดกรอบแดง */
const warnF=flat(0xff3a24,{transparent:true,depthWrite:false}),warnB=flat(0xf0202c,{transparent:true,depthWrite:false}),warnG=new THREE.Group();warnG.position.y=H+.0028;warnG.visible=false;warnG.userData.play=true;root.add(warnG);
{const a=W-.05,b=L/2-.05,q=(w,d,x,z)=>new THREE.PlaneGeometry(w,d).rotateX(-PI/2).translate(x,0,z);add(warnG,merge([q(a,.075,0,-b/2+.037),q(a,.075,0,b/2-.037),q(.075,b-.15,-a/2+.037,0),q(.075,b-.15,a/2-.037,0)]),warnF);add(warnG,q(a-.15,b-.15,0,0),warnB);for(const m of warnG.children)m.renderOrder=1}

/* ---------- คนโดนระเบิดกลายเป็นรูปปั้นขี้เถ้าครู่เดียว แล้วสลัดออก ---------- */
const smoke=quads(12,i=>{const a=r()*7,q=.04+r()*.16;return{a:[Math.cos(a)*q,r()*.2,Math.sin(a)*q],b:[Math.cos(a)*.14,.45+r()*.4,Math.sin(a)*.14],ph:r()*.75,life:.6+r()*.35,size:.045+r()*.06,ring:.6,c:i%2?0x8d8296:0x6a5f76}},{burst:true});
const ASH=[[new THREE.Color(.44,.42,.48),new THREE.Color(0x5e5768)],[new THREE.Color(.15,.21,.34),new THREE.Color(0x857d90)]]; /* [สีพื้น, สีเรือง] ของวัสดุสีเดียว กับวัสดุที่มีลายหรือหลายสีในตัว */
function ashOn(m){clean();const l=[],seen=new Set();m?.g?.traverse(o=>{for(const a of[].concat(o.material||[]))if(a.isMeshToonMaterial&&!seen.has(a)){seen.add(a);l.push([a,a.color.clone(),a.emissive.clone(),ASH[a.map||a.vertexColors?1:0]])}});ash=l}
const ashSet=k=>{if(ash)for(const [a,c,e,q] of ash){a.color.copy(c).lerp(q[0],k);a.emissive.copy(e).lerp(q[1],k)}};
function clean(){ashSet(0);ash=null}unash=clean;

/* ---------- ทุกเฟรม ---------- */
let ref=null,bm=null,cur=null,fzc=null,ash=null,heat=0,rum=0;const hatch=new Float32Array(6).fill(-1),C1=new THREE.Color(0xffe23a),C2=new THREE.Color(0xff8a1c),C3=new THREE.Color(0xff2a1c),WHT=new THREE.Color(0xffffff),cc=new THREE.Color(),SKY=new THREE.Color(0xffc6a4),HOTL=new THREE.Color(0xff7a3a);
const pop=u=>u<=0?0:u>=1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*2.09)*-1;
for(const m of[rings,pb,pw])for(let i=0;i<m.count;i++)put(m,i,0,-9,0,0,0,0,.001);   /* ซ่อนไว้จนกว่าจะขยับครั้งแรก */
return{update(t,dt,G){const S=G.s||{};uT.value=t;const T=S.fuse===undefined?9:aliveT(S,G),ph=G.phase,live=(ph==='serve'||ph==='toss'||ph==='rally')&&S.fuse!==undefined,lit=live&&S.lit,k=S.pulse||0,hot=lit?clamp(1-T/5,0,1):0;
  if(!bm&&root.parent)bm=root.parent.children.find(m=>m.isMesh&&m.renderOrder===7&&m.geometry.type==='SphereGeometry')||false;
  if(S!==ref){ref=S;hatch.fill(-1);cur=fzc=null;clean();fz.visible=false;soot.visible=wave.visible=sign.visible=false}
  heat=lerp(heat,hot,Math.min(1,dt*3));rum=Math.max(0,rum-dt*.55);
  /* ลาวาเต้นตามจังหวะติ๊ก */
  lavaT.offset.set(Math.sin(t*.11)*.12,t*.045);const beat=.5+.5*Math.sin(t*1.7),gl=.93+.07*beat+k*(.05+.35*heat)+rum*.4;lava.color.setScalar(gl);crack.color.setScalar(.62+.16*beat+heat*.9+k*(.12+heat*1.1)+rum*1.2);
  crackH.opacity=clamp(heat*.75+k*(.08+heat*.5)+rum*.9,0,1);dome.scale.y=.45+.1*beat+heat*1.1+k*.12*heat+rum*.9;
  if(G.hemi){const q=clamp((calm?.2:.5)*(k*heat+rum*.9),0,.6);G.hemi.color.copy(SKY).lerp(HOTL,q);G.hemi.intensity=1.3+q*.5}
  /* ลูกเปลี่ยนสี เลข แสง */
  const p=G.ball?.p;if(p){const q=lit?clamp(1-T/7,0,1):0;if(q<.5)cc.copy(C1).lerp(C2,q*2);else cc.copy(C2).lerp(C3,q*2-1);if(lit)cc.lerp(WHT,k*k*k*.5);if(bm)bm.material.color.copy(cc);
    halo.visible=lit;if(lit){halo.position.set(p.x,p.y,p.z);halo.material.color.copy(q<.5?C2:C3);halo.material.opacity=.35+.4*q+.25*k;halo.scale.setScalar(.15+.13*q+k*(.05+.16*q))}
    const n=clamp(Math.ceil(T-.001),0,9);dig.visible=live&&n>0;if(dig.visible){digT.offset.x=n/10;const s=(n<4?.058:.044)*(1+(calm?0:k*(n<4?.38:.12)));dig.scale.set(s*.8,s,1);dig.position.set(p.x,p.y+.04,p.z)}}
  /* ตบเผาชนวน: ป้ายฟู่ เชือกแลบ ภูเขาจิ๋วข้างเน็ตพ่นไฟ */
  if(S.fizz&&S.fizz!==fzc){fzc=S.fizz;spit.T0.value=t}
  const fu=fzc?t-fzc.t:9;fz.visible=fu<.6&&lit;if(fz.visible){const s=pop(fu/.3)*(fu>.45?(.6-fu)/.15:1);fz.scale.set(Math.max(.001,s*.5),Math.max(.001,s*.333),1);fz.position.set(fzc.x,fzc.y+.16+fu*.22,fzc.z)}
  const bu=cur?t-cur.t:9;warnG.visible=lit?T<3.05:bu<.9;if(warnG.visible){const u=lit?clamp((3.05-T)*2,0,1):1,b=lit?k:.5+.5*Math.cos(bu*20.9);warnG.position.z=(lit?p.z>0:cur.l===0)?L/4:-L/4;warnF.opacity=u*(.55+.45*b);warnB.opacity=u*(.1+(lit?.18:.4)*b)}
  setRope(live?T:0);const on=lit&&T>.02;sparkM.visible=on;if(on)sparkM.scale.z=RZ[0]+SL*Math.min(SEG,T);
  /* ระเบิด */
  if(S.boom&&S.boom!==cur){cur=S.boom;puff.O.value.set(cur.x,cur.y,cur.z);puff.T0.value=t;erupt.T0.value=t+.08;spit.T0.value=t;rum=1;if(G.mode!=='menu'){const m=G.men?.[cur.l];if(m){ashOn(m);smoke.O.value.set(m.x,1.32,m.z);smoke.T0.value=t+.1}const tb=Math.abs(cur.x)<W/2+.1&&Math.abs(cur.z)<L/2+.1;soot.visible=tb}soot.position.set(clamp(cur.x,-W/2+.2,W/2-.2),H+.0032,clamp(cur.z,-L/2+.2,L/2-.2));soot.scale.setScalar(.19);wave.position.set(cur.x,Math.abs(cur.z)<L/2+.2?H+.012:.02,cur.z)}
  if(ash){const u=t-cur.t;if(u<1.24)ashSet(u<1.04?1:1-(u-1.04)/.2);else clean()}
  if(cur){const u=t-cur.t;sign.visible=u<.72&&G.mode!=='menu';if(sign.visible){const s=u<.56?pop(u/.36):1-(u-.56)/.16;sign.scale.set(Math.max(.001,s*1.05),Math.max(.001,s*.875),1);sign.position.set(cur.x*.8+(cur.x<(G.men?.[cur.l]?.x||0)?-.2:.2),clamp(cur.y,H+.1,1.15)+.24,(cur.l?-1:1)*Math.max(.5,Math.abs(cur.z)))}
    wave.visible=u<.5;if(wave.visible){wave.scale.setScalar(.1+2.1*(1-Math.exp(-u*7)));wave.material.opacity=1-u*2}
    if(soot.visible){soot.material.opacity=clamp((3-u)*.7,0,.62);if(u>3)soot.visible=false}}
  /* ไข่ดุ๊กดิ๊ก แล้วฟัก */
  if(S.egg)for(const w of[0,1])for(let i=0;i<S.egg[w];i++)if(hatch[w*3+i]<0&&(!S.hatch||S.hatch.w!==w||S.hatch.k!==i+1||t>=S.hatch.t))hatch[w*3+i]=t;
  let ne=0,nb=0;for(let i=0;i<12;i++){const [nx,nz,w]=NEST[i/3|0],e=i%3,[ex,ez,es]=EG[e],h=hatch[w*3+e],f=nz<0?0:PI,x=nx+(f?-ex:ex),z=nz+(f?-ez:ez),nxt=S.egg&&S.egg[w]===e;
    if(h<0){const pre=S.hatch&&S.hatch.w===w&&S.hatch.k===e+1&&t<S.hatch.t,a=calm?.04:pre?.3:.05+.13*Math.pow(Math.max(0,Math.sin(t*.9+i*1.9)),6)+(nxt?heat*.16:0);eggs.setColorAt(ne,TEAM[w]);put(eggs,ne++,x,.07,z,Math.sin(t*(pre?31:13)+i)*a*.6,f,Math.sin(t*(pre?27:11)+i*2)*a,es)}
    else{const u=t-h,s=pop(u/.55),win=G.phase==='point'||G.phase==='last'?(cur&&t-cur.t<2.4?cur.w===w:false):false,hop=calm?0:Math.abs(Math.sin(t*(win?9:2.6)+i))*(win?.12:.018);cups.setColorAt(nb,TEAM[w]);put(cups,nb,x,.07,z,0,f+i,0,es*1.05);put(baby,nb++,x,.1+hop,z,0,f+Math.atan2(-x*(f?-1:1),3)+Math.sin(t*1.3+i)*.25,Math.sin(t*(win?9:1.7)+i)*.09,s*1.12)}}
  if(ne!==eggs.count||!eggs.userData.c){eggs.userData.c=1;eggs.instanceColor.needsUpdate=cups.instanceColor.needsUpdate=true}tally(eggs,ne);tally(cups,nb);tally(baby,nb);
  eggs.instanceMatrix.needsUpdate=cups.instanceMatrix.needsUpdate=baby.instanceMatrix.needsUpdate=true;
  /* วงควันลอยเอียงไปทางซ้ายของคนดู */
  for(let i=0;i<RN;i++){const u=(t*.085+i/RN)%1,s=(.55+1.25*u)*Math.min(1,u*9)*Math.min(1,(1-u)*4),x=VX-u*7.5,y=2.3+u*1.9,z=VZ+.8+u*3;put(rings,i*2,x,y,z,PI/2-.5,.0,.18,Math.max(.0001,s));put(rings,i*2+1,-x,y,-z,-PI/2+.5,0,-.18,Math.max(.0001,s))}rings.instanceMatrix.needsUpdate=true;
  /* เทอโรซอร์บินวนหน้าดวงอาทิตย์ */
  for(let i=0;i<PN;i++){const a=t*(.32+i*.03)+i*2.3,R=3.6+i*1.1,x=8+Math.cos(a)*R,z=-21+Math.sin(a)*R*.7,y=1.55+i*.42+Math.sin(t*.7+i)*.25,yaw=Math.atan2(-Math.sin(a)*R,Math.cos(a)*R*.7),fl=Math.sin(t*(4.2+i*.5)+i*2)*.55+.12,s=1.5-.14*i;for(let q=0;q<2;q++){const g=q?-1:1,Y=yaw+(q?PI:0);put(pb,i*2+q,x*g,y,z*g,0,Y,0,s);for(const w of[0,1]){M.compose(P.set(x*g,y+.04,z*g),Q.setFromEuler(E.set(0,Y,0)),S1.set(s,s,s));M2.makeRotationZ(w?fl:-fl);if(!w)M2.multiply(FLIP);pw.setMatrixAt(i*4+q*2+w,M.multiply(M2))}}}
  pb.instanceMatrix.needsUpdate=pw.instanceMatrix.needsUpdate=true}}
}};
