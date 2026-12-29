/* ใต้ทะเลลึก: เสิร์ฟลงแล้วเสาฟองสีชมพูพุ่งขึ้นคร่อมเน็ต หอยมุกอ้าทั้งสองฝั่ง ลูกที่ลอดเสาจะถูกฟองห่อ ลอยไปลงหอยหลังเสาพอดี
   ไข่มุกมีแต้มละเม็ด ใครเก็บก่อนได้ +1 แล้วหอยหุบ ฟองหาย โต้กันต่อตามปกติจนจบแต้ม
   ลูกฟองตกแล้วเด้งสูงและช้า อีกฝั่งจึงได้ตบ จะลอดเอาแต้มหรืออ้อมไปบุกก่อนคือสิ่งที่ต้องเลือก
   เสาเดียวใช้ร่วมกันทั้งสองฝั่ง หอยวางเหมือนกันทั้งสองครึ่งโต๊ะ แต้มถัดไปเสากับหอยย้ายเลน */
/* เสา: รัศมี CR สูงถึง TOP ลูกโด่งกว่านั้นข้ามไปได้ / หอย: ห่างเน็ต CZ รัศมีเป้า PR / UZ AP = ความเร็วไปข้างหน้ากับความสูงที่ฟองพาลูกลอย
   POP PZ = ความเร็วขึ้นกับไปข้างหน้าหลังฟองแตกบนโต๊ะ / TRY = คอมพิวเตอร์ตั้งใจลอดเสาบ่อยแค่ไหน / GOAL = ไข่มุกที่ภารกิจต้องการ */
const CR=.16,TOP=2,LX=.4,CZ=1,PR=.18,UZ=1.75,AP=1.35,POP=2.7,PZ=1.5,TRY=.1,GOAL=3,H0=.76;
/* เลนของเสา สลับซ้ายขวาเท่ากัน ทั้งสองฝั่งจึงได้โฟร์แฮนด์กับแบ็กแฮนด์เท่ากัน */
const LANE=[1,-1,0,-1,1,0];
const hush=G=>G.mode==='menu',sg=s=>s?-1:1;
const inCol=(S,p)=>{const x=p.x-S.c;return p.y>H0-.05&&p.y<TOP&&x*x+p.z*p.z<CR*CR};
/* ฟองห่อลูก: ลูกที่แตะเสาติดป้าย wet (ทิศที่วิ่ง) ไปกับตัวลูก แล้วสปินหลุด ช้าลง ลอยขึ้น และหล่นลงหอยหลังเสาพอดีทุกลูก
   เปลี่ยนเฉพาะตัวลูกจากค่าที่คงที่ตลอดเที่ยว การทำนายล่วงหน้าของเกมจึงตรงกับลูกจริง ท่าไม้ตายทะลุเสาได้ */
const carry=(G,S)=>b=>{const p=b.p,v=b.v,w=b.w;if(!b.wet){if(!S.on||!S.clam[0].open||G.E.shot||!inCol(S,p))return false;b.wet=v.z<0?-1:1}
  const d=b.wet,z=p.z*d,k=.11;w.x*=.96;w.y*=.96;w.z*=.96;if(z<.42){v.y+=k*(G.clamp((AP-p.y)*5,-1.2,1.9)-v.y);v.z+=k*(d*UZ-v.z);v.x+=k*((S.c-p.x)*3-v.x);return false}
  const g=G.E.G,t=Math.max(.06,(v.y+Math.sqrt(v.y*v.y+2*g*Math.max(0,p.y-H0-G.R)))/g);v.x+=k*((S.c-p.x)/t-v.x);v.z+=k*(d*(CZ-z)/t-v.z);return false};
/* ฟองแตกตอนตกโต๊ะ ดีดลูกลอยสูงและช้า อีกฝั่งจึงได้ตบ */
const spring=b=>{if(b.wet){b.v.y=POP;b.v.z=b.wet*PZ;b.v.x=0;b.wet=0}};
/* ลองยิงล่วงหน้าในหัว ใช้ให้คอมพิวเตอร์เลือกว่าจะลอดเสาไหม */
const lands=(G,v)=>{const E=G.E,o=G.ball,b={p:{...o.p},v:{...v},w:{...o.w}},p=b.p,D=1/240;v=b.v;for(let n=0;n<600;n++){const w=b.w,s=E.kd*Math.hypot(v.x,v.y,v.z),m=E.km,ax=-s*v.x+m*(w.y*v.z-w.z*v.y),ay=-E.G-s*v.y+m*(w.z*v.x-w.x*v.z),az=-s*v.z+m*(w.x*v.y-w.y*v.x),z=p.z;
    v.x+=ax*D;v.y+=ay*D;v.z+=az*D;p.x+=v.x*D;p.y+=v.y*D;p.z+=v.z*D;E.touch(b);
    if(z*p.z<0&&p.y<H0+E.net+.02)return false;if(p.y<=H0+.02)return Math.abs(p.x)<.74&&Math.abs(p.z)<1.35&&p.z*o.p.z<0}return false};
const tally=G=>{const S=G.s,n=S.got,c=G.duo?n[0]+':'+n[1]:n[0]<GOAL?n[0]+'/'+GOAL:n[0]+' เม็ด';G.hint('ไข่มุก '+c+(S.clam[0].open?' ลอดฟองเลย':''))};
const wake=(G,on)=>{const S=G.s;for(const c of S.clam)c.open=on;S.shut=on?0:1;if(on&&!hush(G)){G.snd.noise(420,.8,.35,.2,'lowpass');G.snd.tone(170,430,.16,.3,'triangle');G.snd.tone(640,960,.1,.14,'sine',.1);if(S.told<2){S.told++;G.msg(-1,'ตีลอดฟองเลย',1.1)}}tally(G)};

export default {
id:'sea', name:'ใต้ทะเลลึก', bg:'#1c9dba',
light:{sun:0xfff6dc,sunI:2.35,pos:[-3.4,8.4,3.2],sky:0xc6fbff,ground:0x5fb0c4,hemi:1.45},
fog:{color:'#2ba3c0',near:8,far:34},
table:{top:'#7a1c5b',line:'#fff3dc',side:0x4c1040,leg:0x6b3a24,net:'rgba(255,240,220,.75)',tape:'#ffe7a6',noLegs:true,
  paint(c,w,h){ /* ลายเกล็ดหอยสีเดียวกับพื้นโต๊ะ */
    c.lineWidth=9;const q=170;for(let y=0,j=0;y<h+q;y+=q/2,j++)for(let x=(j%2)*q/2;x<w+q;x+=q){c.fillStyle='#7a1c5b';c.beginPath();c.arc(x,y,q/2,0,7);c.fill();c.strokeStyle='#8c2a6c';for(const k of[.46,.28]){c.beginPath();c.arc(x,y,q*k,Math.PI,Math.PI*2);c.stroke()}}}},
ball:0xff8a24,
rule:{title:'ฟองอุ้มลูก',text:'ตีลอดเสาฟองไปลงหอย เก็บไข่มุกก่อนได้ +1 แต่ลูกฟองจะเด้งสูงให้อีกฝั่งตบ',
  mission:{text:'เก็บไข่มุกให้ได้ '+GOAL+' เม็ด',done:G=>(G.s.got?.[0]||0)>=GOAL},
  bot:{k:.55},
  start(G){Object.assign(G.E,{G:6.8,kd:.19,cor:.89,know:0});const S=G.s;Object.assign(S,{got:[0,0],c:0,on:true,wrap:0,n:0,o:G.dice('o')*6|0,shut:0,told:0,tips:[0,0],clam:[0,1].map(()=>({x:0,z:0,open:false})),in:{t:-9,x:0,y:0,z:0},pop:{t:-9,x:0,y:0,z:0},get:{t:-9,by:0,x:0}});G.E.touch=carry(G,S);G.E.bounce=spring},
  point(G){const S=G.s;S.c=LANE[(S.n+++S.o)%6]*LX*G.flip;S.on=true;S.wrap=S.shut=0;for(const s of[0,1]){const c=S.clam[s];c.x=S.c;c.z=-sg(s)*CZ;c.open=false}tally(G);if(!hush(G)&&S.n>1){G.snd.noise(420,.8,.35,.16,'lowpass');for(let i=0;i<4;i++)G.snd.tone(300+i*70,520+i*90,.07,.08,'sine',.08+i*.07)}},
  /* คอมพิวเตอร์เล็งแบบน้ำนิ่ง กระแสฟองกลับมาทำงานตั้งแต่ลูกออกจากไม้ */
  before(G,{side}){G.s.on=G.online||!!G.human(side);G.s.wrap=0;G.ball.wet=0},
  hit(G,e){const S=G.s,b=G.ball;if(S.on)return;S.on=true;if(e.sup||!S.clam[e.side].open||Math.random()>TRY||!lands(G,b.v))return;
    const h=Math.hypot(b.v.x,b.v.z),a=Math.atan2(S.c-b.p.x,Math.abs(b.p.z)),v={x:Math.sin(a)*h,y:b.v.y,z:Math.cos(a)*h*Math.sign(b.v.z)};if(lands(G,v))b.v=v},
  bounce(G,e){const S=G.s,on=!hush(G),was=S.wrap,p=e.p;if(was){S.wrap=0;Object.assign(S.pop,{t:G.t,x:p.x,y:p.y,z:p.z});if(on){G.snd.noise(2600,1.2,.05,.4);G.snd.tone(760,1900,.05,.3)}}
    if(!e.good)return;const c=S.clam[e.by];
    if(!c.open){if(!S.shut)wake(G,true);return}
    if(Math.hypot(p.x-c.x,p.z-c.z)>PR+G.R){if(was&&on)G.snd.tone(420,250,.16,.14,'triangle',.05);return}
    S.got[e.by]++;wake(G,false);Object.assign(S.get,{t:G.t,by:e.by,x:S.c});G.burst(p,3);G.bonus(e.by,1,'ไข่มุก +1');if(!on)return;G.msg(1-e.by,'เขาได้มุก ตบคืน',.9);
    const s=G.snd,up=G.human(e.by);s.noise(620,.8,.07,.6,'bandpass',.12);s.tone(330,110,.1,.5,'square',.12);(up?[784,988,1319,1760]:[587,494]).forEach((f,i)=>s.tone(f,f,.16,.24,'triangle',.2+i*.075));if(up)s.crowd(true);
    s.tone(150,290,.7,.2,'sine',.7);s.tone(290,130,1.1,.2,'sine',1.4)},
  /* ลูกเพิ่งเข้าฟอง: เตือนคนรับให้ง้างรอตบ ฝั่งละสองครั้งต่อเกม */
  tick(G){const S=G.s,b=G.ball,p=b.p;if(!S.clam||G.phase!=='rally')return;if(!b.wet){S.wrap=0;return}if(S.wrap)return;S.wrap=1;Object.assign(S.in,{t:G.t,x:p.x,y:p.y,z:p.z});if(hush(G))return;
    const to=1-G.last;if(S.tips[to]<2){S.tips[to]++;G.msg(to,'ลูกฟอง รอตบ',1)}
    G.snd.noise(520,.7,.22,.4,'lowpass');for(let i=0;i<7;i++)G.snd.tone(260+i*95,470+i*150,.06,.2-.015*i,'sine',i*.055)}},

build(K){
const {THREE,toon,flat,INK,INKF,cvs,lerp,clamp,add,H,L,calm}=K,root=K.root,PI=Math.PI,V=THREE.Vector3,cos=Math.cos,sin=Math.sin;
let sd=77;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r(),pick=a=>a[r()*a.length|0];
const uT={value:0},hex=h=>new THREE.Color(h);

/* ---------- เครื่องมือ: ถุงรวมรูปทรงหลายสี ---------- */
const ca=new THREE.Color(),cb=new THREE.Color();
/* ชิ้น = [geometry, สี หรือ ฟังก์ชัน(x,y,z)->สี, น้ำหนักการไหว(x,y,z)->0..1, เฟส] */
const bake=(l,sway)=>{let n=0,m=0;for(const [g] of l){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint32Array(m),W=sway?new Float32Array(n*2):0;let o=0,q=0;
  for(const [g,c,w,ph] of l){const p=g.attributes.position,k=p.count;P.set(p.array,o*3);N.set(g.attributes.normal.array,o*3);const gc=g.attributes.color;if(typeof c!=='function')ca.set(c);for(let i=0;i<k;i++){if(gc)ca.fromBufferAttribute(gc,i);else if(typeof c==='function')ca.set(c(p.getX(i),p.getY(i),p.getZ(i)));ca.toArray(C,(o+i)*3);if(W){W[(o+i)*2]=w?w(p.getX(i),p.getY(i),p.getZ(i)):0;W[(o+i)*2+1]=ph||0}}
    if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I[q++]=x[i]+o}else for(let i=0;i<k;i++)I[q++]=i+o;o+=k}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));if(W)g.setAttribute('sw',new THREE.BufferAttribute(W,2));g.setIndex(new THREE.BufferAttribute(I,1));return g};
/* ย้ายชิ้นที่สร้างไว้ */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler();
const put=(l,at=[0,0,0],rot=[0,0,0],sc=1)=>{M4.compose(new V(...at),QT.setFromEuler(EU.set(rot[0],rot[1],rot[2],'YXZ')),typeof sc==='number'?new V(sc,sc,sc):new V(...sc));for(const e of l)e[0].applyMatrix4(M4);return l};
/* ผิวจากตาราง f(u,v)->[x,y,z] ; col(i,j) ให้สีทีละช่อง ขอบสีจึงคม */
const surf=(nu,nv,f,col,flip)=>{const p=[],id=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...f(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+nv+1,d=c+1;flip?id.push(a,b,c,b,d,c):id.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();if(!col)return g;
  const n=g.attributes.normal.array,Q=[],N=[],C=[],J=[];let k=0;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){ca.set(col(i,j));const a=i*(nv+1)+j;for(const q of[a,a+1,a+nv+1,a+nv+2]){Q.push(p[q*3],p[q*3+1],p[q*3+2]);N.push(n[q*3],n[q*3+1],n[q*3+2]);C.push(ca.r,ca.g,ca.b)}flip?J.push(k,k+1,k+2,k+1,k+3,k+2):J.push(k,k+2,k+1,k+1,k+2,k+3);k+=4}
  const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));e.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));e.setAttribute('color',new THREE.Float32BufferAttribute(C,3));e.setIndex(J);return e};
const cyl=(a,b,h,n=8,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),sph=(q,a=10,b=7)=>new THREE.SphereGeometry(q,a,b),ball=(q,x,y,z,a=1,b=1,c=1,n=10)=>sph(q,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
const UP=new V(0,1,0),rod=(a,b,r1,r2,n=5,o=true)=>{const A=new V(...a),B=new V(...b),d=B.clone().sub(A),l=d.length();return cyl(r2,r1,l,n,o).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize())).translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};

/* ---------- ลายแสงแดดผ่านผิวน้ำ ---------- */
const cau=cvs(256,256,(c,w)=>{const N=5,q=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)q.push([(i+.15+r()*.7)*w/N,(j+.15+r()*.7)*w/N]);const im=c.createImageData(w,w),d=im.data;
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){let a=1e9,b=1e9;const f=PI*2/w,X=(x+8*sin(y*f*2)+4*sin(y*f*5+1)+w)%w,Y=(y+8*sin(x*f*2+2)+4*sin(x*f*4)+w)%w;for(const p of q){let dx=Math.abs(X-p[0]),dy=Math.abs(Y-p[1]);dx=Math.min(dx,w-dx);dy=Math.min(dy,w-dy);const e=dx*dx+dy*dy;if(e<a){b=a;a=e}else if(e<b)b=e}const F=Math.sqrt(a),k=255*clamp(1-(Math.sqrt(b)-F)/(5+F*.62),0,1),i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=k;d[i+3]=255}c.putImageData(im,0,0)});cau.wrapS=cau.wrapT=THREE.RepeatWrapping;
/* วัสดุกลาง: แสงคลื่นไหลบนผิว และไหวตามน้ำถ้ามี sw */
const sea=(m,o={})=>{m.cau=cau;m.onBeforeCompile=s=>{s.uniforms.T=uT;s.uniforms.CA={value:cau};
    s.vertexShader='uniform float T;varying vec3 vW;'+(o.sway?'attribute vec2 sw;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.sway?SWAY:'')+'vW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader='uniform float T;uniform sampler2D CA;varying vec3 vW;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vW.xz*.21+vW.y*.07;float b=texture2D(CA,q*.71+vec2(.37-T*.02,.2+T*.023)).r,a=texture2D(CA,q+b*.07+vec2(T*.014,T*.009)).r;diffuseColor.rgb+=diffuseColor.rgb*vec3(.42,.6,.55)*smoothstep(.3,.75,a)*(.5+.6*b)*${(o.k??1).toFixed(2)}*smoothstep(-3.,-.2,vW.y);}`)};
  m.customProgramCacheKey=()=>'sea'+(o.sway?1:0)+(o.k??1);return m};
const SWAY='{float w=sw.x*sw.x;transformed.x+=w*(.55*sin(T*1.15+sw.y+position.y*.8)+.15*sin(T*2.3+sw.y*2.));transformed.z+=w*.3*sin(T*.9+sw.y*1.7+position.y*.6);}\n';
const VT=sea(toon(0xffffff,{vertexColors:true})),VS=sea(toon(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),{sway:1,k:.7}),VP=toon(0xffffff,{vertexColors:true});
const ghost=m=>{m.raycast=()=>{};return m};

/* ---------- น้ำ: สว่างบน เข้มล่าง มีแดดส่องตรงกลางทั้งสองทิศ ---------- */
add(root,new THREE.SphereGeometry(70,20,14),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{T:uT},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform float T;void main(){vec3 d=normalize(p);float e=degrees(asin(d.y)),s=d.x/length(d.xz);vec3 c=mix(vec3(.035,.35,.56),vec3(.075,.55,.70),smoothstep(-26.,-11.,e));c=mix(c,vec3(.20,.74,.80),smoothstep(-12.,-2.,e));c=mix(c,vec3(.55,.93,.88),smoothstep(-3.,9.,e));c=mix(c,vec3(.86,1.,.93),smoothstep(8.,40.,e));
 float g=exp(-s*s*9.)*smoothstep(-15.,3.,e);g=floor(g*5.+.5)/5.*.35+g*.65;c=mix(c,vec3(.78,1.,.90),g*.55);gl_FragColor=vec4(c,1.);}`}),{at:[0,2.6,0]}).renderOrder=-9;

/* ---------- แนวปะการังไกลเป็นชั้นเงา ---------- */
{const l=[],EYE=2.6,layer=(R,c1,c2,base,amp,n,k)=>{const b=[];for(let i=0;i<n;i++){const a=i/n*PI*2+rr(-.1,.1),f=Math.pow(Math.abs(sin(a)),.7),t=r();b.push([a,(t<.45?rr(.035,.06):rr(.012,.02)),base+amp*(.12+.88*f)*rr(.45,1),t<.45?1:.35])}
    const N=420,g=new THREE.BufferGeometry(),P=[],C=[],I=[];const A=hex(c1),B=hex(c2);for(let i=0;i<=N;i++){const a=i/N*PI*2;let y=base+.25*sin(a*7+k)+.18*sin(a*17+k*2);for(const [q,w,h,s] of b){let d=Math.abs(a-q);d=Math.abs(Math.min(d,PI*2-d))/w;if(d<1)y=Math.max(y,h-(1-Math.sqrt(1-d*d))*w*R*s*1.6)}
      P.push(sin(a)*R,y,-cos(a)*R,sin(a)*R,-22,-cos(a)*R);C.push(A.r,A.g,A.b,B.r,B.g,B.b);if(i<N){const q=i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
  const F=flat(0xffffff,{vertexColors:true,fog:false,side:THREE.DoubleSide});
  [[46,'#3fb4c8','#1f8fb4',-3.4,5.6,46,1],[33,'#2597b6','#157fa8',-4.0,5.4,38,2.4],[23,'#12789f','#0a5d8c',-4.2,4.8,30,4]].forEach((a,i)=>{const m=ghost(add(root,layer(...a),F));m.renderOrder=-8+i*2})}

/* ---------- พื้นทราย ลานเรียบ รอบนอกเป็นเนินแล้วดิ่งลงน้ำลึก ---------- */
const gy=(x,z)=>{const e=Math.hypot(Math.max(0,Math.abs(x)-3.2),Math.max(0,Math.abs(z)-4.6)),R=Math.hypot(x,z),k=clamp(e/1.6,0,1);return k*(.13+.13*sin(x*1.1+z*.5)+.1*sin(z*1.4-x*.7+1))-Math.pow(Math.max(0,R-9.4+.8*sin(Math.atan2(x,z)*5)),2)*.17-.004};
{const g=new THREE.PlaneGeometry(38,38,38,38).rotateX(-PI/2),p=g.attributes.position,u=g.attributes.uv,C=[],a=hex('#e6cf96'),b=hex('#d3b378'),d=hex('#1f86a8'),f=hex('#79bcb8');for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=gy(x,z);p.setY(i,y);u.setXY(i,x/3.4,z/3.4);const R=Math.hypot(x,z);ca.copy(b).lerp(a,clamp(.7+y*1.8,0,1)).lerp(f,clamp(.1+.14*sin(x*.8+1)*sin(z*.7+x*.3)+clamp((R-3.4)/6,0,1)*.62,0,1)).lerp(d,clamp(-(y+.15)/2.2,0,1)*.92);C.push(ca.r,ca.g,ca.b)}g.computeVertexNormals();g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const t=cvs(512,512,(c,w)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,w);c.lineCap='round';for(let j=0;j<9;j++){const y0=(j+.5)*w/9;for(let k=0;k<3;k++){const x0=r()*w,ln=rr(90,210),am=rr(5,10);c.strokeStyle='#f0dcb6';c.lineWidth=rr(7,12);for(const o of[-w,0,w]){c.beginPath();for(let q=0;q<=ln;q+=8)c[q?'lineTo':'moveTo'](x0+o+q,y0+sin(q/ln*PI*2+j)*am+k*4);c.stroke()}}}
    c.fillStyle='#efd3a0';for(let i=0;i<34;i++){c.beginPath();c.arc(r()*w,r()*w,rr(2,5),0,7);c.fill()}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  add(root,g,sea(toon(0xffffff,{vertexColors:true,map:t}),{k:1}),{recv:true})}
/* เปลือกหอยกับกรวดเรียงเป็นเส้นสนาม */
{const pts=[],X=2.55,Z=4.05,C=.9,seg=(a,b,n)=>{for(let i=0;i<n;i++)pts.push([lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)])},arc=(x,z,a0)=>{for(let i=0;i<6;i++){const a=a0+i/6*PI/2;pts.push([x+cos(a)*C,z+sin(a)*C])}};
  seg([-X+C,-Z],[X-C,-Z],14);arc(X-C,-Z+C,-PI/2);seg([X,-Z+C],[X,Z-C],26);arc(X-C,Z-C,0);seg([X-C,Z],[-X+C,Z],14);arc(-X+C,Z-C,PI/2);seg([-X,Z-C],[-X,-Z+C],26);arc(-X+C,-Z+C,PI);
  const g=sph(1,6,3).scale(1,.55,.86),m=new THREE.InstancedMesh(g,VPi(),pts.length);function VPi(){return sea(toon(0xffffff),{k:.6})}const c=['#ffffff','#ffd3dc','#fff0c8','#ff9fb3'];pts.forEach((p,i)=>{const s=(i%3?.06:.085);m.setMatrixAt(i,M4.compose(new V(p[0],.015,p[1]),QT.setFromEuler(EU.set(0,i*1.7,0)),new V(s,s,s)));m.setColorAt(i,ca.set(c[(i*7)%4]))});m.receiveShadow=m.castShadow=true;root.add(m)}

/* ---------- ปะการังแต่ละชนิด ---------- */
const branch=(h,c,tip,n=5)=>{const l=[],grow=(p,d,len,w,k)=>{const q=p.map((v,i)=>v+d[i]*len);l.push([rod(p,q,w,w*.74),c]);if(!k){l.push([ball(w*.98,...q,1,1,1,5),tip]);return}for(let i=0;i<(k>1?3:2);i++){const a=r()*7,t=rr(.45,.8),v=new V(d[0]+cos(a)*t,d[1]*.8+.35,d[2]+sin(a)*t).normalize();grow(q,[v.x,v.y,v.z],len*rr(.62,.82),w*.72,k-1)}};for(let i=0;i<n;i++){const a=i/n*PI*2+r(),t=rr(.25,.6);const v=new V(cos(a)*t,1,sin(a)*t).normalize();grow([cos(a)*h*.06,-.05,sin(a)*h*.06],[v.x,v.y,v.z],h*rr(.36,.46),h*.075,1)}return l};
const brain=(q,c1,c2)=>[[surf(18,7,(u,v)=>{const a=u*PI*2,e=v*PI*.52,k=1+.045*sin(a*6)*sin(e);return[cos(a)*sin(e)*q*k,cos(e)*q*.78*k,-sin(a)*sin(e)*q*k]},(i,j)=>(i+(j>>1)%2)%3?c1:c2,true)]];
const plate=(h,c1,c2,n=3)=>{const l=[[rod([0,-.1,0],[0,h*.9,0],h*.13,h*.08,8),c2]];for(let i=0;i<n;i++){const y=h*(.42+.58*i/(n-1||1)),q=h*(.62-.13*i)*(i%2?.82:1),x=(i%2?-1:1)*h*.1;l.push([surf(16,3,(u,v)=>{const a=u*PI*2,k=1+.09*sin(a*5+i*2);const R=[0,1,.97,0][Math.round(v*3)]*q*k;return[x+cos(a)*R,y+[.035,.055,-.02,-.1][Math.round(v*3)]*h+R*.04,-sin(a)*R*.9]},(a,j)=>j===0?c1:j===1?'#fff0d8':c2,true)])}return l};
const tubes=(h,c,dark,n=4)=>{const l=[];for(let i=0;i<n;i++){const a=i*2.4,d=i?h*.2:0,k=h*(i?rr(.45,.85):1),q=h*.115,g=new THREE.LatheGeometry([[q*.72,-.05],[q,k*.72],[q*1.3,k*.95],[q*1.25,k*1.02],[q*.85,k*.98],[q*.75,k*.7]].map(p=>new THREE.Vector2(...p)),8);g.rotateZ(-cos(a)*(i?.2:0));g.rotateX(sin(a)*(i?.2:0));l.push([g.translate(cos(a)*d,0,sin(a)*d),0,0,0,[k,q]])}
  for(const e of l){const [k,q]=e[4],g=e[0],p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const j=i%6;ca.set(j>4?dark:j>1&&j<5?'#fff0b0':c);C.push(ca.r,ca.g,ca.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));e.length=1}return l};
const fan=(h,c,c2)=>{const l=[],go=(x,y,a,len,w,k)=>{const X=x+sin(a)*len,Y=y+cos(a)*len;l.push([rod([x,y,sin(x*3)*.05],[X,Y,sin(X*3)*.05],w,w*.76,4),k>2?c2:c]);if(k){for(const s of[-1,1])go(X,Y,a+s*rr(.26,.44),len*rr(.72,.86),w*.7,k-1)}else l.push([ball(w*1.3,X,Y,0,1,1,.8,4),c])};go(0,-.1,0,h*.31,h*.05,4);return l};
const star=(q,c,d)=>[[surf(20,3,(u,v)=>{const a=u*PI*2,k=.62+.38*cos(a*5),R=[0,.45,.86,1][Math.round(v*3)]*q*(.42+.58*k);return[cos(a)*R,[.3,.27,.13,-.05][Math.round(v*3)]*q,-sin(a)*R]},(i,j)=>j===0||j===1&&i%4===0?d:c,true)]];
const rock=(q,c)=>{const g=new THREE.IcosahedronGeometry(q,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=1+.13*sin(p.getX(i)*7/q+p.getY(i)*3/q)+.08*sin(p.getZ(i)*6/q);p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.7,p.getZ(i)*k)}g.computeVertexNormals();return[[g,c]]};

/* จุดวาง ครึ่งฉากหลังคู่แข่ง อีกครึ่งหมุนมาใช้ซ้ำ */
const at=(l,x,z,o={})=>put(l,[x,gy(x,z)+(o.y||0),z],[o.rx||0,o.ry||0,o.rz||0],o.s||1);
{const l=[],A=(...a)=>l.push(...at(...a));
  /* กอใหญ่ขวา */
  A(rock(1.25,'#8a6fb0'),5.6,-6.5,{y:.1});A(rock(.8,'#7a62a4'),4.5,-6.9,{y:.05});A(plate(1.75,'#ff8fb0','#d94f86'),6.0,-6.3,{y:.65,ry:.6});A(fan(1.9,'#ff5a45','#d8352f'),4.35,-6.75,{y:.4,ry:.25,rz:.08});A(tubes(1.05,'#ffd23f','#c9861a'),5.0,-5.5,{y:.05});A(brain(.52,'#ff9d3c','#e2701f'),4.0,-5.6);A(branch(.95,'#3f7bf0','#cfe4ff',5),6.6,-4.9,{y:0});A(branch(.6,'#ff6f9f','#ffe0ea',4),3.35,-5.75);
  /* กอซ้ายกลางและขวากลาง ข้างคู่แข่ง */
  A(tubes(.62,'#b06cf0','#5a2b9c',4),-3.35,-3.0);A(brain(.34,'#5fd08a','#2f9f6a'),-2.9,-3.75);A(branch(.5,'#ff7a4d','#ffe3c8',4),-3.95,-3.6);
  A(rock(.42,'#8a6fb0'),3.35,-2.55,{y:.02});A(brain(.3,'#ff8fb0','#d94f86'),3.95,-3.1);A(tubes(.45,'#ffd23f','#c9861a',4),2.95,-3.45);
  /* แถวเตี้ยริมหน้าผา */
  A(brain(.5,'#b06cf0','#7d3fce'),1.5,-8.0,{y:-.05});A(branch(.6,'#ff6f9f','#ffe0ea',4),.55,-8.35);A(tubes(.5,'#ff9d3c','#a8501a',3),2.35,-7.6);A(plate(.8,'#5fd08a','#2f9f6a',2),-2.1,-8.3);
  /* ดาวทะเลบนทราย */
  A(star(.3,'#ff5a3d','#ffb08a'),-2.95,-1.5,{y:.03,ry:.4});A(star(.24,'#ff4f8a','#ffb8d0'),3.0,-.8,{y:.03,ry:1.1});A(star(.26,'#ff7a2a','#ffd08a'),1.9,-4.8,{y:.03});
  const g=bake(l);for(const q of[0,PI])add(root,g,VT,{ink:INKF,cast:!q,recv:true,rot:[0,q,0]})}

/* ---------- สาหร่ายและดอกไม้ทะเล ไหวด้วยเชดเดอร์ ---------- */
{const l=[],kelp=(x,z,h,c1,c2)=>{const y0=gy(x,z)-.1,ph=rr(0,6),w=h*rr(.035,.05);for(const a of[0,PI/2]){const g=surf(1,9,(u,v)=>{const k=Math.pow(1-v,.6)*(1+.45*sin(v*24));return[(u-.5)*2*w*(k+.15),v*h,.04*sin(v*9)]}).rotateY(a+ph).translate(x,y0,z);const C=hex(c1),D=hex(c2);l.push([g,(X,Y)=>cb.copy(C).lerp(D,clamp((Y-y0)/h,0,1)),(X,Y)=>clamp((Y-y0)/h,0,1)*Math.min(1,.45+h*.16),ph])}};
  const G1='#0f7a5c',G2='#a8e05f',R1='#8c2f6d',R2='#ff9ab8';
  for(let i=0;i<30;i++){const s=i%2?1:-1,a=rr(.52,1.35)*s,R=rr(7.2,9.6),x=sin(a)*R,z=-cos(a)*R*.98;if(s<0&&x>-7&&z<-4.6)continue;kelp(x,z,rr(1.7,3.3),G1,G2)}
  for(const [x,z,h] of[[7.4,-6.4,3.3],[7.0,-7.3,2.8],[3.0,-8.3,1.5],[3.3,-8.2,2.0],[-2.2,-8.5,1.3],[-6.9,-8.6,3.4],[-7.7,-7.6,3.1],[-7.4,-8.4,3.7],[-4.35,-2.7,1.0],[-4.55,-3.0,1.25],[4.5,-2.2,.95],[4.7,-2.5,1.2]])kelp(x,z,h,G1,G2);
  for(const [x,z,h] of[[-4.2,-3.05,.7],[4.4,-3.6,.8],[6.9,-5.6,1.3],[3.6,-7.4,1.0]])kelp(x,z,h,R1,R2);
  /* ดอกไม้ทะเลบ้านปลาการ์ตูน */
  {const x=3.35,z=-2.55,y=gy(x,z)+.22;for(let i=0;i<26;i++){const a=i*2.4,d=.05*Math.sqrt(i),h=rr(.24,.34),b=[x+cos(a)*d,y,z+sin(a)*d],t=[x+cos(a)*d*1.75,y+h,z+sin(a)*d*1.75],w=(X,Y)=>clamp((Y-y)/h,0,1)*.36,ph=a*.25;l.push([rod(b,t,.024,.02,5),'#ff8fc0',w,ph],[ball(.036,...t,1,1,1,5),'#fff0a8',w,ph])}}
  const g=bake(l,true);for(const q of[0,PI]){const m=add(root,g,VS,{rot:[0,q,0]});m.receiveShadow=false}}

/* ---------- เรือหางยาวจม ---------- */
{const l=[],Ln=5.6,wd=u=>.56*Math.pow(clamp(sin(PI*(.16+.84*u)),0,1),.6)*(u>.6?1-Math.pow((u-.6)/.4,2.4)*.93:1),top=u=>.62+1.45*Math.pow(clamp((u-.55)/.45,0,1),2.1)+.12*Math.pow(1-u,2),kel=u=>.02+1.62*Math.pow(clamp((u-.62)/.38,0,1),2.3)+.06*(1-u);
  const shell=(k,o)=>(u,v)=>{const a=v*2-1,w=wd(u)*k;return[u*Ln-Ln/2,kel(u)+o+(top(u)-kel(u)-(o?.03:0))*Math.pow(Math.abs(a),1.7),Math.sign(a)*Math.pow(Math.abs(a),.72)*w]},stripe=(i,j)=>{const e=Math.min(j,9-j);return e===0?'#ffc93f':e===1?'#e23f3a':e===2?'#1fa39a':i%4===3?'#8a4a2a':e%2?'#b5673a':'#a45a32'};
  l.push([surf(20,10,shell(1,0),stripe)],[surf(20,6,shell(.9,.05),(i,j)=>i%3?'#7d4527':'#6b3920',true)]);
  for(const u of[.12,.3,.48,.62])l.push([K.rbox(.2,.05,wd(u)*1.78,.02,1).translate(u*Ln-Ln/2,.5,0),'#d08a4e']);
  /* ประทุนพัง */
  for(const u of[.2,.36,.52]){const g=new THREE.TorusGeometry(.5,.028,4,9,PI).rotateY(PI/2).translate(u*Ln-Ln/2,.62,0);l.push([g,'#8a4a2a'])}
  l.push([surf(4,8,(u,v)=>{const a=v*PI*.72+.12;return[(.17+u*.22)*Ln-Ln/2,.62+sin(a)*.53,cos(a)*.53]},(i,j)=>j%2?'#fff0d8':'#3f7bf0')],[surf(1,8,(u,v)=>{const a=v*PI*.72+.12;return[(.17+u*.22)*Ln-Ln/2,.62+sin(a)*.515,cos(a)*.515]},()=>'#2b4fa8',true)]);
  /* เครื่องหางยาว */
  l.push([K.rbox(.42,.34,.34,.05,2).translate(-2.62,.98,0),'#4a5663'],[K.rbox(.2,.16,.4,.03,1).translate(-2.62,1.2,0),'#e23f3a'],[rod([-2.62,.9,0],[-4.7,1.75,.1],.032,.026,6),'#8fa3b0'],[rod([-2.5,1.02,0],[-1.8,1.28,0],.026,.022,6),'#8fa3b0']);for(let i=0;i<3;i++)l.push([ball(.17,0,.15,0,.45,1,.16,7).rotateX(i*PI*2/3).translate(-4.74,1.76,.1),'#ffc93f']);
  /* ลูกประคบหัวเรือ: ผ้าผูกสามสี */
  const bx=.94*Ln-Ln/2,by=(top(.94)+kel(.94))/2;[['#ff5d8f',-.1],['#ffd23f',.0],['#31c48d',.1]].forEach(([c,d])=>l.push([new THREE.TorusGeometry(.145,.05,5,10).scale(1,1.5,1).rotateY(PI/2).rotateZ(.75).translate(bx+d,by+d*1.05,0),c]));
  /* ปะการังขึ้นบนเรือ */
  l.push(...put(brain(.2,'#ff9d3c','#e2701f'),[.6,.35,.47]),...put(tubes(.42,'#b06cf0','#5a2b9c',4),[-1.1,.4,.42],[.3,0,0]),...put(star(.17,'#ff6a3d','#ffd9a8'),[1.4,.5,.5],[1.25,0,0]));
  const b=new THREE.Group();b.position.set(-4.75,-.12,-6.35);b.rotation.set(0,-.42,0);root.add(b);const t=new THREE.Group();t.rotation.set(.3,0,.14);b.add(t);add(t,bake(l),VT,{ink:INKF,cast:true,recv:true});
  /* ชายผ้าไหว */
  const rb=[];[['#ff5d8f',-.14,0],['#ffd23f',0,2],['#31c48d',.14,4]].forEach(([c,d,ph])=>rb.push([surf(1,7,(u,v)=>[bx+.1+d*.7+(u-.5)*.1,by-.12-v*.85,.16+v*.1]),c,(X,Y)=>clamp((by-.12-Y)/.85,0,1)*.5,ph],[surf(1,7,(u,v)=>[bx+.02+d*.7+(u-.5)*.1,by-.12-v*.7,-.16-v*.1]),c,(X,Y)=>clamp((by-.12-Y)/.7,0,1)*.5,ph+1]));add(t,bake(rb,true),VS)}

/* ---------- ไหโบราณกับสมอ ฝั่งตรงข้ามเรือ ---------- */
{const l=[],jar=(h,c,c2)=>{const q=h*.36,g=new THREE.LatheGeometry([[q*.55,0],[q*.8,h*.2],[q,h*.5],[q*.92,h*.7],[q*.5,h*.86],[q*.46,h*.93],[q*.62,h],[q*.5,h*1.01],[q*.38,h*.92],[0,h*.8]].map(p=>new THREE.Vector2(...p)),11),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const j=i%10;ca.set(j>7?'#3a2418':j===3||j===2?c2:c);C.push(ca.r,ca.g,ca.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const o=[[g]];for(const s of[-1,1])o.push([new THREE.TorusGeometry(h*.09,h*.025,4,6,PI*1.2).rotateZ(-PI*.6+(s<0?PI:0)).translate(s*q*.72,h*.78,0),c2]);return o},A=(...a)=>l.push(...at(...a));
  A(jar(1.15,'#a9582f','#e0a050'),5.6,6.4,{ry:.4});A(jar(.9,'#7f8f5a','#c9d08a'),4.7,6.9,{ry:1});A(jar(1.0,'#8a4a2a','#d08a4e'),6.4,5.5,{ry:2,rz:1.35,y:.32});A(jar(.6,'#c9743a','#ffd08a'),4.2,6.1,{ry:.2,rz:-.25});A(branch(.6,'#ff6f9f','#ffe0ea',4),6.7,6.7);A(brain(.42,'#5fd08a','#2f9f6a'),3.5,6.9);
  const an=[];an.push([rod([0,.1,0],[0,2.1,0],.075,.07,8),'#4a5a78'],[rod([-.5,1.75,0],[.5,1.75,0],.06,.06,8),'#4a5a78'],[new THREE.TorusGeometry(.17,.045,5,9).translate(0,2.28,0),'#4a5a78'],[new THREE.TorusGeometry(.75,.08,5,12,PI*.9).rotateZ(PI*1.05).translate(0,.85,0),'#4a5a78']);for(const s of[-1,1])an.push([new THREE.ConeGeometry(.17,.36,4).scale(1,1,.5).rotateZ(-s*.35).translate(s*.76,.95,0),'#4a5a78'],[ball(.09,s*.5,1.75,0,1,1,1,6),'#ffc93f']);
  l.push(...put(an,[4.9,-.35,8.3],[.12,-.5,.4],1.1));add(root,bake(l),VT,{ink:INKF,recv:true})}

/* ---------- ลำแสง ---------- */
{const P=[],U=[],S=[],I=[];let k=0;const Q=n=>{for(let i=0;i<n;i++){const s=i%2?1:-1,z=-rr(5.5,16),x=(i+.5-n/2)/n*Math.abs(z)*1.9+rr(-1,1),w=rr(.35,1.1),lean=1.6+rr(0,1.6),f=r();P.push(x+lean,7,z,x+lean+w,7,z,x-lean*.9,-2.5,z,x-lean*.9+w*1.9,-2.5,z);U.push(0,1,1,1,0,0,1,0);for(let j=0;j<4;j++)S.push(f*6.28);I.push(k,k+2,k+1,k+1,k+2,k+3);k+=4}};Q(11);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('s',new THREE.Float32BufferAttribute(S,1));g.setIndex(I);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{T:uT},vertexShader:'attribute float s;varying vec3 q;uniform float T;void main(){q=vec3(uv,s);vec3 p=position;p.x+=.25*sin(T*.3+s);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec3 q;uniform float T;void main(){float e=smoothstep(0.,.1,q.x)*smoothstep(1.,.9,q.x);float a=e*(.6+.4*sin(T*.55+q.z*3.))*smoothstep(0.,.45,q.y);gl_FragColor=vec4(vec3(.75,1.,.86)*a*.15,1.);}'});
  for(const q of[0,PI]){const o=ghost(add(root,g,m,{rot:[0,q,0]}));o.renderOrder=3;o.frustumCulled=false}}

/* ---------- วาฬแม่ลูกว่ายวนไกล ๆ ---------- */
const pod=new THREE.Group();root.add(pod);
{const prof=u=>u<.38?Math.pow(sin(clamp(u/.38,0,1)*PI/2),.62):lerp(1,.13,Math.pow((u-.38)/.62,1.05)),L0=9,wh=[[surf(16,12,(u,v)=>{const a=v*PI*2-PI/2,q=prof(u)*1.45,x=(u-.42)*L0;return[x,sin(a)*q*(sin(a)<0?.88:.95)+(u>.6?(u-.6)*1.1:0),cos(a)*q*.95]},(i,j)=>{const b=Math.min(j,11-j);return i<11&&b<(i<1?1:i<6?3:2)?(b%2||i<1?'#c9f1ea':'#a9e2e2'):'#2f80ad'})]];
  const dk='#2f80ad';for(const s of[-1,1]){wh.push([ball(1,0,0,0,.62,.12,1.5,7).rotateY(-s*.6).rotateX(s*.5).translate(-1.6,-1.0,s*1.75),'#276f9c'],[ball(1,0,0,0,.6,.1,1.25,7).rotateY(s*.55).translate(5.35,.75,s*.95),dk],[ball(.12,-3.05,-.08,s*1.17,1,1,.5,8),'#12304f'],[ball(.045,-3.09,-.03,s*1.24,1,1,.5,6),'#ffffff'],[new THREE.TorusGeometry(.5,.035,4,10,1.4).rotateZ(-2.1).scale(1,1,1).translate(-2.75,-.05,s*1.22),'#12304f'])}
  wh.push([ball(.5,1.9,1.15,0,1.1,.45,.25,8),'#276f9c']);const g=bake(wh.map(e=>[e[0],e[1],X=>clamp((X-.6)/5,0,1),0]),true);
  const m=flat(0xffffff,{vertexColors:true,fog:false});m.onBeforeCompile=s=>{s.uniforms.T=uT;s.vertexShader='uniform float T;attribute vec2 sw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sw.x*sw.x*1.15*sin(T*1.25);')};m.customProgramCacheKey=()=>'seawh';
  for(const q of[0,PI]){const p=new THREE.Group();p.rotation.y=q;pod.add(p);const a=add(p,g,m,{at:[0,.9,-29]}),b=add(p,g,m,{at:[6.6,-.5,-26.5],sc:.4});for(const e of[a,b]){ghost(e);e.renderOrder=-5}p.userData.w=[a,b]}}

/* ---------- ฝูงปลา ว่ายวนในเชดเดอร์ ---------- */
const FP=`attribute vec4 a;attribute vec4 b;attribute vec3 c;attribute float k;uniform float T;
vec3 swim(vec3 p){float t=a.x+T*b.y,s=sign(b.y);p*=b.z;p.z+=sin(T*9.+a.x*7.+p.x*9./b.z*.12)*max(0.,.1*b.z-p.x)*.35;vec2 R=vec2(a.y,a.z);vec3 X=normalize(vec3(-sin(t)*R.x*s,0.,cos(t)*R.y*s)),Z=vec3(-X.z,0.,X.x);return c+vec3(cos(t)*R.x,a.w+b.x*sin(T*.7+a.x*3.),sin(t)*R.y)+X*p.x+vec3(0.,p.y,0.)+Z*p.z;}`;
{const l=[],B=sph(1,8,4).rotateZ(PI/2).scale(.5,.3,.13);l.push([B,x=>x>.2&&x<.32||x>-.16&&x<-.02?'#00ff00':'#ff0000'],[surf(1,2,(u,v)=>[-.42-u*.3,(v-.5)*(.12+u*.5),0]),'#00ff00'],[surf(2,1,(u,v)=>[.18-u*.42,.24+v*.17*(1-Math.abs(u-.45)),0]),'#00ff00'],[ball(.055,.32,.06,.085,1,1,.4,4),'#0000ff'],[ball(.055,.32,.06,-.085,1,1,.4,4),'#0000ff']);
  const g=bake(l),n=[];const sch=(N,cx,cy,cz,rx,rz,sp,sz,c1,c2,dph=.9)=>{const p0=r()*6;for(let i=0;i<N;i++){const j=rr(-.5,.5);n.push([p0+dph*(i/N)+rr(-.03,.03),rx+j,rz+j,rr(-.42,.42),rr(.03,.09),sp,sz*rr(.85,1.15),0,cx,cy,cz,c1,c2])}};
  sch(13,1.2,2.05,-9.3,5.6,1.7,.2,.34,'#3a55d8','#ffd23f',1.5);sch(7,0,2.5,0,10.4,9.2,-.13,.4,'#ff6fa3','#ffe0ea',.42);sch(7,0,2.4,0,10.4,9.2,-.13,.4,'#ff6fa3','#ffe0ea',.42);sch(9,-1.2,2.0,9.3,5.6,1.7,.2,.34,'#3a55d8','#ffd23f',1.2);
  for(const s of[1,-1])for(let i=0;i<2;i++)n.push([i*3.1,.3,.24,0,.05,i?.75:.6,.21,0,s*3.35,.66+i*.14,s*-2.5,'#ff7a2a','#ffffff']);
  const N=n.length,A=new Float32Array(N*4),Bf=new Float32Array(N*4),C=new Float32Array(N*3),c1=new Float32Array(N*3),c2=new Float32Array(N*3);n.forEach((e,i)=>{A.set(e.slice(0,4),i*4);Bf.set(e.slice(4,8),i*4);C.set(e.slice(8,11),i*3);ca.set(e[11]).toArray(c1,i*3);ca.set(e[12]).toArray(c2,i*3)});
  const mk=mat=>{const m=new THREE.InstancedMesh(g,mat,N);for(let i=0;i<N;i++)m.setMatrixAt(i,M4.identity());m.frustumCulled=false;root.add(ghost(m));return m};for(const [q,v,s] of[['a',A,4],['b',Bf,4],['c',C,3],['f',c1,3],['h',c2,3]])g.setAttribute(q,new THREE.InstancedBufferAttribute(v,s));
  const m=toon(0xffffff,{vertexColors:true,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.T=uT;s.vertexShader=FP.replace('attribute float k;','attribute vec3 f;attribute vec3 h;')+'\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=swim(position);').replace('#include <color_vertex>','vColor=color.r*f+color.g*h+color.b*vec3(.02,.03,.09);')};m.customProgramCacheKey=()=>'seafish';mk(m);
  mk(new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{T:uT},vertexShader:FP.replace('attribute float k;','')+'void main(){vec4 p=modelViewMatrix*vec4(swim(position+normal*.028),1.);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.075,.12,.24,1.);}'}))}

/* ---------- เต่าแบกโต๊ะ ---------- */
const tur={};{const G1='#2f9f6a',G2='#6fd08a',G3='#1f7a55',SK='#b7e07a',l=[];
  l.push([surf(28,10,(u,v)=>{const a=u*PI*2,e=v*PI*.5;return[cos(a)*sin(e)*1.02,.13+cos(e)*.5,-sin(a)*sin(e)*.88]},(i,j)=>j===9?(i%4<2?'#ffd98a':'#f0b45a'):j===8?G3:(j%3===2||(i+((j/3|0)%2)*2)%4===3)?G3:(j<5?G1:G2),true)],[surf(28,3,(u,v)=>{const a=u*PI*2,k=1-v;return[cos(a)*1.02*k,.13-.05*sin(k*0+v*PI*.5),-sin(a)*.88*k]},()=>'#f4dfa0',true)]);
  for(const s of[-1,1])l.push([ball(1,0,0,0,.27,.055,.55,10).rotateY(s*.75).rotateX(-s*.14).translate(.78,.12,s*.98),(x,y,z)=>(Math.sin(x*19)*Math.sin(z*19)>.25?'#7fbf5a':SK)],[ball(1,0,0,0,.2,.05,.32,8).rotateY(-s*.6).translate(-.84,.07,s*.78),SK]);l.push([new THREE.ConeGeometry(.08,.3,6).rotateZ(PI/2+.25).translate(-1.12,.1,0),SK],[rod([.85,.22,0],[1.16,.36,0],.15,.12,9),SK]);
  l.push([K.rbox(1.18,.085,1.5,.03,2).translate(0,.665,0),'#c9874a'],[K.rbox(.12,.1,1.6,.03,2).translate(-.42,.64,0),'#8a4a2a'],[K.rbox(.12,.1,1.6,.03,2).translate(.42,.64,0),'#8a4a2a']);
  add(root,bake(l),VT,{ink:INKF,cast:true,recv:true});
  const h=tur.h=new THREE.Group();h.position.set(1.24,.4,0);root.add(h);const e=[[ball(.185,.05,.02,0,1.12,.95,1,16),SK],[ball(.13,.17,-.03,0,1.05,.72,1.05,12),'#d3f09a'],[new THREE.TorusGeometry(.085,.012,5,12,2.2).rotateZ(PI+.47).rotateY(PI/2).translate(.292,.005,0),'#1b2233']];for(const s of[-1,1])e.push([ball(.03,.12,-.02,s*.165,1,.7,.5,6),'#ff9ab0'],[ball(.011,.3,.035,s*.03,1,1,1,5),'#1b2233']);add(h,bake(e),VP,{ink:INKF,cast:true});
  const y=tur.e=new THREE.Group();y.position.set(.14,.11,0);h.add(y);const f=[];for(const s of[-1,1])f.push([ball(.068,0,0,s*.105,1,1.1,.9,12),'#ffffff'],[ball(.04,.042,.012,s*.112,.75,1.15,.85,10),'#1b2233'],[ball(.013,.072,.035,s*.1,1,1,1,5),'#ffffff']);add(y,bake(f),VP,{ink:INKF})}

/* ---------- เสาฟอง ---------- */
const col=new THREE.Group();root.add(col);col.userData.play=true;
const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{T:uT,K:{value:1},B:{value:0},O:{value:0}},vertexShader:'varying vec2 u;varying float f;uniform float T,O;void main(){u=uv;vec3 p=position;p.y*=.03+.97*O;float w=1.+.07*sin(p.y*9.-T*5.)+.04*sin(p.y*17.-T*8.);p.xz*=w;vec4 q=modelViewMatrix*vec4(p,1.);vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z));f=abs(dot(n,normalize(-q.xyz)));gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec2 u;varying float f;uniform float T,K,B,O;void main(){float e=1.-smoothstep(.1,.7,f),ink=1.-smoothstep(.1,.17,f);float s=smoothstep(.35,.5,sin(u.x*37.7+sin(u.y*9.-T*4.)*1.2)*.5+.5*sin(u.y*16.-T*9.+u.x*12.6));vec3 c=mix(vec3(1.,.36,.66),vec3(1.,.8,.92),s);float a=(.3+.45*e+.2*s)*(1.+B);c=mix(c,vec3(.075,.12,.24),ink);a=max(a,ink*.85);gl_FragColor=vec4(c,min(a,.88)*smoothstep(1.,.45,u.y)*K*smoothstep(.02,.3,O));}'});
{const g=new THREE.CylinderGeometry(CR+.015,CR+.005,TOP-H,28,14,true).translate(0,(TOP-H)/2,0);const m=ghost(add(col,g,cm,{at:[0,H,0]}));m.renderOrder=2;m.userData.play=true}
/* ปากน้ำพุบนโต๊ะ และลูกศรชี้จากเสาไปหอย */
let mouth;const dec=new THREE.Group();dec.position.y=H+.0035;dec.userData.play=true;root.add(dec);
{const l=[],F=g=>g.rotateX(-PI/2);l.push([F(new THREE.RingGeometry(.15,.185,40)),'#ffffff'],[F(new THREE.RingGeometry(.09,.105,32)),'#ffffff'],[F(new THREE.CircleGeometry(.05,20)),'#ffffff']);mouth=ghost(add(dec,bake(l),flat(0xffffff,{vertexColors:true,transparent:true,opacity:.85,depthWrite:false,fog:false})));mouth.renderOrder=1}
const chev=[0,1].map(s=>{const l=[];for(let i=0;i<3;i++)for(const q of[-1,1]){const g=new THREE.PlaneGeometry(.09,.026).rotateX(-PI/2);g.rotateY(-q*.62);g.translate(q*.032,0,-.33-i*.12);l.push([g,'#ffffff'])}const m=ghost(add(dec,bake(l),flat(0xffffff,{vertexColors:true,transparent:true,opacity:.7,depthWrite:false,fog:false}),{rot:[0,s?PI:0,0]}));m.renderOrder=1;return m});

/* ---------- หอยมุก ---------- */
const lines=[],text=(w,h,f)=>{const t=cvs(w,h,f);lines.push(()=>{const c=t.image.getContext('2d');c.clearRect(0,0,w,h);f(c,w,h);t.needsUpdate=true});return t};
const tag=text(256,160,(c,w,h)=>{c.clearRect(0,0,w,h);c.font='800 italic 120px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=26;c.strokeStyle='#1b2233';c.strokeText('+1',w/2-4,h/2+8);c.fillStyle='#ffe27a';c.fillText('+1',w/2-4,h/2+8)});
document.fonts?.load?.('800 italic 120px Kanit','+1')?.then(()=>lines.forEach(f=>f())).catch(()=>{});
const valve=s=>{const e=(a,q)=>Math.pow(Math.max(0,sin(a)),q),f=o=>(u,v)=>{const a=PI*u,w=cos(a*8)*e(a,.5);return[s*(.012+.07*sin(PI*clamp(v*.82+.08,0,1))*e(a,.45)+.026*v*v*w-o),.2*v*e(a,.55)*(1-.0*o)+.02*v*v*w-(o?.004:0),lerp(.09,.205,v)*cos(a)]};
  const l=[[surf(20,4,f(0),(i,j)=>j===3?'#ff7fa6':(i>>1)%2?'#ffb487':'#ffe7c2',s<0)],[surf(20,4,f(.013),(i,j)=>j>1?((i+(j>2?1:0))%4<2?'#19d3c5':'#5b46e0'):j>0?'#8af0e0':'#ffdbe8',s>0)]];
  for(const z of[1]){l.push([ball(.045,s*.035,.235,z*.03,1,1.08,1,9),'#ffffff'],[ball(.026,s*.032,.243,z*.03+.026,1,1.15,.7,7),'#1b2233'],[ball(.009,s*.032+.008,.256,z*.03+.044,1,1,1,4),'#ffffff']);l.push([ball(.047,s*.035,.247,z*.03-.006,1.02,.9,1,9),'#ff7fa6'])}return bake(l)};
const VG=[valve(-1),valve(1)],baseG=bake([[surf(30,4,(u,v)=>{const a=u*PI*2,k=1+.05*cos(a*10)*v;return[cos(a)*.2*v*k,.004+.012*sin(v*PI*.86),-sin(a)*.2*v*k]},(i,j)=>j===3?(i%4<2?'#19d3c5':'#5b46e0'):j===2?'#8af0e0':'#ffdbe8',true)]]),pearlG=bake([[ball(.062,0,0,0,1,1,1,12),(x,y,z)=>y>.03?'#ffffff':y>0?'#fff0fa':y>-.035?'#f3c9ee':'#c9a6ee']]);
const VD=toon(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
const clam=[0,1].map(s=>{const g=new THREE.Group();g.userData.play=true;root.add(g);g.rotation.y=s?PI:0;const o={g,x:0,z:-sg(s)*CZ,open:0,v:0,hop:9,wide:0,s};
  add(g,baseG,VD,{ink:INKF,recv:true});o.L=VG.map((q,i)=>add(g,q,VD,{ink:INKF,cast:true,at:[(i?1:-1)*.004,.01,0]}));o.p=add(g,pearlG,toon(0xffffff,{vertexColors:true,emissive:0xffe9ff,emissiveIntensity:.12}),{ink:INKF,at:[0,.055,-.03]});
  o.ring=ghost(add(g,new THREE.RingGeometry(.93,1,44).rotateX(-PI/2),flat(0x8ff4ff,{transparent:true,opacity:.9,depthWrite:false,fog:false}),{at:[0,.004,0],sc:PR+.05}));o.ring.renderOrder=1;
  o.tag=ghost(add(g,new THREE.PlaneGeometry(.3,.1875),flat(0xffffff,{map:tag,transparent:true,depthWrite:false,fog:false}),{at:[0,.27,-.06],rot:[-.45,0,0]}));o.tag.renderOrder=6;g.position.set(0,H,o.z);return o});
const fly=add(root,pearlG,toon(0xffffff,{vertexColors:true,emissive:0xffe9ff,emissiveIntensity:.12}),{ink:INKF});fly.visible=false;fly.userData.play=true;

/* ---------- ฟองทั้งฉากอยู่ในก้อนเดียว คำนวณบนการ์ดจอ ---------- */
/* o = จุดกำเนิด xyz กับชนิด (0 ฟองทั่วไป, 1 ในเสา, 2 ห่อลูก, 3 เศษฟองตอนแตก, 4 ฟุ้งตอนลูกเข้าเสา) ; q = เฟส ความเร็ว รัศมี ขนาด */
const bu={T:uT,CX:{value:0},K:{value:1},O:{value:0},B:{value:new THREE.Vector4(0,-9,0,0)},P:{value:new THREE.Vector4(0,0,0,9)},I:{value:new THREE.Vector4(0,0,0,9)}};
{const o=[],q=[],A=(x,y,z,t,a,b,c,d)=>{o.push(x,y,z,t);q.push(a,b,c,d)};
  for(let i=0;i<34;i++)A(0,H,0,1,r(),rr(.5,.85),.145*Math.sqrt(r()),i%4?rr(.016,.028):rr(.036,.052));for(let i=0;i<9;i++)A(0,H,0,1,r(),rr(.9,1.3),rr(.12,.17),rr(.02,.03));
  A(0,0,0,2,0,0,0,.1);for(let i=0;i<12;i++)A(0,0,0,3,i/12,rr(.6,1),rr(.12,.3),rr(.012,.024));for(let i=0;i<14;i++)A(0,0,0,4,i/14,rr(.6,1),rr(.18,.42),rr(.016,.032));
  /* สายฟองจากเต่า เรือ และรอบแนวปะการัง */
  const src=[[1.46,.45,0,1.6,.03,3],[-4.9,.7,-6.2,3.2,.08,8],[4.7,.7,-6.2,3.4,.07,7],[-3.35,.6,-3,2.6,.045,6],[3.35,.5,-2.6,2.4,.04,4],[-6.8,.4,-3.8,3.4,.07,6],[6.9,.3,-3,3.4,.07,6],[-4.7,.7,6.2,3.4,.07,7],[4.7,.9,6.9,3.2,.07,7],[3.35,.6,3,2.4,.045,5],[-3.35,.5,2.6,2.2,.04,4]];
  for(const [x,y,z,h,s,n] of src)for(let i=0;i<n;i++)A(x,y,z,-h,r(),rr(.16,.3),rr(.03,.14),s*rr(.4,1));
  const n=o.length/4,g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(2,2);g.index=b.index;g.setAttribute('position',b.attributes.position);g.setAttribute('normal',b.attributes.normal);g.setAttribute('uv',b.attributes.uv);g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(o),4));g.setAttribute('q',new THREE.InstancedBufferAttribute(new Float32Array(q),4));g.instanceCount=n;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:bu,vertexShader:`attribute vec4 o,q;uniform float T,CX,K,O;uniform vec4 B,P,I;varying vec2 u;varying float al;
void main(){u=position.xy;al=1.;vec3 p;float s=q.w,a=q.x*6.2832*7.;
 if(o.w>3.5){float t=I.w*q.y*2.4;p=I.xyz+vec3(cos(a),.5+.6*fract(q.x*7.3),sin(a))*q.z*(1.-exp(-t*4.));al=smoothstep(1.,.5,t);s*=al*step(I.w,1.);}
 else if(o.w>2.5){float t=P.w*3.2*q.y;p=P.xyz+vec3(cos(a),.75,sin(a))*q.z*(1.-exp(-t*3.))-vec3(0.,.12*t*t,0.);al=smoothstep(1.,.4,t);s*=al*step(P.w,1.);}
 else if(o.w>1.5){p=B.xyz;s*=B.w*(1.+.05*sin(T*17.));}
 else if(o.w>.5){float t=fract(q.x+T*q.y),y=t*mix(.2,1.18,O);p=vec3(CX,o.y+y,0.);float w=q.z*(.75+.35*t);p.xz+=vec2(cos(a+T*2.6),sin(a+T*2.6))*w;vec2 d=p.xz-B.xz;float e=B.w*smoothstep(.2,.0,abs(p.y-B.y))*smoothstep(.24,0.,length(d));p.xz+=normalize(d+1e-3)*e*.12;al=smoothstep(0.,.06,t)*smoothstep(1.,.5,t)*K*mix(.4,1.,O);s*=(.75+.45*t)*(.45+.55*al);}
 else{float t=fract(q.x+T*q.y);p=o.xyz+vec3(q.z*sin(a+T*1.7+t*6.),-o.w*t,q.z*cos(a+T*1.3));al=smoothstep(0.,.1,t)*smoothstep(1.,.85,t);s*=(.7+.6*t)*al;}
 vec4 v=modelViewMatrix*vec4(p,1.);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}`,
   fragmentShader:'varying vec2 u;varying float al;void main(){float r=length(u);if(r>1.||al<.02)discard;float ink=smoothstep(.86,.92,r),rim=smoothstep(.6,.78,r)*(1.-ink);float hi=1.-smoothstep(.13,.19,length(u-vec2(-.34,.4)));float lo=(1.-smoothstep(.06,.11,length(u-vec2(-.05,.55))));vec3 c=mix(vec3(.66,.95,1.),vec3(1.),max(max(hi,lo),rim*.75));c=mix(c,vec3(.06,.23,.42),ink);float a=max(.2+.62*rim+.62*ink,max(hi,lo)*.95);gl_FragColor=vec4(c,a*al);}'}));m.frustumCulled=false;m.renderOrder=5;m.userData.play=true;root.add(ghost(m))}

/* ---------- เคลื่อนไหว ---------- */
let cx=0,wrap=0,lit=0;const COLD=hex('#8ff4ff'),HOT=hex('#ff9fd0'),tone=(m,k)=>m.color.copy(COLD).lerp(HOT,k);const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
return{update(t,dt,G){uT.value+=dt*(calm?.45:1);const now=uT.value,S=G.s,P=G.ball.p,on=!!S.clam;
  const w=pod.children;pod.rotation.y=-.26+now*.028;for(let i=0;i<2;i++){const a=w[i].userData.w;a[0].position.y=.9+.35*sin(now*.4+i);a[1].position.y=-.4+.4*sin(now*.55+i*2)}
  if(on){cx=damp(cx,S.c,7,dt)}bu.CX.value=col.position.x=dec.position.x=cx;const slide=on?clamp(1-Math.abs(cx-S.c)*2.2,.25,1):1;bu.K.value=cm.uniforms.K.value=slide;
  const it=on?G.t-S.in.t:9,pt=on?G.t-S.pop.t:9;wrap=damp(wrap,on&&S.wrap?1:0,on&&S.wrap?22:60,dt);bu.B.value.set(P.x,P.y,P.z,wrap);if(on){bu.I.value.set(S.in.x,S.in.y,S.in.z,Math.max(0,it));bu.P.value.set(S.pop.x,S.pop.y,S.pop.z,Math.max(0,pt))}
  cm.uniforms.B.value=Math.max(0,1-it*2.5)*1.2;lit=damp(lit,!on||S.clam[0].open?1:0,9,dt);cm.uniforms.O.value=bu.O.value=lit;tone(mouth.material,lit);
  const gt=on?G.t-S.get.t:9;
  for(const c of clam){const q=on?S.clam[c.s]:null,tx=q?q.x:0;if(Math.abs(tx-c.tx)>.01||c.tx===undefined){c.fx=c.x;c.tx=tx;c.hop=0}c.hop+=dt;const h=clamp(c.hop/.5,0,1);c.x=lerp(c.fx??tx,tx,h*h*(3-2*h));const mine=on&&S.get.by===c.s&&gt<1.2;
    /* ปากอ้ากว้างขึ้นตอนลูกในฟองกำลังมา แล้วงับหลังลูกผ่าน */
    const eager=q&&q.open&&S.wrap&&G.last===c.s?1:0,want=!on?.75:mine&&gt<.13?1.4:q.open?.74+.3*eager+.05*sin(now*2.6+c.s):.1;c.v+=((want-c.open)*(mine?620:190)-c.v*(mine?26:15))*Math.min(dt,.033);c.open=clamp(c.open+c.v*Math.min(dt,.033),.02,1.55);
    c.L[0].rotation.z=c.open;c.L[1].rotation.z=-c.open;const sq=mine&&gt>.13?Math.exp(-(gt-.13)*7)*sin((gt-.13)*32)*.22:0,z=.8+.42*clamp(c.open/.74,0,1);c.g.scale.set(z*(1+sq),z*(1-sq),z*(1+sq));c.g.position.set(c.x,H+sin(h*PI)*.16,c.z);
    const live=!!(q&&q.open)||!on;c.p.visible=live||c.open>.5&&!mine;c.p.position.y=.06+(live?.012*sin(now*3+c.s):0);c.tag.visible=live;c.tag.position.y=.33+.014*sin(now*3.4);const pu=live?1+.05*sin(now*5):.9;c.ring.scale.setScalar((PR+.04)/z*pu);c.ring.material.opacity=live?.95:.25;tone(c.ring.material,lit);tone(chev[c.s].material,lit);chev[c.s].material.opacity=live?.7+.3*sin(now*5):.12}
  /* ไข่มุกลอยไปหาเจ้าของ */
  if(on&&gt<.85){const u=gt/.85,b=S.get.by,k=u*u*(3-2*u);fly.visible=true;fly.position.set(lerp(S.get.x,b?-.55:.55,k),H+.1+sin(u*PI*.8)*1.0,lerp(-sg(b)*CZ,sg(b)*1.55,k));fly.scale.setScalar(1.3+sin(u*PI)*1.1-u*.8);fly.rotation.y=u*9}else fly.visible=false;
  /* เต่ามองลูก กะพริบตา ดีใจตอนมีคนได้ไข่มุก */
  const hy=clamp(Math.atan2(-(P.z),Math.max(.35,1.9-P.x*.4)),-.95,.95);tur.h.rotation.y=damp(tur.h.rotation.y,hy,5,dt);tur.h.rotation.z=damp(tur.h.rotation.z,clamp((P.y-.6)*.35,-.1,.35),5,dt);tur.h.position.y=.4+.012*sin(now*1.6)+(gt<1?Math.abs(sin(gt*9))*.05*(1-gt):0);const bk=now%4.3;tur.e.scale.y=bk<.14?Math.max(.12,Math.abs(bk-.07)/.07):1}}}};
