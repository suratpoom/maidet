/* เวทีมวย: แต้มคือหมัด
   หมัดเดียวใช้ร่วมกันทั้งสองฝั่ง ยิ่งโต้นานยิ่งแรง ใครได้แต้มคนนั้นได้ต่อย
   ชนะติดกันมีตัวคูณ แต่ถ้าโดนสวน อีกฝั่งได้ใช้ตัวคูณนั้นแทน */
const HP=100,LOW=30,FULL=7;                         /* โต้ครบ 7 ครั้ง นวมพองเต็มที่ */
const X=n=>n<2?1:n<3?1.3:n<4?1.6:2;                  /* ตัวคูณคอมโบ */
const power=r=>4+Math.min(r||0,FULL);                /* แรงหมัดตอนนี้ 4..11 */
const jab=S=>Math.round(power(S.r)*X(S.n||0));
const FALL=.76;                                      /* วินาทีที่คนโดนน็อกตกถึงพื้น */
const SUN=0xfff0d6,SKY=0xc6ccff,SUNI=2.45,HEMI=1.2;

const bell=(G,n=1,gap=.24)=>{for(let i=0;i<n;i++)G.later(.02+i*gap,()=>{const s=G.snd;G.s.bl=G.t;s.tone(1240,1225,1.1,.34,'triangle');s.tone(2010,1990,.7,.16);s.tone(3350,3320,.35,.09);s.noise(5200,3,.04,.2)})};
const say=G=>G.hint('แรงหมัด '+jab(G.s)+(G.s.n>1?' คอมโบ ×'+X(G.s.n):G.s.r>=FULL?' เต็มแล้ว':''));
/* คนโดนน็อกนอนอยู่ ต้องพยุงให้ลุกก่อนเริ่มเกมใหม่หรือเปลี่ยนด่าน */
const stand=men=>{for(const m of men||[])m.g.matrixAutoUpdate=true};

export default {
id:'ring', name:'เวทีมวย', bg:'#150f33',
light:{sun:SUN,sunI:SUNI,pos:[-1.7,8.6,2.5],sky:SKY,ground:0x5b3d7c,hemi:HEMI},
fog:{color:'#1c1346',near:8,far:21},
table:{top:'#d02f38',line:'#fff8ea',side:0x1c1f4a,leg:0x2a2c56,net:'rgba(255,244,224,.8)',tape:'#ffffff',
  paint(c,w,h){c.fillStyle='#27329c';c.fillRect(0,0,w,h/2)}},
ball:0xffffff,
rule:{
  title:'ชกให้น็อก',
  text:'ได้แต้มคือได้ต่อย ยิ่งโต้นานหมัดยิ่งหนัก ปิดด้วยลูกตบหรือตีจนรับไม่ทัน แรงคูณสอง',
  mission:{text:'ปล่อยหมัดแรง 20 ขึ้นไปให้ครบ 2 หมัด',done:G=>(G.s.big?.[0]||0)>=2},
  hp:HP,
  bot:{k:.2,v:2.3,rc:.33,tf:.85},
  start(G){const S=G.s;stand(G.men);Object.assign(S,{r:0,n:0,o:-1,rd:0,sm:[false,false],su:[false,false],big:[0,0],low:[false,false],fx:null,bl:-9,pu:0,bt:0,bi:0,hb:0,th:0,ch:[0,0],tint:G.hemi.color.clone(),v:0});
    G.sun.color.setHex(SUN);G.sun.intensity=SUNI;G.hemi.color.setHex(SKY);G.hemi.intensity=HEMI;
    if(G.mode!=='menu'){bell(G);G.later(.1,()=>G.snd.crowd(true))}},
  point(G){const S=G.s;S.r=0;S.sm[0]=S.sm[1]=S.su[0]=S.su[1]=false;S.rd++;S.bt=0;S.bi=0;S.v++;if(G.mode==='menu')return;say(G);
    if(S.n>1){G.msg(S.o,'คอมโบ ×'+X(S.n),1);G.msg(1-S.o,'สวนได้แรง ×'+X(S.n),1);G.snd.tone(520,780,.12,.14,'triangle');G.snd.tone(780,1170,.2,.12,'triangle',.12)}
    /* ฮึดสู้: พลังเหลือน้อยครั้งแรก ได้ท่าไม้ตายฟรีหนึ่งครั้ง ฝั่งละครั้งต่อเกม (ออนไลน์ไม่มีท่าไม้ตาย) */
    for(const i of[0,1])if(!G.online&&G.score[i]<=LOW&&!S.low[i]){S.low[i]=true;G.msg(i,'ฮึดสู้!',.9);G.msg(1-i,'เขาฮึดแล้ว!',1.2);G.snd.tone(196,392,.3,.2,'sawtooth');G.snd.tone(294,588,.42,.16,'triangle',.14);G.later(.85,()=>{G.meter(i,1);G.snd.crowd(true)})}},
  hit(G,e){const S=G.s,was=S.r;S.r=G.rally;S.su[e.side]=!!e.sup;S.sm[e.side]=e.type==='smash'||!!e.sup;S.pu=1;S.v++;if(G.mode==='menu')return;
    const f=330*Math.pow(2,Math.min(S.r,FULL)/9);if(was<FULL)G.snd.tone(f,f*1.25,.09,.08,'triangle');if(was<FULL&&S.r>=FULL)G.snd.tone(520,1560,.26,.13,'triangle');say(G)},
  /* โหมดกล้องอ่านชนิดลูกแก้ได้หลังลูกออกจากไม้ ตอนลูกตกโต๊ะจึงรู้แน่ว่าเป็นลูกตบไหม */
  bounce(G,e){if(e.good&&G.type)G.s.sm[e.by]=G.s.su[e.by]||G.type==='smash'},
  score(G,e){const S=G.s,l=1-e.w,m=X(S.n),d=Math.round(power(S.r)*m*(e.ace||S.sm[e.w]?2:1));
    S.hit={w:e.w,l,d,steal:m>1&&S.o!==e.w,txt:e.by===l?e.txt:''};if(S.o===e.w)S.n++;else{S.o=e.w;S.n=1}if(d>=20)S.big[e.w]++;return d},
  /* ลำดับ: เห็นนวมต่อยก่อน แล้วค่อยขึ้นชื่อหมัดกับความแรง คนเสียได้อ่านก่อนว่าพลาดเพราะอะไร */
  end(G,e){const S=G.s,{w,l,d,steal,txt}=S.hit,ko=G.score[l]<=0,s=G.snd;S.fx={t:G.t,w,l,d,ko,done:false,x:null,z:0};S.v++;S.ch[w]=ko?3:d>19?1.6:.9;G.hint('');
    const nm=steal?'หมัดสวน':d>=30?'อัปเปอร์คัต':d>=20?'ฮุกเต็มแรง':d>=10?'หมัดตรง':'แย็บเบา ๆ';
    G.msg(w,' ',.1);if(!txt)G.msg(l,' ',.1);
    if(ko)G.later(.32,()=>{G.msg(w,'น็อก!',1.8);G.msg(l,'โดนน็อก',1.8)});
    else{G.later(.3,()=>G.msg(w,nm+' '+d,1.05));G.later(txt?.72:.3,()=>G.msg(l,'โดน'+nm+' '+d,1));G.later(1.2,()=>G.meter(l,Math.min(.24,d*.009)))}
    s.noise(500,.8,.16,.12+d*.004,'bandpass');s.tone(240,560,.16,.12,'triangle');
    G.later(.15,()=>{const z=Math.min(1,d/32);s.tone(170,46,.16+z*.16,.45+z*.4);s.noise(800+z*500,.7,.07+z*.09,.25+z*.4);s.tone(420,150,.22,.06+z*.1,'triangle');G.shake(.5+z*1.1)});
    /* น็อก: ลอยขึ้น ร่วงลงผืนผ้าใบดังตึง แล้วระฆังรัว */
    if(ko){G.later(.17,()=>s.tone(300,1150,.34,.16,'triangle'));G.later(.3,()=>s.crowd(true));G.later(FALL,()=>{s.tone(120,34,.34,.9);s.noise(260,.7,.2,.6,'lowpass');G.shake(2)});G.later(.8,()=>bell(G,4,.15))}},
  tick(G,dt){const S=G.s,p=G.phase;if(!S.tint)return;S.pu=Math.max(0,S.pu-dt*5);if(G.mode==='menu')return;
    /* กลองมวย: ยิ่งโต้นานยิ่งรัว */
    if(p==='rally'){S.bt-=dt;if(S.bt<=0){const u=Math.min(1,S.r/14),i=S.bi++%8,s=G.snd;S.bt+=.33-.16*u;const g=.75+u*.5;
        if(i===0||i===3||i===6)s.tone(150,88,.12,.17*g);else if(i%2)s.tone(330,250,.05,.055*g,'triangle');else s.tone(215,150,.08,.1*g);if(i%4===2)s.noise(7200,7,.05,.05*g)}}
    /* พลังใกล้หมด: หัวใจเต้น ไฟทั้งเวทีวูบเป็นสีมุมคนที่กำลังแย่ */
    const a=G.score[0],b=G.score[1],lo=Math.min(a,b),on=lo<=LOW&&lo>0&&p!=='last';
    if(on){S.hb-=dt;if(S.hb<=0){const u=1-lo/LOW;S.hb+=1.0-.42*u;S.th=1;G.snd.tone(74,46,.13,.5+.2*u);G.snd.tone(64,40,.15,.36+.2*u,'sine',.17)}}
    S.th=Math.max(0,S.th-dt*2.2);const k=G.won!=null&&p==='last'?0:on?(G.calm?.45:.3+.6*S.th):0;S.mix=(S.mix||0)+(k-(S.mix||0))*Math.min(1,dt*14);
    S.tint.setHex(a<=b?0xff3b46:0x3f7bff);G.hemi.color.setHex(SKY).lerp(S.tint,S.mix);G.sun.color.setHex(SUN).lerp(S.tint,S.mix*.42);S.dim=on?1:0}
},

build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,lathe,limb,add,lerp,clamp}=K,root=K.root,o={cast:true,ink:true},PI=Math.PI;
const RED=0xe2323c,BLUE=0x2b5be0,CREAM=0xfff3df,GOLD=0xffc23a,NAVY=0x262a58,FL=-1.15;
let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
const mat={red:toon(RED),blue:toon(BLUE),cream:toon(CREAM),gold:toon(GOLD),navy:toon(NAVY),steel:toon(0xb9c3dc)},team=[mat.red,mat.blue];
const T=(g,x,y,z)=>g.translate(x,y,z),cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
const font=(c,s)=>{c.font='800 italic '+s+'px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle'};
const retext=[];

/* ---------- ฟ้ามืดเหนือสนาม กับอัฒจันทร์ชั้นบนที่วาดไว้ ---------- */
add(root,new THREE.SphereGeometry(42,32,20),flat(0xffffff,{side:THREE.BackSide,depthWrite:false,fog:false,map:cvs(64,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,'#0d0926'],[.38,'#1a1240'],[.5,'#33205f'],[.56,'#1c1444'],[1,'#120c2c']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h)})}));
{const t=cvs(2048,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#160f38');g.addColorStop(.42,'#3b2570');g.addColorStop(1,'#241850');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let q=0;q<4;q++){const y=250+q*74,k=[ '#4a3184','#412a78','#38246c','#2f1e5e'][q],n=46;for(let i=0;i<n;i++){const x=(i+(q%2)*.5)/n*w+(r()-.5)*10,s=15+r()*4,yy=y+(r()-.5)*12;c.fillStyle=k;c.beginPath();c.arc(x,yy,s,0,7);c.fill();c.beginPath();c.ellipse(x,yy+50,s*1.55,40,0,0,7);c.fill();if(r()<.3){c.lineWidth=11;c.strokeStyle=k;c.lineCap='round';c.beginPath();c.moveTo(x-18,yy+30);c.lineTo(x-26,yy-26);c.moveTo(x+18,yy+30);c.lineTo(x+26,yy-26);c.stroke()}}
      c.fillStyle='#1d1446';c.fillRect(0,y+48,w,9)}});t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;
  add(root,new THREE.CylinderGeometry(13.6,13.6,5.2,40,1,true),flat(0xffffff,{map:t,side:THREE.BackSide,fog:false}),{at:[0,3.3,0]})}
add(root,new THREE.CircleGeometry(15,40),flat(0x1b1340),{rot:[-PI/2,0,0],at:[0,FL-.01,0]});

/* ---------- อัฒจันทร์กับคนดู: ซ้ายกองเชียร์แดง ขวากองเชียร์น้ำเงิน ---------- */
const loop=(a,b,q)=>{const p=[];for(let k=0;k<4;k++)for(let i=0;i<=7;i++){const t=(k+i/7)*PI/2,cx=(k===0||k===3?1:-1)*(a-q),cz=(k<2?1:-1)*(b-q);p.push([cx+Math.cos(t)*q,cz+Math.sin(t)*q,Math.cos(t),Math.sin(t)])}p.push(p[0]);return p};
const dim=i=>[5.35+i*.82,5.75+i*.82,2.2+i*.82],yOf=i=>FL+i*.5,ROWS=5;
{const P=[],N=[],U=[];const quad=(a,b,c,d,n)=>{for(const v of[a,b,c,a,c,d]){P.push(...v);N.push(...n(v));U.push(0,0)}};
  for(let i=0;i<=ROWS;i++){const [a,b,q]=dim(i),A=loop(a-.42,b-.42,q-.42),B=loop(a+.42,b+.42,q+.42),y=yOf(i),y0=i?yOf(i-1):FL;for(let k=0;k<A.length-1;k++){const a0=A[k],a1=A[k+1],b0=B[k],b1=B[k+1];if(i)quad([a0[0],y0,a0[1]],[a0[0],y,a0[1]],[a1[0],y,a1[1]],[a1[0],y0,a1[1]],()=>[-a0[2],0,-a0[3]]);quad([a0[0],y,a0[1]],[b0[0],y,b0[1]],[b1[0],y,b1[1]],[a1[0],y,a1[1]],()=>[0,1,0])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));add(root,g,toon(0x3a2a6e,{side:THREE.DoubleSide}))}
const paint=list=>{const P=[],N=[],C=[];for(let [g,f] of list){if(g.index)g=g.toNonIndexed();const p=g.attributes.position.array;P.push(...p);N.push(...g.attributes.normal.array);for(let i=0;i<p.length;i+=9){const y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,c=typeof f==='function'?f(y,z):f;for(let j=0;j<3;j++)C.push(...c)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g};
const W1=[1,1,1],DK=[.05,.035,.06],hy=.99;
const headG=paint([[T(new THREE.SphereGeometry(.185,7,5),0,hy,0),(y,z)=>y>hy+.075||z<-.05&&y>hy-.05?DK:W1],[T(new THREE.CircleGeometry(.026,4),-.066,hy+.02,.176),DK],[T(new THREE.CircleGeometry(.026,4),.066,hy+.02,.176),DK],[T(new THREE.CircleGeometry(.062,5,PI,PI),0,hy-.03,.18),[.3,.03,.05]]]);
const trunk=()=>new THREE.LatheGeometry([[.2,0],[.27,.3],[.21,.7],[0,.84]].map(a=>new THREE.Vector2(...a)),7);
const arm=(x,up)=>{const g=new THREE.CylinderGeometry(.055,.07,.5,5,1,true);g.translate(0,.25,0);g.rotateX(up?.12:1.2);g.rotateZ(up?-x*.42:-x*.1);return T(g,x*.22,.62,0)};
const bodyG=[paint([[trunk(),W1],[arm(-1,1),W1],[arm(1,1),W1]]),paint([[trunk(),W1],[arm(-1,0),W1],[arm(1,0),W1]])];
const crowd=[0,1,2,3].map(()=>{const g=new THREE.Group();root.add(g);return{g,m:[],c:[],h:[]}}),seats=[];
{const M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),night=new THREE.Color(0x2a1c5c),shirts=[[0xe8323c,0xd42a4c,0xff6b4a,0xf04a3c,0xffb63e,0xf5e4d2],[0x2f62e8,0x2a8fe0,0x4a55dc,0x3a7cf0,0x54cdea,0xf5e4d2]],skins=[0xffc99c,0xe8a574,0xc98254,0xf7b98a];
  for(let i=0;i<ROWS;i++){const [a,b,rd]=dim(i),L=loop(a,b,rd);let len=0;const seg=[];for(let k=0;k<L.length-1;k++){const d=Math.hypot(L[k+1][0]-L[k][0],L[k+1][1]-L[k][1]);seg.push(d);len+=d}
    const n=Math.round(len/.76);let k=0,acc=0;for(let j=0;j<n;j++){const s=(j+(i%2)*.5+(r()-.5)*.24)/n*len;while(k<seg.length-1&&acc+seg[k]<s){acc+=seg[k];k++}const u=clamp((s-acc)/(seg[k]||1),0,1),x=lerp(L[k][0],L[k+1][0],u),z=lerp(L[k][1],L[k+1][1],u),nx=lerp(L[k][2],L[k+1][2],u),nz=lerp(L[k][3],L[k+1][3],u);
      const tm=x+(r()-.5)*1.1<0?0:1,c=crowd[tm*2+(r()<.5?0:1)],sc=.94+r()*.16;q.setFromAxisAngle(up,Math.atan2(-nx,-nz)+(r()-.5)*.3);M.compose(new THREE.Vector3(x,yOf(i),z),q,new THREE.Vector3(sc,sc,sc));c.m.push(M.clone());
      const f=.24+i*.1,w=r();c.c.push(new THREE.Color(shirts[tm][w<.86?(w*4.6|0):w<.92?4:5]).lerp(night,f));c.h.push(new THREE.Color(skins[r()*4|0]).lerp(night,f));if(i>0&&Math.abs(x)>.6)seats.push([x,yOf(i)+1.15,z])}}
  crowd.forEach((c,i)=>{const mb=toon(0xffffff,{vertexColors:true}),b=new THREE.InstancedMesh(bodyG[i%2],mb,c.m.length),h=new THREE.InstancedMesh(headG,mb,c.m.length);c.m.forEach((m,j)=>{b.setMatrixAt(j,m);h.setMatrixAt(j,m);b.setColorAt(j,c.c[j]);h.setColorAt(j,c.h[j])});c.g.add(b,h)})}
/* ป้ายเชียร์ */
{const words=['สู้ ๆ','ตบเลย','เก่งมาก','ฮุก ฮุก'],t=cvs(1024,512,(c)=>{const f=()=>{words.forEach((s,i)=>{const x=i%2*512,y=(i>>1)*256;c.fillStyle='#1b1a3c';c.fillRect(x,y,512,256);c.fillStyle=['#fff3df','#ffc23a','#fff3df','#ffc23a'][i];c.fillRect(x+12,y+12,488,232);c.fillStyle=['#d02f38','#1b1a3c','#2b4fd0','#1b1a3c'][i];font(c,150);c.fillText(s,x+256,y+140)})};f();retext.push([()=>t,f])});
  const sign=(x,y,z,w,i,ry,rz)=>{const g=new THREE.PlaneGeometry(w,w/2),u=g.attributes.uv;for(let k=0;k<4;k++)u.setXY(k,(u.getX(k)+i%2)/2,(u.getY(k)+(i<2?1:0))/2);g.rotateZ(rz);g.rotateY(ry);return T(g,x,y,z)};
  const m=flat(0xe9ddf2,{map:t});[[[-4.5,1.86,-7.62,1.15,0,.35,.07],[-7.5,1.5,-1.6,1.1,1,1.3,-.06],[-4.9,1.9,7.4,1.1,2,PI-.35,.05]],[[4.5,1.86,7.62,1.15,2,PI+.35,.07],[7.5,1.5,1.6,1.1,3,-PI/2-.27,-.06],[4.9,1.9,-7.4,1.1,1,-.35,.05]]].forEach((l,i)=>add(crowd[i*2].g,merge(l.map(a=>sign(...a))),m))}

/* ---------- ไฟสนาม ---------- */
const beamT=cvs(32,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),beam=(c,k)=>flat(c,{map:beamT,transparent:true,opacity:k,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
const cones=[-1,1].map(s=>{const m=add(root,merge([-1,1].map(x=>T(cyl(.24,1.15,4.3,22).toNonIndexed(),x*2.75,2.16,s*3.15))),beam(0xffe9b8,.2));return m});
for(const c of cones)c.renderOrder=2;const warm=new THREE.Color(0xffe9b8);let red=0;
const sweeps=[];{const g=new THREE.CylinderGeometry(.1,1.0,9,18,1,true);g.translate(0,-4.5,0);const mr=beam(0xff4a58,.3),mb=beam(0x4b86ff,.3);for(const s of[-1,1])for(const x of[-1,1]){const m=add(root,g,x<0?mr:mb,{at:[x*7.6,6.4,s*9.4]});m.renderOrder=2;sweeps.push({m,x,s})}}
{const tr=[],sh=[],dc=[];for(const z of[-3.15,3.15])tr.push(T(new THREE.BoxGeometry(7.4,.12,.12),0,4.72,z),T(new THREE.BoxGeometry(7.4,.06,.06),0,5.0,z));for(const x of[-2.75,2.75])tr.push(T(new THREE.BoxGeometry(.12,.12,6.4),x,4.72,0),T(new THREE.BoxGeometry(.06,.06,6.4),x,5.0,0));
  for(const x of[-2.75,0,2.75])for(const z of[-3.15,3.15]){sh.push(T(lathe([[.05,.5],[.12,.44],[.2,.3],[.46,.06],[.46,0]],18),x,4.16,z));const d=new THREE.CircleGeometry(.43,20);d.rotateX(PI/2);dc.push(T(d,x,4.18,z))}
  add(root,merge(tr),mat.navy);add(root,merge(sh),toon(RED,{side:THREE.DoubleSide}),{ink:true});add(root,merge(dc),flat(0xfff6d8,{fog:false}))}
{ /* แผงสปอตไลต์หลังคนดู */
  const hs=[],ds=[],gl=[],xs=[-6.9,-5.5,-4.1,-2.7,2.7,4.1,5.5,6.9];for(const s of[-1,1]){hs.push(T(new THREE.BoxGeometry(5.4,.1,.1),-4.8,2.72,s*10.4),T(new THREE.BoxGeometry(5.4,.1,.1),4.8,2.72,s*10.4));for(const x of xs){const h=cyl(.36,.24,.3,18);h.rotateX(-s*PI/2);hs.push(T(h,x,3.0,s*10.35));const d=new THREE.CircleGeometry(.29,20),g=new THREE.PlaneGeometry(2.1,2.1);if(s>0){d.rotateY(PI);g.rotateY(PI)}ds.push(T(d,x,3.0,s*10.18));gl.push(T(g,x,3.0,s*10.1))}}
  add(root,merge(hs),mat.navy);add(root,merge(ds),flat(0xfffbe8,{fog:false}));
  const t=cvs(128,128,c=>{const g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(255,240,200,.9)');g.addColorStop(.25,'rgba(255,214,140,.38)');g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});add(root,merge(gl),flat(0xffffff,{map:t,transparent:true,opacity:.44,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})).renderOrder=2}
/* ควันลอย */
const haze=(()=>{const t=cvs(1024,256,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<26;i++){const x=r()*w,y=h*(.35+r()*.4),s=60+r()*90;for(const q of[-w,0,w]){const g=c.createRadialGradient(x+q,y,4,x+q,y,s);g.addColorStop(0,'rgba(190,170,255,.3)');g.addColorStop(1,'rgba(190,170,255,0)');c.fillStyle=g;c.fillRect(x+q-s,y-s,s*2,s*2)}}});t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;const m=add(root,new THREE.CylinderGeometry(9.7,9.7,3.4,36,1,true),flat(0xffffff,{map:t,transparent:true,opacity:.42,depthWrite:false,side:THREE.BackSide,fog:false}),{at:[0,2.1,0]});m.renderOrder=1;return m})();

/* ---------- เวที ---------- */
const RX=3.75,RZ=4.15,EX=RX+.5,EZ=RZ+.5;
const mat0=add(root,new THREE.PlaneGeometry(EX*2,EZ*2),toon(0xffffff,{map:cvs(1024,1120,(c,w,h)=>{const px=w/(EX*2),bx=.5*px;c.fillStyle='#2c6fd6';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,120,w/2,h/2,h*.62);g.addColorStop(0,'#63a6f5');g.addColorStop(.45,'#3f86e6');g.addColorStop(1,'#1f55b8');c.fillStyle=g;c.fillRect(0,0,w,h);
  const star=(x,y,R1,k)=>{c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?R1*k:R1;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
  c.strokeStyle='rgba(255,248,234,.34)';c.lineWidth=11;c.beginPath();c.arc(w/2,h/2,2.55*px,0,7);c.stroke();c.fillStyle='rgba(255,248,234,.2)';for(const s of[-1,1]){star(w/2+s*1.78*px,h/2,.5*px,.45);c.fill()}
  const tri=(x,y,sx,sy,col)=>{const q=1.35*px;c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x+sx*q,y);c.lineTo(x,y+sy*q);c.fill()};tri(bx,h-bx,1,-1,'#e2323c');tri(w-bx,bx,-1,1,'#2038a4');tri(bx,bx,1,1,'#8fbdf6');tri(w-bx,h-bx,-1,-1,'#8fbdf6');
  c.strokeStyle='#fff3df';c.lineWidth=13;c.strokeRect(bx,bx,w-2*bx,h-2*bx);c.fillStyle='#173f92';c.fillRect(0,0,w,bx-7);c.fillRect(0,h-bx+7,w,bx);c.fillRect(0,0,bx-7,h);c.fillRect(w-bx+7,0,bx,h)})}),{rot:[-PI/2,0,0],recv:true});
{const t=cvs(1024,128,(c,w,h)=>{const f=()=>{c.fillStyle='#d02f38';c.fillRect(0,0,w,h);c.fillStyle='#fff3df';c.fillRect(0,h*.8,w,9);c.fillRect(0,h*.88,w,h);c.fillStyle='#27329c';c.fillRect(0,h*.88,w,h);font(c,74);c.fillStyle='#fff3df';c.fillText('ศึกปิงปองน็อกเอาต์',w/2,h*.44);c.fillStyle='#ffc23a';for(const x of[70,150,874,954]){c.beginPath();c.arc(x,h*.4,17,0,7);c.fill()}};f();retext.push([()=>t,f])});const side=(w,x,z,ry)=>{const g=new THREE.PlaneGeometry(w,1.12);g.rotateY(ry);return T(g,x,FL/2-.02,z)};
  add(root,merge([side(EX*2,0,EZ,0),side(EX*2,0,-EZ,PI),side(EZ*2,EX,0,PI/2),side(EZ*2,-EX,0,-PI/2)]),toon(0xffffff,{map:t}));
  add(root,merge([[EX*2+.1,.1,0,EZ],[EX*2+.1,.1,0,-EZ],[.1,EZ*2+.1,EX,0],[.1,EZ*2+.1,-EX,0]].map(a=>T(new THREE.BoxGeometry(a[0],.09,a[1]),a[2],-.046,a[3]))),mat.gold,{ink:INKF})}
{const at=[[-RX,RZ,'red'],[RX,-RZ,'blue'],[-RX,-RZ,'cream'],[RX,RZ,'cream']];
  for(const k of['red','blue','cream'])add(root,merge(at.filter(a=>a[2]===k).map(a=>T(rbox(.36,.98,.36,.09,3),a[0]-Math.sign(a[0])*.05,.86,a[1]-Math.sign(a[1])*.05))),mat[k],o);
  add(root,merge(at.map(a=>T(cyl(.085,.1,1.62,12),a[0],.81,a[1]))),mat.steel,o);add(root,merge(at.map(a=>T(new THREE.SphereGeometry(.13,14,10),a[0],1.66,a[1]))),mat.gold,o);
  const rope=(y,m,tie)=>{const l=[];for(const s of[-1,1]){const a=cyl(.03,.03,RX*2,7);a.rotateZ(PI/2);l.push(T(a,0,y,s*RZ));const b=cyl(.03,.03,RZ*2,7);b.rotateX(PI/2);l.push(T(b,s*RX,y,0));if(tie)for(const q of[-1,1]){l.push(T(new THREE.BoxGeometry(.05,.78,.05),q*1.5,.85,s*RZ),T(new THREE.BoxGeometry(.05,.78,.05),s*RX,.85,q*1.6))}}add(root,merge(l),m,{ink:INKF})};
  rope(1.22,mat.red);rope(.86,mat.cream,true);rope(.5,mat.blue)}

/* ---------- ของสองฝั่ง ฝั่งละชุด หมุนกลับหน้าให้ผู้เล่นแต่ละคนเห็นเหมือนกัน ---------- */
const numT=cvs(256,256,()=>{}),scrT=cvs(512,300,()=>{});
const drawNum=(n,hot)=>{const c=numT.image.getContext('2d');c.fillStyle='#fff3df';c.fillRect(0,0,256,256);font(c,n>9?168:190);c.lineJoin='round';c.fillStyle=hot?'#d02f38':'#1b1a3c';c.fillText(n,122,142);numT.needsUpdate=true};
const drawScr=(rd,a,b)=>{const c=scrT.image.getContext('2d');c.fillStyle='#1b1546';c.fillRect(0,0,512,300);font(c,118);c.fillStyle='#ffc23a';c.fillText('ยกที่ '+rd,248,80);[[a,'#ff4450',158],[b,'#4a82ff',226]].forEach(([v,k,y])=>{c.fillStyle='#0e0a2a';c.fillRect(28,y,456,52);c.fillStyle='#3a2f78';c.fillRect(36,y+8,440,36);c.fillStyle=k;c.fillRect(36,y+8,440*clamp(v/HP,0,1),36);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(36,y+8,440*clamp(v/HP,0,1),11)});scrT.needsUpdate=true};
drawNum(4,false);drawScr(1,HP,HP);
class Coil extends THREE.Curve{getPoint(t,v=new THREE.Vector3()){const a=t*PI*2*6;return v.set(Math.cos(a)*.105,Math.sin(a)*.105,t)}}
const springG=new THREE.TubeGeometry(new Coil(),84,.024,5),fistG=rbox(.5,.45,.52,.21,6),thumbG=(()=>{const g=limb(.092,.08,.17);g.rotateX(PI/2-.18);return T(g,0,.235,.02)})(),cuffG=(()=>{const g=lathe([[0,-.12],[.19,-.12],[.215,-.09],[.185,.12],[0,.12]],18);g.rotateX(PI/2);return T(g,0,0,-.33)})();
const boxG=rbox(.36,.4,.22,.06,3),standG=merge([T(lathe([[0,0],[.34,0],[.34,.07],[.2,.13],[.1,.2],[.1,1.12],[0,1.12]],18),0,0,0)]);
const bellG=lathe([[0,-.5],[.29,-.5],[.29,-.45],[.2,-.35],[.17,-.2],[.13,-.04],[.08,.02],[0,.02]],22),frameG=merge([T(rbox(.1,1.9,.1,.03,2),-.44,.86,0),T(rbox(.1,1.9,.1,.03,2),.44,.86,0),T(rbox(1.14,.13,.15,.05,2),0,1.82,0)]);
const clapG=merge([T(cyl(.018,.018,.42,6),0,-.26,0),T(new THREE.SphereGeometry(.075,10,8),0,-.55,0)]);
const seatG=T(cyl(.27,.25,.1,20),0,.5,0),legG=merge([0,1,2].map(i=>{const g=cyl(.03,.03,.52,8);g.rotateZ(.2);g.translate(.2,.24,0);return g.rotateY(i*PI*2/3+.4)})),pailG=merge([T(cyl(.17,.13,.28,16),.52,.14,.12)]);
const scrBox=rbox(2.42,1.5,.16,.06,3),scrLeg=merge([-.8,.8].map(x=>T(cyl(.06,.06,3.1,8),x,-2.2,-.02))),bulbG=(()=>{const l=[];for(let i=0;i<11;i++)for(const s of[-1,1])l.push(T(new THREE.SphereGeometry(.036,6,5),-1.12+i*.224,s*.685,.09));for(let i=1;i<6;i++)for(const s of[-1,1])l.push(T(new THREE.SphereGeometry(.036,6,5),s*1.14,-.685+i*.228,.09));return merge(l)})();
const sides=[0,1].map(i=>{const g=new THREE.Group();g.rotation.y=i*PI;root.add(g);
  /* เครื่องต่อย: นวมสปริงของฝั่ง i ตั้งข้างหัวคู่แข่ง ยิ่งโต้ยิ่งพอง */
  const mc=new THREE.Group();mc.position.set(-2.58,0,-3.15);mc.userData.play=true;g.add(mc);const gm=toon(i?BLUE:RED);gm.emissive=new THREE.Color(i?0x3aa0ff:0xff8a2a);gm.emissiveIntensity=0;
  add(mc,standG,mat.navy,o);const bd=new THREE.CylinderGeometry(.27,.27,.07,26);bd.rotateX(PI/2);add(mc,bd,mat.gold,{...o,at:[.0,.66,.14]});add(mc,new THREE.CircleGeometry(.23,26),flat(0xffffff,{map:numT}),{at:[0,.66,.179]});
  const arm=new THREE.Group();arm.position.set(0,1.32,0);mc.add(arm);add(arm,boxG,mat.gold,o);const sp=add(arm,springG,mat.steel,{ink:INKF}),gl=new THREE.Group();arm.add(gl);add(gl,fistG,gm,o);add(gl,thumbG,gm,o);add(gl,cuffG,mat.cream,o);
  /* ระฆัง */
  const bf=new THREE.Group();bf.position.set(1.95,0,-4.42);g.add(bf);add(bf,frameG,mat.cream,o);const bl=new THREE.Group();bl.position.set(0,1.76,0);bf.add(bl);add(bl,clapG,mat.navy,{ink:INKF});add(bl,bellG,mat.gold,o);
  /* เก้าอี้พักมุม */
  const st=new THREE.Group();st.position.set(2.95,0,-3.42);g.add(st);add(st,legG,mat.steel,o);add(st,seatG,team[1-i],o);add(st,pailG,mat.steel,o);
  /* ป้ายบอกยก */
  const sc=new THREE.Group();sc.position.set(2.79,2.42,-7.5);sc.rotation.set(.1,-.2,0);g.add(sc);add(sc,scrBox,mat.navy,{ink:true});add(sc,scrLeg,mat.navy);add(sc,new THREE.PlaneGeometry(2.16,1.27),flat(0xffffff,{map:scrT,fog:false}),{at:[0,0,.085]});add(sc,bulbG,flat(0xffd98a,{fog:false}));
  return{g,mc,arm,sp,gl,gm,bl,sc,ext:.5,yaw:0,sz:.8,i}});

/* ดาวหมุนเหนือหัวคนโดนหมัดหนัก */
const sg=new THREE.Group();sg.visible=false;root.add(sg);{const l=[];for(let i=0;i<5;i++){const s=new THREE.Shape();for(let k=0;k<10;k++){const a=k*PI/5+PI/2,q=k%2?.036:.08;k?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}const g=new THREE.ExtrudeGeometry(s,{depth:.03,bevelEnabled:false});g.translate(0,0,.27);g.rotateY(i*PI*2/5);l.push(g)}add(sg,merge(l),flat(0xffd23f),{ink:INKF})}
/* แฟลชจากกองเชียร์ */
const flT=cvs(64,64,c=>{c.translate(32,32);c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(0,0,20,0,7);c.fill();c.fillStyle='#fff';for(let i=0;i<2;i++){c.rotate(PI/2);c.beginPath();c.moveTo(-31,0);c.lineTo(0,-5);c.lineTo(31,0);c.lineTo(0,5);c.fill()}}),flash=[0,1,2,3,4,5].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));s.visible=false;root.add(s);return{s,t:i*.4}});

const back=x=>1-(1-x)*(1-x),jump=[0,0],C=new THREE.Vector3(),Q=new THREE.Quaternion(),Qy=new THREE.Quaternion(),ONE=new THREE.Vector3(1,1,1),ZZ=new THREE.Vector3(0,0,1),YY=new THREE.Vector3(0,1,0);let seen=-1,num=-1,frame=0,ft=0,asp=(globalThis.innerWidth||16)/(globalThis.innerHeight||9),crew=null;
mat0.onBeforeRender=(a,b,cam)=>{asp=cam.aspect||asp};   /* จอแคบแค่ไหน ใช้จัดของให้อยู่ในภาพ */
root.addEventListener('removed',()=>stand(crew));
return{update(t,dt,G){const S=G.s,menu=G.mode==='menu',calm=K.calm,men=crew=G.men,done=G.phase==='point'||G.phase==='last',slim=asp<.8&&!menu;ft+=dt;frame++;
  if(frame===50)for(const [q,f] of retext){f();q().needsUpdate=true}
  if(S.v!==undefined&&S.v!==seen){seen=S.v;const n=done&&S.fx?S.fx.d:jab(S);if(n!==num){num=n;drawNum(n,done||(S.r||0)>=FULL)}drawScr(Math.max(1,S.rd),menu?HP:G.score[0],menu?HP:G.score[1])}
  /* กองเชียร์ */
  const live=S.ch||jump,buzz=G.phase==='rally'?Math.min(1,(S.r||0)/12):0;for(let i=0;i<4;i++){const q=i>>1,k=calm?0:.045+buzz*.07+Math.min(1,live[q])*.24;crowd[i].g.position.y=Math.abs(Math.sin(ft*(live[q]>.05||buzz>.4?7.4:3.4)+i*1.7))*k}if(S.ch)for(const q of[0,1])S.ch[q]=Math.max(0,S.ch[q]-dt*.95);
  haze.rotation.y=ft*.018;cones[1].visible=!menu;for(const w of sweeps){const a=ft*.42*(calm?0:1)+w.s*1.3+w.x;w.m.rotation.set(-w.s*(.62+Math.sin(a*.8)*.16),0,-w.x*(.5+Math.sin(a)*.34))}
  /* พลังใกล้หมด: ลำแสงเปลี่ยนเป็นสีมุมคนที่แย่ */
  red+=((S.dim?1:0)-red)*Math.min(1,dt*3);for(const c of cones){c.material.color.copy(warm);if(S.tint)c.material.color.lerp(S.tint,red);c.material.opacity=.2+red*(.08+.14*(S.th||0))}
  /* นวมสปริง */
  const f=S.fx,a=f?t-f.t:9,c=done&&f?f.d:jab(S);
  for(const m of sides){m.mc.visible=!(menu&&m.i);/* เล่นคนเดียว: เครื่องฝั่งเราหลบออกนอกจอ */m.sc.visible=!slim;const mx=m.i&&!G.two?3.05:slim?1.72:2.58,s=m.i?-1:1,op=men[1-m.i],mine=f&&f.w===m.i&&a<.95,dx=op.x*s+mx,dz=op.z*s+3.15,d=Math.hypot(dx,dz),want=mine?.72+Math.min(.85,f.d/36):.72+Math.min(.95,c/32);
    m.sz+=(want-m.sz)*Math.min(1,dt*(mine?20:9));const hot=mine?.35:clamp((c-14)/22,0,1);m.gm.emissiveIntensity=hot*.75;
    const rest=.5+m.sz*.27,ty=slim?.5:1.2,aim=Math.atan2(dx,dz);let e=rest-(S.pu||0)*.07,q=1;
    if(mine){const far=d-.2-.2*m.sz;if(a<.06)e=lerp(rest,rest-.14,a/.06);else if(a<.15)e=lerp(rest-.14,far,back((a-.06)/.09));else if(a<.32){e=far;q=1-.3*Math.sin((a-.15)/.17*PI)}else{const u=clamp((a-.32)/.5,0,1);e=lerp(far,rest,back(u))+Math.sin(u*13)*.07*(1-u)}
      if(a>=.14&&!f.done){f.done=true;const z=Math.min(1,f.d/32);if(!f.ko)op.vx+=s*(1.4+2.6*z);if(!menu)G.burst({x:op.x-s*.16,y:1.38,z:op.z},z>.4?3:2);sg.visible=f.d>=20&&!f.ko}}
    m.mc.position.x=-mx;m.yaw+=((mine?aim:ty)-m.yaw)*Math.min(1,dt*(mine?30:8));m.arm.rotation.y=m.yaw;const sh=calm||mine?0:hot*.03;m.arm.rotation.z=Math.sin(ft*47)*sh;m.arm.rotation.x=(mine?.02:Math.sin(ft*2.1+m.i)*.05)+Math.sin(ft*41)*sh;
    m.gl.position.z=e;m.gl.scale.set(m.sz*(2-q),m.sz*(2-q),m.sz*q);m.sp.scale.set(.75+m.sz*.2,.75+m.sz*.2,Math.max(.05,e-.1-m.sz*.36));m.sp.position.z=.12;
    const b=t-(S.bl??-9);m.bl.rotation.x=b<3&&b>=0?Math.sin(b*15)*.62*Math.exp(-b*1.7):Math.sin(ft*1.3)*.03}
  /* น็อก: ตีลังกาข้ามเวที ลงไปนอนตะแคง หันหน้ามาทางคนชนะ */
  if(f&&f.ko&&a>.15&&!menu){const m=men[f.l],s=f.w?-1:1,near=!G.two&&!f.l;if(f.x===null){f.x=m.x;f.z=m.z}
    const u=Math.min(1,(a-.15)/(FALL-.15)),v=clamp((a-FALL)/.26,0,1),w=u*(calm?.5:2.5)*PI,x1=near?clamp(f.x-.35,-.5,.5):G.two?s*clamp(s*f.x+.5,1.2,1.5):s*clamp(s*f.x+.7,slim?.75:1.45,2.1);
    C.set(lerp(f.x,x1,u),lerp(.9,.3,u*u)+2.6*u*(1-u)+.5*v*(1-v),lerp(f.z,m.s*(near||G.two?1.74:2.95),u));if(f.down===undefined&&u>=1){f.down=1;for(const k of[-.5,0,.5])G.dust({x:C.x+k,y:.1,z:C.z+.2*m.s*-1})}
    Q.setFromAxisAngle(ZZ,-s*w).multiply(Qy.setFromAxisAngle(YY,m.s<0?PI:0));sg.position.set(C.x+s*.74,C.y+.36,C.z);sg.visible=u>=1;
    C.x-=.9*s*Math.sin(w);C.y-=.9*Math.cos(w);m.g.matrixAutoUpdate=false;m.g.matrix.compose(C,Q,ONE);m.g.matrixWorldNeedsUpdate=true}
  if(sg.visible){if(!f||S.fx!==f||a>1.7&&!f.ko)sg.visible=false;else{if(!f.ko){const m=men[f.l];sg.position.set(m.x,1.78,m.z)}sg.rotation.set(.12,ft*4.6,0);sg.scale.setScalar(Math.max(.01,Math.min(1,(a-(f.ko?FALL:.12))*7)*1.25))}}
  /* แฟลช */
  const wild=S.ch?S.ch[0]+S.ch[1]:0;for(const q of flash){q.t-=dt*(1+wild*3);if(q.t<0){const p=seats[Math.random()*seats.length|0];q.s.position.set(p[0]*.97,p[1],p[2]*.97);q.t=.5+Math.random()*2.6;q.a=.16;q.s.visible=!calm}if(q.s.visible){q.a-=dt;if(q.a<=0)q.s.visible=false;else q.s.scale.setScalar(.25+q.a*5)}}
}}}
};
