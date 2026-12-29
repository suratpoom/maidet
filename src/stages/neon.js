/* ยานแม่นีออน: วงล้อเปลี่ยนกติกาทุกแต้ม ตีลงปุ่มบนฝั่งโน้น วงล้อหมุนใหม่กลางแต้มและแต้มนั้นแพงขึ้น 1
   คนตามอยู่จึงอยากกด คนนำอยู่ไม่อยากให้กด พอมีคนใกล้ชนะ ยานเตือนภัยแดง กติกามาทีละสอง
   กติกาเปลี่ยนค่าสนามเฉพาะใน point / before เท่านั้น ฉากอ่านสถานะจาก G.s ไปวาดใน update */
const H0=.76,PI=Math.PI,STEP=PI/3,BR=.19,BZ=.74,CAP=3;
/* เรียงตามวงล้อ ช่องติดกันคือคู่ที่ซ้อนกันได้ตอนเตือนภัยแดง (ลูกหนักไม่ติดลูกลอย) */
const MUT=[
  {id:'hole',name:'หลุมดำ',tip:'เล็งริมโต๊ะ',two:'เล็งริมโต๊ะ',c:'#9d6bff'},
  {id:'heavy',name:'ลูกหนัก',tip:'ช้อนขึ้นแรง ๆ',two:'ช้อนแรง',c:'#ff8a2b'},
  {id:'wind',name:'ลมแรง',tip:'เล็งสวนลม',two:'สวนลม',c:'#ff62b8'},
  {id:'light',name:'ลูกลอย',tip:'รอจังหวะตบ',two:'รอตบ',c:'#3fdcff'},
  {id:'net',name:'เน็ตสูง',tip:'ช้อนให้ข้าม',two:'ช้อนสูง',c:'#a6f23c'},
  {id:'pair',name:'แต้มคู่',tip:'ได้ทีละสอง',two:'แต้มคู่',c:'#ffd23f'}];
const T={hole:5,holeKnow:.7,heavy:14,heavy2:12.5,serve:11.5,light:6,wind:2.2,windKnow:.45,net:1.5,aim:.02,aimLow:.09};
/* ปุ่มของแต่ละแต้ม สลับซ้ายขวา หมุนครึ่งรอบแล้วเหมือนกันสองฝั่ง */
const BX=[.42,-.42,.42,-.42];
const hush=G=>G.mode==='menu',sg=s=>s?-1:1,out3=u=>1-(1-u)**3;
/* แรงดูดเข้ากลางโต๊ะ ขึ้นกับตำแหน่งลูกอย่างเดียว */
const suck=p=>{const z=Math.abs(p.z),f=Math.min(1,Math.max(0,(1.3-z)/.3))*(p.y>H0-.02&&p.y<2.4?1:0),k=T.hole*f/(p.x*p.x+p.z*p.z+.12);return{x:-k*p.x,y:0,z:-k*p.z}};
/* จำลองลูกไปถึงโต๊ะ ให้คอมพิวเตอร์เล็งปุ่มได้ */
const fly=(G,v0)=>{const E=G.E,b=G.ball,p={...b.p},v={...v0},w=b.w,D=1/240;for(let n=0;n<500;n++){const ux=v.x-E.wind.x,uz=v.z-E.wind.z,s=E.kd*Math.hypot(ux,v.y,uz),m=E.km,f=E.force?E.force(p,v):null,z=p.z,y=p.y;
    v.x+=(-s*ux+m*(w.y*v.z-w.z*v.y)+(f?f.x:0))*D;v.y+=(-E.G-s*v.y+m*(w.z*v.x-w.x*v.z))*D;v.z+=(-s*uz+m*(w.x*v.y-w.y*v.x)+(f?f.z:0))*D;p.x+=v.x*D;p.y+=v.y*D;p.z+=v.z*D;
    if(z*p.z<0&&p.y<H0+E.net+.035)return{ok:false,p,t:n*D};if(y>H0+.02&&p.y<=H0+.02)return{ok:Math.abs(p.x)<.74&&Math.abs(p.z)<1.35&&p.z*b.p.z<0,p,t:n*D}}return{ok:false,p,t:2}};
const aimAt=(G,x,z)=>{if(!fly(G,G.ball.v).ok)return;let v={...G.ball.v},r;for(let i=0;i<6;i++){r=fly(G,v);v={x:v.x+(x-r.p.x)/r.t,y:v.y,z:v.z+(z-r.p.z)/r.t}}r=fly(G,v);if(r.ok&&Math.hypot(r.p.x-x,r.p.z-z)<.12)G.ball.v=v};

const core={
  /* เลือกช่องถัดไป ไม่ซ้ำช่องเดิม และวนครบทุกช่องก่อนเริ่มรอบใหม่ */
  draw(G){const S=G.s;if(!S.bag.length||S.bag.length===1&&S.bag[0]===S.last)S.bag=[0,1,2,3,4,5];const R=()=>G.dice('w'+(S.rn=(S.rn||0)+1));let i;do i=R()*S.bag.length|0;while(S.bag[i]===S.last);const k=S.bag.splice(i,1)[0];S.last=k;return S.red?[k,(k+1)%6]:[k]},
  roll(G,d,turns){const S=G.s;S.pick=core.draw(G);if(S.pick.some(k=>MUT[k].id==='wind'))S.dir=(G.dice('d'+S.rn)<.5?1:-1)*G.flip;const a=S.ang,to=S.pick[0]*STEP+(S.pick.length>1?STEP/2:0);let b=a+turns*2*PI;b+=((to-b)%(2*PI)+2*PI)%(2*PI);S.spin={t:G.t,d,a,b}},
  /* ใช้กติกาที่วงล้อเลือก */
  apply(G){const S=G.s,E=G.E,has=id=>S.sel.some(k=>MUT[k].id===id);S.sel=S.pick;S.pick=null;S.has=has;S.g=has('heavy')?S.sel.length>1?T.heavy2:T.heavy:has('light')?T.light:9.81;
    E.cor=has('light')?.9:.88;E.force=has('hole')?suck:null;E.wind.x=has('wind')?S.dir*T.wind:0;E.know=has('hole')?T.holeKnow:has('wind')?S.sel.length>1?.68:T.windKnow:.6;G.net(has('net')?T.net:1);core.price(G)},
  price(G){const S=G.s;S.pair=S.pair||S.has('pair');S.stake=Math.min(CAP,1+S.press+(S.pair?1:0));core.hint(G,S.sel)},
  /* ป้ายใต้สกอร์บอกเสมอว่าต้องเล่นอย่างไร จอตั้งไม่มีที่ให้จอโฮโลแกรมตัวใหญ่ */
  hint(G,l){const m=l.map(k=>MUT[k]);G.hint(m.length>1?m[0].two+' + '+m[1].two:m[0].name+' '+m[0].tip)},
  names:l=>l.map(k=>MUT[k].name).join(' + '),
  /* ตัวร้าย: เฉพาะตอนคอมพิวเตอร์เล่นเป็นจอมพลซูม */
  boss:(G,f)=>{if(!hush(G)&&!G.duo)G.men?.[1]?.look?.[f]?.()},
  jingle(G,at=0){if(hush(G))return;const n=G.snd;for(const k of G.s.sel){const id=MUT[k].id;
      if(id==='hole'){n.tone(520,55,.7,.3,'sine',at);n.noise(260,1.2,.6,.25,'bandpass',at,.3,1500)}
      else if(id==='heavy'){n.tone(130,45,.4,.7,'sine',at);n.noise(180,.7,.25,.5,'lowpass',at)}
      else if(id==='wind'){n.noise(900,1.1,.8,.4,'bandpass',at,.3,2400)}
      else if(id==='light'){n.tone(520,1250,.45,.22,'sine',at);n.tone(780,1870,.45,.12,'sine',at+.08)}
      else if(id==='net'){for(let i=0;i<4;i++)n.tone(330*1.26**i,340*1.26**i,.09,.22,'square',at+i*.07)}
      else{n.tone(1318,1318,.16,.25,'triangle',at);n.tone(1760,1760,.4,.28,'triangle',at+.11)}
      at+=.16}}};

const rule={T,title:'วงล้อเปลี่ยนกติกา',text:'วงล้อสุ่มกติกาใหม่ทุกแต้ม ตีลงปุ่มชมพูฝั่งโน้นได้หมุนใหม่ แต้มนั้นมีค่าเพิ่ม 1 ช่วงท้ายกติกามาทีละสอง',
  mission:{text:'กดปุ่มวงล้อแล้วชนะแต้มนั้นให้ได้',done:G=>(G.s.won?.[0]||0)>=1},
  bot:{k:.3,tf:.72,w:.61,v:2.3,rc:.33},
  start(G){const S=G.s;Object.assign(S,{sel:[],bag:[],pick:null,last:-1,red:false,redT:-99,g:9.81,stake:1,press:0,by:[0,0],won:[0,0],n:0,o:G.dice('o')*6|0,
      btn:{on:false,x:0},spin:{t:-99,d:1,a:0,b:0},ang:0,slot:0,pend:null,zap:{t:-99,x:0,z:0},thud:{t:-99,x:0,z:0},dir:1,cheer:-99,w:0,star:false,over:null});core.boss(G,'calm')},
  point(G){const S=G.s,first=!S.pick;S.press=0;S.pair=false;S.by=[0,0];S.btn.on=false;S.btn.x=BX[(S.n+++S.o)%4];if(!S.pick)core.roll(G,.8,1);core.apply(G);G.E.G=9.81;S.sg=Math.min(S.g,T.serve);
    const say=()=>{G.msg(-1,core.names(S.sel),1.05);core.jingle(G)};first?G.later(.8,say):say()},
  serve(G){const S=G.s;if(S.sg)G.E.G=S.sg},
  before(G){const S=G.s;if(S.pick){core.apply(G);core.jingle(G)}G.E.G=S.g},
  hit(G,e){const S=G.s,v=G.ball.v,f=e.side?1:-1;
    if(e.sup&&!(Math.hypot(v.x,v.y,v.z)<34&&v.z*f>.8)){v.x=-G.ball.p.x*.4;v.y=2.3;v.z=3.6*f}
    else if(!e.sup&&!hush(G)&&!G.online&&!G.human(e.side)&&S.btn.on&&Math.random()<(G.score[e.side]<G.score[1-e.side]?T.aimLow:T.aim))aimAt(G,S.btn.x*sg(e.side),-sg(e.side)*BZ)},
  bounce(G,e){const S=G.s,B=S.btn;if(!hush(G)&&S.has('heavy')){S.thud={t:G.t,x:e.p.x,z:e.p.z};G.snd.tone(110,48,.16,.5);G.shake(.35)}else if(!hush(G)&&S.has('light'))G.snd.tone(700,1300,.12,.1,'sine');
    if(!e.good)return;if(!G.rally){B.on=true;return}if(!B.on)return;
    const x=B.x*sg(e.by),z=-sg(e.by)*BZ;if(Math.hypot(e.p.x-x,e.p.z-z)>BR+G.R)return;
    B.on=false;S.press++;S.by[e.by]++;S.zap={t:G.t,x,z};core.roll(G,.42,0);S.stake=Math.min(CAP,S.stake+1);core.hint(G,S.pick);
    G.msg(-1,(S.pick.length>1?'':'หมุนใหม่ ')+core.names(S.pick),.95);G.meter(e.by,.08);G.burst({x,y:H0+.05,z},3);if(!hush(G)){G.shake(.8);G.snd.tone(220,1500,.22,.35,'square');G.snd.noise(2600,.9,.25,.35)}},
  score(G){return G.s.stake},
  end(G,{w}){const S=G.s;S.cheer=G.t;S.w=w;if(S.by[w])S.won[w]++;S.pick=null;S.btn.on=false;const [a,b]=G.score,hi=Math.max(a,b),n=G.snd,q=hush(G);
    if(hi>=G.goal&&(Math.abs(a-b)>=2||hi>=G.goal+6)){
      /* จบเกม: คนชนะทำวงล้อพัง ยานกลายเป็นงานเลี้ยง ถ้าจอมพลชนะ ไฟแดงค้างไว้ */
      S.over={w,boss:w===1&&!G.duo};if(q)return;
      if(S.over.boss){[330,262,196,131].forEach((f,i)=>n.tone(f,f*.94,.32,.3,'sawtooth',.25+i*.2));G.later(.55,()=>G.shake(1.2));return}
      core.boss(G,'fall');G.later(.3,()=>{G.msg(-1,G.duo?'วงล้อพังแล้ว':'ยึดยานแม่ได้แล้ว',1.1);G.shake(1.7);n.noise(420,.6,.7,.7,'lowpass');n.tone(190,40,.6,.6,'sine');for(const f of[1,-1])G.burst({x:-2.6*f,y:1.7,z:-6.1*f},3);
        [523,659,784,1047,784,1047,1319].forEach((f,i)=>{n.tone(f,f,.2,.26,'triangle',.12+i*.13);n.tone(f/2,f/2,.2,.14,'square',.12+i*.13)})});return}
    if(w===0&&S.by[0]&&!S.star){S.star=true;if(!q&&!G.duo&&(S.red||hi<G.goal-2))G.later(.7,()=>{G.msg(0,'ได้ดาวภารกิจ',.7);n.tone(1568,1568,.14,.25,'triangle');n.tone(2093,2093,.35,.25,'triangle',.1)})}
    if(!S.red&&hi>=G.goal-2){S.red=true;S.redT=G.t;S.bag=[];core.boss(G,'rage');G.later(.5,()=>{G.msg(-1,'เตือนภัย กติกาคู่',.9);if(!hush(G)){G.shake(1.2);for(let i=0;i<3;i++){G.snd.tone(620,900,.2,.22,'sawtooth',i*.24);G.snd.tone(900,620,.1,.18,'sawtooth',i*.24+.14)}}})}
    core.roll(G,1.35,2)},
  tick(G,dt){const S=G.s,E=G.E;if(!S.spin)return;
    if(G.phase==='toss'&&E.G!==S.sg){const v=G.ball.v,t=.215/Math.max(Math.abs(v.x),.3);if(t-(.104/t+4.9*t-v.y)/9.81<dt*2.5+.004)E.G=S.sg}
    const q=S.spin,u=Math.min(1,(G.t-q.t)/q.d);S.ang=q.a+(q.b-q.a)*out3(Math.max(0,u));const k=Math.floor(S.ang/STEP+.5);if(k!==S.slot){S.slot=k;S.tickT=G.t;if(!hush(G))G.snd.tone(1500,900,.035,.16,'square')}}};

const NETK=T.net,LIGHT={sun:0xf3e6ff,sunI:2.3,pos:[-4.2,8,4.6],sky:0xc3b4ff,ground:0x6b3fb4,hemi:1.3};
/* ไอคอนของแต่ละกติกา ใช้ชุดเดียวกันบนวงล้อ ป้ายข้างเน็ต และจอโฮโลแกรม (x,y = กลางภาพ s = ครึ่งความกว้าง) */
const NAVY='#1b2233';
const glyph=(c,k,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineCap=c.lineJoin='round';
  const two=(draw,w=20)=>{c.strokeStyle=NAVY;c.lineWidth=w+18;draw();c.stroke();c.strokeStyle='#fff';c.lineWidth=w;draw();c.stroke()},solid=draw=>{c.strokeStyle=NAVY;c.lineWidth=20;draw();c.stroke();c.fillStyle='#fff';draw();c.fill()};
  if(k===0){two(()=>{c.beginPath();for(let i=0;i<=46;i++){const a=i/46*PI*4.1+.4,r=12+i*1.42;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}},17);c.fillStyle=NAVY;c.beginPath();c.arc(0,0,15,0,7);c.fill()}
  else if(k===1){two(()=>{c.beginPath();c.arc(0,-50,19,0,7)},15);solid(()=>{c.beginPath();c.moveTo(-40,-30);c.lineTo(40,-30);c.lineTo(76,58);c.quadraticCurveTo(78,68,68,68);c.lineTo(-68,68);c.quadraticCurveTo(-78,68,-76,58);c.closePath()});c.fillStyle=NAVY;c.font='800 italic 62px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('100',-4,26)}
  else if(k===2){for(const [yy,x0,x1,r,f] of[[-26,-66,24,24,-1],[4,-78,46,0,1],[32,-52,16,22,1]])two(()=>{c.beginPath();c.moveTo(x0,yy);c.lineTo(x1,yy);if(r)f<0?c.arc(x1,yy-r,r,PI/2,-PI*.85,true):c.arc(x1,yy+r,r,-PI/2,PI*.85)},15)}
  else if(k===3){for(const f of[-1,1]){solid(()=>{c.beginPath();c.moveTo(f*22,8);c.quadraticCurveTo(f*44,-54,f*92,-50);c.quadraticCurveTo(f*92,-26,f*76,-16);c.quadraticCurveTo(f*82,2,f*62,10);c.quadraticCurveTo(f*56,30,f*24,28);c.closePath()})}solid(()=>{c.beginPath();c.arc(0,16,38,0,7)});c.fillStyle='#bfeeff';c.beginPath();c.arc(8,26,21,0,7);c.fill()}
  else if(k===4){two(()=>{c.beginPath();c.rect(-62,10,124,52);for(const q of[-31,0,31]){c.moveTo(q,10);c.lineTo(q,62)}c.moveTo(-62,36);c.lineTo(62,36)},9);solid(()=>{c.beginPath();c.moveTo(0,-78);c.lineTo(42,-34);c.lineTo(17,-34);c.lineTo(17,-6);c.lineTo(-17,-6);c.lineTo(-17,-34);c.lineTo(-42,-34);c.closePath()})}
  else{c.font='800 italic 112px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=26;c.strokeStyle=NAVY;c.strokeText('x2',-4,8);c.fillStyle='#fff';c.fillText('x2',-4,8)}
  c.restore()};
/* ลูกศรหมุนรอบ บนปุ่มโต๊ะ */
const again=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s/100,s/100);c.lineCap=c.lineJoin='round';for(const [w,k] of[[42,NAVY],[21,'#fff']]){c.strokeStyle=c.fillStyle=k;c.lineWidth=w;for(const a of[0,PI]){c.save();c.rotate(a);c.beginPath();c.arc(0,0,50,-PI*.86,-PI*.16);c.stroke();c.lineWidth=w-19+(w>30?0:8);c.beginPath();c.moveTo(24,-18);c.lineTo(68,-18);c.lineTo(52,18);c.closePath();c.fill();c.stroke();c.restore();c.lineWidth=w}}c.restore()};

export default {
id:'neon', name:'ยานแม่นีออน', bg:'#1b1248',
light:LIGHT,
ball:0xffffff,
table:{top:'#1d1767',line:'#8ff4ff',side:0x2a1c7c,leg:0x5a49c8,net:'rgba(150,235,255,.62)',tape:'#ffffff',noLegs:true,
  paint(c,w,h){ /* ลายวงจรเรืองแสงจาง ๆ หมุนครึ่งรอบแล้วเหมือนกันทั้งสองฝั่ง */
    for(const f of[0,1]){c.save();if(f){c.translate(w,h);c.rotate(PI)}c.lineJoin=c.lineCap='round';
      const g=c.createLinearGradient(0,0,0,h*.5);g.addColorStop(0,'#2a1f8c');g.addColorStop(1,'#1d1767');c.fillStyle=g;c.fillRect(0,0,w,h*.5);
      c.strokeStyle='#3a2fae';c.lineWidth=7;for(const r of[250,330,410]){c.beginPath();c.arc(w/2,h/2,r,PI,2*PI);c.stroke()}
      for(const [x,y,q,l] of[[90,60,1,250],[150,60,1,170],[934,60,-1,250],[874,60,-1,170]]){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+l);c.lineTo(x+q*70,y+l+70);c.lineTo(x+q*70,y+l+150);c.stroke();c.fillStyle='#4b3fc8';c.beginPath();c.arc(x+q*70,y+l+160,14,0,7);c.fill()}
      c.restore()}}},
rule,
build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,add,lathe,lerp,clamp,H,W,L,NET,calm}=K,root=K.root,BK=THREE.BackSide,DS=THREE.DoubleSide,up=new THREE.Vector3(0,1,0);
let sd=23;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
/* รวมหลายสีเป็นชิ้นเดียว */
const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
const tint=()=>toon(0xffffff,{vertexColors:true}),neon=()=>flat(0xffffff,{vertexColors:true});
const both=l=>l.concat(l.map(([g,c])=>[g.clone().rotateY(PI),c]));
/* วางของที่มุม a องศา (0 = หลังคู่แข่ง) ห่าง q เมตร หันหน้าเข้าโต๊ะ */
const at=(g,a,q,y=0)=>{a*=PI/180;return g.rotateY(-a).translate(Math.sin(a)*q,y,-Math.cos(a)*q)};
const fat=(g,t)=>{const q=g.clone(),p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*t,p.getY(i)+n.getY(i)*t,p.getZ(i)+n.getZ(i)*t);return q};
const PUR=0x4a37a8,DEEP=0x33247f,LAV=0x8d7be6,PK=0xff4fb0,CY=0x45e9ff,LM=0xb4ff3d,GD=0xffd23f,WH=0xf6f1ff,RED=0xff3b52;

/* ================= นอกยาน: ฟ้า ดาวเคราะห์ เมืองนีออน ================= */
let sky;const skyM=flat(0xffffff,{side:BK,depthWrite:false,fog:false,map:cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,'#150d45'],[.32,'#2a1470'],[.47,'#5b1f9a'],[.56,'#b32f9c'],[.62,'#ff5c93'],[.68,'#ff9a7a'],[.74,'#c23f97'],[1,'#3b1a80']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<190;i++){c.fillStyle=['#ffffff','#ffd9f3','#bff4ff'][i%3];const s=1+r()*2.2;c.globalAlpha=.4+r()*.6;c.beginPath();c.arc(r()*w,r()*h*.5,s,0,7);c.fill()}c.globalAlpha=1;
    for(let i=0;i<13;i++){const x=r()*w,y=h*(.5+r()*.13),l=60+r()*120;c.fillStyle=i%2?'rgba(255,170,190,.55)':'rgba(120,40,160,.5)';for(const q of[-w,0,w]){c.beginPath();c.ellipse(x+q,y,l,4+r()*5,0,0,7);c.fill()}}})});
{ const g=new THREE.SphereGeometry(66,28,22),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,clamp((Math.asin(clamp(p.getY(i)/66,-1,1))*180/PI+25)/60,.002,.998));sky=add(root,g,skyM)}
{ /* ดาวเคราะห์ชมพูมีวงแหวน กับดวงสีฟ้าฝั่งตรงข้าม */
  const t=cvs(16,256,(c,w,h)=>{['#ffb1d8','#ff7cc0','#ff9ccb','#e8489f','#ff7cc0','#ffd0a8','#ff8fae','#e8489f','#ff7cc0','#c4368f'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(0,i*h/10,w,h/10+1)})});
  const g=new THREE.Group();g.position.set(9.6,2.2,-43.2);g.rotation.set(.34,0,-.36);root.add(g);add(g,new THREE.SphereGeometry(3.5,30,18),toon(0xffffff,{map:t,fog:false}),{ink:true});
  const ringG=[[4.3,5,0x8ff4ff],[5.15,5.9,0xffffff],[6.05,6.35,0x8ff4ff]].map(([a,b,c])=>[new THREE.RingGeometry(a,b,60).rotateX(PI/2),c]);add(g,paint(ringG),flat(0xffffff,{vertexColors:true,side:DS,fog:false}));
  const b=new THREE.Group();b.position.set(-9.6,2.3,43.2);root.add(b);add(b,new THREE.SphereGeometry(3.7,28,16),toon(0x3fc8ff,{fog:false}),{ink:true});const cr=[];for(const [x,y,s] of[[-1.5,1,.8],[.9,-.3,1],[1.7,1.5,.55],[-.6,-1.9,.6],[-2.4,-.7,.5]]){const d=new THREE.CircleGeometry(s,20),z=-Math.sqrt(3.73*3.73-x*x-y*y);d.rotateY(PI);d.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,-1),new THREE.Vector3(x,y,z).normalize()));cr.push(d.translate(x,y,z))}add(b,merge(cr),toon(0x2aa3e4,{fog:false}));
}
{ /* เมืองสามชั้นระยะ ภาพหน้าต่างใบเดียว ย้อมสีรายตึก */
  const t=cvs(256,256,(c,w)=>{c.fillStyle='#5e5e5e';c.fillRect(0,0,w,w);for(let y=0;y<6;y++)for(let x=0;x<4;x++){c.fillStyle=(x*7+y*5+(y>>1))%6===0?'#ffffff':(x*3+y*2)%5===0?'#a8a8a8':'#4e4e4e';c.fillRect(x*64+9,y*42.6+9,46,23)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const list=[],sign=[],SC=[PK,CY,LM,GD,0xb98cff];
  [[21,26,-3.4,1.5,[0x5a48e8,0x4a66f0,0x7440e0]],[31,32,-3,3.4,[0xa04df0,0x7a55ff,0xc04fe0]],[45,38,-1,6,[0xe05ac8,0xc858e8,0xff6fae]]].forEach(([d,n,lo,hi,cs],j)=>{for(let i=0;i<n;i++){const a=(i+r()*.5)/n*PI*2,w=2.2+r()*2.4*(d/24),near=Math.min(...[12.6,192.6].map(z=>Math.abs((a*180/PI-z+540)%360-180))),top=j&&near<(j>1?13:9)?-4:lo+r()*(hi-lo),h=top+24,put=(g)=>g.rotateY(-a).translate(Math.sin(a)*d,0,-Math.cos(a)*d),box=(bw,bh,y,uv=1)=>{const g=new THREE.BoxGeometry(bw,bh,bw*.8),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,uv?u.getX(k)*Math.max(1,Math.round(bw/1.9)):.01,uv?u.getY(k)*Math.max(1,Math.round(bh/2.4)):.01);return g.translate(0,y,0)};
      const col=cs[i%3];list.push([put(box(w,h,top-h/2)),col]);const k=(i*7+j)%5;if(k===0)list.push([put(box(w*.6,1.4,top+.7)),col],[put(new THREE.ConeGeometry(.12*d/20,2.4*d/24,5).translate(0,top+1.4+1.2*d/24,0)),col]);else if(k===1)list.push([put(new THREE.SphereGeometry(w*.42,10,6,0,PI*2,0,PI/2).translate(0,top,0)),col]);else if(k===3)list.push([put(box(w*.7,.9,top+.45)),col]);
      if((i+j)%3===0){const s=SC[(i+j*2)%5],b=new THREE.BoxGeometry(.32*d/21,2.1*d/21,.2).translate((i%2?1:-1)*w*.3,top-1.5*d/21,w*.42);sign.push([put(b),s])}else if((i+j)%4===0)sign.push([put(new THREE.BoxGeometry(w*1.02,.16*d/21,w*.84).translate(0,top-.25,0)),SC[(i*3+j)%5]])}});
  add(root,paint(list),flat(0xffffff,{map:t,vertexColors:true,fog:false}));add(root,paint(sign),neon());
}
/* รถบินวิ่งสวนกันสองเลน */
const CN=22,cars=new THREE.InstancedMesh(paint([[rbox(.95,.24,.42,.06,1),0xffffff],[rbox(.42,.2,.34,.05,1).translate(-.04,.18,0),0x2a1f6a],[new THREE.BoxGeometry(1.5,.05,.12).translate(-1.2,0,0),0xffe9a8]]),neon(),CN),CB=[...Array(CN)].map((_,i)=>({a:i/CN*PI*2+rr(-.1,.1),q:i%2?15.5:18.5,y:i%2?rr(.95,1.5):rr(1.9,2.7),s:i%2?1:-1}));{const q=new THREE.Color();CB.forEach((_,i)=>cars.setColorAt(i,q.set([PK,CY,LM,GD,0xffffff][i%5])))}cars.frustumCulled=false;root.add(cars);

/* ================= ตัวยาน ================= */
{ /* พื้นเงา */
  const R=8.95,t=cvs(1024,1024,(c,w)=>{const m=w/2,k=m/R,g=c.createRadialGradient(m,m,3.6*k,m,m,m);g.addColorStop(0,'#1c1352');g.addColorStop(.5,'#2a1a6c');g.addColorStop(.84,'#56288c');g.addColorStop(1,'#a83f96');c.fillStyle=g;c.fillRect(0,0,w,w);
      /* เงาสะท้อนไฟเมืองบนพื้นมัน */
      for(let i=0;i<90;i++){const a=r()*PI*2,l=.7+r()*2.3,b=.05+r()*.13;c.save();c.translate(m,m);c.rotate(a);c.fillStyle=['rgba(255,120,190,.20)','rgba(110,230,255,.16)','rgba(190,120,255,.22)'][i%3];c.beginPath();c.moveTo(-b*k,-R*k);c.lineTo(b*k,-R*k);c.lineTo(b*.5*k,-(R-l)*k);c.lineTo(-b*.5*k,-(R-l)*k);c.fill();c.restore()}
      /* แท่นกลาง แผ่นหกเหลี่ยม */
      c.save();c.beginPath();c.arc(m,m,3.9*k,0,7);c.clip();c.fillStyle='#40308f';c.fillRect(0,0,w,w);const s=.5*k;for(let y=-9;y<10;y++)for(let x=-9;x<10;x++){const X=m+(x+(y&1)*.5)*s*1.732,Y=m+y*s*1.5,q=Math.hypot(X-m,Y-m)/k;c.fillStyle=(x*2+y*5)%7===0?'#3a2888':q<2.1?'#2c1f70':'#241960';c.beginPath();for(let i=0;i<6;i++){const a=i*PI/3+PI/6;c.lineTo(X+Math.cos(a)*s*.95,Y+Math.sin(a)*s*.95)}c.fill()}
      const e=c.createRadialGradient(m,m,2.6*k,m,m,3.9*k);e.addColorStop(0,'rgba(255,79,176,0)');e.addColorStop(1,'rgba(255,79,176,.30)');c.fillStyle=e;c.fillRect(0,0,w,w);
      c.fillStyle='rgba(190,170,255,.13)';c.beginPath();c.moveTo(0,w*.60);c.lineTo(w,w*.28);c.lineTo(w,w*.40);c.lineTo(0,w*.72);c.fill();c.restore()});
  add(root,new THREE.CircleGeometry(R,64),toon(0xffffff,{map:t}),{rot:[-PI/2,0,0],recv:true});
}
/* เส้นไฟบนพื้นและขอบห้อง: สามสีแยกวัสดุ เพื่อเปลี่ยนเป็นแดงตอนเตือนภัย */
const ringAt=(q,w,y)=>new THREE.RingGeometry(q-w/2,q+w/2,80).rotateX(-PI/2).translate(0,y,0),spoke=(a,q0,q1,w,y)=>at(new THREE.PlaneGeometry(w,q1-q0).rotateX(-PI/2),a,(q0+q1)/2,y);
const tubeRing=(q,y,t)=>new THREE.TorusGeometry(q,t,5,64).rotateX(PI/2).translate(0,y,0);
const cyM=flat(CY),pkM=flat(PK),lmM=flat(LM),haloM=flat(0x7f6bff,{transparent:true,opacity:.34,depthWrite:false});
{ const c=[],p=[],l=[],h=[];for(let i=0;i<20;i++){c.push(spoke(i*18,4.12,8.05,.035,.006));h.push(spoke(i*18,4.12,8.05,.17,.003))}for(const q of[5.1,6.3,7.4]){c.push(ringAt(q,.035,.006));h.push(ringAt(q,.18,.003))}
  for(let i=0;i<4;i++)for(const e of[2.95,3.3]){const s=new THREE.Shape();s.moveTo(-.34,0);s.lineTo(0,.24);s.lineTo(.34,0);s.lineTo(.34,.13);s.lineTo(0,.37);s.lineTo(-.34,.13);p.push(new THREE.ShapeGeometry(s).rotateX(-PI/2).translate(0,.007,-e).rotateY(i*PI/2+PI/4))}p.push(ringAt(3.95,.1,.008),tubeRing(8.12,.47,.05));h.push(ringAt(3.95,.42,.003),ringAt(7.98,.26,.004));p.push(tubeRing(8.72,3.32,.05));
  const rib=(a,o,t)=>{const v=[[.4,8.8],[1.6,9],[3,8.7],[4.3,7.6],[5.2,6.3]].map(([y,q])=>new THREE.Vector3(Math.sin(a)*(q-o),y,-Math.cos(a)*(q-o)));return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v),10,t,o?5:7)};
  for(let i=0;i<10;i++)l.push(rib((i+.5)*PI/5,.2,.05));add(root,merge(c),cyM);add(root,merge(p),pkM);add(root,merge(l),lmM);add(root,merge(h),haloM);
  /* โครงยาน: ขอบหน้าต่าง ซี่โครง ปีกจานบิน โต๊ะควบคุม */
  const hull=[[lathe([[9.15,-.6],[9.15,.4],[8.9,.56],[8.25,.52],[8.08,.4],[8.08,0]],64),PUR],[lathe([[12.6,-.9],[12.75,.2],[12.3,.66],[11.7,.5],[9.1,.12]],60),LAV],[tubeRing(6.3,5.2,.3),PUR]];for(let i=0;i<10;i++){const a=(i+.5)*PI/5;hull.push([rib(a,0,.17),PUR]);hull.push([at(rbox(.62,.5,.5,.08,2),a*180/PI,8.35,.25),LAV])}
  const half=[];
  /* โต๊ะควบคุมใต้จอโฮโลแกรม */
  half.push([at(rbox(2.3,.46,.62,.1,2),28,6.95,.23),PUR],[at(rbox(2.36,.1,.86,.04,2).rotateX(.34),28,6.85,.52),LAV]);
  for(let i=0;i<7;i++)half.push([at(new THREE.CylinderGeometry(.07,.07,.07,8).translate((i-3)*.3,0,i%2*.16-.02).rotateX(.34),28,6.72,.6),[PK,CY,LM,GD,PK,CY,LM][i]]);
  for(const a of[-68,68]){half.push([at(rbox(1.7,.62,.5,.1,2),a,7.55,.31),PUR],[at(rbox(1.76,.1,.72,.04,2).rotateX(.4),a,7.45,.68),LAV]);for(let i=0;i<5;i++)half.push([at(new THREE.CylinderGeometry(.08,.08,.07,8).translate((i-2)*.3,0,0).rotateX(.4),a,7.4,.76),[CY,PK,GD,LM,PK][i]])}
  add(root,paint(hull.concat(both(half))),tint(),{ink:true,recv:true});
}
/* ไฟวิ่งรอบปีกจานบิน กับไฟฉุกเฉินบนซี่โครง */
const rim=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,6,4),flat(0xffffff),40),siren=new THREE.InstancedMesh(paint([[new THREE.SphereGeometry(.2,10,4,0,PI*2,0,PI/2).scale(1,1.3,1),0xffffff],[new THREE.CylinderGeometry(.25,.27,.09,10).translate(0,-.04,0),0x2a1f6a]]),flat(0xb7a4ff,{vertexColors:true}),10);{const M=new THREE.Matrix4(),q=new THREE.Color();for(let i=0;i<40;i++){const a=i*PI/20;rim.setMatrixAt(i,M.makeTranslation(Math.sin(a)*12.3,.72,-Math.cos(a)*12.3));rim.setColorAt(i,q.set(i%2?PK:CY))}for(let i=0;i<10;i++){const a=(i+.5)*PI/5;siren.setMatrixAt(i,M.makeTranslation(Math.sin(a)*8.05,.56,-Math.cos(a)*8.05))}root.add(rim,siren)}
{ /* เงาแสงบนกระจก */
  const l=[];for(let i=0;i<10;i++)for(const [x,w] of[[-.9,.5],[-.2,.16]]){const s=new THREE.Shape();s.moveTo(x-.5,.75);s.lineTo(x+w-.5,.75);s.lineTo(x+w+.5,3.2);s.lineTo(x+.5,3.2);l.push(at(new THREE.ShapeGeometry(s),i*36,8.7))}add(root,merge(l),flat(0xffffff,{transparent:true,opacity:.09,depthWrite:false,side:DS}))}
{ /* โต๊ะลอยบนแรงแม่เหล็ก */
  const e=[],b=[];for(const z of[-.82,.82]){e.push([lathe([[.0,0],[.5,0],[.52,.06],[.4,.13],[.2,.16],[0,.16]],20).translate(0,0,z),PUR],[lathe([[.0,.6],[.12,.6],[.3,.66],[.34,.71],[0,.72]],16).translate(0,0,z),LAV]);b.push(new THREE.CylinderGeometry(.25,.17,.46,20,1,true).translate(0,.385,z))}
  add(root,paint(e),tint(),{ink:true,cast:true}).userData.play=true}
const liftM=flat(CY,{transparent:true,opacity:.5,depthWrite:false,side:DS}),lift=add(root,merge([-.82,.82].map(z=>new THREE.CylinderGeometry(.27,.17,.46,20,1,true).translate(0,.385,z))),liftM);lift.userData.play=true;

/* ================= ผู้ชมตาเดียว: ในจานบินครอบแก้ว กับแถวที่ชะโงกอยู่นอกหน้าต่าง ================= */
const PODS=[],HUE=[0x7dff6a,0xff8ad0,0x59dcff,0xffb43f,0xb58bff,0xff6f6f];
for(const f of[0,180])for(const [a,q,y,s] of[[37.5,7.5,1.02,1],[47,7.1,1.92,.95],[57,7.3,.95,.9],[-39.5,7.3,1.0,1],[-49,7.0,1.95,.95],[-66,7,1.5,.9]]){const t=(a+f)*PI/180;PODS.push({x:Math.sin(t)*q,y,z:-Math.cos(t)*q,s,pod:1})}
const NP=PODS.length;for(const f of[0,180])for(const [a,s] of[[-13.6,1.2],[-8.4,1.42],[7.4,1.2],[10.9,1.45],[14.6,1.15]]){const t=(a+f)*PI/180;PODS.push({x:Math.sin(t)*9.45,y:.42,z:-Math.cos(t)*9.45,s,pod:0})}
const NA=PODS.length;PODS.forEach((p,i)=>{p.o=r()*7;p.c=HUE[(i*5+(i>>2))%6];p.dx=0;p.dy=0;p.dz=1;p.hop=.7+r()*.6});
const bodyG=merge([lathe([[0,-.02],[.19,0],[.25,.09],[.25,.24],[.21,.4],[.12,.5],[0,.53]],11),new THREE.SphereGeometry(.078,6,4).scale(1,1.7,1).rotateZ(-.7).translate(.29,.25,0),new THREE.SphereGeometry(.078,6,4).scale(1,1.7,1).rotateZ(.7).translate(-.29,.25,0),...[-1,1].flatMap(f=>[new THREE.CylinderGeometry(.018,.022,.17,4,1,true).rotateZ(-f*.35).translate(f*.11,.55,0),new THREE.SphereGeometry(.054,5,4).translate(f*.14,.65,0)])]),
  dishG=lathe([[0,-.24],[.22,-.21],[.36,-.1],[.66,-.02],[.7,.03],[.62,.08],[.4,.1],[0,.1]],16);
const inst=(g,m,n)=>{const i=new THREE.InstancedMesh(g,m,n);i.frustumCulled=false;root.add(i);return i},inkB=()=>flat(0x15162e,{side:BK});
const bodyI=inst(bodyG,toon(0xffffff),NA),bodyK=inst(fat(bodyG,.028),inkB(),NA),dishI=inst(paint([[dishG,LAV],[new THREE.TorusGeometry(.69,.035,4,16).rotateX(PI/2).translate(0,.03,0),GD]]),tint(),NP),dishK=inst(fat(dishG,.03),inkB(),NP),eyeI=inst(new THREE.SphereGeometry(.17,11,7),flat(0xffffff),NA),eyeK=inst(new THREE.SphereGeometry(.192,10,7),inkB(),NA),pupI=inst(new THREE.SphereGeometry(.09,7,5),flat(0x1b2233),NA),glassI=inst(merge([new THREE.SphereGeometry(.52,14,6,0,PI*2,0,PI*.52).scale(1,1.34,1).translate(0,.08,0)]),flat(0xbff4ff,{transparent:true,opacity:.24,depthWrite:false}),NP);
{const q=new THREE.Color();PODS.forEach((p,i)=>bodyI.setColorAt(i,q.set(p.c)))}

/* ================= วงล้อกติกากับจอโฮโลแกรม ฝั่งละชุด ================= */
const redraw=[],text=(t,f)=>{redraw.push(()=>{f(t.image.getContext('2d'),t.image.width,t.image.height);t.needsUpdate=true});return t},tex=(w,h,f)=>text(cvs(w,h,f),f);
const faceT=tex(1024,1024,(c,w)=>{const m=w/2;c.clearRect(0,0,w,w);for(let i=0;i<6;i++){const a=-PI/2+(i-.5)*STEP;c.fillStyle=MUT[i].c;c.beginPath();c.moveTo(m,m);c.arc(m,m,m,a,a+STEP);c.fill();c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(m,m);c.arc(m,m,m*.99,a,a+STEP*.5);c.fill()}
  c.strokeStyle=NAVY;c.lineWidth=17;for(let i=0;i<6;i++){const a=-PI/2+(i-.5)*STEP;c.beginPath();c.moveTo(m,m);c.lineTo(m+Math.cos(a)*m,m+Math.sin(a)*m);c.stroke()}c.lineWidth=22;c.beginPath();c.arc(m,m,m-10,0,7);c.stroke();
  for(let i=0;i<6;i++){c.save();c.translate(m,m);c.rotate(i*STEP);glyph(c,i,0,-m*.65,128);c.restore()}});
/* แผ่นรวม 4x3: ไอคอนหกแบบ เลขแต้ม 1 2 3 ปุ่ม */
const cellT=tex(1024,768,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<10;i++){const x=i%4*256+128,y=(i>>2)*256+128;c.fillStyle='#fff';c.beginPath();c.arc(x,y,124,0,7);c.fill();c.fillStyle=i<6?MUT[i].c:i===6?'#7567d8':i===7?'#ffb52e':i===8?'#ff3f6e':'#ff4fb0';c.beginPath();c.arc(x,y,106,0,7);c.fill();
    if(i<6)glyph(c,i,x,y,92);else if(i<9){c.textAlign='center';c.textBaseline='middle';c.font='800 italic 170px Kanit, Tahoma, sans-serif';c.lineWidth=30;c.lineJoin='round';c.strokeStyle=NAVY;c.strokeText(i-5,x-4,y-4);c.fillStyle='#fff';c.fillText(i-5,x-4,y-4);c.font='700 40px Kanit, Tahoma, sans-serif';c.lineWidth=14;c.strokeText('แต้ม',x,y+78);c.fillText('แต้ม',x,y+78)}else again(c,x,y,112)}});
const cell=(g,i,d=0)=>{const u=g.attributes.uv,b=g.userData.uv||(g.userData.uv=u.array.slice()),x=i%4,y=i>>2,n=u.count;for(let k=0;k<n;k++)u.setXY(k,(x+(d&&k<n/2===d<0?1-b[k*2]:b[k*2]))/4,1-(y+1-b[k*2+1])/3);u.needsUpdate=true;g.userData.i=i;return g};
const nameT=tex(1024,1152,(c,w,h)=>{c.clearRect(0,0,w,h);MUT.forEach((q,i)=>{c.save();c.translate(i%2*512,(i>>1)*384);c.beginPath();c.rect(0,0,512,384);c.clip();const R=(x,y,a,b,z)=>{c.beginPath();c.moveTo(x+z,y);c.arcTo(x+a,y,x+a,y+b,z);c.arcTo(x+a,y+b,x,y+b,z);c.arcTo(x,y+b,x,y,z);c.arcTo(x,y,x+a,y,z);c.closePath()};
    R(12,12,488,360,46);c.fillStyle='rgba(24,16,84,.88)';c.fill();c.lineWidth=13;c.strokeStyle=q.c;c.stroke();c.save();R(20,20,472,344,40);c.clip();c.fillStyle='rgba(255,255,255,.06)';for(let y=20;y<370;y+=22)c.fillRect(0,y,512,9);c.restore();
    c.fillStyle=q.c;c.beginPath();c.arc(256,116,86,0,7);c.fill();glyph(c,i,256,116,78);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font='800 italic 92px Kanit, Tahoma, sans-serif';c.fillText(q.name,256,258);c.fillStyle=q.c;c.font='600 46px Kanit, Tahoma, sans-serif';c.fillText(q.tip,256,331);c.restore()})});
const page=(g,i)=>{const u=g.attributes.uv,b=g.userData.uv||(g.userData.uv=u.array.slice()),x=i%2,y=i>>1;for(let k=0;k<u.count;k++)u.setXY(k,(x+b[k*2])/2,1-(y+1-b[k*2+1])/3);u.needsUpdate=true;return g};
document.fonts?.load?.('800 italic 92px Kanit','หลุมดำ').then(()=>document.fonts.load('600 46px Kanit','แต้ม')).then(()=>redraw.forEach(f=>f())).catch(()=>{});

const WR=1.12,WY=1.5,WX=-2.95,WZ=-6.5,HX=3.29,HZ=-6.18,standM=tint(),standG=paint([[lathe([[.0,0],[.98,0],[1.0,.08],[.6,.1],[.3,.14],[0,.14]],26),PUR],[lathe([[.3,.12],[.36,.14],[.34,.2],[0,.2]],18),LAV],...[-.55,.55].map(x=>[new THREE.CylinderGeometry(.06,.06,2.6,8).translate(x,4.15,-.16),LAV])]),wheels=[],faceG=new THREE.CircleGeometry(WR,54),backG=lathe([[0,-.2],[WR+.1,-.2],[WR+.22,-.1],[WR+.22,.02],[WR+.12,.09],[WR+.01,.09],[WR,.0],[0,0]],46).rotateX(PI/2),pegG=(()=>{const l=[];for(let i=0;i<6;i++){const a=PI/2+(i-.5)*STEP;l.push(new THREE.SphereGeometry(.055,8,6).translate(Math.cos(a)*(WR-.1),Math.sin(a)*(WR-.1),.05))}return merge(l)})(),
  hubG=new THREE.SphereGeometry(.33,18,11),irisG=paint([[new THREE.SphereGeometry(.335,16,8,0,PI*2,0,.62).rotateX(PI/2),0x24c7c0],[new THREE.SphereGeometry(.342,14,6,0,PI*2,0,.36).rotateX(PI/2),0x1b2233],[new THREE.SphereGeometry(.05,8,6).translate(-.09,.1,.33),0xffffff]]),
  arrowG=(()=>{const s=new THREE.Shape();s.moveTo(0,-.26);s.lineTo(.21,.1);s.quadraticCurveTo(0,.24,-.21,.1);s.closePath();return new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:6})})(),
  secG=(()=>{const l=[new THREE.RingGeometry(WR-.09,WR-.02,14,1,PI/2-STEP/2,STEP)];for(const f of[-1,1])l.push(new THREE.PlaneGeometry(.07,WR-.36).translate(0,.36+(WR-.36)/2-.02,0).rotateZ(f*STEP/2*.97));return merge(l)})(),
  bulbG=new THREE.SphereGeometry(.052,6,4),plateG=new THREE.PlaneGeometry(1.72,1.29),plate2=plateG.clone(),beamG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.12,0,0,.12,0,0,.86,1,0,-.12,0,0,.86,1,0,-.86,1,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute(12,2));return g})();
const faceM=flat(0xffffff,{map:faceT}),backM=toon(DEEP),goldM=toon(GD),hubM=toon(0xffffff),irisM=neon(),arrowM=flat(0xffe14d),secM=flat(0xffffff,{transparent:true}),bulbM=flat(0xffffff),plateM=flat(0xffffff,{map:nameT,transparent:true,depthWrite:false}),beamM=flat(CY,{transparent:true,opacity:.16,depthWrite:false,side:DS});
for(const f of[0,1]){const base=new THREE.Group();base.rotation.y=f*PI;root.add(base);const st=new THREE.Group(),g=new THREE.Group();st.position.set(WX,0,WZ);st.rotation.y=.26;g.position.y=WY;base.add(st);st.add(g);add(st,standG,standM,{ink:true,recv:true});
  add(g,backG,backM,{ink:true});const face=new THREE.Group();face.position.z=.012;g.add(face);add(face,faceG,faceM);add(face,pegG,goldM);
  const bulbs=new THREE.InstancedMesh(bulbG,bulbM,20),M=new THREE.Matrix4(),q=new THREE.Color();for(let i=0;i<20;i++){const a=i*PI/10;bulbs.setMatrixAt(i,M.makeTranslation(Math.cos(a)*(WR+.13),Math.sin(a)*(WR+.13),.1));bulbs.setColorAt(i,q.set(i%2?0xffffff:PK))}g.add(bulbs);
  add(g,hubG,hubM,{at:[0,0,.05],sc:[1,1,.8],ink:true});const iris=add(g,irisG,irisM,{at:[0,0,.05],sc:[1,1,.8]});
  const arrows=[0,1].map(()=>{const p=new THREE.Group();g.add(p);const m=add(p,arrowG,arrowM,{at:[0,WR+.1,.1],ink:true});return{p,m}}),secs=[0,1].map(()=>{const m=add(g,secG,secM);m.position.z=.03;return m});
  /* จอโฮโลแกรม */
  const h=new THREE.Group();h.position.set(HX,0,HZ);h.rotation.y=-.3;base.add(h);const p1=add(h,plateG,plateM,{at:[0,1.75,0]}),p2=add(h,plate2,plateM,{at:[0,1.2,.02]}),beam=add(h,beamG,beamM,{at:[0,.62,-.05]});
  wheels.push({f,st,g,face,bulbs,iris,arrows,secs,h,p1,p2,beam})}

/* ================= ของบนโต๊ะ ================= */
const play=new THREE.Group();play.userData.play=true;root.add(play);
/* ขอบโต๊ะเรืองแสงตามสีกติกา สองสีเมื่อซ้อนกันสองข้อ */
const edgeA=flat(CY),edgeB=flat(CY),bx=(w,h,d,x,z)=>new THREE.BoxGeometry(w,h,d).translate(x,H-.026,z);add(play,merge([-1,1].map(f=>bx(.036,.03,L+.075,f*(W/2+.02),0))),edgeA);add(play,merge([-1,1].map(f=>bx(W+.075,.03,.036,0,f*(L/2+.02)))),edgeB);
const auraM=flat(CY,{transparent:true,depthWrite:false,map:cvs(256,384,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<26;i++){c.strokeStyle='rgba(255,255,255,.055)';c.lineWidth=56-i*2;c.lineJoin='round';c.strokeRect(46,46,w-92,h-92)}})}),aura=add(play,new THREE.PlaneGeometry(W+.62,L+.72),auraM,{rot:[-PI/2,0,0],at:[0,H-.052,0]});
/* ปุ่มหมุนวงล้อ ฝั่งละปุ่ม */
const lit=[0,0],btnM=[0,1].map(()=>flat(0xffffff,{map:cellT,transparent:true,depthWrite:false})),btnG=cell(new THREE.CircleGeometry(BR,30),9),btns=[0,1].map(i=>{const m=add(play,btnG,btnM[i],{rot:[-PI/2,0,0]});m.position.y=H+.006;m.renderOrder=1;return m}),
  /* กำแพงแสงรอบปุ่ม ขอบล่างทึบ ขอบบนจาง ลูกยังเห็นชัด */
  wallM=[0,1].map(()=>flat(PK,{transparent:true,depthWrite:false,side:DS,map:cvs(4,64,(c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.95)');c.fillStyle=g;c.fillRect(0,0,w,h)})})),walls=wallM.map(m=>add(play,new THREE.CylinderGeometry(BR*1.02,BR*.98,.15,26,1,true).translate(0,.077,0),m,{at:[0,H,0]}));
/* ปุ่มฝั่งโน้น (ที่ต้องเล็ง) สว่างเต็ม ปุ่มฝั่งตัวเองหรี่ลง แยกตามกล้องของแต่ละคน */
const plusT=tex(128,96,(c,w,h)=>{c.clearRect(0,0,w,h);c.font='800 italic 84px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=22;c.strokeStyle=NAVY;c.strokeText('+1',60,50);c.fillStyle='#fff';c.fillText('+1',60,50)}),plus=[0,1].map(i=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:plusT,transparent:true,depthWrite:false}));m.renderOrder=2;play.add(m);m.onBeforeRender=(r,s,c)=>{m.material.opacity=lit[i]*(c.position.z*(i?-1:1)>0?1:0)};return m});
const mine=[1,1];btns.forEach((m,i)=>{m.onBeforeRender=(r,s,c)=>{btnM[i].opacity=mine[i]*(c.position.z*(i?-1:1)>0?1:.62)};walls[i].onBeforeRender=(r,s,c)=>{wallM[i].opacity=lit[i]*(c.position.z*(i?-1:1)>0?1:.35)}});
const puffM=flat(0xffffff,{transparent:true,depthWrite:false}),puff=[0,1].map(()=>add(play,new THREE.RingGeometry(.9,1,36),puffM,{rot:[-PI/2,0,0],at:[0,H+.005,0]}));
const waveM=flat(0xffffff,{transparent:true,depthWrite:false}),wave=add(play,new THREE.RingGeometry(.78,1,36),waveM,{rot:[-PI/2,0,0]});wave.visible=false;
/* หลุมดำบนโต๊ะ */
const holeM=flat(0xffffff,{transparent:true,depthWrite:false,map:cvs(512,512,(c,w)=>{const m=w/2;c.clearRect(0,0,w,w);const g=c.createRadialGradient(m,m,30,m,m,m);g.addColorStop(0,'rgba(20,6,50,1)');g.addColorStop(.3,'rgba(70,24,170,.95)');g.addColorStop(.7,'rgba(140,80,255,.55)');g.addColorStop(1,'rgba(157,107,255,0)');c.fillStyle=g;c.beginPath();c.arc(m,m,m,0,7);c.fill();c.lineCap='round';for(let k=0;k<5;k++)for(let i=0;i<34;i++){const a=k*PI*.4+i*.085,q=66+i*5.2;c.strokeStyle=k%2?'#ffffff':'#ff8ae0';c.globalAlpha=.95-i*.026;c.lineWidth=17-i*.42;c.beginPath();c.arc(m,m,q,a,a+.1);c.stroke()}c.globalAlpha=1;c.fillStyle='#0b0620';c.beginPath();c.arc(m,m,62,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=9;c.stroke()})}),hole=add(play,new THREE.PlaneGeometry(1.24,1.24),holeM,{rot:[-PI/2,0,0],at:[0,H+.004,0]});
/* เน็ตสูง: คานเลเซอร์บนเน็ตกับม่านแสง */
const barM=flat(0xa6f23c),bar=add(play,new THREE.CylinderGeometry(.014,.014,1.84,8).rotateZ(PI/2),barM),filmM=flat(0xa6f23c,{transparent:true,opacity:.26,depthWrite:false,side:DS}),film=add(play,new THREE.PlaneGeometry(1.82,1),filmM);
/* ลมและละออง */
const WN=11,gust=new THREE.InstancedMesh((()=>{const s=new THREE.Shape();s.moveTo(-.34,0);s.quadraticCurveTo(.1,.016,.34,0);s.quadraticCurveTo(.1,-.016,-.34,0);return new THREE.ShapeGeometry(s)})(),flat(0xffffff,{transparent:true,opacity:.62,depthWrite:false,side:DS}),WN),GB=[...Array(WN)].map((_,i)=>({y:.9+(i*.37%1)*.75,z:-1.25+i*.25,o:(i*.618)%1,s:.7+(i*.29%1)*.5}));gust.frustumCulled=false;play.add(gust);
const MN=12,moteM=flat(0xffffff,{transparent:true,opacity:.95,depthWrite:false,side:DS}),mote=new THREE.InstancedMesh((()=>{const s=new THREE.Shape();s.moveTo(0,.075);s.lineTo(.09,-.01);s.lineTo(.09,-.06);s.lineTo(0,.022);s.lineTo(-.09,-.06);s.lineTo(-.09,-.01);return new THREE.ShapeGeometry(s)})(),moteM,MN);mote.frustumCulled=false;play.add(mote);
/* แสงหุ้มลูก และดวงไฟจากปุ่มพุ่งไปหาวงล้อ */
const dotT=cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64)}),sprite=(s,o)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotT,transparent:true,depthWrite:false}));m.scale.setScalar(s);m.renderOrder=o;m.visible=false;play.add(m);return m},glow=sprite(.2,4),zaps=[0,1].map(()=>sprite(.5,6));
/* ป้ายข้างเน็ต: ซ้ายบอกกติกา ขวาบอกว่าแต้มนี้มีค่าเท่าไร */
const coin=(x,y)=>{const g=new THREE.Group();g.position.set(x,y,0);play.add(g);add(g,new THREE.CylinderGeometry(.158,.158,.05,28).rotateX(PI/2),toon(WH),{ink:true});const d=merge([new THREE.CircleGeometry(.152,28).translate(0,0,.028),new THREE.CircleGeometry(.152,28).rotateY(PI).translate(0,0,-.028)]);add(g,d,flat(0xffffff,{map:cellT,transparent:true}));return{g,d,i:-1,t:-9}};
const BXX=1.17,sgA=coin(-BXX,1.2),sgB=coin(-BXX,1.2),sgS=coin(BXX,1.2);add(play,merge([-1,1].map(f=>new THREE.CylinderGeometry(.018,.018,.42,8).translate(f*BXX,.86,0)).concat([-1,1].map(f=>new THREE.CylinderGeometry(.016,.016,.28,8).rotateZ(PI/2).translate(f*1.04,.74,0)))),toon(LAV),{ink:INKF});
/* d = ทิศลม พลิกไอคอนลมให้ชี้ไปทางเดียวกับลมจริงทั้งสองหน้า */
const show=(c,i,t,d=0)=>{const q=i===2?d:0;if(c.i===i&&c.q===q)return;if(c.i>=0)c.t=t;c.i=i;c.q=q;cell(c.d,i,q)};

/* รัศมีเจ้าจักรวาลหลังจอมพลซูม แดงและใหญ่ขึ้นตอนเตือนภัย */
const rayM=flat(0xffffff,{transparent:true,depthWrite:false,side:DS,map:cvs(512,512,(c,w)=>{const m=w/2;c.clearRect(0,0,w,w);for(let i=0;i<16;i++){const a=i*PI/8,q=i%2?.62:1,g=c.createRadialGradient(m,m,m*.2,m,m,m*q);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(m,m);c.arc(m,m,m*q,a-.12,a+.12);c.fill()}})}),rays=add(root,new THREE.PlaneGeometry(2.7,2.7),rayM);rays.visible=false;rays.userData.play=true;
/* กระดาษสีตอนจบเกม */
const CF=80,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.075,.12),flat(0xffffff,{side:DS}),CF);conf.frustumCulled=false;conf.visible=false;conf.userData.play=true;root.add(conf);{const q=new THREE.Color();for(let i=0;i<CF;i++)conf.setColorAt(i,q.set([PK,CY,LM,GD,0xffffff][i%5]))}
/* จำกล้องล่าสุด: จอแคบเลื่อนวงล้อกับจอเข้ามาให้เห็นครบ และตอนป้ายสรุปขึ้น (เกมหยุดเดิน) ฉากยังฉลองต่อ */
let half=99,Gl=null,rt=0;sky.onBeforeRender=(r,s,c)=>{half=c.isPerspectiveCamera?Math.tan(c.fov*PI/360)*c.aspect*(Math.abs(c.position.z)+6.3):99;const n=performance.now(),d=Math.min(.05,(n-rt)/1000);rt=n;if(Gl?.phase==='over'&&d>.004)live.update(0,d,Gl)};

/* ================= ขยับทุกเฟรม ================= */
const o=new THREE.Object3D(),v=new THREE.Vector3(),Q=new THREE.Quaternion(),fwd=new THREE.Vector3(0,0,1),CA=new THREE.Color(),CB2=new THREE.Color(),cMix=new THREE.Color(),mutC=MUT.map(m=>new THREE.Color(m.c)),red=new THREE.Color(RED),C0={cy:new THREE.Color(CY),pk:new THREE.Color(PK),lm:new THREE.Color(LM),sun:new THREE.Color(LIGHT.sun),sky:new THREE.Color(LIGHT.sky),gr:new THREE.Color(LIGHT.ground),w:new THREE.Color(0xffffff),si:new THREE.Color(0xb7a4ff)},C1={cy:new THREE.Color(0xff5a5a),pk:new THREE.Color(0xff2440),lm:new THREE.Color(0xff9a3c),sun:new THREE.Color(0xffe2dc),sky:new THREE.Color(0xffa9b8),gr:new THREE.Color(0xa02a68),w:new THREE.Color(0xff8a94),dim:new THREE.Color(0x8a1f3c)};
let ang=0,al=0,netK=1,shown=-1,shownB=-1,split=0,litUp=false;
const HL=[0,0,0,0,0],CROWD=[bodyI,bodyK,dishI,dishK,glassI,eyeI,eyeK,pupI],SIGNS=[sgA,sgB,sgS];
let fin=0,nar=0,gl=0;const live={update(t,dt,G){Gl=G;const S=G.s,T=G.t,w=calm?.35:1,k=1-Math.exp(-dt*9),win=!!S.over&&!S.over.boss;ang+=dt*w;fin=S.over?fin+dt:0;const boom=win&&fin>.3?fin-.3:0;
  /* เมืองและยาน */
  for(let i=0;i<CN;i++){const c=CB[i],a=c.a+ang*.075*c.s;o.position.set(Math.sin(a)*c.q,c.y+Math.sin(ang+i)*.06,-Math.cos(a)*c.q);o.rotation.set(0,-a+(c.s<0?PI:0),0);o.scale.setScalar(1);o.updateMatrix();cars.setMatrixAt(i,o.matrix)}cars.instanceMatrix.needsUpdate=true;
  rim.rotation.y=Math.floor(ang*2.2)%2*PI/20;
  const on=!!S.sel&&G.mode!=='menu';al+=((on&&S.red&&!win?1:0)-al)*(1-Math.exp(-dt*3));const pulse=al*(.5+.5*Math.sin(ang*7));
  if(al>.004||litUp){litUp=al>.004;cyM.color.lerpColors(C0.cy,C1.cy,al);pkM.color.lerpColors(C0.pk,C1.pk,al);lmM.color.lerpColors(C0.lm,C1.lm,al);haloM.color.setHex(0x7f6bff).lerp(red,al);haloM.opacity=.34+.3*pulse;skyM.color.lerpColors(C0.w,C1.w,al*.8);liftM.color.copy(cyM.color);irisM.color.lerpColors(C0.w,C1.pk,al*.8);siren.material.color.lerpColors(C0.si,pulse>.5?red:C1.dim,al);
    if(G.sun){G.sun.color.lerpColors(C0.sun,C1.sun,al);G.hemi.color.lerpColors(C0.sky,C1.sky,al*(.7+.3*pulse));G.hemi.groundColor.lerpColors(C0.gr,C1.gr,al)}}
  /* ชนะแล้วไฟทั้งยานวิ่งเป็นสายรุ้ง */
  if(boom){litUp=true;cyM.color.setHSL(ang*.35%1,1,.62);pkM.color.setHSL((ang*.35+.33)%1,1,.64);lmM.color.setHSL((ang*.35+.66)%1,1,.6)}
  conf.visible=boom>0;if(boom){for(let i=0;i<CF;i++){const e=i*.618%1,q=(boom*(.2+.12*(i*.37%1))*w+i*.271)%1,sz=Math.min(1,boom*3)*Math.min(1,(1-q)*8);o.position.set((e-.5)*7+Math.sin(ang*1.3+i)*.2,4.3-q*4.3,-4.6+(i*.414%1)*5.4);o.rotation.set(ang*3+i,ang*2.1+i*2,i);o.scale.setScalar(sz+.001);o.updateMatrix();conf.setMatrixAt(i,o.matrix)}conf.instanceMatrix.needsUpdate=true}
  /* รัศมีหลังตัวร้าย */
  const bs=on&&!G.duo?G.men?.[1]:null;gl+=((bs&&!win?.42+.4*al+(S.over?.2:0):0)-gl)*(1-Math.exp(-dt*3));rays.visible=!!bs&&gl>.02;if(rays.visible){rays.position.set(lerp(rays.position.x,bs.x,k),1.28,(bs.z??-2.02)-.5);rays.rotation.z=ang*.22;rays.scale.setScalar(.8+.35*al+(S.over?.35:0)+.03*Math.sin(ang*(3+4*al)));rayM.opacity=Math.min(1,gl);rayM.color.setHex(0xc06bff).lerp(red,al)}
  /* จอแคบ: ย่อวงล้อกับจอแล้วเลื่อนเข้ามาใต้สกอร์ */
  nar=G.mode==='menu'?0:clamp((4.4-half)/1.5,0,1);{const ws=lerp(1,.72,nar),wx=-Math.min(-WX,half-.08-1.34*ws),hs=lerp(1,.62,nar);for(const m of wheels){m.st.position.x=wx;m.st.scale.setScalar(ws);m.h.position.x=lerp(HX,1.52,nar);m.h.scale.setScalar(hs)}}
  /* ผู้ชมตามองลูก เฮทุกครั้งที่จบแต้ม */
  const b=G.ball.p,ch=on?T-S.cheer:9,far=Math.abs(b.x)+Math.abs(b.z)>9,bl=ang*.7;
  for(let i=0;i<NA;i++){const p=PODS[i],hop=boom?Math.abs(Math.sin((boom*4+p.o)*p.hop))*.24*w:ch>0&&ch<1.5?Math.abs(Math.sin((ch*5+p.o)*p.hop))*.22*(1-ch/1.5)*w:0,y=p.y+(p.pod?Math.sin(ang*1.1+p.o)*.09:Math.sin(ang*1.4+p.o)*.02)+hop,s=p.s;
    v.set((far?0:b.x)-p.x,(far?1:b.y)-y-.3,(far?0:b.z)-p.z).normalize();const kk=1-Math.exp(-dt*10);p.dx+=(v.x-p.dx)*kk;p.dy+=(v.y-p.dy)*kk;p.dz+=(v.z-p.dz)*kk;
    o.position.set(p.x,y,p.z);o.rotation.set(0,Math.atan2(-p.x,-p.z),p.pod?Math.sin(ang*.9+p.o)*.08:Math.sin(ang*1.7+p.o)*.07);o.scale.setScalar(s);o.updateMatrix();bodyI.setMatrixAt(i,o.matrix);bodyK.setMatrixAt(i,o.matrix);if(i<NP){dishI.setMatrixAt(i,o.matrix);dishK.setMatrixAt(i,o.matrix);glassI.setMatrixAt(i,o.matrix)}
    const c=(bl+p.o)%4,sh=c<.13?.12:1,ey=y+.31*s,wide=1+.22*al;o.rotation.set(0,0,0);o.quaternion.identity();o.position.set(p.x+p.dx*.15*s,ey+p.dy*.1*s,p.z+p.dz*.15*s);o.scale.set(s*wide,s*wide*sh,s*wide);o.updateMatrix();eyeI.setMatrixAt(i,o.matrix);eyeK.setMatrixAt(i,o.matrix);
    const e2=.15+.12*wide;o.position.set(p.x+p.dx*e2*s,ey+p.dy*(e2-.03)*s,p.z+p.dz*e2*s);o.scale.set(s,s*sh,s);o.updateMatrix();pupI.setMatrixAt(i,o.matrix)}
  for(const m of CROWD)m.instanceMatrix.needsUpdate=true;
  if(!S.sel)return;
  /* วงล้อ */
  const cur=S.sel,q=S.spin,u=(T-q.t)/q.d,run=u<1,dbl=(S.pick||cur).length>1,since=T-(q.t+q.d);split+=((dbl?1:0)-split)*k;
  const tk=T-(S.tickT??-9),flap=run&&tk<.09?(1-tk/.09)*.42:0;
  for(const m of wheels){m.face.rotation.z=S.ang;m.bulbs.rotation.z=Math.floor(ang*(run?14:3))%2*PI/10;m.arrows[0].p.rotation.z=split*STEP/2;m.arrows[1].p.rotation.z=-split*STEP/2;m.arrows[1].p.visible=split>.03;for(const a of m.arrows){a.m.rotation.z=flap;a.m.scale.setScalar(1+(since>0&&since<.5?Math.sin(since/.5*PI)*.35:0))}
    m.secs[0].rotation.z=split*STEP/2;m.secs[1].rotation.z=-split*STEP/2;m.secs[0].visible=!run&&!win;m.secs[1].visible=!run&&dbl&&!win;
    /* ลูกตากลางล้อ: หมุนแล้วเวียนหัว หยุดแล้วมองลูก */
    const f=m.f?-1:1;let ex,ey;if(run&&u>0){ex=Math.cos(-S.ang*1.6)*.55;ey=Math.sin(-S.ang*1.6)*.55}else{ex=clamp((b.x*f+2.95)*.16,-.6,.6);ey=clamp((b.y-1.9)*.4,-.55,.4)}m.iris.rotation.set(lerp(m.iris.rotation.x,-ey,k),lerp(m.iris.rotation.y,ex,k),0);
    const wob=since>0&&since<.35&&!calm?Math.sin(since*42)*.02*(1-since/.35):0;m.g.rotation.z=wob+Math.sin(ang*.8)*.012;m.g.scale.setScalar(1+(since>0&&since<.3?Math.sin(since/.3*PI)*.05:0));
    /* วงล้อพัง: หมุนติ้ว หลุดเอียงแล้วแกว่ง ตาลาย */
    if(win){const e=Math.min(1,boom*1.6),sw=1-Math.exp(-boom*3)*Math.cos(boom*11);m.face.rotation.z=S.ang+(fin<.3?fin*fin*110:9.9+30*(1-Math.exp(-boom*1.1)))*w;m.g.rotation.z=boom?-.38*sw:Math.sin(fin*70)*.02*w;m.g.position.y=WY-.1*e;m.iris.rotation.set(Math.sin(fin*9)*.5,Math.cos(fin*9)*.5,0)}else m.g.position.y=WY}
  bulbM.color.setHex(boom&&boom<1.2&&Math.sin(boom*60)<0?0x4a3f7c:0xffffff);
  secM.opacity=since<1.1?.45+.55*Math.abs(Math.cos(since*9)):.85;
  /* จอโฮโลแกรมกับป้ายข้างเน็ต */
  if(cur[0]!==shown&&cur[0]>=0){shown=cur[0];page(plateG,shown);HL[0]=T}if(cur[1]>=0&&cur[1]!==shownB){shownB=cur[1];page(plate2,shownB)}
  const two=cur.length>1,pp=clamp((T-HL[0])/.28,0,1),sc=pp<1?.6+.4*pp+Math.sin(pp*PI)*.14:1;for(const m of wheels){m.p1.position.y=lerp(m.p1.position.y,(two?2.28:1.86)+Math.sin(ang*1.3)*.025,k);m.p1.scale.set((two?.76:1)*(run?.985+.015*Math.sin(ang*60):1),(two?.76:1)*sc,1);m.p2.visible=two;m.p2.position.y=1.26+Math.sin(ang*1.3+1)*.025;m.p2.scale.set(.76,.76*sc,1);m.beam.scale.y=two?.2:.62}
  plateM.opacity=run?.5:.95;beamM.opacity=.15+.03*Math.sin(ang*9);
  show(sgA,cur[0]??0,T,S.dir);if(two)show(sgB,cur[1],T,S.dir);sgB.g.visible=two;sgA.g.position.x=lerp(sgA.g.position.x,two?-BXX-.36*(1-nar):-BXX,k);sgA.g.position.y=lerp(sgA.g.position.y,two?1.2+.36*nar:1.2,k);show(sgS,5+S.stake,T);for(const c of SIGNS){const e=(T-c.t)/.45;c.g.scale.setScalar((e>=0&&e<1?1+Math.sin(e*PI)*.55:1)*(c===sgS&&S.stake>1?1.12+.05*Math.sin(ang*7):1));c.g.rotation.y=e>=0&&e<1&&!calm?(1-e)*(1-e)*PI*2:Math.sin(ang*1.3+c.g.position.x)*.16}
  /* สีของกติกา */
  CA.copy(mutC[cur[0]??0]);CB2.copy(mutC[cur[1]??cur[0]??0]);edgeA.color.lerp(CA,k);edgeB.color.lerp(CB2,k);cMix.copy(CA).lerp(CB2,two?.5+.5*Math.sin(ang*3):0);auraM.color.lerp(cMix,k);auraM.opacity=.8+.2*Math.sin(ang*3);
  const has=S.has,hv=has('heavy'),lt=has('light'),ho=has('hole');
  /* ปุ่ม */
  const B=S.btn;for(let i=0;i<2;i++){const f=i?-1:1,m=btns[i],open=B.on;lit[i]+=((open?1:0)-lit[i])*k;m.position.x=B.x*f;m.position.z=-BZ*f;puff[i].position.x=m.position.x;puff[i].position.z=m.position.z;m.rotation.z=(i?PI:0)+(open?Math.sin(ang*5)*.16:0);mine[i]=.6+.4*lit[i];m.scale.setScalar(open?1+.07*Math.sin(ang*7):.88);walls[i].visible=lit[i]>.03;walls[i].position.x=m.position.x;walls[i].position.z=m.position.z;plus[i].visible=walls[i].visible;plus[i].position.set(m.position.x,H+.25+.018*Math.sin(ang*5),m.position.z);const ps=.3*(1+.1*nar)*(.6+.4*lit[i]);plus[i].scale.set(ps,ps*.75,1);walls[i].scale.y=(.55+.45*lit[i])*(1+.18*Math.sin(ang*7));puff[i].visible=open;const e=(ang*1.1)%1;puff[i].scale.setScalar(BR*(1+e*.75));puffM.opacity=.9*(1-e)}
  const z=T-S.zap.t;for(let i=0;i<2;i++){const m=zaps[i],e=z/.38,s=i?-1:1;m.visible=e>=0&&e<1;if(m.visible){const y=e*e;m.position.set(lerp(S.zap.x,wheels[0].st.position.x*s,y),lerp(H+.1,WY*wheels[0].st.scale.x,y)+Math.sin(e*PI)*.7,lerp(S.zap.z,-6.4*s,y));m.scale.setScalar(.3+e*.9);m.material.color.set(PK)}}
  const wz=z>=0&&z<.5?z/.5:-1,wt=T-S.thud.t<.3?(T-S.thud.t)/.3:-1;wave.visible=wz>=0||wt>=0;if(wz>=0){wave.position.set(S.zap.x,H+.012,S.zap.z);wave.scale.setScalar(BR+wz*.62);waveM.color.set(PK);waveM.opacity=1-wz}else if(wt>=0){wave.position.set(S.thud.x,H+.012,S.thud.z);wave.scale.setScalar(.05+wt*.2);waveM.color.copy(mutC[1]);waveM.opacity=1-wt}
  /* กติกาแต่ละแบบเห็นบนโต๊ะ */
  HL[1]+=((ho?1:0)-HL[1])*k;hole.visible=HL[1]>.03;hole.rotation.z=ang*2.6;hole.scale.setScalar(HL[1]*(1+.03*Math.sin(ang*4)));
  netK+=((has('net')?NETK:1)-netK)*k;const nk=has('net')?1:0;HL[2]+=(nk-HL[2])*k;const ny=H+NET*netK;bar.visible=film.visible=HL[2]>.04;if(bar.visible){bar.position.y=ny;bar.scale.set(1,1+.25*Math.sin(ang*9),1+.25*Math.sin(ang*9));film.position.y=(H+ny)/2;film.scale.y=ny-H;filmM.opacity=.26*HL[2]}
  HL[3]+=((has('wind')?1:0)-HL[3])*k;gust.visible=HL[3]>.03;if(gust.visible){for(let i=0;i<WN;i++){const g=GB[i],e=(ang*1.25*g.s+g.o)%1;o.position.set((e*4.6-2.3)*S.dir,g.y+Math.sin(e*7+i)*.05,g.z);o.rotation.set(0,S.dir<0?PI:0,Math.sin(e*7+i)*.08*S.dir);o.scale.set(g.s*1.5,HL[3]*Math.sin(e*PI)*2.3+.001,1);o.updateMatrix();gust.setMatrixAt(i,o.matrix)}gust.instanceMatrix.needsUpdate=true}
  HL[4]+=((hv||lt?1:0)-HL[4])*k;mote.visible=HL[4]>.03;if(mote.visible){moteM.color.copy(mutC[lt?3:1]);const d=lt?1:-1;for(let i=0;i<MN;i++){const e=(ang*(lt?.5:1.05)+i*.618)%1,h=lt?e:1-e;o.position.set((i%2?1:-1)*(W/2+.13),.84+h*.62,-1.2+(i>>1)*.48);o.rotation.set(0,0,lt?0:PI);o.scale.setScalar(HL[4]*Math.sin(e*PI)*1.05+.001);o.updateMatrix();mote.setMatrixAt(i,o.matrix)}mote.instanceMatrix.needsUpdate=true}
  glow.visible=G.phase==='rally';if(glow.visible){glow.position.set(b.x,b.y,b.z);glow.scale.setScalar(S.stake>1?.25+.03*Math.sin(ang*20):.2);glow.material.color.copy(cMix)}
}};return live}};
