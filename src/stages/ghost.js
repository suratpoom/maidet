/* บ้านผีดุ๊กดิ๊ก: ผีน้อยเล่นจ๊ะเอ๋กับลูก ลูกหายตัวกลางทาง ใครจุดเทียนได้คนนั้นมองเห็นลูก
   ไฟมีเจ้าของได้ทีละคน: จุดของเราติด ของอีกฝั่งดับ ติดครบคู่ได้แต้มเพิ่มแล้วผีเป่าดับตอนเสิร์ฟหน้า */
const CX=.55,CZ=1.02,CR=.2;                  /* เทียนตั้งที่มุมโต๊ะ สมมาตรทั้งสองฝั่ง เล็งมุมจึงคุ้มแต่เสี่ยงออก */
const HOT=['#ffc02e','#4ff0c8'],DIM=['#ff9a3d','#37c4ab']; /* ส้ม = คนที่ 1, มิ้นต์ = อีกฝั่ง */
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v;
/* ความชัดของลูก (แค่ภาพ ไม่เกี่ยวฟิสิกส์): ขึ้นกับตำแหน่งและค่าที่ล็อกไว้ก่อนตี (S.hid S.rs S.k S.lo) เด้งแล้ว S.land = เห็น */
const vis=(S,p)=>{if(!S.hid)return 1;const q=p.z*S.rs,k=S.k;if(S.land||q>1.05)return 1; /* เด้งแล้วเห็นเสมอ */
  const out=1-cl((q+mix(.6,1.2,k))/.2),back=cl((q-mix(.2,.62,k))/.16),net=.6*cl(1-Math.abs(q)/.15);return Math.max(out,back,net,S.lo)};
const loud=G=>G.mode!=='menu';
/* ป้ายใต้สกอร์บอกว่าควรทำอะไรต่อ ไม่ใช่แค่ใครได้ไฟ */
const say=G=>{const S=G.s,o=S.own;G.hint(o<0?'เล็งเทียนฝั่งโน้น':G.two?(S.full>=0?'ครบคู่แล้ว ':'ไฟอยู่กับ')+G.who(o):S.full>=0?(o?'เขาจุดครบคู่แล้ว':'ครบคู่แล้ว สว่างจ้า'):o?'เขามีไฟ ไปแย่งมา':'คุณมีไฟแล้ว จุดอีกเล่ม')};
/* คนที่มองไม่เห็นโวยวายเป็นลูกโป่งคำพูด วนไปทีละประโยค ขึ้นหลังคำประกาศตัวใหญ่หายไป จะได้ไม่ทับกัน */
const TALK={lost:['ใครปิดไฟ!','เฮ้ย มืดตื๋อเลย!','คืนไฟมานะ!'],beg:['ขอยืมไฟหน่อย','ส่องทางนี้บ้างสิ'],got:['ค่อยอุ่นใจหน่อย','โล่งอกไปที'],miss:['ลูกหายไปไหน!','มองไม่เห็นเลย!','เมื่อกี้ลูกเหรอ'],pair:['แสบตาจัง!','จ้าไปแล้ว!']};
const talk=(G,s,k)=>{if(G.mode==='menu'||!s&&!G.two)return;const S=G.s,a=TALK[k],i=S.tk[k]||0;S.tk[k]=i+1;S.talk={s,t:G.t+(k==='miss'?1:.85),text:a[i%a.length]};if(k==='lost'||k==='miss'&&s)G.men?.[s]?.look?.mood?.('sad')};
const paintZ=S=>{for(const s of[0,1])for(const i of[0,1]){const on=S.lit[s][i],more=!on&&S.lit[s][1-i];S.z[s][i].set({color:on||more?HOT[s]:DIM[s]})}};
const blow=(G,s)=>{const S=G.s;for(const i of[0,1])if(S.lit[s][i]){S.lit[s][i]=0;const z=S.z[s][i];G.dust({x:z.x,y:H1,z:z.z})}};
const H1=.95;
function light(G,s,i){const S=G.s,o=1-s,stole=S.own===o,z=S.z[s][i];blow(G,o);S.full=-1;S.lit[s][i]=1;S.own=s;S.hop[s][i]=G.t;S.n[s]++;
  G.burst({x:z.x,y:.86,z:z.z},2);
  talk(G,o,S.lit[s][1-i]?'pair':stole?'lost':'beg');if(S.lit[s][1-i]){S.full=s;S.pair[s]++;S.party=G.t;G.bonus(s,1,'ครบคู่ แถม 1 แต้ม!');if(loud(G)){G.msg(o,'เขาครบคู่ ได้แถม 1',.9);G.shake(.6);[523,659,784,1047,1319].forEach((f,j)=>G.later(.02+j*.085,()=>G.snd.tone(f,f*1.01,.32,.2,'triangle')));G.later(.5,()=>{G.snd.tone(720,980,.13,.09,'sawtooth');G.later(.13,()=>G.snd.tone(980,560,.26,.08,'sawtooth'))})}}
  else if(loud(G)){if(s&&!G.two)talk(G,s,'got');G.msg(s,stole?'แย่งไฟมาได้!':'จุดติดแล้ว!',.8);G.msg(o,stole?'โดนแย่งไฟ!':'เขาได้ไฟไป',.8);G.snd.noise(2600,.8,.2,.3);const up=G.human(s);G.snd.tone(up?523:440,up?784:330,.26,.24,'triangle');G.later(.1,()=>G.snd.tone(up?784:392,up?1047:294,.3,.18,'triangle'))}
  paintZ(S);say(G)}

export default {
id:'ghost', name:'บ้านผีดุ๊กดิ๊ก', bg:'#2a1f5e',
light:{sun:0xd6d0ff,sunI:2.15,pos:[-4.2,7.8,4.4],sky:0xa08cff,ground:0x3a7488,hemi:1.35},
fog:{color:0x5d55a8,near:10,far:40},
table:{top:'#43319c',line:'#c9fff0',side:0x2b1f6b,leg:0x7a4a63,net:'rgba(214,255,244,.5)',tape:'#fff3cf',
  paint(c,w,h){for(const f of[0,1]){c.save();if(f){c.translate(w,h);c.rotate(Math.PI)}c.translate(w/2,h*.215); /* ผีจาง ๆ กลางโต๊ะ หันหาคนตีฝั่งตรงข้าม */
    c.fillStyle='rgba(190,170,255,.16)';c.beginPath();c.moveTo(-120,150);c.lineTo(-120,-20);c.bezierCurveTo(-120,-190,120,-190,120,-20);c.lineTo(120,150);for(let i=0;i<4;i++)c.quadraticCurveTo(120-i*60-30,i%2?200:95,120-(i+1)*60,150);c.fill();
    c.fillStyle='#43319c';c.beginPath();c.ellipse(-42,-30,16,28,0,0,7);c.ellipse(42,-30,16,28,0,0,7);c.fill();c.beginPath();c.ellipse(0,36,15,19,0,0,7);c.fill();c.restore()}}},
ball:0xfffbc9,
rule:{title:'ลูกจ๊ะเอ๋',text:'ลูกชอบหายตัวกลางทาง ตีลงเทียนฝั่งโน้นให้ติด จะเห็นลูกตลอด จุดครบคู่แถม 1 แต้ม',
  mission:{text:'จุดเทียนให้ครบคู่ 2 ครั้ง',done:G=>(G.s.pair?.[0]||0)>=2},
  bot:{k:.5,v:2.05,rc:.29},
  start(G){const S=G.s;Object.assign(S,{own:-1,full:-1,lit:[[0,0],[0,0]],hop:[[-9,-9],[-9,-9]],n:[0,0],pair:[0,0],party:-9,huh:-9,tk:{},talk:null,back:null,land:false,hid:false,rs:1,k:0,lo:0,pa:1,gone:null});
    S.z=[0,1].map(s=>[-1,1].map(d=>G.zone({x:d*CX,z:(s?1:-1)*CZ,r:CR,color:DIM[s],face:s})));
    G.alpha=p=>G.phase==='rally'?vis(S,p):1;say(G)},
  point(G){const S=G.s;S.hid=S.land=false;S.pa=1;if(S.full>=0){for(const s of[0,1])blow(G,s);S.full=S.own=-1;if(loud(G))G.snd.noise(900,.6,.5,.22,'lowpass');paintZ(S)}say(G)},
  before(G,{side}){const S=G.s,r=1-side,eye=G.two?r:0;S.k=cl(G.rally/8);S.rs=r?-1:1;S.land=false;S.hid=S.own!==eye;S.lo=!G.two&&r?.42:0; /* ลูกที่เราตีออกไปยังเห็นราง ๆ จะได้เล็งเทียนถูก */
    if(loud(G)&&!G.online&&!G.human(r)&&S.own!==r)G.E.shot={bite:.035+.06*S.k}}, /* คอมพิวเตอร์ก็มองไม่เห็นเหมือนกัน เลยพลาดง่ายขึ้น */
  hit(G,{side,sup}){const S=G.s,r=1-side;if(!side&&!G.two&&S.own===0&&!(S.talk&&G.t-S.talk.t<1.5))S.huh=G.t-.35; /* ไฟอยู่กับเรา เขามองไม่เห็นลูก: มี ? ลอยเหนือหัว */
    if(sup&&G.E.shot?.alpha&&S.own===(G.two?r:0)){G.E.shot.alpha=null;if(G.human(r))G.later(.3,()=>G.msg(r,'มีไฟส่อง หลอกไม่ติด!',.8))}}, /* ท่าที่ทำให้ลูกล่องหนแพ้แสงไฟ */
  bounce(G,{by,p,good}){const S=G.s;S.land=true;if(!good)return;for(const i of[0,1])if(S.z[by][i].has(p)){if(!S.lit[by][i]&&!G.rally){S.hop[by][i]=G.t;G.msg(by,'ลูกเสิร์ฟจุดไม่ติด',.8);if(loud(G))G.snd.tone(320,240,.12,.1,'triangle')}else if(!S.lit[by][i])light(G,by,i);else{S.hop[by][i]=G.t;if(loud(G))G.snd.tone(880,990,.08,.1,'triangle')}return}},
  end(G,{w}){const S=G.s,l=1-w;S.hid=false;if(S.own===w&&G.rally>1)talk(G,l,'miss');else if(l&&!G.two&&S.own<0)S.huh=G.t}, /* แพ้เพราะมืด */
  tick(G){const S=G.s;if(!S.z)return;const b=G.ball,a=G.phase==='rally'?vis(S,b.p):1,q=b.p.z*S.rs;
    if(S.pa>.4&&a<=.4&&q<-.2&&S.lo<.1){S.gone={x:b.p.x,y:b.p.y,z:b.p.z,t:G.t};if(loud(G))G.snd.tone(mix(620,820,S.k),mix(300,240,S.k),.3,.085)}
    if(S.pa<.7&&a>=.7&&q>.15&&S.lo<.1){S.back={x:b.p.x+(b.p.x<0?-.27:.27),y:Math.max(b.p.y,1)+.1,z:b.p.z,t:G.t};if(loud(G)){G.snd.tone(700,760,.07,.1,'triangle');G.later(.08,()=>G.snd.tone(560,1240,.13,.13,'triangle'))}} /* จ๊ะ...เอ๋ */
    S.pa=a}},

build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,add,lathe,limb,calm}=K,root=K.root,V3=(x,y,z)=>new THREE.Vector3(x,y,z);
let sd=11;const rr=()=>(sd=(sd*16807)%2147483647)/2147483647;
/* จานสีเดียวใช้ทั้งฉาก ทำให้รวมของหลายสีเป็นชิ้นเดียวได้ */
const C={navy:0x1b1740,wood1:0x5d3f78,wood2:0x7d5188,wood3:0xb57f8f,roof:0xb03c70,roof2:0x8c2f63,trim:0xf0885a,leaf1:0x1f8a78,leaf2:0x35b48c,stem:0x9fc987,stem2:0x6fa57c,yel:0xffd046,stone1:0x6f6bb0,stone2:0x9793d6,clay:0xcf6650,clay2:0x9e4550,hay:0xeab45a,hay2:0xc98a4c,ghost:0xf7f3ff,pink:0xff93b5,glow:0x6ff5d6,pump:0xff8c42,bush:0x2f4f8c,bush2:0x3a3a80,cream:0xffefd0,cat:0x372c6c,cat2:0x54459a,red:0xe8435a,h1:0x6a5cc0,h2:0x4c43a0,h3:0x393382,leafp:0xa0407f};
const ks=Object.keys(C),pal=cvs(ks.length*8,8,c=>ks.forEach((k,i)=>{c.fillStyle='#'+C[k].toString(16).padStart(6,'0');c.fillRect(i*8,0,8,8)}));pal.minFilter=pal.magFilter=THREE.NearestFilter;pal.generateMipmaps=false;pal.anisotropy=1;
const P=(g,k,at,rot,sc)=>{if(g.index)g=g.toNonIndexed();if(sc)typeof sc==='number'?g.scale(sc,sc,sc):g.scale(...sc);if(rot){g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2])}if(at)g.translate(...at);const u=g.attributes.uv,x=(ks.indexOf(k)+.5)/ks.length;for(let i=0;i<u.count;i++)u.setXY(i,x,.5);return g};
const M=toon(0xffffff,{map:pal}),box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r=1,a=12,b=9)=>new THREE.SphereGeometry(r,a,b);
const put=(p,list,o={})=>add(p,merge(list),M,{ink:true,...o});
const soft=(r,g,b)=>cvs(64,64,c=>{const q=c.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,`rgba(${r},${g},${b},.95)`);q.addColorStop(.35,`rgba(${r},${g},${b},.42)`);q.addColorStop(1,`rgba(${r},${g},${b},0)`);c.fillStyle=q;c.fillRect(0,0,64,64)}),glowT=soft(255,255,255);

/* ---------- ท้องฟ้า จันทร์ยักษ์ เขา ทะเลหมอก ---------- */
const skyT=cvs(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,'#1d1657'],[.3,'#33288a'],[.43,'#5b46b4'],[.49,'#9a74d6'],[.515,'#c79be0'],[.545,'#8fb9dd'],[.6,'#4f8cb0'],[1,'#2c3f7c']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<190;i++){const x=rr()*w,y=h*(.08+Math.pow(rr(),.7)*.4),s=1+rr()*2.2;c.fillStyle=rr()<.3?'#ffe9b0':'#e9e2ff';c.globalAlpha=.45+rr()*.55;c.beginPath();c.arc(x,y,s,0,7);c.fill()}c.globalAlpha=1;
  for(let i=0;i<16;i++){const x=rr()*w,y=h*(.3+rr()*.17),s=30+rr()*46;for(const [col,dy,k] of[['rgba(86,62,170,.55)',7,1],['rgba(150,120,220,.5)',-3,.86]])for(let j=0;j<5;j++)for(const q of[-w,0,w]){c.fillStyle=col;c.beginPath();c.ellipse(x+q+(j-2)*s*.75,y+dy,s*k*(1-.13*Math.abs(j-2)),s*.24*k,0,0,7);c.fill()}}});
const skyM=flat(0xffffff,{map:skyT,side:THREE.BackSide,depthWrite:false,fog:false}),sky=add(root,new THREE.SphereGeometry(80,32,16),skyM);sky.renderOrder=-9;
const moonT=cvs(512,512,(c,w)=>{c.fillStyle='#fff4c8';c.beginPath();c.arc(256,256,250,0,7);c.fill();c.save();c.clip();c.fillStyle='rgba(243,196,120,.45)';c.beginPath();c.arc(256,256,250,0,7);c.arc(222,232,236,0,7,true);c.fill();
  c.fillStyle='rgba(236,200,136,.6)';for(const [x,y,r] of[[150,150,44],[330,110,26],[390,260,52],[230,330,34],[120,300,24],[310,410,40],[250,205,18]]){c.beginPath();c.ellipse(x,y,r,r*.88,0,0,7);c.fill()}c.restore()});
const moon=new THREE.Group();moon.position.set(13.2,-1.1,-52);moon.lookAt(0,2.6,4.8);root.add(moon);
const halo=add(moon,new THREE.PlaneGeometry(30,30),flat(0xffd9f0,{map:glowT,transparent:true,opacity:.6,depthWrite:false,fog:false}),{at:[0,0,-.3]});halo.renderOrder=-8;
add(moon,new THREE.CircleGeometry(5.4,48),flat(0xffffff,{map:moonT,fog:false})).renderOrder=-7;
{const list=[];for(const [r,lo,hi,k,f] of[[48,-7,-3.6,'h1',5],[40,-7.5,-4.9,'h2',7],[31,-8,-5.1,'h3',9]]){const n=90,g=new THREE.CylinderGeometry(r,r,1,n,1,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),t=.5+.28*Math.sin(a*f+r)+.22*Math.sin(a*(f*2+1)+r*2);p.setY(i,p.getY(i)>0?mix(lo,hi,.35+t*.9):-26)}list.push(P(g,k))}
  add(root,merge(list),flat(0xffffff,{map:pal,side:THREE.BackSide,fog:false})).renderOrder=-6;
  const mt=cvs(8,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(176,214,240,0)');g.addColorStop(.45,'rgba(158,204,236,.75)');g.addColorStop(1,'rgba(126,178,220,1)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  add(root,new THREE.CylinderGeometry(29,29,7,48,1,true),flat(0xffffff,{map:mt,transparent:true,side:THREE.BackSide,depthWrite:false,fog:false}),{at:[0,-8.1,0]}).renderOrder=-5}

/* ---------- ลานบ้าน เสื่อ รั้วไม้ไผ่ ---------- */
{const gt=cvs(1024,1024,(c,w)=>{c.fillStyle='#2f7f86';c.fillRect(0,0,w,w);const blob=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<=20;i++){const a=i/20*6.2832,q=r*(1+.12*Math.sin(a*3+x)+.07*Math.sin(a*5+y));c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()};
    for(let i=0;i<46;i++)blob(rr()*w,rr()*w,18+rr()*52,rr()<.5?'#2a7480':'#388d8d');blob(512,520,335,'#7e74b0');blob(512,520,304,'#9a90c6');for(let i=0;i<22;i++){const a=rr()*6.28,d=230+rr()*80;blob(512+Math.cos(a)*d,520+Math.sin(a)*d,10+rr()*16,'#8a80ba')}});
  const g=new THREE.CircleGeometry(11.2,72),p=g.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),k=1+.035*Math.sin(a*7)+.025*Math.sin(a*11+2);p.setXY(i,p.getX(i)*k,p.getY(i)*k)}
  add(root,g,toon(0xffffff,{map:gt}),{rot:[-Math.PI/2,0,0],at:[0,-.012,0],recv:true});
  const mat=cvs(512,768,(c,w,h)=>{c.fillStyle='#8d4688';c.fillRect(0,0,w,h);c.fillStyle='rgba(60,20,90,.13)';for(let y=0;y<h;y+=16)c.fillRect(0,y,w,7);for(const [m,k,l] of[[0,'#5b2f7d',16],[16,'#f2c987',5],[28,'#3aa79b',13],[48,'#f2c987',4]]){c.strokeStyle=k;c.lineWidth=l;c.strokeRect(m+l/2,m+l/2,w-2*m-l,h-2*m-l)}
    /* ลายขิดบนเสื่อ */const dia=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.fill()};for(let j=0;j<8;j++)for(let i=0;i<6;i++){const x=81+i*70,y=104+j*80,a=(i+j)%2;dia(x,y,a?24:15,a?'rgba(255,170,220,.17)':'rgba(70,20,110,.2)');if(a)dia(x,y,11,'#8d4688')}});
  add(root,new THREE.PlaneGeometry(5.3,8),toon(0xffffff,{map:mat}),{rot:[-Math.PI/2,0,0],at:[0,0,.05],recv:true});
  const f=[];for(let i=0;i<46;i++){const a=i/46*6.2832,x=Math.sin(a)*10.3,z=Math.cos(a)*10.3,h=.75+rr()*.4;f.push(P(cyl(.05,.06,h,5),i%3?'hay2':'hay',[x,h/2,z],[(rr()-.5)*.2,0,(rr()-.5)*.24]));if(i%7!==3)for(const y of[.3,.58]){const b=(i+1)/46*6.2832,m=(a+b)/2,q=cyl(.03,.03,1.46,4);f.push(P(q,'hay2',[Math.sin(m)*10.3,y+(rr()-.5)*.1,Math.cos(m)*10.3],[0,m,Math.PI/2+(rr()-.5)*.1]))}}
  /* rotate order x,y,z: หมุนนอนก่อนแล้วหันตามวง */
  put(root,f,{ink:INKF})}

/* ---------- ต้นกล้วย ---------- */
const leaf=(L0,w,up,droop)=>{const g=ball(1,8,5).toNonIndexed();g.scale(w,.035,L0/2);g.translate(0,0,L0/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i);p.setY(i,p.getY(i)+up*z-droop*z*z+Math.abs(x)*.35);p.setZ(i,z*(1-.12*z))}g.computeVertexNormals();return g};
const banana=(x,z,h,s,fruit)=>{const o=[],lean=(rr()-.5)*.16;o.push(P(cyl(.115,.18,h,10),'stem',[x,h/2,z],[0,0,lean]));for(const y of[.3,.62])o.push(P(new THREE.TorusGeometry(.165-.05*y,.02,4,10),'stem2',[x-lean*(y*h-h/2),y*h,z],[Math.PI/2,0,0]));
  const tx=x-lean*h/2,n=6,a0=rr()*6;for(let i=0;i<n;i++){const u=i%2,g=leaf((u?1.25:1.5)*s,(u?.21:.25)*s,u?1.25:.75,u?.62:.6);g.rotateY(a0+i*6.2832/n);o.push(P(g,u?'leaf2':'leaf1',[tx,h+.02,z]))}
  if(fruit){const a=fruit,cx=tx+Math.sin(a)*.3,cz=z+Math.cos(a)*.3;for(let j=0;j<2;j++)for(let i=0;i<5;i++){const b=i/5*6.28+j*.6;o.push(P(ball(1,6,4),'yel',[cx+Math.sin(b)*.1,h-.12-j*.2,cz+Math.cos(b)*.1],[.5*Math.cos(b),0,-.5*Math.sin(b)],[.045,.13,.045]))}o.push(P(ball(1,7,5),'leafp',[cx,h-.62,cz],null,[.085,.15,.085]))}return o};
const grove=(list)=>{const g=new THREE.Group(),a=[];for(const b of list)a.push(...banana(...b));put(g,a);root.add(g);return g};
const groves=[grove([[6.3,-6.9,1.75,1.05,3.6],[7.5,-5.7,1.35,.9],[5.35,-8.1,2.05,1.1,2.8]]),grove([[-7.6,-4.6,1.6,1,1],[-8.5,-3.2,1.95,1.1],[-7.9,-1.7,1.25,.85]]),grove([[-6.2,7.4,1.7,1.05,2.6],[-5.1,8.6,2,1.1]])];

/* ---------- บ้านไม้โย้เย้ หน้าต่างคือตา ประตูคือปาก ---------- */
const bend=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.max(0,y-1.25),a=k*.05;p.setXYZ(i,x*Math.cos(a)-z*Math.sin(a)+k*.14,y+x*.05*Math.min(1,k),x*Math.sin(a)+z*Math.cos(a))}return g};
const house=new THREE.Group();house.position.set(-3.95,-.3,-8.2);house.rotation.y=.34;house.scale.setScalar(.9);root.add(house);let brow,pup;const paneM=flat(0xffd46a);
{const h=[];for(const x of[-1.3,0,1.3])for(const z of[.85,-.85])h.push(P(cyl(.085,.115,1.25,7),'wood1',[x,.6,z],[(rr()-.5)*.14,0,(rr()-.5)*.16]));
  h.push(P(rbox(3.4,.17,2.7,.05,2),'wood3',[0,1.26,.05]));h.push(P(box(2.5,1.3,1.6),'wood1',[0,1.96,-.32]));
  for(let i=0;i<9;i++)h.push(P(box(.255,1.2+rr()*.12,.07),i%2?'wood2':'wood1',[-1.1+i*.275,1.95,.5],[0,0,(rr()-.5)*.07]));
  for(let i=0;i<5;i++)h.push(P(box(.07,1.25,.29),i%2?'wood1':'wood2',[1.27,1.95,-.95+i*.31],[(rr()-.5)*.07,0,0]));
  h.push(P(box(.66,1.0,.1),'trim',[0,1.84,.53]),P(box(.5,.9,.12),'navy',[0,1.8,.545]),P(rbox(.21,.27,.08,.03,2),'cream',[-.108,2.12,.63],[0,0,.03]),P(rbox(.2,.23,.08,.03,2),'cream',[.108,2.14,.63],[0,0,-.05])); /* ฟันกระต่าย */
  for(const x of[-.76,.76]){h.push(P(box(.66,.64,.1),'wood3',[x,2.03,.53]));h.push(P(box(.74,.08,.16),'wood3',[x,1.7,.56],[0,0,x*.06]))}
  /* หลังคาจั่วแอ่น */
  const s=new THREE.Shape();s.moveTo(-1.85,-.1);s.quadraticCurveTo(-.55,.22,0,1.36);s.quadraticCurveTo(.55,.22,1.85,-.1);s.lineTo(-1.85,-.1);const e=new THREE.ExtrudeGeometry(s,{depth:2.5,bevelEnabled:false,curveSegments:9});h.push(P(e,'roof',[0,2.6,-1.5]));
  const s2=new THREE.Shape();s2.moveTo(-1.2,.02);s2.quadraticCurveTo(-.4,.25,0,1.02);s2.quadraticCurveTo(.4,.25,1.2,.02);s2.lineTo(-1.2,.02);h.push(P(new THREE.ExtrudeGeometry(s2,{depth:.05,bevelEnabled:false,curveSegments:8}),'wood2',[0,2.58,.99]));for(const x of[-.45,-.15,.15,.45])h.push(P(box(.05,.8-Math.abs(x)*1.1,.04),'wood1',[x,2.98-Math.abs(x)*.5,1.05]));
  for(const q of[-1,1]){const cv=new THREE.QuadraticBezierCurve3(V3(q*2.0,2.42,1.04),V3(q*.55,2.8,1.04),V3(-q*.16,4.3,1.04));h.push(P(new THREE.TubeGeometry(cv,12,.062,6),'trim'));for(let j=1;j<5;j++){const u=j/5,pt=cv.getPoint(u*.86+.02);h.push(P(cyl(.035,.035,2.42,5),'roof2',[pt.x,pt.y+.05,-.25],[Math.PI/2,0,0]))}}
  h.push(P(box(.5,.04,.42),'trim',[1.0,2.9,-.35],[0,.2,-.36]));
  for(const x of[-1.55,-1.05,1.05,1.55])h.push(P(cyl(.035,.04,.46,6),'wood3',[x,1.55,1.28],[0,0,(rr()-.5)*.2]));for(const q of[-1,1])h.push(P(cyl(.035,.035,.72,6),'wood3',[q*1.3,1.76,1.28],[0,0,Math.PI/2+q*.09]));
  for(const x of[-.27,.27])h.push(P(box(.07,1.6,.07),'wood3',[x,.62,1.72],[-.5,0,0]));for(let i=0;i<5;i++)h.push(P(box(.58,.055,.13),'wood3',[0,.2+i*.23,1.98-i*.126],[0,0,(rr()-.5)*.12]));
  put(house,h.map(bend));
  add(house,merge([-.76,.76].map(x=>{const g=box(.52,.5,.02);g.translate(x,2.04,.59);return bend(g.toNonIndexed())})),paneM);
  const pg=[];for(const x of[-.76,.76])pg.push(bend(P(cyl(.115,.115,.02,14),'navy',[x,2.02,.615],[Math.PI/2,0,0])),bend(P(cyl(.036,.036,.02,8),'ghost',[x-.04,2.07,.63],[Math.PI/2,0,0])));pup=add(house,merge(pg),flat(0xffffff,{map:pal}));
  brow=put(house,[-1,1].map(q=>bend(P(rbox(.72,.13,.2,.04,2),'trim',[q*.76,2.36,.6],[0,0,-q*.2]))))}

/* ---------- บ่อน้ำ ---------- */
const WX=4.35,WZ=-5.9;const wellM=flat(0x3fd9c0);
{const w=[P(lathe([[.5,.5],[.5,0],[.68,0],[.66,.55],[.72,.58],[.72,.7],[.5,.7],[.5,.3]],18),'stone1')];for(let j=0;j<3;j++)for(let i=0;i<7;i++){const a=i/7*6.2832+j*.45;if(Math.cos(a+.5)>-.45)w.push(P(rbox(.3+rr()*.1,.13,.08,.035,2),rr()<.5?'stone2':'stone1',[Math.sin(a)*.655,.11+j*.17,Math.cos(a)*.655],[0,a,0]))}
  for(let i=0;i<9;i++){const a=i/9*6.2832;w.push(P(rbox(.42,.12,.24,.04,2),i%2?'stone2':'stone1',[Math.sin(a)*.61,.68,Math.cos(a)*.61],[0,a,0]))}
  for(const q of[-1,1])w.push(P(cyl(.05,.06,1.45,7),'wood3',[q*.72,1.1,0],[0,0,q*-.05]));w.push(P(cyl(.045,.045,1.56,7),'wood3',[0,1.62,0],[0,0,Math.PI/2+.04]));
  for(const q of[-1,1])for(let i=0;i<5;i++)w.push(P(box(.4,.07,.72),i%2?'hay':'hay2',[-.8+i*.4,2.0+(rr()-.5)*.05,q*.27],[q*.72,0,(rr()-.5)*.08]));
  w.push(P(cyl(.012,.012,.5,5),'cream',[.3,1.38,.1]),P(cyl(.13,.1,.2,10),'trim',[.3,1.05,.1],[0,0,.1]));w.forEach(g=>g.translate(WX,0,WZ));put(root,w);
  add(root,new THREE.CircleGeometry(.5,20),wellM,{rot:[-Math.PI/2,0,0],at:[WX,.45,WZ]})}

/* ---------- ฝั่งตรงข้าม (คนที่ 2 มองเห็น): ต้นไม้ใหญ่ กองฟาง โอ่ง ---------- */
{const t=[],tb=(pts,r,k='wood1')=>P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V3(...a))),10,r,7),k);const X=4.3,Z=9;
  t.push(P(lathe([[.0,0],[.78,0],[.5,.22],[.36,.7],[.33,1.4],[.4,2.0],[.2,2.4],[0,2.5]],12),'wood2',[X,0,Z]));for(let i=0;i<5;i++){const a=i*1.3+.3;t.push(P(limb(.12,.05,.55),'wood2',[X+Math.sin(a)*.68,.09,Z+Math.cos(a)*.68],[1.25,a,0]))}
  t.push(tb([[X,1.7,Z],[X+.7,2.3,Z-.2],[X+1.6,2.5,Z-.3],[X+2.3,2.95,Z-.3]],.13,'wood2'),tb([[X,1.8,Z],[X-.6,2.5,Z-.3],[X-1.5,2.62,Z-.5],[X-2.3,2.95,Z-.5]],.13,'wood2'));
  for(const [x,y,z,r] of[[0,3.55,0,1.15],[1.5,3.4,-.2,.95],[-1.5,3.45,-.4,1],[2.7,3.3,-.3,.7],[-2.7,3.35,-.5,.75],[.7,3.2,-.7,.7],[-.7,3.25,-.7,.7]])t.push(P(new THREE.IcosahedronGeometry(1,1),r>.9?'leaf1':'bush',[X+x,y,Z+z],[0,x,0],[r,r*.62,r*.8]));
  for(const q of[-1,1])t.push(P(ball(1,10,8),'navy',[X+q*.15,1.42,Z-.31],null,[.085,.115,.05]),P(ball(1,8,6),'yel',[X+q*.15,1.41,Z-.355],null,[.034,.045,.02]));t.push(P(new THREE.TorusGeometry(.13,.025,6,12,Math.PI),'navy',[X,1.17,Z-.345],[0,0,Math.PI]));
  /* กองฟาง */
  t.push(P(lathe([[0,0],[1.02,0],[1.1,.35],[.92,.85],[.55,1.3],[.15,1.62],[0,1.66]],14),'hay',[-2.6,0,9.1]),P(new THREE.TorusGeometry(1.06,.05,4,16),'hay2',[-2.6,.38,9.1],[Math.PI/2,0,0]),P(new THREE.TorusGeometry(.78,.045,4,14),'hay2',[-2.6,1.04,9.1],[Math.PI/2,0,0]),P(cyl(.04,.04,.6,6),'wood3',[-2.6,1.8,9.1]));
  for(const [x,z,s] of[[1.15,8.7,1],[1.85,8.3,.72]])t.push(P(lathe([[0,0],[.24,0],[.4,.25],[.43,.45],[.33,.68],[.27,.74],[.31,.8],[0,.8]],16),'clay',[x,0,z],null,s),P(new THREE.TorusGeometry(.42*s,.028,4,16),'yel',[x,.45*s,z],[Math.PI/2,0,0]),P(cyl(.33*s,.33*s,.05,14),'wood3',[x,.82*s,z]));
  put(root,t)}

/* ---------- ของเล็กบนพื้น: พุ่มไม้ ฟักทอง เห็ดเรืองแสง หิน ---------- */
{const d=[],pumpkin=(x,z,s)=>{for(let i=0;i<6;i++){const a=i/6*6.2832;d.push(P(ball(1,7,5),'pump',[x+Math.sin(a)*.13*s,.17*s,z+Math.cos(a)*.13*s],null,[.13*s,.17*s,.13*s]))}d.push(P(cyl(.03*s,.045*s,.12*s,6),'leaf1',[x,.37*s,z],[0,0,.3]))},
  shroom=(x,z,s)=>{d.push(P(cyl(.035*s,.05*s,.24*s,7),'cream',[x,.12*s,z]),P(lathe([[0,.18],[.15,.17],[.17,.22],[.12,.33],[0,.38]],12),'glow',[x,0,z],null,s))},
  bush=(x,z,s)=>{for(const [a,b,c,r] of[[0,.2,0,.42],[.38,.12,.08,.3],[-.36,.13,.05,.32]])d.push(P(new THREE.IcosahedronGeometry(1,1),r>.4?'leaf1':'bush',[x+a*s,b*s,z+c*s],[0,x+a,0],[r*s,r*s*.85,r*s*.8]))};
  pumpkin(-1.75,-6.5,1.25);pumpkin(-1.25,-6.15,.85);pumpkin(-6.1,-6.2,1.1);pumpkin(3.0,8.1,1.1);pumpkin(-5.0,-2.9,1);
  for(const [x,z,s] of[[2.55,-5.3,1.2],[2.3,-5.05,.8],[4.9,-5.4,1],[-5.6,-5.2,1.1],[-5.85,-5.0,.75],[-1.2,7.6,1.1],[-.95,7.45,.8],[5.3,-1.6,1],[5.5,-1.35,.7]])shroom(x,z,s);
  for(const [x,z,s] of[[2.75,-9.2,1.1],[-1.9,-9.7,.8],[-7,-7.2,1.4],[8.9,-3.4,1.3],[7.6,1.6,1.2],[-8.8,1.4,1.4],[-8.2,3.6,1],[.2,9.3,1.2],[7.9,6.2,1.4]])bush(x,z,s);
  for(const [x,z,s] of[[4.6,-4.4,.22],[4.9,-4.2,.15],[-3.3,-5.4,.2],[-6.6,.6,.24],[6.3,3.2,.22]])d.push(P(new THREE.DodecahedronGeometry(s,0),'stone2',[x,s*.5,z],[0,x,0],[1.3,.8,1]));
  put(root,d)}

/* ---------- โคมแขวน ---------- */
const lampM=flat(0xffffff),lampG=new THREE.PointsMaterial({map:glowT,size:1.25,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
{const w=[],ps=[];for(const [x0,x1,z,n,y0] of[[-3.1,7.3,-7.1,8,3.2],[-7,7.1,8.0,9,3.1]]){for(const x of z<0?[x1]:[x0,x1])w.push(P(cyl(.06,.085,3.3,7),'wood3',[x,1.6,z],[0,0,(rr()-.5)*.12]));const q=[];for(let i=0;i<=n;i++){const u=i/n,x=mix(x0,x1,u),y=y0-Math.sin(u*Math.PI)*.62+(i%2?.05:-.02);q.push(V3(x,y,z));if(i>(z<0?1:0)&&i<n)ps.push([x,y-.27-(i%3)*.05,z,i%3])}w.push(P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),24,.014,4),'navy'))}
  ps.push([-5.2,1.56,-6.72,1],[-1.82,1.6,-7.9,2]);for(const [x,z] of[[-5.2,-6.72],[-1.82,-7.9]])w.push(P(cyl(.012,.012,.3,4),'navy',[x,1.86,z]));for(const p of ps){const s=1;w.push(P(cyl(.075,.075,.05,6),'red',[p[0],p[1]+.175*s,p[2]]),P(cyl(.075,.075,.05,6),'red',[p[0],p[1]-.175*s,p[2]]),P(cyl(.012,.012,.14,4),'yel',[p[0],p[1]-.26,p[2]]))}put(root,w,{ink:INKF});
  const im=new THREE.InstancedMesh(lathe([[.05,-.16],[.15,-.1],[.18,0],[.15,.1],[.05,.16]],12),lampM,ps.length),m=new THREE.Matrix4();ps.forEach((p,i)=>im.setMatrixAt(i,m.makeTranslation(p[0],p[1],p[2])));root.add(im);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps.flatMap(p=>[p[0],p[1],p[2]]),3));root.add(new THREE.Points(g,lampG))}

/* ---------- ผีขี้อาย ---------- */
const GM=toon(0xffffff,{map:pal,emissive:0x6a58c8,emissiveIntensity:.3}),ghosts=[];
{const g=lathe([[0,.14],[.42,.03],[.53,.0],[.5,.18],[.47,.42],[.43,.66],[.33,.87],[.18,.99],[0,1.03]],20),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(p.getY(i)<.1&&r>.3)p.setY(i,p.getY(i)+.085*Math.cos(5*Math.atan2(x,z)))}g.computeVertexNormals();
  const body=merge([P(g,'ghost'),...[-1,1].flatMap(q=>[P(ball(1,8,6),'navy',[q*.15,.67,.385],null,[.058,.09,.04]),P(ball(1,5,4),'ghost',[q*.15-.02,.7,.42],null,[.018,.024,.012]),P(ball(1,7,5),'pink',[q*.27,.53,.355],[0,q*.6,0],[.075,.042,.025])]),P(ball(1,8,6),'navy',[0,.52,.43],null,[.036,.048,.025])]);
  const arms=merge([-1,1].map(q=>P(ball(1,8,6),'ghost',[q*.3,0,.36],[-.9,0,q*.5],[.075,.15,.07])));
  /* x,z จุดซ่อน, dx,dy ระยะโผล่, หันหน้า, ขนาด */
  for(const [x,z,dx,dy,ry,s] of[[5.75,-7.5,-.95,0,-.45,1],[WX,WZ,0,1.0,-.35,.72],[-2.75,-7.9,.75,0,.12,.78],[-7.1,-5.2,.85,0,.75,.95],[-2.6,9.7,1.35,.1,Math.PI,1],[4.35,9.7,-1.0,0,Math.PI+.35,.95]]){const o=new THREE.Group();o.rotation.y=ry;o.scale.setScalar(s);root.add(o);const m=new THREE.Mesh(body,GM);m.add(new THREE.Mesh(body,K.INK));o.add(m);const a=new THREE.Mesh(arms,GM);a.add(new THREE.Mesh(arms,INKF));o.add(a);o.position.set(x,0,z);ghosts.push({o,a,x,z,dx,dy,p:0,ph:ghosts.length*1.7})}}

/* ---------- แมวดำกรรมการ นั่งบนโอ่งข้างเน็ต ตามองลูกเสมอแม้ลูกหายตัว ---------- */
const cat=new THREE.Group(),head=new THREE.Group(),tail=new THREE.Group();let eyes,slit;
{cat.position.set(2.42,0,0);cat.rotation.y=-Math.PI/2;root.add(cat);
  put(cat,[P(lathe([[0,0],[.25,0],[.41,.24],[.44,.42],[.35,.62],[.28,.68],[.32,.74],[0,.74]],18),'clay'),P(new THREE.TorusGeometry(.435,.03,5,18),'yel',[0,.42,0],[Math.PI/2,0,0]),P(new THREE.TorusGeometry(.33,.022,4,16),'clay2',[0,.15,0],[Math.PI/2,0,0]),P(cyl(.37,.37,.06,18),'wood3',[0,.77,0]),
    P(lathe([[0,0],[.2,.01],[.215,.1],[.17,.26],[.115,.38],[0,.42]],14),'cat',[0,.8,0]),...[-1,1].flatMap(q=>[P(limb(.05,.045,.16),'cat',[q*.075,.9,.17]),P(ball(1,8,6),'cat2',[q*.075,.825,.21],null,[.058,.04,.07]),P(ball(1,8,6),'cat',[q*.16,.88,.03],null,[.085,.1,.13])]),P(new THREE.TorusGeometry(.12,.028,6,16),'red',[0,1.15,.01],[Math.PI/2-.1,0,0]),P(ball(.038,8,6),'yel',[0,1.12,.14])],{cast:true});
  head.position.set(0,1.3,.02);cat.add(head);put(head,[P(ball(1,14,10),'cat',null,null,[.19,.16,.165]),...[-1,1].flatMap(q=>[P(new THREE.ConeGeometry(.075,.16,4),'cat',[q*.12,.165,0],[0,.78,-q*.28]),P(new THREE.ConeGeometry(.04,.09,4),'pink',[q*.12,.155,.032],[0,.78,-q*.28]),P(ball(1,8,6),'cat2',[q*.045,-.06,.15],null,[.055,.042,.035])]),P(ball(1,6,5),'pink',[0,-.028,.178],null,[.022,.016,.014])]);
  eyes=add(head,merge([-1,1].map(q=>{const g=ball(1,12,9).toNonIndexed();g.scale(.056,.062,.03);g.translate(q*.082,.03,.14);return g})),flat(0xffe14a));slit=add(head,merge([-1,1].map(q=>{const g=ball(1,10,8).toNonIndexed();g.scale(.03,.045,.015);g.translate(q*.082,.03,.163);return g})),flat(0x1b1740));
  tail.position.set(-.1,.84,-.16);cat.add(tail);put(tail,[P(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0,0,0),V3(-.2,.02,-.1),V3(-.36,.16,-.12),V3(-.34,.36,-.1),V3(-.24,.44,-.1)]),14,.04,7),'cat'),P(ball(.055,8,6),'cat2',[-.235,.445,-.1])],{ink:INKF})}

/* ---------- เทียนบนโต๊ะ ---------- */
const candle=[0,1].map(s=>{const body=merge([P(cyl(.1,.08,.024,14),s?'leaf2':'trim',[0,.013,0]),P(lathe([[0,.02],[.056,.02],[.052,.165],[.058,.178],[.05,.19],[0,.178]],12),'cream'),P(ball(1,6,5),'ghost',[.03,.145,.042],null,[.019,.045,.016]),P(ball(1,6,5),'ghost',[-.028,.155,-.044],null,[.019,.035,.016]),P(ball(1,6,5),'ghost',[-.046,.15,.024],null,[.015,.028,.018]),P(cyl(.007,.007,.05,5),'navy',[0,.2,0])]),
    fl=lathe([[0,0],[.042,.026],[.055,.066],[.036,.13],[.01,.195],[0,.215]],9),co=lathe([[0,.014],[.024,.036],[.031,.06],[.014,.112],[0,.13]],7);
  return[-1,1].map(d=>{const g=new THREE.Group();g.position.set(d*CX,K.H,(s?1:-1)*(CZ+.07));g.userData.play=true;root.add(g);const b=add(g,body,M,{ink:INKF,cast:true}),f=new THREE.Group();f.position.y=.196;g.add(f);add(f,fl,flat(s?0x3fe8c0:0xff9a2a));const c=add(f,co,flat(s?0xe6fff6:0xfff2b0),{at:[0,0,0]});c.material.depthTest=false;c.renderOrder=2;
    const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:s?0x4ff0c8:0xffb03a,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));gl.position.y=.09;f.add(gl);f.visible=false;return{g,b,f,gl,k:0}})});

/* ---------- หมอกเรี่ยดิน กับหิ่งห้อย ---------- */
const mistM=flat(0xc4d6ff,{map:glowT,transparent:true,opacity:.34,depthWrite:false}),mist=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),mistM,26);
{const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();for(let i=0;i<26;i++){const a=i/26*6.2832+rr()*.2,r=i%2?9.6+rr()*1.2:5.6+rr()*2.4;let x=Math.sin(a)*r,z=Math.cos(a)*r;e.set(i%2?-.25:-Math.PI/2,i%2?a+Math.PI:0,0,'YXZ');q.setFromEuler(e);m.compose(V3(x,i%2?.35:.16+rr()*.2,z),q,i%2?V3(6,1.9,1):V3(5+rr()*2,3.6+rr()*2,1));mist.setMatrixAt(i,m)}mist.renderOrder=3;mist.frustumCulled=false;root.add(mist)}
/* หมอกจันทร์หลังคนตีทั้งสองฝั่ง ให้หัวกับไม้เด่นจากฉาก */
const bankM=flat(0xe4d2ff,{map:glowT,transparent:true,opacity:.62,depthWrite:false}),bank=add(root,merge([-1,1].map(s=>{const g=new THREE.PlaneGeometry(9.5,3.1);if(s>0)g.rotateY(Math.PI);g.translate(0,.62,s<0?-8.3:7.6);return g})),bankM);bank.renderOrder=3;
const flies=[0,1].map(j=>{const n=26,a=[];for(let i=0;i<n;i++){const t=rr()*6.2832,r=4+rr()*5.6,x=Math.sin(t)*r,z=Math.cos(t)*r;a.push(Math.abs(z)<5.8?Math.sign(x)*(3+Math.abs(x)*.65):x,.35+rr()*2,z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:glowT,color:j?0xe8ff7a:0x9dffd8,size:.2,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));root.add(p);return p});

/* ---------- ร่องรอยลูกล่องหน: แสงเย็นใต้ลูก ละอองที่ทิ้งไว้ ผีน้อยตอนงับลูก ---------- */
const poolT=cvs(128,128,c=>{const q=c.createRadialGradient(64,64,2,64,64,62);q.addColorStop(0,'rgba(190,255,240,.95)');q.addColorStop(.4,'rgba(120,245,225,.45)');q.addColorStop(1,'rgba(90,220,220,0)');c.fillStyle=q;c.fillRect(0,0,128,128);c.strokeStyle='rgba(225,255,250,.95)';c.lineWidth=6;c.beginPath();c.arc(64,64,32,0,7);c.stroke()});
const pool=add(root,new THREE.PlaneGeometry(1,1),flat(0xffffff,{map:poolT,transparent:true,opacity:0,depthWrite:false}),{rot:[-Math.PI/2,0,0],sc:.54});pool.renderOrder=4;pool.visible=false;pool.userData.play=true;
const DN=18,dg=new THREE.BufferGeometry(),dp=new Float32Array(DN*3),dc=new Float32Array(DN*3),dl=new Float32Array(DN);dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('color',new THREE.BufferAttribute(dc,3));const dots=new THREE.Points(dg,new THREE.PointsMaterial({map:glowT,size:.2,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));dots.frustumCulled=false;root.add(dots);let di=0,dT=0;
const booD=open=>cvs(256,256,c=>{c.lineWidth=11;c.strokeStyle='#1b1740';c.fillStyle='#f7f3ff';c.lineJoin='round';c.beginPath();c.moveTo(48,206);c.lineTo(48,120);c.bezierCurveTo(48,0,208,0,208,120);c.lineTo(208,206);c.quadraticCurveTo(181,244,154,208);c.quadraticCurveTo(128,170,102,208);c.quadraticCurveTo(75,244,48,206);c.fill();c.stroke();
  const el=(x,y,a,b,col,r=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};for(const x of[72,184])el(x,140,14,9,'#ff93b5');
  if(open){for(const x of[98,158]){el(x,108,15,23,'#1b1740');el(x-5,99,6,8,'#fff')}c.fillStyle='#1b1740';c.beginPath();c.arc(128,140,25,0,Math.PI);c.fill();el(128,157,13,7,'#ff6f91')}else el(128,150,9,8,'#1b1740');
  c.fillStyle='#f7f3ff';c.lineWidth=9;for(const q of[-1,1]){c.beginPath();c.ellipse(128+q*(open?97:31),open?120:106,open?20:29,open?27:23,open?q*.5:0,0,7);c.fill();c.stroke()}});
const sp=(map)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=6;root.add(s);return s},boo=sp(booD(0)),eh=sp(booD(1)),
  huh=sp(cvs(128,128,c=>{c.font='800 italic 110px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=22;c.lineJoin='round';c.strokeStyle='#1b1740';c.strokeText('?',62,70);c.fillStyle='#ffd046';c.fillText('?',62,70)}));huh.scale.setScalar(.42);
const plus=sp(cvs(256,160,c=>{c.font='800 italic 124px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=26;c.lineJoin='round';c.strokeStyle='#1b1740';c.strokeText('+1',124,86);c.fillStyle='#fff';c.fillText('+1',124,86)}));

/* ลูกศรชี้เทียนที่ต้องเล็ง โชว์จนกว่าจะจุดติดครั้งแรก หน้าเดียว แต่ละคนจึงเห็นแค่ลูกศรของตัวเอง */
const arT=cvs(128,128,c=>{const p=()=>{c.beginPath();c.moveTo(42,16);c.lineTo(86,16);c.lineTo(86,60);c.lineTo(112,60);c.lineTo(64,112);c.lineTo(16,60);c.lineTo(42,60);c.closePath()};c.lineJoin='round';c.strokeStyle='#1b1740';c.lineWidth=22;p();c.stroke();c.fillStyle='#fff';p();c.fill()}),arrow=[0,1].map(s=>{const a=add(root,merge([-1,1].map(d=>{const g=new THREE.PlaneGeometry(.22,.22);if(s)g.rotateY(Math.PI);g.translate(d*CX,0,(s?1:-1)*(CZ+.07));return g})),flat(new THREE.Color(HOT[s]),{map:arT,transparent:true,depthWrite:false,fog:false}));a.visible=false;a.renderOrder=6;a.userData.play=true;return a});
/* ลูกโป่งคำพูด วาดใหม่เฉพาะตอนมีประโยคใหม่ เป็นแผ่นหน้าเดียว คนพูดจึงไม่เห็นด้านหลังของมันบังจอตัวเอง */
const bubT=cvs(640,232,()=>{}),bub=add(root,new THREE.PlaneGeometry(1.44,.522),flat(0xffffff,{map:bubT,transparent:true,depthWrite:false,depthTest:false,fog:false}));let said=null;bub.visible=false;bub.renderOrder=9;bub.userData.play=true;bub.rotation.order='YXZ';
const speak=(text,left)=>{const c=bubT.image.getContext('2d');c.clearRect(0,0,640,232);c.font='800 66px Kanit, Tahoma, sans-serif';const w=cl(c.measureText(text).width+76,240,616),x=left?632-w:8,q=left?x+w-70:x+70;c.lineJoin='round';c.strokeStyle='#1b1740';c.lineWidth=13;c.fillStyle='#fffaf0';c.beginPath();c.moveTo(x+44,14);c.lineTo(x+w-44,14);c.quadraticCurveTo(x+w,14,x+w,58);c.lineTo(x+w,118);c.quadraticCurveTo(x+w,162,x+w-44,162);if(left){c.lineTo(q+26,162);c.lineTo(q+34,216);c.lineTo(q-26,162)}else{c.lineTo(q+26,162);c.lineTo(q-34,216);c.lineTo(q-26,162)}c.lineTo(x+44,162);c.quadraticCurveTo(x,162,x,118);c.lineTo(x,58);c.quadraticCurveTo(x,14,x+44,14);c.closePath();c.stroke();c.fill();c.fillStyle='#1b1740';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x+w/2,94);bubT.needsUpdate=true};

/* ---------- แสงทั้งฉากเปลี่ยนตามเจ้าของไฟ: มืดม่วง / ส้มอุ่น / มิ้นต์ผี ---------- */
const c3=h=>new THREE.Color(h),mood={sun:[c3(0xd6d0ff),c3(0xffdf9e),c3(0xd2f0f6)],sky:[c3(0xa08cff),c3(0xffb887),c3(0x6cc4dc)],gnd:[c3(0x3a7488),c3(0x9a5a62),c3(0x2f5a92)],air:[c3(0xffffff),c3(0xffd2c0),c3(0x9fe6e0)],pane:[c3(0xe9dcff),c3(0xffe07a),c3(0x7dffe0)],lamp:[c3(0xb56a7a),c3(0xffdc6b),c3(0x52f0ca)],fog:[c3(0x5d55a8),c3(0xa0628e),c3(0x3a7a9c)]},I=[2.15,2.75,2.05],J=[1.35,1.6,1.3];
let A=0,B=0,wig=0,lastParty=-9;const blend=(c,k)=>{const m=mood[k];c.copy(m[0]).lerp(m[1],A).lerp(m[2],B)};
return{update(t,dt,G){const S=G.s||{},own=S.own??-1,full=(S.full??-1)>=0,b=G.ball.p,e=1-Math.exp(-dt*5),w=calm?.25:1,rally=G.phase==='rally';
  A+=((own===0?(full?1:.8):0)-A)*e;B+=((own===1?(full?1:.8):0)-B)*e;const lum=Math.max(A,B),fk=1+(calm?0:.035*lum*Math.sin(t*17)*Math.sin(t*7.3));
  blend(G.sun.color,'sun');blend(G.hemi.color,'sky');blend(G.hemi.groundColor,'gnd');blend(skyM.color,'air');blend(lampM.color,'lamp');blend(lampG.color,'lamp');blend(paneM.color,'pane');blend(mistM.color,'air');blend(bankM.color,'air');
  G.sun.intensity=(I[0]+(I[1]-I[0])*A+(I[2]-I[0])*B)*fk;G.hemi.intensity=J[0]+(J[1]-J[0])*A+(J[2]-J[0])*B;lampG.size=1.0+.75*lum;
  /* บ้านมองตามลูก คิ้วยกเมื่อไฟติด ตัวบ้านดุ๊กดิ๊กเมื่อจุดครบคู่ */
  if(S.party!==undefined&&S.party!==lastParty){lastParty=S.party;if(S.party>0)wig=1}wig*=Math.exp(-dt*1.5);
  pup.position.x+=(cl(b.x*.09+b.z*.03,-.13,.13)-pup.position.x)*e*2;pup.position.y+=((b.y>1.2?.06:-.05)-pup.position.y)*e;brow.position.y+=((lum>.4?.12:-.02)-brow.position.y)*e;
  const wz=(.012*Math.sin(t*1.7)+wig*.07*Math.sin(t*15))*w;house.rotation.z=wz;house.scale.set(.9,.9*(1+wig*.07*w*Math.sin(t*22)),.9);
  groves[0].rotation.z=.014*w*Math.sin(t*.9);groves[1].rotation.z=.014*w*Math.sin(t*.8+1);groves[2].rotation.z=.014*w*Math.sin(t*.85+2);
  /* ผี: มืดแล้วโผล่ สว่างแล้วหลบ ครบคู่แล้วกระโดดตกใจ */
  for(const o of ghosts){const cyc=Math.sin(t*.55+o.ph),tg=wig>.12?1:lum>.4?.18:cyc>-.55?1:.1;o.p+=(tg-o.p)*(1-Math.exp(-dt*(wig>.12?9:2.4)));const up=wig>.12?Math.abs(Math.sin(t*9+o.ph))*.45*w:.05*Math.sin(t*2.2+o.ph)*w;o.o.position.set(o.x+o.dx*o.p,o.dy?-.55+o.dy*o.p*1.1+up*.6:.1+up,o.z);o.o.rotation.z=.09*w*Math.sin(t*1.9+o.ph);const hid=lum>.4&&wig<.12?1:0;o.a.position.y+=((hid?.68:.4)-o.a.position.y)*e;o.a.position.z=.06*o.a.position.y}
  wellM.color.copy(lampM.color).lerp(mood.lamp[2],.55*(1-A));
  /* แมว */
  const cy=cl(Math.atan2(-(b.z-0),-(b.x-2.42)),-1.35,1.35);head.rotation.y+=((rally||G.phase==='toss'?-cy:G.two?.25*Math.sin(t*.6):.8+.2*Math.sin(t*.6))-head.rotation.y)*(1-Math.exp(-dt*12));head.rotation.x=.12*w*Math.sin(t*1.3)*.4+.08;tail.rotation.y=.35*w*Math.sin(t*1.6);const bl=t%4.3<.12;eyes.scale.y=slit.scale.y=bl?.1:1;slit.scale.x=lum>.4?1:1.35;
  /* เทียน กับป้าย +1 เหนือเล่มที่ยังไม่ติด */
  let pv=false;for(const s of[0,1])for(const i of[0,1]){const c=candle[s][i],on=S.lit?.[s]?.[i]||0,u=t-(S.hop?.[s]?.[i]??-9);c.k+=(on-c.k)*(1-Math.exp(-dt*10));const j=u>=0&&u<.8?Math.sin(u*26)*Math.exp(-u*5)*.45*w:0;c.b.scale.set(1-j*.5,1+j,1-j*.5);c.g.rotation.z=on?.1*w*Math.sin(t*4+i*2+s):0;c.f.visible=c.k>.03;if(c.f.visible){const f=c.k*(1.12+.12*Math.sin(t*13+i*3)*w+(full&&on?.35:0));c.f.position.y=.196*(1+j);c.f.scale.set(f,f*(1+.1*Math.sin(t*19+i)*w),f);c.gl.scale.setScalar(full&&on?1.05:.72)}
    if(S.z)S.z[s][i].pulse((on||S.lit[s][1-i]?.05:own<0?.03:0)*w*Math.sin(t*(own<0?3:6)));
    if(!on&&S.lit?.[s]?.[1-i]){pv=true;plus.position.set(c.g.position.x,K.H+.34+.03*w*Math.sin(t*5),c.g.position.z);plus.scale.set(.42,.262,1);plus.material.color.set(HOT[s])}}plus.visible=pv;
  /* หมอก หิ่งห้อย */
  mist.position.x=.5*w*Math.sin(t*.16);mist.position.z=.4*w*Math.cos(t*.13);for(const j of[0,1]){const p=flies[j];p.position.set(.35*w*Math.sin(t*(.5+j*.13)+j),.22*w*Math.sin(t*.8+j*2),.35*w*Math.cos(t*(.43+j*.1)));p.material.opacity=.55+.45*Math.sin(t*1.7+j*2.6)}
  /* ร่องรอยลูกล่องหน */
  const a=rally&&S.z?vis(S,b):1,on=Math.abs(b.x)<K.W/2&&Math.abs(b.z)<K.L/2&&b.y>K.H;pool.visible=a<.95&&on&&S.lo<.1;if(pool.visible){pool.position.set(b.x,K.H+.007,b.z);pool.material.opacity=(1-a)*mix(1,.85,S.k)}
  dT-=dt;if(a<.6&&rally&&dT<=0){dT=mix(.045,.085,S.k||0);dp[di*3]=b.x;dp[di*3+1]=b.y;dp[di*3+2]=b.z;dl[di]=1;di=(di+1)%DN;dg.attributes.position.needsUpdate=true}for(let i=0;i<DN;i++)if(dl[i]>0){dl[i]=Math.max(0,dl[i]-dt*2);const v=dl[i]*mix(1,.8,S.k||0);dc[i*3]=v*.6;dc[i*3+1]=v;dc[i*3+2]=v*.92}dg.attributes.color.needsUpdate=true;
  const g=S.gone,u=g?t-g.t:9;boo.visible=u<.5;if(boo.visible){const f=u/.5;boo.position.set(g.x,g.y+.1+f*.22,g.z);boo.scale.setScalar(.34*Math.min(1,u*14)*(1-.25*f));boo.material.opacity=1-f*f}
  const g2=S.back,u2=g2?t-g2.t:9;eh.visible=u2<.6&&G.mode!=='menu';if(eh.visible){eh.position.set(g2.x,g2.y+.05*Math.sin(Math.min(1,u2*6)*Math.PI),g2.z);eh.scale.setScalar(.3*Math.min(1,u2*12));eh.material.opacity=cl((.6-u2)*5)*.95}
  for(const s of[0,1]){const v=!!S.n&&!S.n[s]&&own<0&&(G.two||!s)&&G.mode!=='menu'&&G.phase!=='point'&&G.phase!=='last';arrow[s].visible=v;if(v)arrow[s].position.y=K.H+.36+.05*w*Math.abs(Math.sin(t*4))}
  const tk=S.talk,tu=tk?t-tk.t:9;bub.visible=tu>=0&&tu<1.6&&!!G.men;if(bub.visible){const m=G.men[tk.s];const f=tk.s?1:-1;if(said!==tk){said=tk;tk.d=m.x*f>.15?-1:1;speak(tk.text,tk.d<0);bub.rotation.set(-.14,tk.s?0:Math.PI,0)}bub.position.set(m.x+tk.d*f*.98,1.63,m.z);bub.scale.setScalar(Math.min(1,tu*9)*(1+.12*Math.sin(Math.min(1,tu*5)*Math.PI)*w));bub.material.opacity=cl((1.6-tu)*6)}
  const hu=t-(S.huh??-9);huh.visible=hu<1.1&&!!G.men;if(huh.visible){const m=G.men[1];huh.position.set(m.x+.4,1.74+.06*Math.sin(t*9)*w,m.z);huh.material.opacity=cl((1.1-hu)*4)}
}}}};
