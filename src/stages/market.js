/* ตลาดน้ำยามเช้า: แพโคลงตามคลื่น ลูกปิงปองกับผลไม้บนโต๊ะไหลไปทางที่แพเอียง
   คลื่นหนึ่งลูกอยู่ 3 ไม้แล้วสลับข้าง (เลขคี่ ทั้งสองฝั่งจึงได้เป็นคนเจอคลื่นใหม่เท่ากัน) ทุกครั้งที่สลับ คลื่นพาผลไม้ใหม่มา
   ทุกแต้มที่สาม เรือหางยาวผ่าน คลื่นแรงขึ้นและมีทุเรียนทองตั้งแต่ลูกเสิร์ฟ ตีโดนได้ 2 แต้มกับพลังเต็ม
   ป้ายลูกศร ผลไม้ และส้มโอในรางเปลี่ยนทันทีที่ลูกเด้ง ก่อนไม้ถัดไปเสมอ จึงเล็งตามได้ */
const GOLD=4,NAMES=['แตงโม','ส้มโอ','แก้วมังกร','มังคุด','ทุเรียนทอง'],SLIDE=.36,R1=.17,R2=.14,NEAR=.13,KICK=.18,KICK2=.32;
const leanOf=(s,n)=>s.d*(Math.floor(n/3)%2?-1:1);
const kick=s=>s.big?KICK2:KICK;
/* side ตีใส่ผลไม้บนครึ่งโต๊ะของอีกฝั่ง ทั้งสองฝั่งใช้ลำดับที่วางเดียวกัน กลับด้านกัน */
/* เล่นคนเดียว: ผลไม้ของคู่แข่งอยู่ใกล้เน็ตกว่า เพราะคอมพิวเตอร์ไม่ได้เล็ง จะได้ไม่เก็บฟรี เล่น 2 คนเท่ากันทุกอย่าง */
const place=(G,side)=>{const s=G.s,back=side&&!G.duo?.19:0,a=s.q[s.i[side]%s.q.length],f=s.f[side],au=s.big&&!s.took[side];f.k=au?GOLD:a.k;f.r=au?R2:R1;f.w=au?2:1;f.dx=a.dx;f.z=(side?1:-1)*(a.z-back);f.x=s.show*(SLIDE+f.dx);f.on=true;f.id=++s.id};
const show=(G,dir,first)=>{const s=G.s,ch=s.show!==dir;s.show=dir;for(const i of[0,1]){const f=s.f[i];if(first){s.big?place(G,i):f.on=false}else if(!f.on)place(G,i);else f.x=dir*(SLIDE+f.dx)}
  G.hint(G.two?'แพเอียงตามลูกศร':(s.big?'คลื่นซัด':'แพเอียง')+(dir>0?'ขวา':'ซ้าย')+' เล็ง'+(dir>0?'ขวา':'ซ้าย'));
  if(ch&&!first&&G.mode!=='menu'){s.slap++;G.snd.tone(150,92,.22,.13,'sawtooth');G.snd.noise(s.big?620:480,.7,s.big?.42:.3,s.big?.34:.2,'lowpass');G.later(.12,()=>G.snd.tone(420,820,.09,.12));if(!s.told&&!s.big){s.told=true;G.msg(-1,'ผลไม้มาแล้ว เล็งเลย',1)}}};
const take=(G,side,p)=>{const s=G.s,f=s.f[side],au=f.k===GOLD,n=NAMES[f.k];f.on=false;s.i[side]++;s.cnt[side]++;if(au){s.gold[side]++;s.took[side]=true}
  s.pop[side]={id:++s.id,k:f.k,x:f.x,z:f.z};G.burst(p,3);if(G.mode==='menu')return;G.bonus(side,f.w,n+' +'+f.w);G.msg(1-side,'โดนแย่ง'+n,.8);if(au&&!G.online)G.later(.7,()=>G.meter(side,1));
  const up=G.human(side),t=au?[660,880,1100,1320,1760]:up?[620,930,1240]:[520,390];G.snd.tone(280,900,.07,.3);t.forEach((q,i)=>G.later(.05+i*.07,()=>G.snd.tone(q,q,.14,au?.3:.22,'triangle')));if(au){G.snd.crowd(up);G.shake(.7)}};
export default {
id:'market', name:'ตลาดน้ำ', bg:'#7cc9b4',
light:{sun:0xfff0cf,sunI:2.55,pos:[-4.8,7.2,3.6],sky:0xfff0d2,ground:0x7f9c8c,hemi:1.3},
table:{top:'#12507a',line:'#fff8e6',side:0x0d3a5c,leg:0x5b3a26,net:'rgba(255,248,230,.55)',tape:'#fff8e6',
  paint(c,w,h){c.strokeStyle='rgba(120,214,220,.17)';c.lineWidth=15;c.lineCap='round';for(let j=0;j<9;j++){const y=h*(j+.5)/9;c.beginPath();for(let x=-20;x<=w+20;x+=16)c[x<0?'moveTo':'lineTo'](x,y+Math.sin(x/w*Math.PI*6+j*2)*20);c.stroke()}}},
rule:{title:'โคลงเคลงเก็บผลไม้',text:'แพเอียงทางไหน ลูกเด้งไหลไปทางนั้น ตีโดนผลไม้ +1 ทุเรียนทอง +2 แถมพลังเต็ม',net:'แพเอียงทางไหน ลูกเด้งไหลไปทางนั้น ตีโดนผลไม้ +1 ทุเรียนทอง +2',
  bot:{k:.48,tf:.85,v:2.02,rc:.3},
  mission:{text:'เก็บทุเรียนทองให้ได้ 1 ลูก',done:G=>!!G.s.gold&&G.s.gold[0]>0},
  start(G){const s=G.s,z=[.85,.95,1.05];G.E.pace=.94;Object.assign(s,{d:1,n:0,p:0,show:0,big:false,id:0,slap:0,kicks:0,boat:0,i:[0,0],cnt:[0,0],gold:[0,0],took:[false,false],f:[{},{}],pop:[null,null],near:[0,0]});const R=(n,q)=>G.dice(q)*n|0;let k=R(4,'k'),j=R(3,'j');s.q=[...Array(30)].map((_,i)=>{k=(k+1+R(3,'k'+i))%4;j=(j+1+R(2,'j'+i))%3;return{k,z:z[j],dx:G.dice('x'+i)*.14-.07}})},
  point(G){const s=G.s;s.n=0;s.d=(s.p%2?-1:1)*G.flip;s.big=s.p%3===2;s.p++;s.took[0]=s.took[1]=false;G.E.tilt.x=s.d*kick(s);show(G,s.d,true);
    if(s.big){s.boat++;if(G.mode!=='menu'){G.msg(-1,'ทุเรียนทองมาแล้ว',1.3);for(let i=0;i<26;i++)G.later(i*.075,()=>{const u=i/25,v=Math.sin(Math.PI*Math.min(1,u*1.05))*.2;if(v>.01)G.snd.tone(u<.5?128:96,58,.06,v,'square')});G.later(1.05,()=>G.snd.noise(700,.6,.7,.35,'lowpass'))}}},
  before(G){const s=G.s;s.n++;G.E.tilt.x=leanOf(s,s.n)*kick(s)},
  bounce(G,e){const s=G.s;if(!e.good)return;const f=s.f[e.by];s.kicks++;if(G.mode!=='menu')G.snd.tone(s.big?300:380,s.big?760:620,.12,.09);
    if(f.on){const m=Math.hypot(e.p.x-f.x,e.p.z-f.z)-f.r-G.R;if(m<=0)take(G,e.by,e.p);else if(m<NEAR&&G.mode!=='menu'){s.near[e.by]=++s.id;if(G.human(e.by)){G.msg(e.by,'เฉียดนิดเดียว',.6);G.snd.tone(520,390,.16,.12,'triangle')}}}const d=leanOf(s,s.n+1);if(d!==s.show)show(G,d)}},
build(K){
const {THREE,toon,flat,INK,INKF,cvs,rbox,lathe,limb,add,lerp,clamp,H,calm}=K,PI=Math.PI;
let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r(),pick=a=>a[r()*a.length|0];
/* รวมรูปทรงหลายสีเป็นชิ้นเดียว สีอยู่ที่จุดยอด */
const cA=new THREE.Color(),cB=new THREE.Color(),HAZE=new THREE.Color(0xffe3b2);
const bag=()=>{const a=[],f=(g,c,at=[0,0,0],rot=[0,0,0],sc)=>{if(sc)typeof sc==='number'?g.scale(sc,sc,sc):g.scale(...sc);if(rot[0])g.rotateX(rot[0]);if(rot[2])g.rotateZ(rot[2]);if(rot[1])g.rotateY(rot[1]);g.translate(...at);a.push([g,c]);return f};f.a=a;
  f.put=(b,at=[0,0,0],ry=0,sc=1)=>{for(const [g,c] of b.a){if(sc!==1)g.scale(sc,sc,sc);if(ry)g.rotateY(ry);g.translate(...at);a.push([g,c])}return f};
  f.bake=fx=>{let n=0,m=0;for(const [g] of a){n+=g.attributes.position.count;m+=g.index?g.index.count:g.attributes.position.count}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=new Uint32Array(m);let o=0,q=0;
    for(const [g,c] of a){const p=g.attributes.position,k=p.count;P.set(p.array,o*3);N.set(g.attributes.normal.array,o*3);cA.set(c);for(let i=0;i<k;i++){const j=(o+i)*3;cB.copy(cA);if(fx)fx(P,j,cB);C[j]=cB.r;C[j+1]=cB.g;C[j+2]=cB.b}if(g.index){const x=g.index.array;for(let i=0;i<x.length;i++)I[q++]=x[i]+o}else for(let i=0;i<k;i++)I[q++]=i+o;o+=k}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(I,1));return g};return f};
const VT=toon(0xffffff,{vertexColors:true}),VF=flat(0xffffff,{vertexColors:true,fog:false}),VFD=flat(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
const cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),sph=(q,a=8,b=6)=>new THREE.SphereGeometry(q,a,b),disc=(q,n=16)=>new THREE.CircleGeometry(q,n);
/* ผิวจากตารางจุด */
const grid=(rows,flip)=>{const n=rows.length,m=rows[0].length,g=new THREE.BufferGeometry(),I=[];for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;flip?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}g.setAttribute('position',new THREE.Float32BufferAttribute(rows.flat(2),3));g.setIndex(I);g.computeVertexNormals();return g};

const root=K.root,world=new THREE.Group();root.add(world);
const WY=-.42,bend=z=>{const u=Math.max(0,Math.abs(z)-5);return u*u*.003};
const curve=(P,j,c)=>{const z=P[j+2];P[j+1]-=bend(z);c.lerp(HAZE,clamp((Math.abs(z)-9)/44,0,.6))};

{ /* ฟ้า ดวงอาทิตย์ เมฆ แนวไม้ไกล */
  const g=new THREE.SphereGeometry(80,18,36),p=g.attributes.position,C=new Float32Array(p.count*3),st=[[-90,0xffd98f],[-9,0xffd98f],[-3,0xffe7ac],[4,0xd8ecc4],[14,0x93d6cb],[40,0x4fb3c6],[90,0x2f8fb4]].map(([e,c])=>[e,new THREE.Color(c)]);
  for(let i=0;i<p.count;i++){const e=Math.asin(clamp(p.getY(i)/80,-1,1))*180/PI;let k=0;while(k<st.length-2&&e>st[k+1][0])k++;const [a,ca]=st[k],[b,cb]=st[k+1];cA.copy(ca).lerp(cb,clamp((e-a)/(b-a),0,1));cA.toArray(C,i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(C,3));add(world,g,flat(0xffffff,{vertexColors:true,side:THREE.BackSide,depthWrite:false,fog:false})).renderOrder=-3;
  const b=bag(),at=(az,el,d)=>[Math.sin(az)*Math.cos(el)*d,Math.sin(el)*d,-Math.cos(az)*Math.cos(el)*d],face=(q,n,c,az,el,d,sy=1)=>b(new THREE.CircleGeometry(q,n),c,at(az,el,d),[el,-az,0],[1,sy,1]);
  face(13.5,40,0xfff0b8,.16,-.035,78);face(9.2,40,0xfff9df,.16,-.035,77.5);
  for(let i=0;i<11;i++){const az=i/11*PI*2+rr(-.12,.12)+.42,el=rr(.02,.2),s=rr(.7,1.5);for(const [c,dy,q] of[[0xffd9a0,-1.1,0],[0xfffaf0,0,.6]])for(let k=0;k<4;k++)face((2+((k*5+i)%3))*s,12,c,az+(k-1.5)*.045*s,el+(dy+((k*3+i)%3)*.55)*s/76,76-q,.62)}
  for(let i=0;i<48;i++){const az=i/48*PI*2+rr(-.03,.03);if(Math.abs(Math.sin(az))<.1)continue;face(rr(4.2,7),9,pick([0xa9cf9c,0x9cc695,0xb7d6a2]),az,-.135+rr(-.01,.012),68,1.15)}
  const m=add(world,b.bake(),VF);m.renderOrder=-2}

/* น้ำ */
const wt=cvs(512,512,(c,w)=>{c.fillStyle='#dcdcdc';c.fillRect(0,0,w,w);const lens=(x,y,a,b,f)=>{c.fillStyle=f;for(const ox of[-w,0,w])for(const oy of[-w,0,w]){c.beginPath();c.moveTo(x-a+ox,y+oy);c.quadraticCurveTo(x+ox,y-b+oy,x+a+ox,y+oy);c.quadraticCurveTo(x+ox,y+b+oy,x-a+ox,y+oy);c.fill()}};
  for(let i=0;i<16;i++)lens(r()*w,(i+.5)/16*w,rr(50,105),rr(8,15),'#c6c6c6');for(let i=0;i<13;i++)lens(r()*w,(i+r())/13*w,rr(30,70),rr(5,9),'#ffffff')});wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
{const g=new THREE.PlaneGeometry(150,112,1,56);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv,C=new Float32Array(p.count*3),n=new THREE.Color(0x3fa78c),f=new THREE.Color(0xffe6b0),m=new THREE.Color(0x86cfa6);
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=clamp((Math.abs(z)-4)/26,0,1);u.setXY(i,x/6,z/7);cA.copy(n);d<.5?cA.lerp(m,d*2):cA.copy(m).lerp(f,d*2-1);cA.toArray(C,i*3);p.setY(i,WY-bend(z))}
  g.setAttribute('color',new THREE.BufferAttribute(C,3));add(world,g,flat(0xffffff,{map:wt,vertexColors:true})).renderOrder=-1}

/* ---------- ชิ้นส่วนของตลาด ---------- */
const WOOD=0xb9793f,DARK=0x7a4a2c,STRAW=0xf0c472;
const palm=(b,x,z,h,s=1,lean=.5,y0=-.3)=>{const n=4,dx=Math.cos(r()*6)*lean,dz=Math.sin(r()*6)*lean*.6,P=k=>[x+dx*k*k,y0+h*k,z+dz*k*k];for(let i=0;i<n;i++){const a=P(i/n),c=P((i+1)/n),v=new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),l=v.length(),g=cyl(.1*s*(1.15-.4*(i+1)/n),.135*s*(1.15-.4*i/n),l*1.04,6);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));g.translate((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);b.a.push([g,i%2?0x9c6b45:0xb07c50])}
  const t=P(1),o=r()*6;for(let i=0;i<8;i++){const g=sph(1,6,4),p=g.attributes.position,L=(1.25+(i%3)*.16)*s;g.scale(L*.5,.05*s,.2*s);g.translate(L*.48,0,0);for(let j=0;j<p.count;j++){const q=p.getX(j)/L;p.setY(j,p.getY(j)+(.34*q-.95*q*q)*L-Math.abs(p.getZ(j))*.5);p.setZ(j,p.getZ(j)*(1.15-q*.65))}g.computeVertexNormals();g.rotateY(o+i*PI/4+(i%2)*.2);g.translate(t[0],t[1],t[2]);b.a.push([g,i%2?0x3f9b52:0x59b75a])}
  for(let i=0;i<3;i++)b(sph(.12*s,5,3),i?0xf2a13c:0x9ccb45,[t[0]+Math.cos(i*2.1+o)*.15*s,t[1]-.13*s,t[2]+Math.sin(i*2.1+o)*.15*s])};
const flowerPot=(b,x,y,z,s,c,q=8)=>{b(cyl(.15*s,.11*s,.2*s,q),0xc8623a,[x,y+.1*s,z]);b(sph(.2*s,q,4),0x3f9a55,[x,y+.32*s,z],[0,0,0],[1,.8,1]);for(let i=0;i<8;i++){const a=i*2.4+x,u=i<5?.17:.07;b(sph(.062*s,6,4),c,[x+Math.cos(a)*u*s,y+(i<5?.33+(i%2)*.07:.47)*s,z+Math.sin(a)*u*s])}};
/* บ้านไม้ริมน้ำ หน้าบ้านหันไปทาง +x กว้างตามแกน z */
const house=(o)=>{const b=bag(),{w=3.6,wall,trim,roof,roof2,aw=[0xe5483c,0xfff4e0],hi=1.55}=o,D=2.5,y0=.42,y1=y0+hi;
  for(const x of o.far?[1.05]:[-2.2,-.6,1.05])for(const z of[-w/2+.2,w/2-.2])b(box(.15,1.7,.15),DARK,[x,-.4,z]);
  b(box(3.6,.13,w+.3),WOOD,[-.55,y0-.06,0]);b(box(.09,.1,w+.34),STRAW,[1.27,y0,0]);
  b(box(D,hi,w-.2),wall,[-1.05,y0+hi/2,0]);for(const z of[-w/2+.1,w/2-.1])b(box(.12,hi,.12),trim,[.2,y0+hi/2,z]);
  for(let i=1;i<4;i++)b(box(D+.03,.035,w-.17),trim,[-1.05,y0+hi*i/4,0]);
  /* ประตู หน้าต่าง */ b(box(.06,1.12,.72),trim,[.22,y0+.58,-w*.2]);b(box(.05,1.0,.56),0x4a3140,[.26,y0+.54,-w*.2]);b(box(.06,.7,.86),trim,[.22,y0+.92,w*.2]);b(box(.05,.54,.68),0xffd98c,[.26,y0+.92,w*.2]);b(box(.05,.54,.05),trim,[.29,y0+.92,w*.2]);
  for(const s of[1,-1]){b(box(.92,.74,.06),trim,[-.85,y0+.86,s*(w/2-.09)]);b(box(.72,.55,.05),0xffd98c,[-.85,y0+.86,s*(w/2-.06)]);b(box(.05,.55,.05),trim,[-.85,y0+.86,s*(w/2-.03)])}
  /* หลังคาสังกะสีลอน */ const n=o.far?6:8,run=D/2+.42,rise=.85,ln=Math.hypot(run,rise),an=Math.atan2(rise,run);
  if(o.ridge){const R=w/2+.3,rl=Math.hypot(R,rise),ra=Math.atan2(rise,R);for(const s of[1,-1])for(let i=0;i<n;i++)b(box((D+.7)/n*1.01,.07,rl),i%2?roof:roof2,[-1.05+(i-(n-1)/2)*(D+.7)/n,y1+rise/2-.02,s*R/2],[s*ra,0,0]);for(const x of[.12,-2.22]){const sh=new THREE.Shape();sh.moveTo(-R+.36,0);sh.lineTo(R-.36,0);sh.lineTo(0,rise-.16);b(new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false}),wall,[x,y1-.02,0],[0,PI/2,0])}b(box(D+.8,.09,.16),trim,[-1.05,y1+rise+.01,0])}
  else{for(const s of[1,-1])for(let i=0;i<n;i++)b(box(ln,.07,(w+.5)/n*1.01),i%2?roof:roof2,[-1.05+s*run/2,y1+rise/2-.02,(i-(n-1)/2)*(w+.5)/n],[0,0,-s*an]);for(const s of[1,-1]){const sh=new THREE.Shape();sh.moveTo(-D/2,0);sh.lineTo(D/2,0);sh.lineTo(0,rise-.12);b(new THREE.ExtrudeGeometry(sh,{depth:.08,bevelEnabled:false}),wall,[-1.05,y1-.02,s*(w/2-.14)-.04])}b(box(.18,.09,w+.56),trim,[-1.05,y1+rise+.01,0])}
  /* กันสาดผ้าใบ */ for(let i=0;i<8;i++)b(box(1.15,.05,(w+.1)/8*1.01),aw[i%2],[.72,y1-.14,(i-3.5)*(w+.1)/8],[0,0,-.3]);for(const z of[-w/2+.1,w/2-.1])b(box(.08,1.28,.08),trim,[1.2,y0+.6,z]);
  if(!o.far){b(box(.24,.2,w*.8),0xc8623a,[1.1,y0+.12,0]);b(box(.32,.16,w*.82),0x3f9a55,[1.1,y0+.28,0]);for(let i=0;i<7;i++)b(sph(.11,5,3),[0xff5fa2,0xffd23f,0xff7a3c][i%3],[1.1+(i%2?.12:-.06),y0+.38+(i%2)*.05,(i-3)*w*.12])}return b};

const near=bag(),mid=bag(),decal=bag();
const flatD=(q,c,x,z,sx=1,sz=1,y=.012,n=14)=>decal(disc(q,n),c,[x,WY+y,z],[-PI/2,0,0],[sx,sz,1]);
const half=(k)=>{const n=bag(),m=bag();const HS=k?[ /* ฝั่งที่คนที่ 2 มองเห็น */
    [-1,-9.2,{wall:0xffc27a,trim:0x8a4b2f,roof:0x4fa6b8,roof2:0x7cc4cf,aw:[0x37a18a,0xfff4e0]}],[-1,-15.6,{wall:0x7fc7b0,trim:0x2f6a68,roof:0xd5603e,roof2:0xe8825a,ridge:1}],[-1,-22.4,{wall:0xf6a48f,trim:0x8c4a4a,roof:0x7f93a8,roof2:0xa6b7c6}],
    [1,-10.4,{wall:0x8fc3dd,trim:0x2f5a80,roof:0xd5603e,roof2:0xe8825a,ridge:1,aw:[0xf2a72e,0xfff4e0]}],[1,-17,{wall:0xffd27f,trim:0x94552c,roof:0x7f93a8,roof2:0xa6b7c6}],[1,-23.6,{wall:0xa9d08a,trim:0x4c7a41,roof:0x4fa6b8,roof2:0x7cc4cf,ridge:1}]]:
   [[-1,-9.6,{wall:0x57b5ad,trim:0x20625f,roof:0xd9603c,roof2:0xef8a5c,ridge:1,aw:[0xf2a72e,0xfff4e0]}],[-1,-16.4,{wall:0xffc27a,trim:0x94552c,roof:0x7f93a8,roof2:0xa9bac8}],[-1,-23,{wall:0xf6a48f,trim:0x8c4a4a,roof:0x4fa6b8,roof2:0x7cc4cf,ridge:1}],
    [1,-8.6,{wall:0xff9f86,trim:0x9a4438,roof:0x5f9fb4,roof2:0x8dc3cf,aw:[0xe5483c,0xfff4e0]}],[1,-15.4,{wall:0x9ccf8f,trim:0x3f7a4a,roof:0xd9603c,roof2:0xef8a5c,ridge:1,aw:[0xf0609a,0xfff4e0]}],[1,-22,{wall:0x8fc3dd,trim:0x2f5a80,roof:0xc98a4a,roof2:0xe0a763}]];
  for(const [s,z,o] of HS){(z>-12?n:m).put(house({...o,far:z<-12}),[s*8.45,WY+.42,z],s>0?PI:0);flatD(1,0x35927d,s*6.1,z,1.5,2.3)}
  /* ตลิ่ง พุ่มไม้ มะพร้าว */
  for(const s of[-1,1]){for(let i=0;i<9;i++)m(box(50,.7,5.1),i%2?0x8dbb5b:0x9ac666,[s*(32.6+(i%2)*.5),WY,-2.5-i*5]);
    for(let i=0;i<13;i++){const z=-3.2-i*3.2,q=rr(1.4,2.2);m(sph(q,7,4),pick([0x4fa65a,0x62b45c,0x3f9458]),[s*rr(11.6,13.4),WY+.7,z],[0,0,0],[1,rr(.75,1.05),1.1]);if(i%2)m(sph(q*.8,6,4),pick([0x7cc065,0x62b45c]),[s*rr(9.8,14),WY+.3,z-1],[0,0,0],[1,.7,1.2])}
    for(const [x,z,h,q] of s*(k?-1:1)<0?[[7.5,-12.9,4.6,1.2],[11.6,-9.2,4.9,1.25],[7.4,-19.6,4.6,1.2],[11.2,-26,6.4,1.5]]:[[7.4,-5.6,3.7,1.1],[7.4,-11.9,4.9,1.25],[7.3,-18.8,4.7,1.2],[11.2,-22,6.4,1.5]])palm(Math.abs(z)<8?n:m,s*x,z,h,q,-s*rr(.5,1.1))}
  /* สะพานไม้โค้ง */ const Z=-18.5,B=11,P=i=>{const u=i/B*2-1;return[u*6.6,WY+.75+1.55*(1-u*u)]};for(let i=0;i<B;i++){const a=P(i),c=P(i+1),l=Math.hypot(c[0]-a[0],c[1]-a[1]),an=Math.atan2(c[1]-a[1],c[0]-a[0]),x=(a[0]+c[0])/2,y=(a[1]+c[1])/2;n(box(l*1.02,.16,1.5),i%2?0xc98a4e:0xd89a5a,[x,y,Z],[0,0,an]);for(const q of[-.72,.72])n(box(l*1.03,.09,.09),0xe0523d,[x,y+.62,Z+q],[0,0,an]);n(box(.1,.62,.1),0xe0523d,[a[0],a[1]+.32,Z+.72])}
  for(const x of[-4.6,-2.1,2.1,4.6]){const y=P((x/6.6+1)/2*B)[1];n(cyl(.11,.13,y-WY+.6,6),DARK,[x,(y+WY-.6)/2,Z])}for(const x of[-1.4,1.4])n(box(.05,1.3,.05),DARK,[x,WY+1.62,Z+.76]);
  /* บัว */ for(const [x,z,q] of[[-4.6,-5.0,.46],[4.7,-5.6,.44],[4.6,-12.8,.5],[-1.5,-13.0,.44]]){n(cyl(q,q,.035,10),0x58b65f,[x,WY+.03,z]);n(cyl(q*.55,q*.55,.035,8),0x7fce70,[x+q*.9,WY+.035,z+q*.7]);for(let j=0;j<5;j++)n(sph(.115,5,3),j%2?0xff7fb2:0xffa9cb,[x+Math.cos(j*1.26)*.11,WY+.14,z+Math.sin(j*1.26)*.11],[.5,-j*1.26+PI/2,0],[.65,1.4,.5]);n(sph(.055,5,3),0xffd23f,[x,WY+.17,z])}
  /* เรือจอดหน้าบ้าน */ n.put(rowBoat(0x2f8fa8,0xffd23f),[k?5.2:-5.6,WY-.06,-14.6],.2);n.put(rowBoat(0xe0523d,0xfff4e0),[k?-5.4:5.7,WY-.06,-19.5],-.25);
  const t=k?PI:0;near.put(n,[0,0,0],t);mid.put(m,[0,0,0],t)};
/* เรือไม้ท้องแบน หัวท้ายเชิด ยาวตามแกน z */
const hull=(b,o)=>{const {L=3.2,W=1,D=.4,up=.36,out=DARK,stripe=0xe0523d,rim=0xffe0a0,inn=0xb9793f,fl=0xd39a5c}=o,S=10,sec=[];for(let i=0;i<=S;i++){const t=i/S*2-1,a=Math.abs(t),w=W/2*Math.pow(1-Math.pow(a,2.6),.6)+.03,y0=up*.8*a*a*a,y1=D+up*a*a*a,f=y0+(y1-y0)*.36,z=t*L/2;sec.push({z,w,y0,y1,f})}
  const strip=(f,c,fl)=>b(grid(sec.map(s=>f(s).map(([x,y])=>[x,y,s.z])),fl),c);
  strip(s=>[[-.97*s.w,lerp(s.y0,s.y1,.62)],[-.8*s.w,s.y0+.04],[0,s.y0],[.8*s.w,s.y0+.04],[.97*s.w,lerp(s.y0,s.y1,.62)]],out,true);
  for(const q of[-1,1]){strip(s=>[[q*.97*s.w,lerp(s.y0,s.y1,.62)],[q*s.w,s.y1]],stripe,q>0);strip(s=>[[q*s.w,s.y1],[q*.84*s.w,s.y1+.01]],rim,q>0);strip(s=>[[q*.84*s.w,s.y1+.01],[q*.76*s.w,s.f]],inn,q>0)}
  strip(s=>[[-.76*s.w,s.f],[.76*s.w,s.f]],fl,false)};
function rowBoat(c1,c2){const b=bag();hull(b,{L:2.6,W:.8,D:.34,stripe:c1,rim:c2});b(box(.62,.05,.2),0xe8b878,[0,.27,-.45]);b(box(.62,.05,.2),0xe8b878,[0,.27,.45]);return b}
const fruitG={ /* ผลไม้ทั้งลูก รัศมีราว 1 */
  0:b=>{for(let i=0;i<10;i++)b(new THREE.SphereGeometry(1,1,6,i*PI/5,PI/5),i%2?0x2f8f4a:0x8fd06a);b(cyl(.06,.09,.3,5),0x7a5a34,[0,1.05,0])},
  1:b=>{b(sph(1,9,6),0xb7d65c);b(sph(.5,6,4),0xb7d65c,[0,.72,0],[0,0,0],[1,.75,1]);b(sph(.5,5,3),0x3f9a55,[.42,1.12,0],[0,0,.35],[1,.16,.5]);b(cyl(.07,.07,.25,5),0x7a5a34,[0,1.12,0])},
  2:b=>{b(sph(.95,10,7),0xf0418c,[0,0,0],[0,0,0],[1,1.12,1]);for(let i=0;i<11;i++){const a=i*2.4,y=.75-i*.14,q=Math.sqrt(Math.max(0,1-y*y*.75));b(new THREE.ConeGeometry(.2,.55,4),0x86cc4a,[Math.cos(a)*q,y+.22,Math.sin(a)*q],[0,-a,-.55])}},
  3:b=>{b(sph(.98,11,8),0x7a2f63);b(cyl(.22,.3,.16,8),0xf2dfa8,[0,-.93,0]);for(let i=0;i<4;i++)b(sph(.42,6,4),0x79b94e,[Math.cos(i*PI/2)*.38,.86,Math.sin(i*PI/2)*.38],[0,0,0],[1,.3,1]);b(cyl(.08,.08,.35,5),0x7a5a34,[0,1.1,0])},
  4:b=>{b(sph(.88,10,7),0xffb91f,[0,0,0],[0,0,0],[1,1.1,1]);const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,seen=new Set(),u=new THREE.Vector3(0,1,0);for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).normalize(),k=v.toArray().map(x=>x.toFixed(2)).join();if(seen.has(k))continue;seen.add(k);const c=new THREE.ConeGeometry(.25,.42,4,1,true);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(u,v));c.translate(v.x,v.y*1.1,v.z);b.a.push([c,0xffdc55])}b(cyl(.1,.13,.5,6),0x8a6a34,[0,1.2,0])}};
const whole=k=>{const b=bag();fruitG[k](b);return b};
/* แม่ค้านั่งเรือ ใส่งอบ หันหน้า +z */
const seller=(o)=>{const b=bag(),{shirt=0x2f5fa8,skirt=0xb23a5e,skin=0xf0b98c}=o;b(sph(.27,8,5),skirt,[0,.12,.05],[0,0,0],[1.1,.62,1.25]);b(lathe([[.0,0],[.22,.02],[.2,.24],[.13,.42],[0,.44]],8),shirt,[0,.16,0]);b(sph(.165,9,7),skin,[0,.76,0]);b(sph(.17,7,5),0x2b2230,[0,.775,-.035]);
  for(const s of[-1,1]){b(sph(.021,5,3),0x1b2233,[s*.062,.765,.152]);b(sph(.032,5,3),0xff8f86,[s*.1,.715,.128],[0,0,0],[1,.7,.6])}b(sph(.04,5,3),0xc2413b,[0,.7,.15],[0,0,0],[1,.5,.4]);
  b(lathe([[.0,.0],[.36,-.05],[.38,-.02],[.2,.1],[.1,.2],[0,.23]],12),STRAW,[0,.865,-.05],[-.32,0,0]);b(lathe([[.21,.095],[.225,.1],[.17,.14]],10),o.band||0xe0523d,[0,.868,-.05],[-.32,0,0]);
  b(cyl(.045,.05,.3,6),shirt,[-.2,.42,.1],[-.9,0,-.35]);b(sph(.055,5,4),skin,[-.17,.33,.24]);return b};
const armOf=(o)=>{const b=bag();b(cyl(.045,.05,.28,6),o.shirt||0x2f5fa8,[0,.14,0]);b(sph(.06,6,4),o.skin||0xf0b98c,[0,.33,0]);return b};
const umbrella=(b,x,y,z,q,c1,c2)=>{b(cyl(.028,.028,y,6),0xf6ead2,[x,y/2,z]);for(let i=0;i<8;i++)b(new THREE.SphereGeometry(q,2,4,i*PI/4,PI/4,0,1.12),i%2?c1:c2,[x,y-q*.42,z],[0,0,0],[1,.82,1]);b(sph(.05,6,4),c1,[x,y+q*.42,z])};
const basket=(b,x,y,z,q,h=.2,c=0xd9a45b)=>{b(cyl(q,q*.8,h,9),c,[x,y+h/2,z]);b(new THREE.TorusGeometry(q,.028,4,10),0xf3cd86,[x,y+h,z],[PI/2,0,0])};
const heap=(b,x,y,z,q,s,cs,sc)=>{let i=0;for(const [n,R,dy] of[[5,q*.62,0],[2,q*.3,s*1.1]])for(let k=0;k<n;k++){const a=k/n*PI*2+n;b(sph(s,6,4),cs[i++%cs.length],[x+Math.cos(a)*R,y+dy,z+Math.sin(a)*R],[0,a,0],sc)}};
const LOAD=[
  b=>{basket(b,0,.15,-.95,.29);heap(b,0,.4,-.95,.29,.1,[0xff8f2b,0xffa53a]);basket(b,.02,.16,-.28,.33);heap(b,.02,.42,-.28,.33,.12,[0xe8344e,0xff5468]);for(let i=0;i<5;i++)b(new THREE.TorusGeometry(.2,.055,4,4,1.9),0xffd93b,[.2-i*.1,.26,.22],[0,PI/2,.2+i*.05]);b.put(whole(0),[-.17,.36,1.25],.4,.17);b.put(whole(0),[.17,.37,1.3],1,.16)},
  b=>{b(cyl(.3,.3,.1,12),0x4a4f5c,[0,.2,-.62]);b(cyl(.31,.27,.34,14),0xdfe8ee,[0,.42,-.62]);b(new THREE.TorusGeometry(.31,.03,4,12),0xaebcc6,[0,.59,-.62],[PI/2,0,0]);b(disc(.29,14),0xd98a4a,[0,.585,-.62],[-PI/2,0,0]);for(const [x,z,n] of[[-.2,-.05,4],[.18,-.08,3],[.0,1.28,3]])for(let i=0;i<n;i++)b(cyl(.13,.08,.07,8),i%2?0xe5483c:0xfff8ec,[x,.24+i*.07,z]);b(box(.4,.2,.3),0x37a18a,[0,.26,-1.12]);for(let i=0;i<3;i++)b(cyl(.05,.05,.2,7),[0xe5483c,0xffd23f,0x7cc065][i],[-.13+i*.13,.45,-1.12])},
  b=>{for(const [x,z,c,c2] of[[-.02,-1.0,0xff7fb2,0xffb3d2],[.17,-.38,0xffb21f,0xffd54a],[-.2,-.34,0xfff8ec,0xffd9ea],[0,1.22,0xff7fb2,0xffb21f]]){b(cyl(.17,.13,.26,9),0x3f8fc0,[x,.28,z]);for(let i=0;i<7;i++){const a=i*2.4,q=i<5?.15:.06;b(sph(.09,5,4),i%2?c:c2,[x+Math.cos(a)*q,.52+(i<5?0:.11)+(i%2)*.04,z+Math.sin(a)*q],[0,0,0],[1,1.15,1])}for(let i=0;i<4;i++)b(sph(.12,4,3),0x3f9a55,[x+Math.cos(i*1.6)*.17,.43,z+Math.sin(i*1.6)*.17],[.5,i,0],[1,.25,.5])}},
  b=>{for(const [x,y,z] of[[-.2,.3,-1.0],[.17,.3,-1.02],[-.2,.29,-.64],[.18,.29,-.66],[0,.29,-.32],[-.02,.53,-.86],[.01,.53,-.58],[0,.3,1.24]])b(sph(.165,8,5),z>1?0xc9dd6c:0xb7d65c,[x,y,z]);b(cyl(.17,.17,.06,12),0xc9dd6c,[.24,.33,-.28],[1.2,.3,0]);b(cyl(.14,.14,.065,12),0xff8fa8,[.24,.33,-.28],[1.2,.3,0])}];
const boats=[],mkBoat=(k,x,z,ry,um,o)=>{const g=new THREE.Group(),b=bag();g.position.set(x,WY,z);hull(b,{L:3.4,W:1.05,D:.42,...o.hull});LOAD[k](b);umbrella(b,.0,1.86,.42,.92,...um);world.add(g);add(g,b.bake(),VT,{ink:INKF});const s=new THREE.Group();s.position.set(0,.17,.78);s.rotation.y=o.face;g.add(s);const sb=seller(o);add(s,sb.bake(),VT,{ink:INKF});const a=new THREE.Group();a.position.set(.2,.52,.02);s.add(a);add(a,armOf(o).bake(),VT,{ink:INKF});
  const q={g,s,a,x,z,ry,ph:boats.length*1.7,hop:0};boats.push(q);flatD(1,0x2f8d7b,x,z,.95,1.9);return q};
const noodle=mkBoat(1,-3.3,-7.4,.55,[0xffc02e,0xfff6e0],{hull:{stripe:0xe0523d,rim:0xffd98a},shirt:0x2f5fa8,skirt:0x8c3a5e,face:.1-.55});
mkBoat(0,3.5,-8.6,-.62,[0xe5483c,0xfff6e0],{hull:{stripe:0x2f9fae,rim:0xfff0c8},shirt:0xff6f9c,skirt:0x3f6fa8,band:0x37a18a,face:.55});
mkBoat(3,3.3,7.2,PI+.55,[0xf0609a,0xfff6e0],{hull:{stripe:0xffb92e,rim:0xfff0c8},shirt:0x37a18a,skirt:0xb23a5e,band:0xf0609a,face:-.5});
mkBoat(2,-3.5,8.5,PI-.6,[0x35a9b5,0xfff6e0],{hull:{stripe:0xf0609a,rim:0xffd98a},shirt:0xff8f3c,skirt:0x6a3f8c,face:.55});
{ /* ธงร้านก๋วยเตี๋ยวเรือ */ const t=cvs(128,320,(c,w,h)=>{c.fillStyle='#e0402f';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=9;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#fff8ec';c.font='700 58px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';['ก๋วย','เตี๋ยว','เรือ'].forEach((s,i)=>c.fillText(s,w/2,76+i*86))});
  const b=bag();b(cyl(.022,.022,1.5,6),0xf6ead2,[-.38,.95,-1.12]);add(noodle.g,b.bake(),VT);add(noodle.g,new THREE.PlaneGeometry(.4,.98),toon(0xffffff,{map:t,side:THREE.DoubleSide}),{at:[-.17,1.18,-1.12]})}
half(0);half(1);
/* แดดบนน้ำ */ for(let i=0;i<30;i++){const z=-5.2-i*.72;flatD(1,i%3?0xffe9a6:0xfff6d4,Math.sin(i*2.7)*(.5+i*.06)+z*-.1,z,rr(.25,.75)*(1+i*.03),.055+i*.004,.02,8)}
add(world,near.bake(curve),VT,{ink:INKF});add(world,mid.bake(curve),VT);
{const m=add(world,decal.bake(curve),flat(0xffffff,{vertexColors:true}))}
const sign={tall:false};{ /* ป้ายตลาดบนสะพาน */ const t=cvs(1024,256,(c,w,h)=>{c.fillStyle='#e0402f';c.beginPath();c.roundRect(8,8,w-16,h-16,54);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=16;c.beginPath();c.roundRect(24,24,w-48,h-48,40);c.stroke();c.fillStyle='#fff8ec';c.font='800 italic 168px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ตลาดน้ำ',w/2,h/2+14)});
  for(const s of[1,-1]){const m=add(world,new THREE.PlaneGeometry(3.7,.925),flat(0xffffff,{map:t,transparent:true}),{at:[0,WY+.6-bend(18.5),-s*17.7],rot:[0,s>0?0:PI,0]});/* จอมือถือแนวตั้ง ป้ายนี้อยู่หลังกระดานคะแนนพอดี จึงซ่อน */m.onBeforeRender=(a,b,cam)=>{m.material.opacity=sign.tall&&cam.aspect<.8?0:1}}}

/* ---------- แพ ---------- */
const RX=2.8,RZ=3.8,BX=2.22,BZ=3.04,BQ=.33;
{ const t=cvs(1024,1400,(c,w,h)=>{const n=20,ph=h/n;for(let i=0;i<n;i++){const col=['#dba063','#d1925a','#e2ac70','#c98a50'];let x=0;const cut=[.32,.7,.5,.18][i%4]*w;for(const [a,b] of[[0,cut],[cut,w]]){c.fillStyle=col[(i*3+(a?1:0))%4];c.fillRect(a,i*ph,b-a,ph);c.fillStyle='rgba(120,66,30,.22)';for(let k=0;k<2;k++)c.fillRect(a+20+r()*(b-a)*.4,i*ph+ph*(.3+k*.35),(b-a)*rr(.2,.45),4);c.fillStyle='#7a4a2c';for(const q of[a+14,b-20]){c.fillRect(q,i*ph+16,7,7);c.fillRect(q,i*ph+ph-24,7,7)}}c.fillStyle='#8a5732';c.fillRect(0,i*ph,w,6);c.fillRect(cut-3,i*ph,6,ph)}
    /* เสื่อกก */ const x0=w*.13,y0=h*.075,mw=w*.74,mh=h*.85;c.fillStyle='rgba(70,36,20,.28)';c.fillRect(x0+8,y0+10,mw,mh);c.fillStyle='#e0c78f';c.fillRect(x0,y0,mw,mh);c.fillStyle='#d6ba80';for(let i=0;i<26;i++)c.fillRect(x0,y0+(i*2+1)*mh/52,mw,mh/52);
    for(const [d,q,k] of[[0,26,'#c93f6b'],[38,9,'#2f8f7f'],[56,9,'#c93f6b']]){c.fillStyle=k;c.fillRect(x0+d,y0,q,mh);c.fillRect(x0+mw-d-q,y0,q,mh);c.fillRect(x0,y0+d,mw,q);c.fillRect(x0,y0+mh-d-q,mw,q)}});
  add(root,new THREE.PlaneGeometry(RX*2,RZ*2),toon(0xffffff,{map:t}),{rot:[-PI/2,0,0],recv:true});
  const b=bag();b(box(RX*2,.2,RZ*2),0x9a6236,[0,-.104,0]);
  /* ลำไผ่กันกระแทก */ for(const s of[-1,1]){for(const [y,q,k] of[[-.05,.12,0xb9c65a],[-.24,.13,0x9fb04a]]){b(cyl(q,q,RZ*2+.5,8),k,[s*(RX+.1),y,0],[PI/2,0,0]);b(cyl(q,q,RX*2+.5,8),k,[0,y,s*(RZ+.1)],[0,0,PI/2]);if(y>-.1){for(let i=-3;i<=3;i++)b(new THREE.CylinderGeometry(q*1.12,q*1.12,.07,7,1,true),0x86963a,[s*(RX+.1),y,i*1.15],[PI/2,0,0]);for(let i=-2;i<=2;i++)b(new THREE.CylinderGeometry(q*1.12,q*1.12,.07,7,1,true),0x86963a,[i*1.15,y,s*(RZ+.1)],[0,0,PI/2])}}
    /* หลักผูกแพ */ for(const x of[-1,1]){b(cyl(.1,.11,.62,8),0x8a5732,[x*(RX-.16),.2,s*(RZ-.16)]);b(cyl(.118,.118,.12,8),0xfff0d0,[x*(RX-.16),.4,s*(RZ-.16)]);b(cyl(.118,.118,.1,8),0xe0523d,[x*(RX-.16),.3,s*(RZ-.16)])}
    /* รางไม้ไผ่ของส้มโอ */ const z=s*3.58;const pr=[];for(let i=0;i<=8;i++){const x=(i/8*2-1)*1.78,e=Math.pow(Math.abs(i/4-1),6)*.1;pr.push([0,1,2,3,4].map(j=>{const a=PI*(j/4);return[x,.42+e-Math.sin(a)*.15,z-Math.cos(a)*.17]}))}b(grid(pr,true),0xe6c66a);b(grid(pr.map(p=>p.map(([x,y,q])=>[x,y-.02,q+(q-z)*.12])),false),0xc79f45);for(const x of[-1.5,-.5,.5,1.5])b(box(.09,.32,.3),0x8a5732,[x,.13,z]);for(const x of[-1.84,1.84])b(cyl(.2,.2,.07,10),0xe0523d,[x,.45,z],[0,0,PI/2]);
    /* กระถาง กับตะกร้าผลไม้: ขวามือไกลเป็นของเรา ซ้ายเป็นของคู่แข่ง มองจากฝั่งไหนก็เหมือนกัน */ flowerPot(b,s*2.5,0,s*.36,1.3,0xff5fa2,8);flowerPot(b,-s*2.5,0,s*.36,1.05,0xffc83d,8);
    for(const x of[-1,1]){b(new THREE.CylinderGeometry(BQ,BQ*.78,.3,13,1,true),0xd9a45b,[x*BX,.15,s*BZ]);b(new THREE.TorusGeometry(BQ*.9,.022,4,13),0xb06f38,[x*BX,.14,s*BZ],[PI/2,0,0]);b(new THREE.TorusGeometry(BQ,.045,5,15),x>0?0xffd23f:0x52d3b0,[x*BX,.3,s*BZ],[PI/2,0,0]);b(disc(BQ*.96,13),0x6b3f26,[x*BX,.2,s*BZ],[-PI/2,0,0])}}
  add(root,b.bake(),VT,{ink:true,cast:true,recv:true})}
/* ฟองน้ำรอบแพ */ const foam=add(world,(()=>{const b=bag();for(const s of[-1,1]){b(box(RX*2+1.1,.01,.34),0xc9f0d8,[0,0,s*(RZ+.32)]);b(box(.34,.01,RZ*2+1.1),0xc9f0d8,[s*(RX+.32),0,0])}return b.bake()})(),flat(0xffffff,{vertexColors:true}),{at:[0,WY+.02,0]});
/* ส้มโอกลิ้งในราง = ระดับน้ำของแพ */
const dummy=new THREE.Object3D(),pg=(()=>{const b=bag();fruitG[1](b);const g=b.bake();g.scale(.185,.185,.185);return g})(),rolls=[-1,1].map(s=>add(root,pg,VT,{at:[0,.475,s*3.58],ink:true,cast:true}));let rx=0,rv=0;

/* ---------- ของบนโต๊ะ ---------- */
const atlas=cvs(1024,512,c=>{const cell=(i,f)=>{c.save();c.translate((i%4)*256+128,(i>>2)*256+128);f();c.restore()},cir=(q,k)=>{c.fillStyle=k;c.beginPath();c.arc(0,0,q,0,7);c.fill()},seg=(n,a,b,k,gap=.09)=>{c.fillStyle=k;for(let i=0;i<n;i++){const t0=i/n*PI*2+gap,t1=(i+1)/n*PI*2-gap;c.beginPath();c.moveTo(Math.cos((t0+t1)/2)*a,Math.sin((t0+t1)/2)*a);c.arc(0,0,b,t0,t1);c.closePath();c.fill()}};
  cell(0,()=>{cir(125,'#1b2233');cir(118,'#2f9a4c');cir(104,'#d9f2b8');cir(94,'#ff4a55');c.fillStyle='#2a1a24';for(let i=0;i<10;i++){c.save();c.rotate(i*PI/5);c.beginPath();c.ellipse(i%2?52:74,0,10,6,0,0,7);c.fill();c.restore()}});
  cell(1,()=>{cir(125,'#1b2233');cir(118,'#b9d957');cir(102,'#fff6dd');seg(9,16,92,'#ff86a4')});
  cell(2,()=>{cir(125,'#1b2233');cir(118,'#f0418c');for(let i=0;i<9;i++){c.save();c.rotate(i*PI*2/9);c.fillStyle='#8ed24f';c.beginPath();c.moveTo(100,-16);c.lineTo(122,0);c.lineTo(100,16);c.fill();c.restore()}cir(98,'#fffaf4');c.fillStyle='#2a1a24';for(let i=0;i<34;i++){const a=i*2.4,q=12+i*2.35;c.beginPath();c.arc(Math.cos(a)*q,Math.sin(a)*q,5,0,7);c.fill()}});
  cell(3,()=>{cir(125,'#1b2233');cir(118,'#7a2f63');cir(94,'#c96a8f');cir(84,'#a8486f');for(let i=0;i<6;i++){c.save();c.rotate(i*PI/3);c.fillStyle='#fffaf0';c.beginPath();c.ellipse(46,0,33,i%2?20:23,0,0,7);c.fill();c.restore()}});
  cell(4,()=>{const star=(R1,R2,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<36;i++){const a=i/36*PI*2,q=i%2?R2:R1;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()};star(127,104,'#1b2233');star(118,97,'#ffb91f');cir(90,'#fff3c4');for(let i=0;i<5;i++){c.save();c.rotate(i*PI*2/5+.3);c.fillStyle='#ffd23f';c.beginPath();c.ellipse(48,0,36,22,0,0,7);c.fill();c.fillStyle='#ffe98a';c.beginPath();c.ellipse(44,-6,20,8,0,0,7);c.fill();c.restore()}});
  for(const [i,s] of[[5,'+1'],[6,'+2']])cell(i,()=>{c.font='800 italic 150px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1b2233';c.beginPath();c.ellipse(0,0,120,88,0,0,7);c.fill();c.fillStyle=i>5?'#ffd23f':'#ffffff';c.fillText(s,-8,12)})});
const uvCell=(g,i)=>{const u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,((i%4)+u.getX(j))/4,1-((i>>2)+1-u.getY(j))/2);return g};
const discG=[0,1,2,3,4].map(i=>uvCell(new THREE.CircleGeometry(1,40),i)),labG=[5,6].map(i=>uvCell(new THREE.PlaneGeometry(1.35,1.75),i));
const targets=[0,1].map(i=>{const g=new THREE.Group(),m=flat(0xffffff,{map:atlas,transparent:true,depthWrite:false}),q={g,m,d:add(g,discG[0],m),l:add(g,labG[0],m,{at:[0,0,.012]}),id:0,x:0,z:0,s:0,k:0};q.l.rotation.z=i?PI:0;q.d.renderOrder=-1;q.l.renderOrder=-.5;g.rotation.x=-PI/2;g.position.y=H+.0045;g.userData.play=true;root.add(g);return q});
/* ผลไม้ลูกจริงลอยเหนือแผ่นเป้า */
/* แถบลูกศรวิ่งบนโต๊ะ ชี้ทางที่ลูกจะดีด */
const chT=cvs(128,128,c=>{c.clearRect(0,0,128,128);c.beginPath();c.moveTo(16,14);c.lineTo(62,14);c.lineTo(112,64);c.lineTo(62,114);c.lineTo(16,114);c.lineTo(62,64);c.closePath();c.lineJoin='round';c.lineWidth=20;c.strokeStyle='#1b2233';c.stroke();c.fillStyle='#fff';c.fill()});chT.wrapS=THREE.RepeatWrapping;
const chM=flat(0xffd23f,{map:chT,transparent:true,depthWrite:false}),chG=new THREE.PlaneGeometry(.46,.2);{const u=chG.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*3)}
const chev=[-1,1].map(s=>{const m=add(root,chG,chM,{at:[0,H+.0035,s*.27]});m.userData.play=true;m.renderOrder=-1;return m});
/* ป้ายลูกศรข้างเน็ต */
const arrow=new THREE.Group();{const s=new THREE.Shape();[[-.2,-.065],[.02,-.065],[.02,-.15],[.21,0],[.02,.15],[.02,.065],[-.2,.065]].forEach((p,i)=>s[i?'lineTo':'moveTo'](...p));const g=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1});g.translate(0,0,-.025);arrow.m=toon(0xffd23f);add(arrow,g,arrow.m,{ink:true});arrow.position.set(1.2,1.0,0);arrow.userData.play=true;root.add(arrow)}
/* ผลไม้กระโดดลงตะกร้า */
const wholeG=[0,1,2,3,4].map(k=>whole(k).bake()),setG=(m,g)=>{m.geometry=g;m.children[0].geometry=g};
const hover=[0,1].map(()=>{const m=add(root,wholeG[0],VT,{ink:INKF});m.visible=false;m.userData.play=true;return m}),fly=[0,1].map(()=>{const m=add(root,wholeG[0],VT,{ink:true});m.visible=false;m.userData.play=true;return{m,id:0,t:9,k:0,x:0,z:0}});
const SLOT=[[.15,1.2],[.15,3.3],[.15,5.4],[.02,0,.17],[.17,2.2,.2],[.17,4.3,.2],[.17,.2,.2],[0,0,.4]],heapG=wholeG.map(g=>{const m=new THREE.InstancedMesh(g,VT,SLOT.length*4);m.count=0;m.frustumCulled=false;root.add(m);return m}),laid=[0,0];
/* วางผลไม้ลงตะกร้าทั้งสองหัวแพ */
const lay=(i,k)=>{const n=laid[i]++%SLOT.length,[q,a,y=0]=SLOT[n],m=heapG[k];if(m.count+2>SLOT.length*4)return;for(const z of[-1,1]){dummy.position.set((i?-1:1)*BX+Math.cos(a)*q,.36+y,z*BZ+Math.sin(a)*q);dummy.rotation.set(.35,a,.25);dummy.scale.setScalar(k===GOLD?.185:.155);dummy.updateMatrix();m.setMatrixAt(m.count++,dummy.matrix)}m.instanceMatrix.needsUpdate=true};

/* ---------- ชีวิตในคลอง ---------- */
const duckG=(c,c2)=>{const b=bag();b(sph(.2,8,6),c,[0,.1,0],[0,0,0],[.85,.72,1.25]);b(new THREE.ConeGeometry(.09,.2,6),c,[0,.2,-.24],[-.9,0,0]);b(sph(.125,8,6),c,[0,.33,.17]);b(sph(.07,6,4),0xff8f2b,[0,.305,.3],[0,0,0],[1,.42,1.1]);for(const s of[-1,1]){b(sph(.022,5,3),0x1b2233,[s*.075,.365,.26]);b(sph(.11,6,4),c2,[s*.15,.13,-.03],[0,0,0],[.35,.6,1.2])}return b.bake()};
const dw=duckG(0xfffaf0,0xf3e3c8),dy=duckG(0xffd84a,0xffc02e),ducks=[0,1,2,3].map(i=>({m:add(world,i?dy:dw,VT,{ink:INKF,sc:i?.62:1.15}),u:i?.055+i*.028:0}));
const lp=new THREE.Vector2(),lq=new THREE.Vector2(),lap=(u,o)=>{const a=u*PI*2,c=Math.cos(a),s=Math.sin(a);o.set(Math.sign(c)*Math.sqrt(Math.abs(c))*3.75,Math.sign(s)*Math.sqrt(Math.abs(s))*5.0)};
/* เรือหางยาว */
const tail=new THREE.Group();{const b=bag();hull(b,{L:6.4,W:1.0,D:.42,up:.85,stripe:0xffd23f,out:0x2f7f9f,rim:0xe0523d});for(const z of[-1.2,-.2,.8])b(box(.8,.06,.3),0xe8b878,[0,.34,z]);b(cyl(.03,.03,1.1,6),0xf6ead2,[-.4,.8,-1.1]);b(cyl(.03,.03,1.1,6),0xf6ead2,[.4,.8,-1.1]);b(cyl(.03,.03,1.1,6),0xf6ead2,[-.4,.8,.6]);b(cyl(.03,.03,1.1,6),0xf6ead2,[.4,.8,.6]);for(let i=0;i<6;i++)b(box(1.15,.06,.37),i%2?0xe5483c:0xfff4e0,[0,1.36,-1.2+i*.36]);
  b(box(.42,.36,.5),0x4a4f5c,[0,.86,-2.2]);b(cyl(.13,.13,.3,8),0xe0523d,[0,1.12,-2.2]);b(cyl(.035,.035,2.4,6),0x9aa6b2,[0,.55,-3.3],[PI/2-.32,0,0]);for(const [q,c] of[[.13,0xff5fa2],[.1,0xffd23f],[.085,0x52d3b0]])b(new THREE.TorusGeometry(q,.035,4,8),c,[0,1.18-q*1.5,2.98],[.6,0,0]);b.put(seller({shirt:0xff8f3c,skirt:0x2f3a5c,band:0x2f8fa8}),[0,.42,-1.62]);add(tail,b.bake(),VT,{ink:INKF});
  const w=bag();for(const s of[-1,1])for(let i=0;i<7;i++)w(disc(1,8),i%2?0xffffff:0xd5f5e4,[s*(.5+i*.34),.07,1.6-i*1.25],[-PI/2,-s*.26,0],[.34+i*.05,.95,1]);for(let i=0;i<4;i++)w(sph(.28-i*.03,7,5),0xffffff,[(i%2?-1:1)*.2,.18+(i%2)*.16,-4.4-i*.5]);add(tail,w.bake(),VFD);tail.visible=false;tail.position.z=-60;world.add(tail)}
let run=9,runS=1,seenBoat=0;
/* ไอน้ำหม้อก๋วยเตี๋ยว กับน้ำกระเซ็น */
const steam=new THREE.InstancedMesh(sph(.16,7,5),flat(0xffffff,{transparent:true,opacity:.62,depthWrite:false}),6);steam.frustumCulled=false;steam.position.set(0,.62,-.62);noodle.g.add(steam);
const NS=14,splash=new THREE.InstancedMesh(sph(.075,5,4),flat(0xeafff2),NS),sp=[...Array(NS)].map((_,i)=>({x:0,z:(i/(NS-1)*2-1)*3.3,vx:0,vy:0,y:0,v:2.1+((i*7)%5)*.36}));splash.frustumCulled=false;splash.visible=false;world.add(splash);let spT=9,spX=1,seenSlap=0,seenKick=0,flash=0;

let T=0,tilt=0,tv=0,ay=1,ax=1.2,cur=null;const nearT=[9,9],nearId=[0,0];
const zero=dummy.matrix;for(let i=0;i<NS;i++){dummy.position.set(0,-9,0);dummy.updateMatrix();splash.setMatrixAt(i,zero)}
return{update(t,dt,G){T+=dt;const s=G.s||{};/* เริ่มเกมใหม่: ล้างของที่ค้างจากเกมก่อน */if(s!==cur){cur=s;laid[0]=laid[1]=0;for(const m of heapG)m.count=0;for(const i of[0,1]){targets[i].id=fly[i].id=nearId[i]=0;fly[i].t=9;fly[i].m.visible=false}seenBoat=seenSlap=seenKick=0}const dir=s.show||0,big=!!s.big,k=1-Math.exp(-dt*9);sign.tall=G.mode!=='menu'&&!G.two;
  /* ทุกอย่างนอกแพเอียงสวนกับแพ โต๊ะจึงยังราบ */
  const goal=dir*(big?.062:.034)*(calm?.25:1)+(calm?0:Math.sin(T*1.1)*.004);tv+=((goal-tilt)*(big?17:13)-tv*5.4)*dt;tilt+=tv*dt;world.rotation.z=tilt;world.position.y=calm?0:Math.sin(T*.9)*.025;
  rv+=(dir*(big?8.5:5.5)-rv*1.5)*dt;rx+=rv*dt;if(Math.abs(rx)>1.6){rx=1.6*Math.sign(rx);if(Math.abs(rv)>1.1&&G.mode!=='menu')G.snd.tone(430,250,.06,Math.min(.16,Math.abs(rv)*.05),'triangle');rv*=-.32}for(const m of rolls){m.position.x=rx;m.position.y=.475+Math.pow(Math.abs(rx)/1.78,6)*.08;m.rotation.z=-rx/.185}
  wt.offset.set(T*.012-tilt*.6,T*.02);foam.scale.set(1+Math.sin(T*1.7)*.012,1,1+Math.sin(T*1.7+1)*.01);
  /* ลูกศร */
  if(s.kicks!==seenKick){seenKick=s.kicks;flash=1}flash=Math.max(0,flash-dt*3.2);if(dir&&dir!==ax){ax=dir;ay=0}ay=Math.min(1,ay+dt*3.6);const pp=ay<1?1+Math.sin(ay*PI)*.25:1,pu=1+Math.sin(T*7)*.04+flash*.14;
  arrow.visible=!!dir;arrow.position.x=ax*(1.17+Math.sin(T*7)*.025+flash*.08);arrow.rotation.z=ax>0?0:PI;arrow.scale.setScalar((big?1.04:.9)*pu*pp*Math.min(1,ay*3));arrow.m.color.set(big?0xff5a3c:0xffd23f);
  chT.offset.x-=dt*(big?2.6:1.5);chM.color.set(big?0xff8a5c:0xffd23f);for(const c of chev){c.visible=!!dir;c.position.x=ax*.5;c.rotation.set(-PI/2,0,ax>0?0:PI);c.scale.y=(big?1.35:1)*(1+flash*.3)}
  /* ผลไม้บนโต๊ะ */
  for(const i of[0,1]){const q=targets[i],f=s.f?.[i],hv=hover[i];if(!f||f.k===undefined){q.g.visible=hv.visible=false;continue}if(q.id!==f.id){q.id=f.id;q.s=0;q.x=f.x;q.z=f.z;q.k=f.k;q.d.geometry=discG[f.k];setG(hover[i],wholeG[f.k]);q.l.geometry=labG[f.w>1?1:0]}
    q.s=f.on?Math.min(1,q.s+dt*3.4):0;q.g.visible=q.s>0;q.x+=(f.x-q.x)*k;const e=q.s<1?1-Math.pow(1-q.s,3)*Math.cos(q.s*7):1;q.g.position.set(q.x,H+.0045,q.z);q.g.scale.setScalar(Math.max(.001,f.r*1.06*e*(1+Math.sin(T*(f.w>1?7:4))*(f.w>1?.06:.03))));q.d.rotation.z=(q.x-f.dx)*-4+(f.w>1?T*.7:0);q.m.opacity=G.two||!i?1:.62;hv.visible=q.g.visible&&(G.two||!i);hv.position.set(q.x,H+.19+Math.sin(T*3.4+i)*.018,q.z);hv.rotation.set(.18,T*1.5,(q.x-f.x)*1.6);hv.scale.setScalar(Math.max(.001,(f.w>1?.1:.082)*e));if((s.near?.[i]||0)!==nearId[i]){nearId[i]=s.near[i];nearT[i]=0}if(nearT[i]<.7){nearT[i]+=dt;const w=1-nearT[i]/.7;hv.rotation.z+=Math.sin(nearT[i]*34)*.7*w;hv.position.y+=Math.abs(Math.sin(nearT[i]*17))*.07*w}
    const p=s.pop[i],y=fly[i];if(p&&p.id!==y.id){y.id=p.id;y.t=0;y.k=p.k;y.x=p.x;y.z=p.z;setG(y.m,wholeG[p.k]);y.m.visible=true;for(const b of boats)b.hop=1}
    if(y.t<9){y.t+=dt*1.6;const u=Math.min(1,y.t),S=i?-1:1,o=1-(1-u)*(1-u);y.m.position.set(lerp(y.x,S*BX,o),lerp(H,.4,u)+Math.sin(u*PI)*.62,lerp(y.z,-S*BZ,u*u*.6+u*.4));y.m.rotation.set(u*7,u*5,0);y.m.scale.setScalar(y.k===GOLD?lerp(.1,.17,u):lerp(.08,.13,u));if(u>=1){y.t=9;y.m.visible=false;lay(i,y.k);if(G.mode!=='menu')G.snd.tone(240,130,.08,.2,'triangle')}}
    }
  /* เรือกับแม่ค้า */
  for(const b of boats){const c=Math.cos(b.ph+T*.11)*.9;b.hop=Math.max(0,b.hop-dt*.8);b.g.position.set(b.x+Math.sin(b.ph+T*.17)*.22,WY-.07-bend(b.z+c)+Math.sin(T*1.5+b.ph)*.025,b.z+c);b.g.rotation.set(Math.sin(T*1.2+b.ph)*.02,b.ry+Math.sin(T*.13+b.ph)*.07,Math.sin(T*1.4+b.ph)*.03+tilt*.4);b.s.position.y=.17+Math.abs(Math.sin(b.hop*PI*4))*.16*Math.min(1,b.hop*2);b.a.rotation.set(b.hop?-.2:-.9+Math.sin(T*1.3+b.ph)*.12,0,b.hop?-.35+Math.sin(T*16)*.5:-.35)}
  for(let i=0;i<6;i++){const u=(T*.28+i/6)%1;dummy.position.set(Math.sin(u*5+i)*.1+u*.16,u*1.15,Math.cos(i*2.1)*.09);dummy.scale.setScalar(.35+u*1.25-Math.max(0,u-.72)*4.6);dummy.updateMatrix();steam.setMatrixAt(i,dummy.matrix)}steam.instanceMatrix.needsUpdate=true;
  /* เป็ดว่ายรอบแพ */ for(const d of ducks){const u=T*.0085-d.u+.8;lap(u,lp);lap(u+.004,lq);d.m.position.set(lp.x,WY-.02+Math.sin(T*2.6+d.u*60)*.02,lp.y);d.m.rotation.set(0,Math.atan2(lq.x-lp.x,lq.y-lp.y),Math.sin(T*3+d.u*40)*.06)}
  /* เรือหางยาว */ if((s.boat||0)!==seenBoat){seenBoat=s.boat||0;if(seenBoat){run=0;runS=seenBoat%2?1:-1}}if(run<1){run+=dt/3.1;const u=run,z=lerp(-38,36,u),X=q=>runS*6.35*(1-Math.pow(Math.abs(q)/40,3)),x=X(z),x2=X(z+.5);tail.visible=run<1;tail.position.set(x,WY-.1-bend(z)+Math.sin(T*13)*.03,z);tail.rotation.set(-Math.sign(-z)*Math.max(0,Math.abs(z)-5)*.006-.05,Math.atan2(x2-x,.5),-runS*.08)}
  /* น้ำกระเซ็นตอนแพพลิกข้าง */ if((s.slap||0)!==seenSlap){seenSlap=s.slap||0;if(seenSlap&&!calm){spT=0;spX=dir;splash.visible=true;for(const p of sp){p.y=0;p.vy=p.v*(big?1.35:1)}}}if(spT<1.1){spT+=dt;for(let i=0;i<NS;i++){const p=sp[i];p.vy-=7*dt;p.y+=p.vy*dt;dummy.position.set(spX*(3.1+spT*.35),WY+p.y,p.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(p.y>-.1?1+((i*5)%4)*.35:.001);dummy.updateMatrix();splash.setMatrixAt(i,dummy.matrix)}splash.instanceMatrix.needsUpdate=true;if(spT>=1.1)splash.visible=false}
}}}};
