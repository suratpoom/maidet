/* ดวงจันทร์: ลูกลอยช้า ตีโด่งลอดวงแหวนเหนือเน็ตเก็บดาว ครบสามดวงเรียกดาวตกมาค้างไว้ ใครชนะแต้มนั้นตอนถือดาวตกอยู่ได้ 3 แต้ม
   ลูกตบแรงและต่ำจึงลอดใต้วง ต้องเลือกว่าจะตบเอาแต้มหรือส่งโด่งเอาดาว
   กติกาเก็บสถานะไว้ใน G.s ส่วนฉากอ่านไปวาดใน update */
const GM=3,AIM=.13,SLOW=.64,SMASH=1.12,PAY=3,TRY=4;
/* จุดจอดของวง (แกน x เหนือเน็ต) วนสมมาตรซ้ายขวา / ยิ่งมีดาวเยอะ วงของคนนั้นยิ่งสูงและเล็ก */
const STOP=[0,-.36,.36,0,.36,-.36],LV=[{y:1.2,r:.25},{y:1.28,r:.23},{y:1.35,r:.215}];
const TX=1.13,TY=[.97,1.215,1.46],MY=1.84,FALL=.52,HITZ=.72;
const PRESS=()=>({x:0,y:1-GM,z:0});
const hush=G=>G.mode==='menu',sx=i=>i?1:-1; /* ป้ายดาวของแต่ละคนอยู่ซ้ายมือเจ้าของเสมอ */

/* เดินลูกในอากาศแบบเดียวกับเกม คืนจุดข้ามเน็ตกับจุดตกโต๊ะ */
const path=(E,H,p,v,w)=>{let x=p.x,y=p.y,z=p.z,a=v.x,b=v.y,c=v.z,cx=NaN,cy=0,ct=0;const d=1/240,A=(a,b,c)=>{const s=E.kd*Math.hypot(a,b,c),m=E.km;return[-s*a+m*(w.y*c-w.z*b),-E.G-s*b+m*(w.z*a-w.x*c),-s*c+m*(w.x*b-w.y*a)]};
  for(let i=0;i<620;i++){const k=A(a,b,c),h=d/2,q=a+k[0]*h,r=b+k[1]*h,s=c+k[2]*h,n=A(q,r,s),z0=z;x+=q*d;y+=r*d;z+=s*d;a+=n[0]*d;b+=n[1]*d;c+=n[2]*d;if(z0*z<=0&&cx!==cx){cx=x;cy=y;ct=i*d}if(b<0&&y<=H+.02)break}return{cx,cy,ct,x,z}};
const rule={title:'ลอดวงเรียกดาวตก',text:'เล็งวงดาวแล้วตีเบา ๆ ลูกจะลอยลอดวง ครบ 3 ดวงได้ดาวตก ชนะแต้มตอนถืออยู่ได้ 3 แต้ม',
  mission:{text:'ทุ่มดาวตกใส่คู่แข่งให้ได้ 1 ครั้ง',done:G=>!!G.s.hits&&G.s.hits[0]>=1},
  bot:{k:.1,tf:.56,w:.7,v:2.7,rc:.28,ft:.1},
  start(G){Object.assign(G.E,{G:GM,kd:.1,cor:1.05,pace:1.18,know:1,force:null});const s=G.s;s.n=[0,0];s.hits=[0,0];s.tip=[0,0];s.tipT=-99;s.met=-1;s.k=-1;s.tries=0;s.turn=0;s.on=s.any=false;s.pz=s.px=s.py=0;
    s.got=s.near=s.swap=s.metT=-99;s.fly={t:-99,i:0,n:0,x:0,y:0};s.boom={t:-99,i:0,x:0};s.fizz={t:-99,i:0};s.win={t:-99,w:0};s.v=null;this.tell(G)},
  tell(G){const s=G.s,w=s.met;G.hint(w<0?s.any?'ดาว '+s.n[0]+'/3 : '+s.n[1]+'/3':'ตีเบา ๆ ให้ลอดวงดาว':G.two?'ดาวตกอยู่กับ'+G.who(w):w?'ลอดวงเล็ก แย่งดาวตกมา':'ดาวตกของคุณ ชนะได้ '+PAY+' แต้ม')},
  /* วงของคนที่กำลังจะตี ถ้าจะแย่งดาวตกต้องลอดวงเล็กสุดเสมอ */
  lv(s){return LV[s.met===1-s.turn?2:s.n[s.turn]]},
  spot(G){const s=G.s,l=this.lv(s);return{x:STOP[s.k]*G.flip,y:l.y,r:l.r}},
  move(G){const s=G.s;s.k=(s.k+1)%STOP.length;s.tries=0},
  /* ตอนโยนเสิร์ฟใช้แรงโน้มถ่วงปกติ (เกมโยนลูกด้วยค่าคงที่) แล้วค่อยเบาก่อนไม้โดนลูกนิดเดียว */
  point(G){const s=G.s;G.E.G=9.81;G.E.force=null;s.on=false;s.turn=1-G.srv;this.move(G);s.met=-1;this.tell(G)},
  serve(G){G.E.G=GM},
  /* ตีเบาต้องโด่งจริง: เกมคิดเวลาลอยของลูกหยอดจากค่า G ตีเบาเมื่อไรจึงบอกเกมว่า G น้อย แล้วใช้แรงกดคงที่เติมส่วนที่หายไป แรงรวมเท่าเดิมทุกลูก */
  before(G,{side}){const E=G.E,m=G.men?.[side],h=m?.st&&G.human(side),t=h&&m.act?.type,soft=t==='drop';E.G=soft?1:GM;E.force=soft?PRESS:null;if(h)m.st.v=m.st.v0*(t==='smash'?SMASH:soft?SLOW:Math.min(1,SLOW+G.rally*.014))},
  hit(G,{side,sup,type}){const s=G.s,m=G.men?.[side];if(m?.st)m.st.v=m.st.v0;this.wake(G,side);
    /* ท่าไม้ตายที่ใช้แรงบังคับลูก ในแรงโน้มถ่วงต่ำเกมบางครั้งหาความเร็วต้นไม่ได้ (ลูกพุ่งถอยหลังหรือเป็น NaN) ให้เริ่มด้วยความเร็วกลาง ๆ เกมจึงไม่ค้าง */
    const v=G.ball.v,f=side?1:-1;if(sup&&!(Math.hypot(v.x,v.y,v.z)<34&&v.z*f>.8)){v.x=-G.ball.p.x*.4;v.y=2.3;v.z=3.2*f}
    if(!G.online&&!G.human(side)&&!sup&&type!=='smash'&&s.met!==side&&Math.random()<(hush(G)?.6:s.met===1-side?AIM+.15:G.score[side]-G.score[1-side]>2?AIM/2:AIM))this.aim(G,side)},
  /* ลูกเสิร์ฟไม่นับ วงติดไฟตอนเสิร์ฟตกฝั่งคนรับ คนรับจึงได้ลองก่อน */
  wake(G,i){const s=G.s;if(!s.on&&!hush(G))G.snd.tone(620,930,.16,.12,'sine');s.on=true;s.turn=i},
  bounce(G,{by,good}){if(good&&!G.s.on)this.wake(G,1-by)},
  tick(G,dt){const s=G.s,p=G.ball.p,ph=G.phase;
    if(ph==='toss'&&G.E.G>GM){const v=G.ball.v,T=.215/Math.max(Math.abs(v.x),.3);if(T-(.104/T+4.9*T-v.y)/9.81<dt*2.5+.004)G.E.G=GM}
    if(ph==='rally'&&s.on&&s.pz*p.z<0&&Math.abs(p.z-s.pz)<.7){const u=s.pz/(s.pz-p.z);G.act('cross',{x:s.px+(p.x-s.px)*u,y:s.py+(p.y-s.py)*u})}
    if(G.E.force&&s.pz*p.z<0){G.E.G=GM;G.E.force=null}
    s.px=p.x;s.py=p.y;s.pz=p.z},
  /* ลูกข้ามเน็ต: ลอดวงไหม แล้วส่งต่อวงให้อีกฝั่ง */
  acts:['cross'],
  cross(G,{x,y}){const s=G.s,by=G.last;s.turn=by;const o=this.spot(G),d=Math.hypot(x-o.x,y-o.y);let ok=false;
    if(s.met!==by){ok=d<=o.r+.012;if(ok)this.star(G,by,o);else{if(d<o.r+.09){s.near=G.t;if(!hush(G))G.snd.tone(1250,1180,.12,.12,'sine')}
      /* สอนนิดเดียว ไม่เกินสองครั้งต่อเกม */if(y<o.y&&Math.abs(x-o.x)<o.r&&s.tip[by]<2&&G.human(by)&&G.t-s.tipT>9){s.tip[by]++;s.tipT=G.t;G.msg(by,'ตีเบาลง จะโด่งขึ้น',.95)}}}
    s.turn=1-by;s.tries++;if(ok||s.tries>=TRY){this.move(G);if(!ok&&!hush(G))G.snd.tone(430,760,.2,.09,'sine')}},
  star(G,by,o){const s=G.s,q=!hush(G),p={x:o.x,y:o.y,z:0};s.any=true;s.got=G.t;G.burst(p,3);G.meter(by,.1);
    if(s.met===1-by){s.met=by;s.swap=G.t;G.msg(by,'แย่งดาวตกมาแล้ว',.95);G.msg(1-by,'โดนแย่งดาวตก',.95);if(q){G.shake(.7);G.snd.tone(980,240,.16,.28,'triangle');G.snd.tone(300,1500,.24,.3,'triangle',.15);G.snd.noise(700,.8,.35,.3)}this.tell(G);return}
    const n=++s.n[by];s.fly={t:G.t,i:by,n:n-1,x:o.x,y:o.y};
    if(q){G.snd.noise(5200,1.4,.14,.2);[784,988,1175].slice(0,n).forEach((f,i)=>G.snd.tone(f,f,.26,.28,'triangle',i*.09))}
    if(n<3)G.msg(by,'ได้ดาวดวงที่ '+n,.8);
    else{s.n[by]=0;s.met=by;s.metT=G.t+.3;s.swap=-99;G.msg(by,'ดาวตกมาแล้ว',1);G.msg(1-by,'ระวังดาวตก รีบแย่ง',1);if(q){G.shake(1);G.snd.tone(1568,1568,.4,.26,'triangle',.27);G.snd.tone(60,190,.8,.4,'sawtooth',.2);G.snd.noise(260,.7,.9,.35,'lowpass',.2)}}
    this.tell(G)},
  /* คอมพิวเตอร์ก็เล็งวงเป็นบางครั้ง: หาวิถีที่ลอดวงแล้วยังลงโต๊ะ ลูกที่ตั้งใจให้พลาดอยู่แล้วไม่ยุ่ง */
  aim(G,side){const s=G.s,b=G.ball,E=G.E,f=side?1:-1,H=G.H,ok=(r,a,c,w)=>r.cx===r.cx&&r.z*f>a&&r.z*f<c&&Math.abs(r.x)<w,q=path(E,H,b.p,b.v,b.w);if(!ok(q,.12,1.34,.74)||q.cy<H+.17)return;
    const o=this.spot(G),X=o.x+G.rnd(-.1,.1),Y=o.y+G.rnd(-.08,.08),t0=Math.random()*3|0;for(let j=0;j<7;j++){const T=.44+((j+t0)%7)*.08,v={x:(X-b.p.x)/T,y:(Y-b.p.y)/T+E.G*T/2,z:-b.p.z/T};let r;for(let i=0;i<6;i++){r=path(E,H,b.p,v,b.w);if(r.cx!==r.cx)break;v.x+=(X-r.cx)/T;v.y+=(Y-r.cy)/T;v.z*=Math.min(1.4,Math.max(.7,r.ct/T))}
      if(ok(r,.45,1.2,.62)&&Math.hypot(r.cx-X,r.cy-Y)<.05){Object.assign(b.v,v);return}}},
  score(G,{w}){return G.s.met===w?PAY:1},
  end(G,{w}){const s=G.s,m=s.met,q=!hush(G);s.win={t:G.t,w};if(m<0)return;s.met=-1;
    /* คนถือดาวตกแพ้แต้ม: ดาวตกดับ แต่เหลือดาวปลอบใจหนึ่งดวง */
    if(m!==w){s.n[m]=1;s.fizz={t:G.t,i:m};if(q){G.snd.noise(1800,.6,.5,.25,'bandpass',.1,0,300);G.snd.tone(420,90,.5,.18,'triangle',.1)}this.tell(G);return}
    s.hits[w]++;const x=G.rnd(-.25,.25),z=(w?1:-1)*HITZ;s.boom={t:G.t,i:w,x};if(q)G.snd.noise(500,.8,FALL,.3,'bandpass',0,FALL*.9,2600);
    G.later(FALL,()=>{for(const a of[-.2,0,.2])G.burst({x:x+a,y:G.H+.1+Math.abs(a),z},3);G.shake(1.6);if(q){G.snd.tone(140,34,.7,.8);G.snd.noise(190,.6,.8,.7,'lowpass');G.snd.noise(900,.7,.2,.5);G.snd.crowd(true)}})}};

/* โครงแผ่นดินบนโลกแบบคร่าว ๆ [ลองจิจูด, ละติจูด] */
const LAND=[[[-9,37],[-9,43],[0,48],[8,57],[20,55],[26,70],[60,70],[100,77],[140,73],[178,68],[162,60],[143,54],[135,43],[127,37],[122,31],[111,21],[108,12],[105,9],[101,13],[100,7],[104,1],[98,9],[95,17],[88,22],[80,13],[77,8],[73,19],[66,25],[57,26],[50,30],[57,23],[52,15],[44,13],[38,22],[35,32],[28,37],[14,40],[8,44]],
  [[-17,15],[-6,35],[10,37],[32,31],[43,12],[51,12],[40,-5],[35,-22],[20,-35],[12,-18],[9,3],[-8,5]],[[114,-22],[122,-18],[130,-12],[137,-14],[142,-11],[146,-19],[153,-27],[149,-37],[140,-37],[130,-32],[115,-34]],
  [[-165,65],[-130,70],[-95,72],[-60,55],[-65,45],[-80,32],[-82,26],[-97,27],[-95,17],[-85,11],[-105,20],[-115,30],[-124,42],[-130,55],[-150,60]],[[-78,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-55,-35],[-66,-46],[-70,-54],[-74,-45],[-70,-20],[-81,-5]]],
  ISLE=[[114,1,8,7],[101,-1,3,8],[110,-7,7,2],[121,-2,4,5],[122,13,3,7],[139,37,3,8],[142,-6,9,4],[81,7,2,3],[121,24,1.5,2],[47,-19,3,7],[172,-42,3,7],[-42,72,12,8]];

export default {
id:'moon', name:'ดวงจันทร์', bg:'#171a4a',
light:{sun:0xfff3e2,sunI:2.45,pos:[-4.2,8,4.6],sky:0xc3bcff,ground:0x6a5cb4,hemi:1.35},
ball:0xffffff,
table:{top:'#1f2c78',line:'#fff3d6',side:0x141b50,leg:0xf4ecdc,net:'rgba(226,218,255,.7)',tape:'#fff3d6',noLegs:true,
  paint(c,w,h){ /* จันทร์เสี้ยวกับกลุ่มดาวจาง ๆ สองฝั่งหมุนเข้าหาคนเล่นแต่ละข้าง */
    for(const f of[0,1]){c.save();if(f){c.translate(w,h);c.rotate(Math.PI)}
      c.fillStyle='#2c3b93';c.beginPath();c.arc(w*.5,h*.245,205,0,7);c.fill();c.fillStyle='#1f2c78';c.beginPath();c.arc(w*.5+92,h*.245-52,178,0,7);c.fill();
      c.strokeStyle='#32429c';c.lineWidth=6;c.lineJoin='round';const P=[[.1,.09],[.24,.05],[.34,.12],[.2,.18],[.1,.09]],Q=[[.7,.38],[.8,.33],[.92,.36],[.86,.43]];for(const L of[P,Q]){c.beginPath();L.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*w,y*h));c.stroke();c.fillStyle='#4f61c4';for(const [x,y] of L){c.beginPath();c.arc(x*w,y*h,13,0,7);c.fill()}}c.restore()}}},
rule,
build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,add,lathe,lerp,clamp,H,calm}=K,root=K.root,B=THREE.BackSide,PI=Math.PI;
let sd=11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
const cream=toon(0xfff1d8),white=toon(0xf6f1ff),navy=toon(0x2a3384),coral=toon(0xff6f61),gold=toon(0xffcf3f),orange=toon(0xff8b33),leaf=toon(0x4fbf83),lav=toon(0x9f8fdc),glow=flat(0xffe48a);
/* ดวงจันทร์ลูกเล็ก: ลานเรียบตรงกลาง ขอบโค้งลงเร็ว เส้นขอบฟ้าจึงต่ำและเห็นท้องฟ้ากว้าง */
const hgt=(x,z)=>{const q=Math.hypot(x,z),e=clamp((q-4.6)/3,0,1);return -.05-(q>6.5?(q-6.5)**2*.0165:0)+e*.13*Math.sin(x*.8+1.3)*Math.cos(z*.7+.4)};
const on=(g,x,z,y=0,ry=0)=>{if(ry)g.rotateY(ry);return g.translate(x,hgt(x,z)+y,z)};
{ /* ท้องฟ้า: ภาพเน้นแถบใกล้ขอบฟ้าที่กล้องเห็นจริง (มุมเงย -25 ถึง 35 องศา) */
  const t=cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,'#12143f'],[.35,'#1c1e5c'],[.6,'#34308a'],[.78,'#5a49b0'],[1,'#6f5bc0']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h);
      for(const [col,wd,n] of[['rgba(120,96,214,.32)',58,0],['rgba(168,124,232,.30)',32,4],['rgba(232,176,246,.26)',13,9]]){c.strokeStyle=col;c.lineWidth=wd;c.lineCap='round';c.beginPath();for(let i=-20;i<=w+20;i+=8){const a=i/w*PI*2,y=h*.5+Math.sin(a*2+.6)*52+Math.sin(a*5+n)*9;i<0?c.moveTo(i,y):c.lineTo(i,y)}c.stroke()}}),
    g=new THREE.SphereGeometry(66,48,40),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,clamp((Math.asin(clamp(p.getY(i)/66,-1,1))*180/PI+25)/60,.002,.998));
  add(root,g,flat(0xffffff,{map:t,side:B,depthWrite:false,fog:false}));
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),o=new THREE.Vector3(0,2.6,0),k=new THREE.Vector3(),dot=new THREE.CircleGeometry(1,6),sp=new THREE.ShapeGeometry((()=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*PI/4,R=i%2?.2:1;s[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}return s})());
  const field=(geo,n,a,b,col)=>{const im=new THREE.InstancedMesh(geo,flat(col,{fog:false,transparent:true}),n),m=new THREE.Object3D();for(let i=0;i<n;i++){const az=r()*PI*2,el=-.24+r()*.62;m.position.set(Math.sin(az)*58*Math.cos(el),2.6+58*Math.sin(el),-Math.cos(az)*58*Math.cos(el));m.lookAt(o);m.scale.setScalar(a+r()*r()*(b-a));m.updateMatrix();im.setMatrixAt(i,m.matrix)}root.add(im);return im};
  field(dot,460,.08,.27,0xe9e2ff);K.tw=[field(sp,34,.35,.95,0xfff6d8),field(sp,30,.3,.8,0xcfe6ff)];
}
/* โลกสีฟ้าเขียวดวงใหญ่ ส่ายช้า ๆ ให้เห็นฝั่งเอเชีย มีหัวใจปักบอกว่าบ้านเราอยู่ตรงนั้น */
const earth=new THREE.Group();earth.position.set(10.6,.9,-36);earth.rotation.z=-.2;root.add(earth);
{ const t=cvs(1024,512,(c,w,h)=>{const X=a=>(a+180)/360*w,Y=a=>(90-a)/180*h;c.fillStyle='#2f9fe0';c.fillRect(0,0,w,h);c.fillStyle='#49b7ec';for(let i=0;i<26;i++){c.beginPath();c.ellipse(r()*w,h*(.2+r()*.6),30+r()*50,5+r()*6,0,0,7);c.fill()}
    const land=(fill,o)=>{c.fillStyle=c.strokeStyle=fill;c.lineJoin='round';c.lineWidth=o;for(const L of LAND){c.beginPath();L.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](X(a),Y(b)));c.closePath();c.fill();c.stroke()}for(const [a,b,p,q] of ISLE){c.beginPath();c.ellipse(X(a),Y(b),p/360*w+o/2,q/180*h*.6+o/2,0,0,7);c.fill()}};land('#8fe0ee',18);land('#4fc474',6);
    c.fillStyle='#8ad86c';for(const [a,b,p,q] of[[100,60,60,11],[78,22,9,7],[105,30,16,9],[102,17,6,6],[22,2,14,11],[132,-24,14,6],[-100,50,26,10],[-58,-8,14,12]]){c.beginPath();c.ellipse(X(a),Y(b),p/360*w,q/180*h,0,0,7);c.fill()}
    c.fillStyle='#f4fbff';c.fillRect(0,0,w,26);c.fillRect(0,h-40,w,40);
    c.fillStyle='rgba(255,255,255,.93)';for(const [a,b,p] of[[70,-10,1],[128,24,.8],[95,44,.9],[150,4,.9],[60,38,.7],[110,-24,1],[84,-34,.9],[20,20,.8],[-30,30,1],[-120,5,1],[-70,40,.8],[170,30,.9]])for(const [i,j,k] of[[0,0,34],[26,7,25],[-28,6,24],[52,11,15],[-52,11,14]]){c.beginPath();c.ellipse(X(a)+i*p,Y(b)+j*p,k*p,k*.36*p,0,0,7);c.fill()}
    /* หัวใจ */const hx=X(101),hy=Y(15);for(const [s,f] of[[15,'#1b2233'],[11,'#ff4a6b']]){c.fillStyle=f;c.beginPath();c.moveTo(hx,hy+s*1.15);c.bezierCurveTo(hx-s*1.9,hy-s*.3,hx-s*.9,hy-s*1.5,hx,hy-s*.45);c.bezierCurveTo(hx+s*.9,hy-s*1.5,hx+s*1.9,hy-s*.3,hx,hy+s*1.15);c.fill()}});
  add(earth,new THREE.SphereGeometry(6.2,40,28),toon(0xffffff,{map:t,fog:false}),{ink:true});
  for(const [s,o] of[[7.0,.28],[8.1,.13]]){const m=add(root,new THREE.CircleGeometry(s,48),flat(0x8fdcff,{transparent:true,opacity:o,depthWrite:false,fog:false}),{at:[10.75,.9,-37.4]});m.lookAt(0,2.6,4.75)}
}
{ /* ฝั่งตรงข้าม: ดาวพี่น้องมีวงแหวน */
  const g=new THREE.Group();g.position.set(-10.5,1.8,37);g.rotation.set(.32,0,.3);root.add(g);
  const t=cvs(16,128,(c,w,h)=>{['#ffd9b8','#ffc39c','#ffe6c9','#ff9f8a','#ffc39c','#ffe6c9','#f58c86','#ffd9b8'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(0,i*16,w,16)})});add(g,new THREE.SphereGeometry(4.3,32,20),toon(0xffffff,{map:t,fog:false}),{ink:true});
  add(g,new THREE.RingGeometry(5.5,7.9,56),flat(0xf6d9ff,{side:THREE.DoubleSide,fog:false}),{rot:[PI/2,0,0]});add(g,new THREE.RingGeometry(6.5,6.75,56),flat(0xa88be0,{side:THREE.DoubleSide,fog:false}),{rot:[PI/2,0,0],at:[0,.05,0]});
}
{ /* พื้นดวงจันทร์ */
  const S=36,t=cvs(1024,1024,(c,w)=>{c.fillStyle='#bdaee6';c.fillRect(0,0,w,w);const X=a=>(a/S+.5)*w;
    for(let i=0;i<30;i++){c.fillStyle=i%2?'#b3a2df':'#c8bbec';c.beginPath();c.ellipse(r()*w,r()*w,30+r()*70,20+r()*40,r()*3,0,7);c.fill()}
    for(let i=0;i<70;i++){const a=r()*PI*2,q=4.8+r()*9,x=X(Math.sin(a)*q),y=X(Math.cos(a)*q),s=5+r()*13;c.fillStyle='#d9cef5';c.beginPath();c.ellipse(x+1.5,y+2,s*1.18,s*1.12,0,0,7);c.fill();c.fillStyle='#9786cf';c.beginPath();c.arc(x,y,s*.9,0,7);c.fill();c.fillStyle='#a897da';c.beginPath();c.arc(x+s*.16,y+s*.2,s*.68,0,7);c.fill()}
    c.strokeStyle='#a190d6';c.lineWidth=5;c.setLineDash([7,5]);for(const q of[6.62,7.3]){c.beginPath();c.arc(w/2,w/2,q/S*w,0,7);c.stroke()}});
  const g=new THREE.RingGeometry(3.5,18,64,22);g.rotateX(-PI/2);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,hgt(x,z));u.setXY(i,x/S+.5,.5-z/S)}g.computeVertexNormals();add(root,g,toon(0xffffff,{map:t}),{recv:true});
  const hill=[],far=[];for(let i=0;i<30;i++){const a=i/30*PI*2+rr(-.06,.06),q=rr(14.5,16.5),s=new THREE.SphereGeometry(1,10,5,0,PI*2,0,PI/2);s.scale(rr(1.6,3),rr(1.9,3.1),rr(1.4,2.2));s.rotateY(-a);s.translate(Math.sin(a)*q,-2.9,Math.cos(a)*q);(i%2?hill:far).push(s)}
  add(root,merge(hill),toon(0xa592dc),{ink:true});add(root,merge(far),toon(0x8f7ccf),{ink:true});
  /* หลุมขอบนูนใกล้สนาม */
  const rim=[],pit=[];for(const [x,z,s] of[[-6.9,-2.5,.7],[4.75,-2.7,.6],[-3.9,-6.3,.5],[1.1,-6.1,.8],[-.9,-9.4,.8],[7.6,-9.2,1],[-8.6,-4.4,.9],[8.3,-3.4,.7],[-5.1,1.4,.62],[5.3,1.9,.8],[-4.9,4.4,.8],[4.6,4.9,.55],[.9,6,.7],[-1.8,9,1],[8.6,3.4,.9],[-8.8,3.2,.8]]){
    rim.push(on(lathe([[1.36,-.04],[1.1,.1],[.95,.15],[.84,.1],[.72,-.02]].map(a=>[a[0]*s,a[1]*Math.min(1,s*1.3)]),22),x,z));const d=new THREE.CircleGeometry(.84*s,20);d.rotateX(-PI/2);pit.push(on(d,x,z,.03))}
  add(root,merge(rim),toon(0xd6c9f4),{ink:true,recv:true});add(root,merge(pit),flat(0x8372c2));
}
{ /* ลานจอดยานใต้โต๊ะ */
  const R=3.95,t=cvs(1024,1024,(c,w)=>{const m=w/2,k=w/2/R;c.fillStyle='#6b63bd';c.fillRect(0,0,w,w);c.fillStyle='#766ec9';for(let i=0;i<12;i+=2){c.beginPath();c.moveTo(m,m);c.arc(m,m,m,i*PI/6,(i+1)*PI/6);c.fill()}
      c.strokeStyle='#fff1d8';c.lineWidth=15;c.beginPath();c.arc(m,m,3.45*k,0,7);c.stroke();c.lineWidth=7;c.beginPath();c.arc(m,m,3.2*k,0,7);c.stroke();
      for(let i=0;i<4;i++){c.save();c.translate(m,m);c.rotate(i*PI/2);c.translate(0,-2.55*k);c.fillStyle='#978de4';c.beginPath();c.arc(0,0,.4*k,.62,PI*2-.62+PI*0,false);c.arc(.22*k,0,.27*k,PI*2-1.02,1.02,true);c.fill();const st=(x,y,R)=>{c.beginPath();for(let j=0;j<10;j++){const a=j*PI/5-PI/2,q=j%2?R*.48:R;c.lineTo((x+Math.cos(a)*q)*k,(y+Math.sin(a)*q)*k)}c.fill()};st(.3,-.02,.17);st(.72,.12,.11);st(-.66,.1,.11);c.restore()}}),
    g=new THREE.CircleGeometry(R,56);g.rotateX(-PI/2);add(root,g,toon(0xffffff,{map:t}),{recv:true});
  add(root,lathe([[R-.02,-.12],[R+.12,-.1],[R+.13,-.01],[R+.06,.035],[R-.05,.03],[R-.06,-.01]],56),cream,{ink:true});
  const n=16,im=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,10,6),K.lamp=flat(0xffe48a),n),M=new THREE.Matrix4();for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2;im.setMatrixAt(i,M.makeTranslation(Math.sin(a)*(R+.05),.05,Math.cos(a)*(R+.05)))}root.add(im);
  /* ขาโต๊ะแบบขายานลงจอด */
  const leg=[],foot=[],strut=(a,b,w)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),c=new THREE.CylinderGeometry(w,w,l,8);c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));return c.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
  for(const x of[-1,1])for(const z of[-1,1]){leg.push(strut([x*.42,.72,z*.72],[x*.72,.05,z*1.06],.034),strut([x*.2,.42,z*.5],[x*.6,.3,z*.93],.02));const f=new THREE.CylinderGeometry(.1,.14,.05,14);f.translate(x*.72,.027,z*1.06);foot.push(f)}
  const tank=lathe([[0,.3],[.2,.32],[.27,.42],[.27,.6],[.2,.72],[0,.73]],18);leg.push(tank);add(root,merge(leg),cream,{cast:true,ink:true}).userData.play=true;add(root,merge(foot),gold,{ink:true});
}
{ /* บ้านโดมหูกระต่าย */
  const g=new THREE.Group();g.position.set(-5.7,hgt(-5.7,-7.6)-.05,-7.6);g.rotation.y=.42;root.add(g);
  const dome=(R,x,z,k=1)=>{const s=new THREE.SphereGeometry(R,24,10,0,PI*2,0,PI/2);s.scale(1,k,1);return s.translate(x,0,z)};
  const tube=new THREE.CylinderGeometry(.42,.42,1.7,14);tube.rotateZ(PI/2);tube.translate(1.5,.3,.25);
  const ear=(x,z,b)=>{const e=new THREE.SphereGeometry(.24,14,12);e.scale(1,2.5,.6);e.translate(0,.5,0);if(b){const p=e.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.55){const d=y-.55;p.setX(i,p.getX(i)+d*.95);p.setY(i,.55+d*.35)}}e.computeVertexNormals()}e.rotateZ(x<0?.2:-.18);return e.translate(x,1.42,z)};
  add(g,merge([dome(1.5,0,0,1.02),dome(.95,2.5,.35,1),ear(-.5,0,0),ear(.5,0,1)]),white,{ink:true});add(g,tube,lav,{ink:true});
  const inn=(x,b)=>{const e=new THREE.SphereGeometry(.13,12,10);e.scale(1,2.7,.35);e.translate(0,.46,.13);if(b){const p=e.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>.55){const d=y-.55;p.setX(i,p.getX(i)+d*.95);p.setY(i,.55+d*.35)}}}e.rotateZ(x<0?.2:-.18);return e.translate(x,1.42,0)};add(g,merge([inn(-.5,0),inn(.5,1)]),toon(0xffa3bd));
  const band=lathe([[1.53,.0],[1.56,.02],[1.55,.2],[1.5,.22]],28),b2=lathe([[.98,0],[1.01,.02],[1,.16],[.96,.18]],22);b2.translate(2.5,0,.35);add(g,merge([band,b2]),navy,{ink:INKF});
  const door=new THREE.SphereGeometry(.44,16,14);door.scale(1,1.55,.5);door.translate(0,.42,1.35);add(g,door,coral,{ink:true});
  const win=(x,y,z,ry,s)=>{const c=new THREE.CylinderGeometry(s,s,.1,18);c.rotateX(PI/2);c.rotateY(ry);return c.translate(x,y,z)};add(g,merge([win(-.86,.85,.98,-.72,.2),win(.86,.85,.98,.72,.2),win(2.5,.55,1.2,0,.18),win(2.98,.55,1.08,.5,.15)]),glow,{ink:true});
  const sg=cvs(512,128,(c,w,h)=>{c.fillStyle='#2a3384';c.fillRect(0,0,w,h);c.strokeStyle='#fff1d8';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18)}),write=()=>{const c=sg.image.getContext('2d');c.fillStyle='#2a3384';c.fillRect(18,18,476,92);c.fillStyle='#ffcf3f';c.font='800 italic 68px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('บ้านต่ายจันทร์',256,68);sg.needsUpdate=true};write();document.fonts?.load?.('800 italic 68px Kanit','บ้านต่ายจันทร์').then(write).catch(()=>{});
  add(g,rbox(1.62,.42,.08,.03,2),navy,{at:[0,1.32,1.32],rot:[-.18,0,0],ink:true});add(g,new THREE.PlaneGeometry(1.56,.39),flat(0xffffff,{map:sg}),{at:[0,1.325,1.366],rot:[-.18,0,0]});
}
{ /* จรวด */
  const g=new THREE.Group(),x=-2.75,z=-8.9;g.position.set(x,hgt(x,z)+.08,z);g.rotation.y=.35;root.add(g);
  add(g,merge([lathe([[0,.55],[.34,.55],[.5,.9],[.6,1.35],[.56,1.85],[.46,2.2]],22)]),cream,{ink:true});add(g,lathe([[.47,2.18],[.36,2.55],[.2,2.86],[.05,3.02],[0,3.04]],22),coral,{ink:true});
  const fin=[];for(let i=0;i<3;i++){const s=new THREE.Shape();s.moveTo(.38,1.25);s.quadraticCurveTo(1.02,1.0,1.02,.02);s.lineTo(.84,.02);s.quadraticCurveTo(.74,.5,.36,.66);const f=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,curveSegments:6});f.translate(0,0,-.045);f.rotateY(i*PI*2/3+PI/2+.5);fin.push(f)}add(g,merge(fin),coral,{ink:true});
  add(g,merge([lathe([[.2,.36],[.33,.38],[.36,.56],[.2,.58]],16),lathe([[.612,1.28],[.63,1.3],[.63,1.4],[.605,1.42]],22)]),navy,{ink:INKF});
  const w=new THREE.CylinderGeometry(.2,.2,.14,20);w.rotateX(PI/2);w.translate(0,1.72,.5);const wr=new THREE.TorusGeometry(.21,.05,8,22);wr.translate(0,1.72,.56);add(g,w,toon(0x6fd3ff));add(g,wr,gold,{ink:INKF});
}
{ /* เรือนกระจกปลูกแครอต */
  const x=5.35,z=-7.5,g=new THREE.Group();g.position.set(x,hgt(x,z)-.04,z);root.add(g);
  add(g,lathe([[1.24,0],[1.28,.03],[1.27,.28],[1.14,.3],[1.1,.2],[0,.2]],26),navy,{ink:true});
  const ca=[],lf=[];for(const [a,b,s] of[[-.55,.2,1],[0,.45,1.15],[.55,.15,1],[-.25,-.35,.9],[.35,-.4,.95]]){ca.push(lathe([[0,.02],[.1,.05],[.15,.3],[.17,.42],[.1,.5],[0,.51]].map(q=>[q[0]*s,q[1]*s]),12).translate(a,.12,b));for(let i=0;i<4;i++){const l=new THREE.SphereGeometry(.07*s,7,6);l.scale(.7,2.9,.5);l.translate(0,.17*s,0);l.rotateX(.4);l.rotateY(i*PI/2+a);lf.push(l.translate(a,.12+.48*s,b))}}
  add(g,merge(ca),orange,{ink:INKF});add(g,merge(lf),leaf,{ink:INKF});
  const gl=new THREE.SphereGeometry(1.18,24,12,0,PI*2,0,PI/2);add(g,gl,flat(0xbdf1ff,{transparent:true,opacity:.26,depthWrite:false}),{at:[0,.26,0]});
  const bar=[];for(let i=0;i<3;i++){const b=new THREE.TorusGeometry(1.19,.028,5,26,PI);b.rotateY(i*PI/3);bar.push(b)}add(g,merge(bar),cream,{at:[0,.26,0]});
  /* แปลงแครอตยักษ์หน้าบ้าน */
  const c2=[],l2=[],mo=[];for(const [a,b,s] of[[-5.15,-3.15,1],[-4.5,-3.45,1.2],[-3.9,-3.85,.95],[4.9,3.4,1.1],[4.35,3.8,.9]]){mo.push(on(lathe([[.42,-.04],[.32,.07],[.16,.15],[0,.16]].map(q=>[q[0]*s,q[1]*s]),14),a,b));c2.push(on(lathe([[0,0],[.15,.02],[.19,.16],[.15,.27],[0,.3]].map(q=>[q[0]*s,q[1]*s]),14),a,b,.1));for(let i=0;i<5;i++){const l=new THREE.SphereGeometry(.07*s,8,6);l.scale(.75,3.2,.5);l.translate(0,.2*s,0);l.rotateX(i?.5:0);l.rotateY(i*PI/2+a);l2.push(on(l,a,b,.1+.27*s))}}
  add(root,merge(mo),toon(0x8f7ccf),{ink:true});add(root,merge(c2),orange,{ink:true,cast:true});add(root,merge(l2),leaf,{ink:true});
}
/* ธงพระจันทร์ยิ้ม มีก้านค้ำด้านบนเพราะที่นี่ไม่มีลม */
const flag=new THREE.Group();{const x=2.85,z=-4.75;flag.position.set(x,hgt(x,z),z);flag.rotation.y=-.12;root.add(flag);
  const pole=new THREE.CylinderGeometry(.028,.032,1.95,8);pole.translate(0,.97,0);const arm=new THREE.CylinderGeometry(.02,.02,1.12,6);arm.rotateZ(PI/2);arm.translate(.54,1.9,0);const kn=new THREE.SphereGeometry(.06,10,8);kn.translate(0,1.97,0);add(flag,merge([pole,arm,kn]),gold,{ink:INKF});
  const t=cvs(384,256,(c,w,h)=>{c.fillStyle='#fff1d8';c.fillRect(0,0,w,h);c.fillStyle='#ff8f7d';c.fillRect(0,0,w,20);c.fillRect(0,h-20,w,20);c.fillStyle='#2a3384';c.beginPath();c.arc(w/2,h/2,84,0,7);c.fill();c.fillStyle='#ffcf3f';c.beginPath();c.arc(w/2,h/2,74,0,7);c.fill();c.fillStyle='#f0b428';for(const [x,y,s] of[[-34,-44,11],[42,-34,8],[50,12,6]]){c.beginPath();c.arc(w/2+x,h/2+y,s,0,7);c.fill()}
      c.strokeStyle='#2a3384';c.lineWidth=9;c.lineCap='round';for(const x of[-27,27]){c.beginPath();c.arc(w/2+x,h/2-4,12,PI*1.1,PI*1.9);c.stroke()}c.beginPath();c.arc(w/2,h/2+8,30,.35,PI-.35);c.stroke();c.fillStyle='#ff8f7d';for(const x of[-48,48]){c.beginPath();c.arc(w/2+x,h/2+18,10,0,7);c.fill()}});
  const f=new THREE.PlaneGeometry(1.05,.7,10,1),p=f.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin((p.getX(i)+.5)*7)*.045);f.computeVertexNormals();add(flag,f,flat(0xffffff,{map:t,side:THREE.DoubleSide}),{at:[.55,1.53,0]});const bk=f.clone().toNonIndexed();add(flag,bk,flat(0x1b2233,{side:THREE.DoubleSide}),{at:[.55,1.53,-.012],sc:[1.035,1.05,1]})}
/* รถบั๊กกี้วิ่งวนรอบลาน คนขับเป็นกระต่ายตัวน้อยในหมวกแก้ว */
const car=new THREE.Group();car.position.set(3.6,-.05,-5.95);const body=new THREE.Group(),axle=[];root.add(car);car.add(body);{
  add(body,merge([rbox(.62,.16,1.15,.06,2).translate(0,.34,0),rbox(.5,.12,.3,.05,2).translate(0,.46,.44)]),coral,{ink:true});
  const bar=new THREE.TorusGeometry(.3,.03,6,14,PI);bar.translate(0,.42,.32);const mast=new THREE.CylinderGeometry(.018,.018,.7,6);mast.translate(.22,.75,.5);add(body,merge([bar,mast,rbox(.4,.3,.08,.03,2).translate(0,.55,.2)]),cream,{ink:INKF});
  const dish=lathe([[0,0],[.12,.03],[.2,.11],[.18,.12],[0,.04]],16);dish.rotateX(-.7);dish.translate(.22,1.08,.5);add(body,dish,gold,{ink:INKF});
  const hd=new THREE.SphereGeometry(.17,14,12);hd.translate(0,.75,-.02);const e1=new THREE.SphereGeometry(.05,8,8);e1.scale(1,3,.6);const e2=e1.clone();e1.rotateZ(.2);e1.translate(-.08,.99,0);e2.rotateZ(-.2);e2.translate(.08,.99,0);const bd=new THREE.SphereGeometry(.17,12,8);bd.translate(0,.52,0);add(body,merge([hd,e1,e2,bd]),white,{ink:INKF});
  const eye=[];for(const x of[-.06,.06]){const e=new THREE.SphereGeometry(.026,6,6);e.translate(x,.77,-.175);eye.push(e)}add(body,merge(eye),flat(0x1b2233));add(body,new THREE.SphereGeometry(.34,16,12),flat(0xc9f3ff,{transparent:true,opacity:.24,depthWrite:false}),{at:[0,.86,0]});
  for(const z of[-.42,.42]){const w=[],h=[];for(const x of[-.4,.4]){const c=new THREE.CylinderGeometry(.23,.23,.18,12);c.rotateZ(PI/2);w.push(c.translate(x,0,0));for(let i=0;i<3;i++){const b=new THREE.BoxGeometry(.2,.09,.36);b.rotateX(i*PI/3);h.push(b.translate(x,0,0))}}const a=new THREE.Group();a.position.set(0,.23,z);car.add(a);add(a,merge(w),navy,{ink:INKF});add(a,merge(h),cream);axle.push(a)}}
{ /* ฝั่งหลังคนเล่น 1: ยานลงจอดกับจานรับสัญญาณ */
  const x=-4.5,z=8,g=new THREE.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=.5;root.add(g);
  const cab=new THREE.IcosahedronGeometry(.78,1);cab.scale(1.1,.85,1);cab.translate(0,1.95,0);add(g,cab,white,{ink:true});add(g,new THREE.CylinderGeometry(1.02,1.02,.62,8).translate(0,1.05,0),gold,{ink:true});
  const lg=[];for(let i=0;i<4;i++){const a=i*PI/2+PI/4,c=new THREE.CylinderGeometry(.05,.05,1.25,8);c.rotateZ(.5);c.translate(1.12,.52,0);const f=new THREE.CylinderGeometry(.18,.24,.08,12);f.translate(1.43,.03,0);c.rotateY(a);f.rotateY(a);lg.push(c,f)}lg.push(lathe([[.2,.8],[.42,.38],[.36,.38],[.1,.8]],14));add(g,merge(lg),navy,{ink:true});
  const w1=new THREE.CylinderGeometry(.24,.24,.1,16);w1.rotateX(PI/2);const w2=w1.clone();w1.translate(-.34,2.0,-.72);w2.translate(.34,2.0,-.72);add(g,merge([w1,w2]),glow,{ink:true});
}
const dish=new THREE.Group();{const x=5.3,z=8.3;const b=new THREE.Group();b.position.set(x,hgt(x,z),z);root.add(b);add(b,lathe([[.55,0],[.5,.2],[.16,.4],[.12,1.5],[0,1.5]],14),lav,{ink:true});dish.position.set(0,1.62,0);b.add(dish);
  const d=lathe([[0,0],[.5,.09],[.9,.36],[1.05,.62],[1,.64],[.85,.42],[.48,.15],[0,.06]],24);d.rotateX(-1.05);add(dish,d,cream,{ink:true});const n=new THREE.CylinderGeometry(.03,.03,.8,6);n.translate(0,.4,0);const k=new THREE.SphereGeometry(.1,10,8);k.translate(0,.84,0);const a=merge([n,k]);a.rotateX(-1.05);add(dish,a,coral,{ink:INKF})}
/* หินลอยสองชุด ขยับสวนกัน */
const rocks=[[[-4.5,2.2,-11.5,.42],[8.6,1.7,-9.2,.5],[-1.6,1.9,10.6,.46],[8.4,1.9,9.4,.55]],[[.25,1.75,-12.4,.36],[-9.6,1.9,-9,.5],[2.3,1.6,10.8,.34],[-8.6,2.1,8.4,.5]]].map((L,j)=>{const l=[],pb=[];for(const [x,y,z,s] of L){const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position,a=r()*9;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),n=1+.2*Math.sin(X*5/s*.4+a)+.16*Math.cos((Y*2.3+Z*2.9)/s+a);p.setXYZ(i,X*n*1.15,Y*n*.8,Z*n)}g.computeVertexNormals();l.push(g.translate(x,y,z))}return add(root,merge(l),toon(j?0x9e8bd8:0xc4b5ee),{ink:true})});
/* ดาวเทียมสามดวงโคจรช้า ๆ รอบสนาม */
const orbit=new THREE.Group();root.add(orbit);{const b=[],w=[],d=[];for(let i=0;i<3;i++){const a=i*PI*2/3,put=g=>{g.rotateZ(.35);g.rotateY(-a);return g.translate(Math.sin(a)*24,2.7+(i-1)*.7,-Math.cos(a)*24)};b.push(put(rbox(.7,.7,.7,.12,2)));for(const x of[-1.25,1.25])w.push(put(new THREE.BoxGeometry(1.35,.72,.08).translate(x,0,0)));d.push(put(lathe([[0,0],[.3,.06],[.42,.24],[.36,.24],[0,.1]],14).translate(0,.42,0)))}add(orbit,merge(b),cream,{ink:true});add(orbit,merge(w),toon(0x4d8df0),{ink:true});add(orbit,merge(d),coral,{ink:true})}
/* ฝุ่นดาวระยิบรอบลาน ไม่อยู่เหนือโต๊ะ จะได้ไม่สับสนกับลูก */
const spark=(()=>{const n=70,P=new Float32Array(n*3);for(let i=0;i<n;i++){const a=r()*PI*2,q=3.4+r()*6;P[i*3]=Math.sin(a)*q;P[i*3+1]=.15+r()*2.3;P[i*3+2]=Math.cos(a)*q}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));
  const t=cvs(64,64,c=>{c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,R=i%2?6:30;c.lineTo(32+Math.cos(a)*R,32+Math.sin(a)*R)}c.fill()});const m=new THREE.Points(g,new THREE.PointsMaterial({map:t,size:.11,color:0xfff3c4,transparent:true,depthWrite:false}));root.add(m);return m})();

/* ================= ของในกติกา ================= */
const star=(R,k,d)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?R*k:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:R*.1,bevelThickness:R*.1,bevelSegments:1});return g.translate(0,0,-d/2)};
const play=new THREE.Group();play.userData.play=true;root.add(play);
/* วงแหวนดาว */
const gate=new THREE.Group();play.add(gate);const ringM=flat(0xffd23f),wheel=new THREE.Group();gate.add(wheel);
const ringL=[new THREE.TorusGeometry(1,.08,8,44)];for(let i=0;i<8;i++){const a=i*PI/4,g=star(i%2?.13:.24,.52,.1);g.rotateZ(a-PI/2);ringL.push(g.translate(Math.cos(a)*1.1,Math.sin(a)*1.1,0))}
const ring=add(wheel,merge(ringL),ringM,{ink:true});
const filmM=flat(0xffffff,{transparent:true,depthWrite:false,side:THREE.DoubleSide,map:cvs(128,128,c=>{const g=c.createRadialGradient(64,64,6,64,64,64);g.addColorStop(0,'rgba(255,246,200,.10)');g.addColorStop(.7,'rgba(255,232,140,.30)');g.addColorStop(1,'rgba(255,210,63,.75)');c.fillStyle=g;c.beginPath();c.arc(64,64,64,0,7);c.fill()})});add(gate,new THREE.CircleGeometry(.97,36),filmM);
/* เงาวงประ บอกว่าวงจะย้ายไปไหนต่อ */
const dash=[];for(let i=0;i<10;i++){const g=new THREE.TorusGeometry(1,.06,5,4,PI*.12);g.rotateZ(i*PI/5);dash.push(g)}const ghostM=flat(0xfff3d6,{transparent:true,depthWrite:false}),ghost=add(play,merge(dash),ghostM);
/* ป้ายดาวข้างเสาเน็ต */
{const pl=[],ho=[];const di=[];for(const i of[0,1])for(const y of TY){const c=new THREE.CylinderGeometry(.118,.118,.05,22),e=new THREE.CylinderGeometry(.094,.094,.064,22);c.rotateX(PI/2);e.rotateX(PI/2);pl.push(c.translate(sx(i)*TX,y,0));di.push(e.translate(sx(i)*TX,y,0));for(const z of[-.034,.034])ho.push(star(.07,.52,.004).translate(sx(i)*TX,y,z))}add(play,merge(pl),cream,{ink:true});add(play,merge(di),toon(0x2a3384));add(play,merge(ho),flat(0x5865c8))}
const pip=[0,1].map(i=>TY.map(y=>{const m=add(play,star(.1,.52,.1),flat(0xffd23f),{at:[sx(i)*TX,y,0],ink:INKF});m.visible=false;return m}));
const fly=add(play,star(.13,.52,.06),flat(0xffe27a),{ink:true});fly.visible=false;
/* ดาวตก: หินร้อนกับหางไฟสองชั้น */
const met=new THREE.Group();play.add(met);met.visible=false;const rock=(()=>{const g=new THREE.IcosahedronGeometry(.15,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),n=1+.16*Math.sin(X*31+1)+.12*Math.cos(Y*27+Z*23);p.setXYZ(i,X*n,Y*n,Z*n)}g.computeVertexNormals();return add(met,g,toon(0x8c3f63),{ink:true})})();
const tail=new THREE.Group();met.add(tail);const fl=(s,c,z)=>add(tail,lathe([[0,-.2],[.13,-.16],[.2,-.02],[.17,.14],[.1,.34],[.04,.52],[0,.62]].map(a=>[a[0]*s,a[1]*s]),14),flat(c,{side:B}));fl(1.22,0xff5a2c);fl(1.0,0xff9a2e);fl(.88,0xffe05a);
const hot=new THREE.Sprite(new THREE.SpriteMaterial({map:cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,220,120,.95)');g.addColorStop(.4,'rgba(255,130,50,.55)');g.addColorStop(1,'rgba(255,80,30,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}));hot.scale.setScalar(.2);hot.visible=false;hot.renderOrder=4;play.add(hot);
const waveM=flat(0xffe9a8,{transparent:true,depthWrite:false}),wave=add(play,new THREE.RingGeometry(.8,1,40),waveM,{rot:[-PI/2,0,0]});wave.visible=false;
const domeM=flat(0xffffff,{transparent:true,depthWrite:false}),dome=add(play,new THREE.SphereGeometry(1,20,8,0,PI*2,0,PI/2),domeM);dome.visible=false;
const scarM=flat(0xffffff,{transparent:true,depthWrite:false,map:cvs(256,256,c=>{const bl=(R,n,k,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n,q=i%2?R*k:R;c.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q)}c.fill()};bl(124,11,.72,'#ff8b33');bl(104,11,.74,'#d8cdf6');c.fillStyle='#6a5cb4';c.beginPath();c.arc(128,128,66,0,7);c.fill();c.fillStyle='#3b2f7d';c.beginPath();c.arc(122,120,54,0,7);c.fill()})}),scar=add(play,new THREE.PlaneGeometry(.78,.78),scarM,{rot:[-PI/2,0,0]});scar.visible=false;
/* ฝนดาวตกบนฟ้าตอนมีดาวตกค้างอยู่ */
const rainM=flat(0xfff0b0,{transparent:true,fog:false}),RN=10,rain=new THREE.InstancedMesh(new THREE.ConeGeometry(.09,3.4,5),rainM,RN),RB=[...Array(RN)].map((_,i)=>({a:(i%2?PI:0)+rr(-.62,.62),o:r(),s:rr(.5,.9),y:rr(-1,5)})),ro=new THREE.Object3D();ro.rotation.order='YXZ';root.add(rain);rain.visible=false;rain.frustumCulled=false;

const cur={x:0,y:1.21,r:.25,o:.4},hold={x:0,y:MY},ease=u=>u*u*(3-2*u),back=u=>1+2.2*(u-1)**3+1.2*(u-1)**2,pop=u=>u<=0?.01:u>=1?1:back(u);
gate.position.set(cur.x,cur.y,0);gate.scale.setScalar(cur.r);ghost.visible=false;
let ang=0,shown=0;
return {update(t,dt,G){const s=G.s,w=calm?.35:1;ang+=dt*w;
  /* ฉากมีชีวิต */
  earth.rotation.y=-3.42+Math.sin(ang*.07)*.22;orbit.rotation.y=ang*.05;dish.rotation.y=Math.sin(ang*.25)*.8;rocks[0].position.y=Math.sin(ang*.5)*.16;rocks[1].position.y=-Math.sin(ang*.42)*.2;spark.position.y=Math.sin(ang*.35)*.14;spark.material.opacity=.62+.3*Math.sin(ang*1.7);K.tw[0].material.opacity=.7+.3*Math.sin(ang*1.4);K.tw[1].material.opacity=.7+.3*Math.sin(ang*1.1+2);
  const ca=ang*.16+2.6,cx=Math.sin(ca)*6.95,cz=Math.cos(ca)*6.95,b=calm?0:Math.max(0,Math.sin(ang*1.3))*.1;car.position.set(cx,hgt(cx,cz)+b,cz);car.rotation.y=ca-PI/2;body.position.y=b*.25;body.rotation.x=Math.sin(ang*2.6)*.03*w;axle[0].rotation.x=axle[1].rotation.x=-ang*4.6;
  if(!s.n)return;const T=G.t,m=s.met,live=s.on&&(G.phase==='rally'),own=live&&m===s.turn,l=rule.lv(s),k=1-Math.exp(-dt*11);K.lamp.color.setHex(m<0?0xffe48a:Math.sin(T*14)>0?0xff6a3d:0xffe48a);
  /* วงแหวน: เลื่อนไปจุดที่ประกาศไว้ ขนาดกับความสูงเป็นของคนที่กำลังจะตี */
  cur.x+=(STOP[Math.max(s.k,0)]*G.flip-cur.x)*k;cur.y+=(l.y-cur.y)*k;cur.r+=(l.r-cur.r)*k;cur.o+=((live&&!own?1:0)-cur.o)*k;
  const g1=T-s.got,g2=T-s.near,pu=g1<.45?Math.sin(g1/.45*PI)*.34:live&&!own?.03*Math.sin(T*6):0,sh=g2<.4&&!calm?Math.sin(g2*70)*.022*(1-g2/.4):0;
  gate.position.set(cur.x+sh,cur.y+Math.sin(ang*1.6)*.008,0);gate.scale.setScalar(cur.r*(1+pu));wheel.rotation.z+=dt*w*(g1<.6?9:.7);ringM.color.setHex(g1<.25?0xffffff:!live||own?0xb3a6ee:m>=0?0xff7a3d:s.n[s.turn]>1?0xffa62e:0xffd23f);filmM.opacity=cur.o*.85;
  const nx=live&&s.tries>=TRY-2;ghost.visible=nx;if(nx){ghost.position.set(STOP[(s.k+1)%STOP.length]*G.flip,cur.y,0);ghost.scale.setScalar(cur.r*(1+.04*Math.sin(T*8)));ghost.rotation.z=-ang*.8;ghostM.opacity=.6+.4*Math.sin(T*8)}
  /* ดาวบินจากวงไปเข้าป้าย */
  const f=s.fly,u=(T-f.t)/.5,fo=u>=0&&u<1;fly.visible=fo;if(fo){const e=ease(u),X=sx(f.i)*TX;fly.position.set(lerp(f.x,X,e),lerp(f.y,TY[f.n],e)+Math.sin(u*PI)*.34,Math.sin(u*PI)*.1);fly.rotation.z=u*PI*2;fly.scale.setScalar(1.35-.6*u)}
  const full=m>=0&&T<s.metT+.3;for(let i=0;i<2;i++)for(let j=0;j<3;j++){const p=pip[i][j],mine=fo&&f.i===i&&f.n===j,v=!mine&&(j<s.n[i]||full&&m===i);if(v!==p.visible){p.visible=v;p.userData.t=T}if(v){const q=(T-(p.userData.t||0))/.3;p.scale.setScalar(q<1?1+Math.sin(Math.max(q,0)*PI)*.6:1);p.rotation.y=Math.sin(ang*1.8+j)*.35}}
  /* ดาวตก */
  const bm=s.boom,bu=(T-bm.t)/FALL,fz=(T-s.fizz.t)/.6,z1=(bm.i?1:-1)*HITZ;let vis=false,sc=1,tilt=0;
  if(m>=0&&T>s.metT){vis=true;const X=sx(m)*TX,sw=(T-s.swap)/.55,a=(T-s.metT)/.4;if(sw>=0&&sw<1){hold.x=lerp(-X,X,ease(sw));hold.y=MY+Math.sin(sw*PI)*.35;tilt=sx(m)*Math.sin(sw*PI)*1.3}else{hold.x=X;hold.y=MY+(a<1?(1-ease(Math.max(a,0)))*1.6:0)+Math.sin(T*3)*.03}sc=pop(a)*(1.05+.06*Math.sin(T*11)+Math.min(G.rally*.012,.2));met.position.set(hold.x+(calm?0:Math.sin(T*47)*.006),hold.y,0)}
  else if(bu>=0&&bu<1){vis=true;const X=sx(bm.i)*TX,e=bu,q=1-e;met.position.set(q*q*X+2*q*e*X*.5+e*e*bm.x,q*q*MY+2*q*e*2.75+e*e*(H+.1),e*e*z1);sc=1.2+e*1.2;tilt=e<.4?-sx(bm.i)*.5:0;tail.rotation.x=e>.4?-z1*.5:0}
  else if(fz>=0&&fz<1){vis=true;met.position.set(sx(s.fizz.i)*TX,MY-fz*fz*.7,0);sc=1-fz*.95}
  met.visible=vis;if(vis){met.scale.setScalar(Math.max(sc,.02));rock.rotation.set(T*2.2,T*1.7,0);tail.rotation.z=tilt;tail.scale.set(1,.85+.15*Math.sin(T*31)+.1*Math.sin(T*19),1);if(!(bu>=0&&bu<1))tail.rotation.x=0}
  hot.visible=m>=0&&G.phase==='rally';if(hot.visible){const p=G.ball.p;hot.position.set(p.x,p.y,p.z);hot.scale.setScalar(.24+.03*Math.sin(T*25))}
  const c=T-bm.t-FALL,wv=c>=0&&c<.6;wave.visible=wv;if(wv){const q=c/.6;wave.position.set(bm.x,H+.012,z1);wave.scale.setScalar(.2+q*1.1);waveM.opacity=1-q}
  dome.visible=c>=0&&c<.34;if(dome.visible){const q=c/.34;dome.position.set(bm.x,H,z1);dome.scale.setScalar(.25+.62*Math.sqrt(q));domeM.color.setHex(q<.3?0xffffff:q<.62?0xffe05a:0xff8b33);domeM.opacity=q<.5?.95:1.9*(1-q)}
  scar.visible=c>=0&&c<3;if(scar.visible){scar.position.set(bm.x,H+.007,z1);scarM.opacity=clamp((3-c)*1.2,0,1);scar.scale.setScalar(c<.12?.4+c*5:1)}
  const rn=m>=0||c>-FALL&&c<.8;rain.visible=rn;if(rn){for(let i=0;i<RN;i++){const q=RB[i],v=(T*q.s+q.o)%1,a=q.a+(v-.5)*.5;ro.position.set(Math.sin(a)*34,q.y+3.4-v*7,-Math.cos(a)*34);ro.rotation.set(0,-a,.95+(q.a>1.5?0:0));ro.scale.setScalar(Math.sin(v*PI));ro.updateMatrix();rain.setMatrixAt(i,ro.matrix)}rain.instanceMatrix.needsUpdate=true}
  /* แรงโน้มถ่วงต่ำ: คนชนะลอยตัวดีใจช้า ๆ คนโดนดาวตกเด้งตามแรงกระแทก */
  if(G.men&&!calm){const q=T-s.win.t,up=(a,h,d)=>a>0&&a<d?4*h*(a/d)*(1-a/d):0,busy=q>=0&&q<1.3;if(busy||shown){for(let i=0;i<2;i++){const M=G.men[i];if(!M?.feet)continue;const h=busy?(i===s.win.w?up(q-.12,.26,1.1):c>=0&&c<.8&&i!==bm.i?up(c,.22,.75):0):0;if(h>.002){M.crouch=-h/Math.exp(-dt*9);for(const e of M.feet)if(e.u>=1)e.p.y=h}else for(const e of M.feet)if(e.u>=1)e.p.y=0}shown=busy}}
}}}};
