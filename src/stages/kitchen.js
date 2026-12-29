/* ครัวยักษ์: โต๊ะตั้งบนเขียงของยักษ์ แย่งกันปรุงตามใบสั่ง
   ใบสั่งหนึ่งใบมีเครื่องปรุง 3 อย่าง แต่ละอย่างคือท่าตีหนึ่งท่า ลูกลงโต๊ะฝั่งโน้น = ได้เครื่องปรุงนั้น ใครได้ 2 ก่อนได้จาน
   ลูกเสิร์ฟไม่นับ จานที่ปรุงเสร็จลอยมาวางเรียงหลังโต๊ะ ซ้ายแดงของคนที่ 1 ขวาน้ำเงินของคนที่ 2 */
const OWN=['#d8352a','#1b4fa8'],DARK='#1b2233';
/* ท่าตี -> เครื่องปรุง: ชื่อท่า, คำที่เชฟตะโกน */
const SH={top:['ท็อปสปิน','ผัดพริก!'],chop:['ตัด','หั่นมะนาว!'],drop:['หยอด','หยอดน้ำปลา!'],smash:['ตบ','ตบกระเทียม!'],drive:['ตีตรง','ตีไข่!']},KIND=Object.keys(SH);
const MENU=[['ต้มยำ','top','chop','drop'],['ส้มตำ','smash','top','chop'],['กะเพรา','smash','top','drop'],['หมูมะนาว','smash','chop','drop']];
/* ตีตรงมีเฉพาะตอนเล่นหน้ากล้อง นิ้วกับคีย์บอร์ดตีท่านี้เองแทบไม่ได้ จึงไม่สั่ง */
const CAM=[['ผัดไทย','drive','top','chop'],['ไข่เจียว','drive','top','drop'],['ข้าวผัด','drive','smash','chop']];
const cnt=(o,s)=>(o[0]===s)+(o[1]===s)+(o[2]===s);
const say=G=>{const S=G.s,l=S.sl.filter((x,i)=>S.own[i]<0).map(x=>SH[x][0]);G.hint(S.win>=0?S.name+' เสร็จแล้ว':l.length===1?'ชี้ขาด: '+l[0]:(S.gold?'จานทอง: ':S.name+': ')+l.join(' '))};
const order=G=>{const S=G.s;S.n++;/* ออนไลน์แต่ละเครื่องเล่นคนละแบบ จึงใช้เมนูที่ทำได้ทุกแบบ */const cam=G.mode==='cam'&&!G.online,all=cam?[...MENU,...CAM]:MENU;let d=S.n===1?(cam?CAM[0]:MENU[0]):S.name;for(let i=0;d===S.name||d[0]===S.name;i++)d=all[Math.floor(G.dice('o'+S.n+'.'+i)*all.length)];S.due=0;
  S.name=d[0];S.sl=d.slice(1);S.own=[-1,-1,-1];S.win=-1;S.gold=S.n%3===0;S.v++;say(G);if(S.n>1)for(let i=0;i<3;i++)G.later(i*.11,()=>G.snd.noise(1500+i*250,3,.05,.22));
  if(S.gold){G.msg(-1,'ใบสั่งทองมาแล้ว',.9);[1568,1976,2637].forEach((f,i)=>G.later(.35+i*.07,()=>G.snd.tone(f,f,.16,.12,'triangle')))}};

export default {
id:'kitchen', name:'ครัวยักษ์', bg:'#bfe0d4',
light:{sun:0xfff2d6,sunI:2.45,pos:[-4.2,8.2,4],sky:0xfff3df,ground:0xa8805c,hemi:1.3},
table:{top:'#1f8a55',line:'#fffdf6',side:0x0f5a3c,leg:0x7a4526,net:'rgba(16,46,38,.8)',tape:'#fffdf6',
  paint(c,w,h){ /* ใบตอง */
    for(let i=-3;i<26;i++){c.fillStyle=i%2?'#1c8250':'#228f59';for(const s of[-1,1]){c.beginPath();c.moveTo(w/2,i*80);c.lineTo(w/2,i*80+80);c.lineTo(w/2+s*w/2,i*80-90);c.lineTo(w/2+s*w/2,i*80-170);c.fill()}}
    c.fillStyle='#4fb277';c.fillRect(w/2-15,0,30,h)}},
ball:0xfffaf0,
rule:{title:'ปรุงตามสั่ง',text:'ใบสั่งมี 3 ท่า ใครตีได้ 2 ท่าก่อน รับโบนัส 1 แต้ม ใบสั่งทองรับ 2 แต้ม',
  bot:{k:.52},
  mission:{text:'คว้าจานทองให้ได้ 1 จาน',done:G=>!!G.s.au?.[0]},
  start(G){Object.assign(G.s,{n:0,v:0,name:'',done:[0,0],au:[0,0],fx:[],pl:[null,null,null,null,null,null],lt:'',fin:false});order(G)},
  acts:['order'],
  order(G){if(G.s.win>=0&&!G.s.fin)order(G)},
  /* ออนไลน์: ใบสั่งใหม่มาพร้อมกันทุกเครื่อง กลางแต้มให้เครื่องที่ตัดสินเป็นคนเปิด */
  tick(G){const S=G.s;if(S.due&&G.clk>=S.due&&G.phase==='rally')G.act('order')},
  point(G){G.s.lt='';if(G.online)this.order(G)},
  hit(G,e){G.s.lt=e.type},
  score:G=>G.s.fin?0:1,
  bounce(G,e){const S=G.s;if(!e.good||!G.rally||S.win>=0||G.mode==='menu')return;let t=G.type||S.lt;if(t==='block')t='drop';const i=S.sl.findIndex((x,j)=>x===t&&S.own[j]<0);if(i<0)return;
    const by=e.by,o=1-by,snd=G.snd;S.own[i]=by;S.v++;S.fx.push({t,by});G.burst(e.p,2);
    if(cnt(S.own,by)<2){G.msg(by,SH[t][1],.7);if(G.human(by)){snd.tone(1046,1046,.13,.2,'triangle');snd.tone(1568,1568,.2,.1)}else snd.tone(392,330,.16,.14,'triangle');snd.noise(5200,.8,.3,.09);say(G);if(cnt(S.own,o))G.msg(o,'ชี้ขาด: '+SH[S.sl[S.own.indexOf(-1)]][0],.8);return}
    S.win=by;S.done[by]++;if(S.gold)S.au[by]++;S.fx.push({done:1,by,gold:S.gold});const n=S.gold?2:1;G.bonus(by,n,'เสิร์ฟ'+S.name+' +'+n);G.msg(o,'อด'+S.name+'!',.75);say(G);
    /* จานลอยมาวาง */
    S.pl[by*3+(S.done[by]-1)%3]={n:S.name,g:S.gold,t:G.t+.8};G.later(1.5,()=>{snd.tone(2350,2250,.07,.13,'triangle');snd.noise(2600,2,.05,.16)});G.later(1.62,()=>snd.tone(2050,1980,.06,.07,'triangle'));
    const up=G.human(by),a=up?[1046,1318,1568,2093]:[523,466,392,330];a.forEach((f,k)=>G.later(k*.085,()=>snd.tone(f,f,.22,.18,'triangle')));snd.noise(3600,.6,.8,.14);if(S.gold)G.shake(.6);if(!by)G.later(.55,()=>snd.tone(640,1010,.17,.1,'triangle')),G.later(.72,()=>snd.tone(1010,600,.3,.1,'triangle'));
    /* โบนัสพาถึงแต้มชนะ = ปิดเกมด้วยจานนี้เลย ไม่ต้องตีต่อ */
    const a1=G.score[by],a2=G.score[o];if(a1>=G.goal&&(a1-a2>=2||a1>=G.goal+6)){S.fin=true;G.give(by);G.later(.03,()=>{G.msg(by,S.name+'ปิดเกม!',1.3);G.msg(o,'โดน'+S.name+'ปิดเกม',1.3)});return}
    if(G.online)S.due=G.clk+1.7;else G.later(1.7,()=>order(G))}},

build(K){
const {THREE,toon,flat,INK,INKF,cvs,merge,rbox,lathe,limb,add,lerp,clamp,calm}=K,R0=K.root,PI=Math.PI,far=K.inkM?K.inkM(.0062):INK;
/* จานสีรวม: ทุกชิ้นใช้วัสดุเดียว ต่างกันที่พิกัดสี จึงรวมเป็นก้อนเดียวได้ */
const COL={red:'#e23b2e',dred:'#a82420',green:'#5cb531',dgreen:'#2f7f3a',lime:'#a5d63c',pale:'#eef6b8',cream:'#fff3da',white:'#fffdf6',garlic:'#fbeedd',plum:'#b98aa6',egg:'#ffe6c8',egg2:'#f3c594',yolk:'#ffb224',fish:'#a9471d',wood:'#d79a58',wood2:'#b87239',bark:'#7d4a2b',iron:'#3a4152',iron2:'#555f75',steel:'#c9d6dc',steel2:'#94a7b3',clay:'#a5583a',clay2:'#8a432c',soup:'#f28a2e',yellow:'#ffd23f',cat:'#f6e4c6',mask:'#5b3a33',pink:'#f39aa0',blue:'#5ab6f2',navy:DARK,teal:'#3aa79a',mint:'#bfe6da',royal:OWN[1],sky:'#e9f7f2',brown:'#6b3a22'};
const CN=Object.keys(COL),pal=cvs(CN.length*8,8,c=>CN.forEach((k,i)=>{c.fillStyle=COL[k];c.fillRect(i*8,0,8,8)}));pal.magFilter=pal.minFilter=THREE.NearestFilter;pal.generateMipmaps=false;pal.anisotropy=1;
const PM=toon(0xffffff,{map:pal}),P=(g,c)=>{const a=g.attributes.uv,u=(CN.indexOf(c)+.5)/CN.length;for(let i=0;i<a.count;i++)a.setXY(i,u,.5);return g};
const M4=new THREE.Matrix4(),place=(g,x,y,z,ry=0,s=1)=>g.applyMatrix4(M4.compose(K.v3(x,y,z),new THREE.Quaternion().setFromAxisAngle(K.v3(0,1,0),ry),K.v3(s,s,s)));
const ball=(r,sx=1,sy=1,sz=1,n=16)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(sx,sy,sz),cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),tor=(r,t,n=28,arc=PI*2,m=6)=>new THREE.TorusGeometry(r,t,m,n,arc),rod=(a,b,h,n=6)=>new THREE.CylinderGeometry(b,a,h,n);
const C=-1.5; /* ระดับเคาน์เตอร์ เขียงหนา 1.5 เมตร */

/* ---------- ห้องครัว ---------- */
const tile=cvs(512,512,(c,w)=>{c.fillStyle='#e6f2ea';c.fillRect(0,0,w,w);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const f=(x*2+y*3)%8===1;c.fillStyle=f?'#fff6df':['#a9d8cf','#b4ded4','#aedbd1'][(x*2+y)%3];c.fillRect(x*128+4,y*128+4,120,120);
  if(f){const X=x*128+64,Y=y*128+64;c.fillStyle='#4a86b8';for(let i=0;i<8;i++){c.save();c.translate(X,Y);c.rotate(i*PI/4);c.beginPath();c.ellipse(0,-30,9,21,0,0,7);c.fill();c.restore()}c.fillStyle='#f0a63a';c.beginPath();c.arc(X,Y,12,0,7);c.fill()}}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;
{ const RX=25,RZ=22,HI=15,wall=(w,h,x,y,z,ry)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/8,u.getY(i)*h/8);return g.rotateY(ry).translate(x,y,z)};
  add(R0,merge([wall(RX*2,HI,0,C+HI/2,-RZ,0),wall(RX*2,HI,0,C+HI/2,RZ,PI),wall(RZ*2,HI,-RX,C+HI/2,0,PI/2),wall(RZ*2,HI,RX,C+HI/2,0,-PI/2)]),flat(0xffffff,{map:tile}));
  add(R0,new THREE.PlaneGeometry(RX*2,RZ*2),flat(0xfbeccb),{rot:[PI/2,0,0],at:[0,C+HI,0]});
  add(R0,new THREE.PlaneGeometry(RX*2,RZ*2),toon(0x8cc0b4),{rot:[-PI/2,0,0],at:[0,C,0]});
}
/* หน้าต่าง: ฟ้าเช้ากับดงมะพร้าว */
{ const sky=cvs(768,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fd0ea');g.addColorStop(.6,'#d8f3ee');g.addColorStop(1,'#fff3c9');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fffbe2';c.beginPath();c.arc(w*.36,h*.42,64,0,7);c.fill();c.fillStyle='rgba(255,247,205,.5)';c.beginPath();c.arc(w*.36,h*.42,96,0,7);c.fill();
    c.fillStyle='#fff';for(const [x,y,s] of[[.68,.2,1],[.86,.26,.8],[.12,.16,.8]]){for(const [a,b,r] of[[-46,8,24],[-14,-6,34],[24,0,30],[52,10,20]]){c.beginPath();c.arc(x*w+a*s,y*h+b*s,r*s,0,7);c.fill()}}
    c.fillStyle='#7cc19a';c.beginPath();c.moveTo(0,h*.82);for(let i=0;i<=16;i++)c.lineTo(i*w/16,h*(.8+.05*Math.sin(i*1.3)));c.lineTo(w,h);c.lineTo(0,h);c.fill();
    for(const [x,y,s] of[[.58,.52,1],[.78,.44,1.25],[.93,.58,.9],[.08,.55,1]]){const X=x*w,Y=y*h;c.strokeStyle='#4f8f6d';c.lineWidth=11*s;c.lineCap='round';c.beginPath();c.moveTo(X-16*s,h);c.quadraticCurveTo(X-6*s,(Y+h)/2,X,Y);c.stroke();c.lineWidth=15*s;for(let i=0;i<7;i++){const a=PI*(1.02+i*.16)+(i>3?.05:-.05);c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+Math.cos(a)*50*s,Y+Math.sin(a)*46*s-14*s,X+Math.cos(a)*88*s,Y+Math.sin(a)*34*s+34*s);c.stroke()}}
    c.fillStyle='#4f9f74';c.fillRect(0,h*.92,w,h*.08)});
  const m=flat(0xffffff,{map:sky});add(R0,new THREE.PlaneGeometry(13,8.6),m,{at:[-3,C+5.3,-21.9]});add(R0,new THREE.PlaneGeometry(13,8.6),m,{at:[3,C+5.3,21.9],rot:[0,PI,0]});
  const ray=[];for(const [x,w] of[[-6.4,2.3],[-2.6,2.6]]){const g=new THREE.PlaneGeometry(w,17);g.rotateX(-.86);g.translate(x+3,3.2,-15.6);ray.push(g)}add(R0,merge(ray),flat(0xfff6c8,{transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));
}
/* แดดจากหน้าต่างทาบบนเขียง */
{ const g=[];for(const [x,z] of[[0,0],[1.35,0],[0,1.25],[1.35,1.25]]){const p=new THREE.PlaneGeometry(1.22,1.12).rotateX(-PI/2),a=p.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i)+x,Z=a.getZ(i)+z;a.setXYZ(i,X+Z*.45,.002,Z)}p.translate(2.75,0,-3.0);g.push(p,p.clone().rotateY(PI))}add(R0,merge(g),flat(0xfff0ae,{transparent:true,opacity:.55,depthWrite:false}))}
/* ---------- เขียงไม้มะขาม ---------- */
const RB=7;
{ const t=cvs(1024,1024,(c,w)=>{c.fillStyle='#e6b67c';c.fillRect(0,0,w,w);const m=w/2;for(let i=24;i>0;i--){const r=i*21.5;c.fillStyle=i%2?'#e0ae72':'#e8ba82';c.beginPath();for(let k=0;k<=72;k++){const a=k/72*PI*2,q=r*(1+.018*Math.sin(a*3+i*.6)+.012*Math.sin(a*5-i*.4));c.lineTo(m+Math.cos(a)*q,m+Math.sin(a)*q)}c.fill()}
    c.strokeStyle='#c98a4a';c.lineCap='round';for(let i=0;i<11;i++){const a=i*.571+.3,r0=230+(i*67)%120,l=60+(i*37)%90;c.lineWidth=5;c.beginPath();c.moveTo(m+Math.cos(a)*r0,m+Math.sin(a)*r0);c.lineTo(m+Math.cos(a+.02)*(r0+l),m+Math.sin(a+.02)*(r0+l));c.stroke()}
    c.strokeStyle='#cf9355';c.lineWidth=5;for(const [x,y,l,a] of[[.2,.3,120,.5],[.24,.27,90,.62],[.78,.7,130,.45],[.74,.74,90,.55],[.2,.68,110,-.5],[.8,.3,120,-.4],[.76,.27,80,-.52]]){c.beginPath();c.moveTo(x*w,y*w);c.lineTo(x*w+Math.cos(a)*l,y*w+Math.sin(a)*l);c.stroke()}
    c.strokeStyle='#b87239';c.lineWidth=16;c.beginPath();c.arc(m,m,m-8,0,7);c.stroke()});
  add(R0,new THREE.CircleGeometry(RB,72),toon(0xffffff,{map:t}),{rot:[-PI/2,0,0],at:[0,-.004,0],recv:true});
  add(R0,merge([P(lathe([[RB-.05,C],[RB+.06,-.2],[RB-.1,0]],64),'bark'),P(tor(RB+.06,.13,56,PI*2,4).scale(1,1,1.6).rotateX(PI/2).translate(0,-.72,0),'steel2')]),PM,{ink:far});
}
/* ---------- เงาพื้น ---------- */
{ const s=[],e=(x,z,a,b,y)=>s.push(new THREE.CircleGeometry(1,28).rotateX(-PI/2).scale(a,1,b).translate(x,y,z));
  e(0,0,8.4,8.2,C+.02);e(-9.2,-13.4,7.6,6,C+.02);e(6.75,-10.4,2.4,1.8,C+.02);e(10.9,-12.7,4,3.2,C+.02);e(7.8,13,5,4.2,C+.02);e(-6.4,9.8,2.6,2,C+.02);e(-11,13,4.4,3.4,C+.02);e(-2.6,-10.2,2.6,2.2,C+.02);
  for(const k of[1,-1]){for(const [x,z,r] of[[-5.3,-3.9,1],[-4.3,-5.0,.7],[-3.3,-5.6,.62],[4.2,-5.2,.75],[5.45,-4.1,.5],[2.6,-5.3,.4]])e(x*k+.12,z*k,r,r*.7,.004)}
  add(R0,merge(s),flat(0x5a3418,{transparent:true,opacity:.3,depthWrite:false}))}

/* ---------- เครื่องปรุงยักษ์ (ฐานอยู่ที่ y=0 หน้าหันไป +z) ---------- */
const chili=(l,r,k,c)=>{const part=(p,col)=>{const g=lathe(p,12);g.rotateZ(-PI/2);g.translate(-l*.5,0,0);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i);a.setY(i,a.getY(i)+k*x*x)}g.computeVertexNormals();return P(g,col)};
  return merge([part([[0,0],[r*.2,l*.05],[r*.5,l*.22],[r*.82,l*.48],[r,l*.72],[r*.9,l*.87],[r*.5,l*.96],[0,l*.97]],c),part([[r*.98,l*.84],[r*.72,l*.97],[r*.2,l*1.02],[r*.17,l*1.2],[r*.22,l*1.26],[0,l*1.27]],'dgreen')])};
const garlic=(()=>{const g=lathe([[0,0],[.3,.0],[.56,.1],[.7,.32],[.68,.55],[.5,.8],[.26,1.0],[.14,1.2],[.12,1.42],[.17,1.52],[0,1.55]],42),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=Math.abs(Math.cos(3.5*Math.atan2(z,x))),k=y<1.05?.86+.14*Math.pow(q,.4):1;a.setX(i,x*k);a.setZ(i,z*k)}g.computeVertexNormals();
  const cl=lathe([[0,0],[.2,.03],[.27,.22],[.2,.45],[.06,.68],[0,.7]],14);const st=[];for(let i=0;i<7;i++){const b=(i+.5)/3.5*PI+PI/7*0;st.push(P(rod(.03,.018,.5,5).rotateX(-.16).translate(0,.42,.585).rotateY(b),'plum'))}
  return merge([P(g,'garlic'),P(cl.rotateZ(.5).translate(.98,.06,.3),'garlic'),P(cyl(.24,.2,.06,14).translate(0,.02,0),'plum')])})();
const lime=(()=>{const s=[P(ball(.62,1.06,.94,1,18).translate(-.2,.58,-.25),'green'),P(ball(.1,1,1,1,8).translate(.42,.62,-.25),'dgreen')],h=[P(new THREE.SphereGeometry(.56,20,5,0,PI*2,0,PI/2).rotateX(-PI/2),'green'),P(new THREE.CircleGeometry(.56,26).translate(0,0,.004),'pale')];
  for(let i=0;i<8;i++){const a=i*PI/4+PI/8,g=new THREE.CircleGeometry(.4,5,a-.31,.62);h.push(P(g.translate(Math.cos(a)*.06,Math.sin(a)*.06,.02),'lime'))}
  for(const g of h)s.push(g.rotateX(-.35).rotateY(-.1).translate(.42,.5,.42));return merge(s)})();
const eggG=(()=>{const e=(r,c)=>{const g=ball(r,1,1,1,18),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>0){a.setY(i,y*1.42)}}g.computeVertexNormals();return P(g,c)};
  /* ไข่ทั้งใบ กับเปลือกครึ่งซีกที่มีไข่แดง */
  const cup=[];for(let i=0;i<=20;i++){const a=i/20*PI*2,q=.5+(i%2?.09:-.02);cup.push(q)}const sh=new THREE.CylinderGeometry(.5,.5,1,20,3,true),p=sh.attributes.position;for(let i=0;i<p.count;i++){const v=.5-p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),j=((Math.round(a/PI*10)+20)%20),r=[.52,.5,.4,0][Math.round(v*3)],y=[cup[j],.26,.1,0][Math.round(v*3)];p.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r)}sh.computeVertexNormals();
  return merge([e(.6,'egg').rotateZ(-.14).translate(-.35,.58,-.1),P(sh,'egg2').translate(.62,0,.4),P(ball(.45,1,.16,1,14),'white').translate(.62,.42,.4),P(ball(.29,1,.72,1,12),'yolk').translate(.62,.5,.42),P(ball(.07,1,.6,1,6),'white').translate(.53,.68,.56)])})();
const bottle=merge([P(lathe([[0,0],[.42,0],[.47,.06],[.47,1.05],[.4,1.22],[.18,1.5],[.16,1.7],[0,1.7]],24),'fish'),P(lathe([[.478,.24],[.488,.26],[.488,.96],[.478,.98]],24),'cream'),P(lathe([[0,1.6],[.22,1.6],[.22,1.86],[.1,1.92],[.07,2.12],[0,2.13]],16),'red'),P(ball(.19,1,1,.3,14).translate(0,.53,.47),'soup'),P(new THREE.ConeGeometry(.165,.3,14).scale(1,1,.32).translate(0,.74,.47),'soup')]);
const chiG=merge([chili(2.0,.33,.24,'red').translate(0,.36,.2),chili(1.5,.24,.28,'lime').rotateY(.55).translate(-.1,.32,-.42),chili(1.35,.22,.25,'red').rotateY(-.8).rotateX(.1).translate(.3,.62,-.2)]);
const GEO={top:[chiG,-5.3,-3.95,.55,.98],smash:[garlic,-4.3,-5.0,.3,.96],chop:[lime,-3.3,-5.6,.3,.84],drive:[eggG,4.2,-5.2,-.25,.84],drop:[bottle,5.45,-4.1,-.4,.84]};
const ing=[];for(const side of[0,1])for(const k of KIND){const [g,x,z,ry,s]=GEO[k],q=side?-1:1,o=add(R0,g,PM,{at:[x*q,0,z*q],rot:[0,ry+(side?PI:0),0],sc:s,ink:true});ing.push({o,k,side,x:x*q,z:z*q,s,ry:o.rotation.y,u:-1,gr:1,ph:KIND.indexOf(k)*1.3})}

/* ---------- เตากับกระทะยักษ์ (ฝั่งที่คนที่ 1 มอง) ---------- */
const petals=(n,r,h,w)=>{const o=[],i=[];for(let k=0;k<n;k++){const a=k/n*PI*2,f=(R,H,T,t)=>lathe([[0,0],[R*.8,H*.12],[R,H*.3],[R*.62,H*.62],[0,H]],7).rotateX(-T).translate(0,0,t).rotateY(a);o.push(f(w,h*(k%2?1:.8),-.2,r));i.push(f(w*.5,h*.5,-.2,r+w*.62))}return[merge(o),merge(i)]};
const flames=[];const stove=(x,z,r,n,y)=>{const [a,b]=petals(n,r,1.35,.42),g=new THREE.Group();g.position.set(x,y,z);R0.add(g);const m=flat(0x2f86ff);add(g,a,m,{ink:INKF});add(g,b,flat(0xc4f5ff));flames.push({g,m,f:0})};
const bits=(list,n,r,y,cols)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n),c=cols[i%cols.length],h=y+.42*(1-q*q/r/r);list.push(P(c==='red'?tor(.26,.1,8,PI*2,4).rotateX(-1.2+.3*Math.sin(i)):c==='dgreen'?ball(.42,1,.16,.6,5).rotateY(i):ball(.26,1.2,.8,1,6),c).translate(Math.cos(a)*q,h,Math.sin(a)*q))}};
const wok=new THREE.Group();wok.position.set(-9.2,1.2,-13.6);wok.rotation.x=.2;R0.add(wok);
{ const L=[P(lathe([[0,0],[1.6,.1],[3.1,.62],[4.3,1.45],[5.1,2.45],[5.28,2.56],[5.1,2.66]],36),'iron'),P(lathe([[5.1,2.66],[4.9,2.45],[4.1,1.5],[2.9,.8]],36),'iron2'),...[[.25,.75],[1.1,.14]].map(([a,b])=>P(new THREE.LatheGeometry([[4.74,1.84],[4.82,1.92],[4.9,2.06],[4.93,2.12]].map(q=>new THREE.Vector2(...q)),12,a,b),'steel2')),P(ball(3.95,1,.2,1,20).translate(0,1.4,0),'soup')];
  bits(L,24,3.3,1.95,['red','dgreen','cream','dgreen','yellow']);for(const s of[-1,1])L.push(P(tor(.75,.2,16,PI).rotateX(PI/2).rotateY(s>0?PI/2:-PI/2).rotateZ(s*.35).translate(s*5.1,2.6,0),'iron'));
  L.push(P(rod(.24,.3,7.4,10).rotateZ(-.95).rotateX(-.12).translate(3.6,4.2,-1.1),'wood'));add(wok,merge(L),PM,{ink:far})}
stove(-9.2,-13.4,2.5,13,.02);
/* หม้อไฟ (ฝั่งที่คนที่ 2 มอง) */
const pot=new THREE.Group();pot.position.set(7.8,.5,13);pot.rotation.x=-.12;R0.add(pot);
{ const L=[P(lathe([[1.9,0],[2.1,.05],[1.7,.6],[2.6,1.0],[3.9,1.4],[4.2,2.3],[4.4,2.42],[4.2,2.52],[3.95,2.3]],30),'steel'),P(lathe([[1.35,2.0],[1.2,3.0],[.95,3.9],[1.2,4.05],[1.0,4.1],[.8,3.7]],18),'steel'),P(cyl(4,4,.1,36).translate(0,2.08,0),'soup')];
  for(let i=0;i<20;i++){const a=i*.97,q=1.9+(i*.37)%1.7;L.push(P(i%4===0?tor(.24,.1,8,PI*2,4).rotateX(PI/2):i%4===1?ball(.45,1,.2,.62,5).rotateY(i):i%4===2?ball(.36,1,.6,1,6):ball(.3,1.1,.7,1,6),['red','dgreen','cream','red'][i%4]).translate(Math.cos(a)*q,2.2,Math.sin(a)*q))}
  for(const s of[-1,1])L.push(P(tor(.6,.17,16).rotateY(PI/2*0).translate(s*4.75,1.95,0),'steel2'));add(pot,merge(L),PM,{ink:far})}
stove(7.8,13,1.9,10,-.55);

/* ---------- ของใหญ่ที่อยู่กับที่ ---------- */
const far0=[];const put=(g,c,x,y,z)=>far0.push(P(g,c).translate(x,y,z));
{ /* ตัวเตา */
  put(rbox(12.6,1.3,9.2,.35,2),'teal',-9.2,C+.65,-13.4);put(rbox(12.7,.3,9.3,.12,2),'steel2',-9.2,C+1.32,-13.4);put(tor(2.9,.22,24,PI*2,5).rotateX(PI/2),'iron',-9.2,.02,-13.4);for(let i=0;i<4;i++)far0.push(P(rbox(1.6,.3,.34,.08,2).translate(3.4,.35,0).rotateY(i*PI/2+PI/4).translate(-9.2,.2,-13.4),'iron'));
  for(const x of[-5.6,-7.4])put(cyl(.42,.46,.4,12).rotateX(PI/2),'red',x,C+.62,-8.68);
  /* ครกกับสาก: ส้มตำ */
  const mx=6.75,mz=-10.4,cl=[P(lathe([[0,0],[1.35,0],[1.42,.25],[1.12,.6],[1.42,1.3],[1.9,2.6],[2.04,3.2],[1.95,3.32],[1.8,3.25],[1.6,2.7]],24),'clay'),P(lathe([[1.7,1.92],[1.79,1.95],[1.9,2.24],[1.84,2.27]],24),'clay2'),P(ball(1.72,1,.34,1,10).translate(0,2.72,0),'pale')];
  for(let i=0;i<18;i++){const a=i*2.4,q=.35+(i%5)*.27;cl.push(P(rod(.085,.05,1.0+(i%3)*.25,5).rotateZ(1.1+.35*Math.sin(i*1.7)).rotateY(a).translate(Math.cos(a)*q,3.12+.12*Math.cos(i),Math.sin(a)*q),i%6===5?'dgreen':'pale'))}
  for(const [x,y,z,c,r] of[[-.9,3.22,1.0,'red',.42],[.85,3.2,1.15,'red',.38],[.05,3.3,1.3,'lime',.3]])cl.push(P(ball(r,1,.85,1,10).translate(x,y,z),c));
  cl.push(P(lathe([[0,-.6],[.42,-.5],[.5,0],[.4,.9],[.3,2.2],[.36,3.0],[.3,3.3],[0,3.35]],10).rotateZ(-.42).rotateX(-.12).translate(.55,3.1,-.3),'wood'));for(const g of cl)far0.push(g.scale(.86,.86,.86).translate(mx,C,mz));
  /* หม้อหุงข้าว */
  const cx=10.9,cz=-12.8,ck=[P(lathe([[0,0],[2.2,0],[2.2,.35],[2.55,.45],[2.72,1.2],[2.74,3.2],[2.62,3.5]],24),'white'),P(lathe([[2.75,.75],[2.8,.8],[2.82,1.25],[2.77,1.3]],24),'red'),P(rbox(1.5,.95,.4,.15,2).translate(-.5,1.0,2.75),'cream'),P(ball(.24,1,1,.5,12).translate(-.8,1.0,2.98),'red'),P(ball(.24,1,1,.5,12).translate(-.2,1.0,2.98),'yellow')];
  for(const s of[-1,1])ck.push(P(rbox(.7,.4,1.1,.15,2).translate(s*2.95,2.8,0),'iron'));for(const [a,b] of[[-.35,2.35],[-.95,2.2],[.25,2.5]])for(let i=0;i<6;i++)ck.push(P(i<5?new THREE.CircleGeometry(.23,7).translate(0,.24,.02).rotateZ(i*PI*2/5):ball(.14,1,1,.7,5),i<5?(a===-.35?'red':'pink'):'yellow').translate(0,b,2.78).rotateY(a));
  for(const g of ck)far0.push(g.rotateY(-.62).translate(cx,C,cz));
  /* ฝั่งคนที่ 2: โหลเครื่องเทศ กองจาน ตู้เย็น */
  [[-5.3,9.9,'red',2.7],[-7.7,10.6,'yellow',3.1],[-9.9,9.6,'fish',2.5]].forEach(([x,z,c,h])=>{put(lathe([[0,0],[1.0,0],[1.08,h*.7]],16),c,x,C,z);put(lathe([[1.08,h*.7],[1.08,h*.92],[.9,h]],16),'mint',x,C,z);put(lathe([[1.1,h*.94],[1.12,h*1.1],[0,h*1.15]],16),'wood2',x,C,z);put(lathe([[1.115,h*.3],[1.115,h*.52]],16),'cream',x,C,z)});
  for(let i=0;i<5;i++)put(lathe([[0,0],[1.5,0],[2.8,.4],[2.6,.5],[1.5,.2],[0,.2]],14),i%2?'white':'teal',-12.6,C+i*.36,15.2);
  put(rbox(8,13,5,.7,3),'mint',-16.5,C+6.5,18.6);put(rbox(8.06,.25,5.06,.1,1),'teal',-16.5,C+4.6,18.6);put(rbox(.4,2.6,.5,.15,1),'steel',-13.5,C+7.4,15.9);put(rbox(.4,1.8,.5,.15,1),'steel',-13.5,C+3,15.9);
  /* กรอบหน้าต่างกับกระถางกะเพรา */
  for(const s of[1,-1]){const fr=(w,h,x,y,c='white',d=.6)=>far0.push(P(rbox(w,h,d,.12,1),c).translate(x-3,C+y,-21.6).rotateY(s>0?0:PI));fr(13.8,.6,0,9.7);fr(.6,9.4,-6.7,5.3);fr(.6,9.4,6.7,5.3);fr(.42,8.8,0,5.3);fr(13,.36,0,6.4);fr(14.6,.5,0,.85,'wood',1.4);
    const pt=[P(cyl(.85,.6,1.3,12).translate(0,.65,0),'clay')];for(let i=0;i<11;i++)pt.push(P(ball(.46,1,.5,.75,5).rotateZ(.5*Math.sin(i*2)).translate(Math.cos(i*2.4)*(.25+.06*i),1.5+.12*(i%7),Math.sin(i*2.4)*(.25+.05*i)),i%3?'green':'dgreen'));for(const g of pt)far0.push(g.translate(2.9,C+1.1,-21).rotateY(s>0?0:PI))}
  add(R0,merge(far0),PM,{ink:far})}
const lid=add(R0,merge([P(lathe([[2.66,0],[2.7,.1],[2.3,.55],[1.3,.92],[0,1.02]],26),'steel'),P(lathe([[.3,.9],[.25,1.15],[.5,1.3],[.42,1.5],[0,1.55]],14),'iron')]),PM,{at:[10.9,C+3.5,-12.8],ink:far});
/* ---------- แมววิเชียรมาศ เฝ้าดูลูกกับเชฟกุ้ง ---------- */
const cat=new THREE.Group(),head=new THREE.Group();cat.position.set(-2.75,.08,-9.4);cat.scale.setScalar(.95);R0.add(cat);cat.add(head);
{ add(cat,merge([P(ball(1.55,1,1.15,1.05,18).translate(0,-.55,-.9),'cat'),P(limb(.3,.36,.9).rotateX(-1.1).translate(-.95,.02,2.4),'mask'),P(limb(.3,.36,.9).rotateX(-1.1).translate(.95,.02,2.4),'mask')]),PM,{ink:INK});
  const ear=(s)=>[P(new THREE.ConeGeometry(.52,1.0,14).scale(1,1,.5).rotateZ(-s*.34).translate(s*.82,1.86,-.05),'mask'),P(new THREE.ConeGeometry(.3,.62,12).scale(1,1,.3).rotateZ(-s*.34).translate(s*.8,1.8,.2),'pink')],wh=[];for(const s of[-1,1])for(const a of[-.16,.12])wh.push(P(rod(.03,.02,1.05,4).rotateZ(PI/2+s*a).translate(s*1.3,.62+a*.5,.72),'white'));
  add(head,merge([P(ball(1.22,1.06,.88,.95,21).translate(0,.95,0),'cat'),...ear(1),...ear(-1),P(ball(.72,1.05,.82,.55,15).translate(0,.66,.86),'mask'),P(ball(.12,1.5,1,1,8).translate(0,.93,1.27),'pink'),...wh,P(tor(.17,.04,10,PI).rotateZ(PI).translate(-.17,.66,1.27),'cat'),P(tor(.17,.04,10,PI).rotateZ(PI).translate(.17,.66,1.27),'cat')]),PM,{ink:INK})}
const eyes=add(head,merge([-1,1].flatMap(s=>[P(ball(.33,1,1.05,.42,12).translate(s*.55,1.14,.93),'mask'),P(ball(.27,1,1.05,.42,12).translate(s*.55,1.14,1.0),'blue')])),PM),pup=add(eyes,merge([-1,1].flatMap(s=>[P(ball(.15,.8,1.25,.4,9).translate(s*.55,1.14,1.1),'navy'),P(ball(.055,1,1,.5,5).translate(s*.55+.07,1.24,1.15),'white')])),PM),joy=add(head,merge([-1,1].map(s=>P(tor(.26,.06,12,PI).translate(s*.55,1.06,1.03),'navy'))),PM);joy.visible=false;
const tail=add(cat,(()=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([K.v3(0,0,0),K.v3(.7,.9,0),K.v3(.35,2.0,0),K.v3(.75,2.8,0),K.v3(1.25,2.9,0)]),22,.2,9);return P(g,'mask')})(),PM,{at:[-1.0,-.6,-1.8],rot:[0,PI,0],ink:INK});

/* ---------- ของจิ๋วบนเขียง: พริกไทย เม็ดข้าว ต้นหอมซอย ---------- */
{ const s=[];for(let i=0;i<34;i++){const a=i*2.399,r=3.9+((i*.618)%1)*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2.1&&Math.abs(z)<5.9)continue;const k=i%4;s.push(k===0?P(ball(.12,1,1,1,6),'brown').translate(x,.11,z):k===1?P(tor(.2,.055,10,PI*2,4),'green').rotateX(PI/2-.12).translate(x,.06,z):P(ball(.07,2.1,1,1,6).rotateY(i),'white').translate(x,.06,z))}add(R0,merge(s),PM,{ink:INKF})}
/* ขบวนมดขนข้าวเดินรอบเขียง */
const ANT=11,ants=new THREE.InstancedMesh(merge([P(ball(.08,1.1,.9,1,6).translate(.14,.11,0),'brown'),P(ball(.06,1,.9,1,6).translate(0,.1,0),'brown'),P(ball(.1,1.35,.95,1,6).translate(-.17,.12,0),'brown'),...[-1,0,1].map(k=>P(new THREE.BoxGeometry(.022,.022,.34).rotateY(k*.4).translate(k*.05,.05,0),'navy')),P(ball(.085,1,1,2.1,6).translate(.02,.26,0),'white')]),PM,ANT);ants.frustumCulled=false;R0.add(ants);
/* ไอน้ำ */
const NS=12,STM=[[9.3,1.9,-10.6,.5],[-6.9,2.5,-11.6,.55],[7.0,1.9,10.4,.55],[-9.6,2.2,-10.4,.55]],steam=new THREE.InstancedMesh(ball(1,1,1,1,9),flat(0xffffff,{transparent:true,opacity:.86}),NS);steam.frustumCulled=false;R0.add(steam);

/* ---------- ใบสั่งอาหาร ---------- */
const icon=(c,t,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=.13;c.strokeStyle=DARK;c.lineJoin=c.lineCap='round';const go=(f,st=1)=>{if(st)c.stroke();c.fillStyle=f;c.fill()},el=(X,Y,a,b,f,st=1,r=0)=>{c.beginPath();c.ellipse(X,Y,a,b,r,0,7);go(f,st)};
  if(t==='top'){c.beginPath();c.moveTo(.62,-.62);c.quadraticCurveTo(.86,.5,-.86,.72);c.quadraticCurveTo(-.1,.3,.02,-.5);c.quadraticCurveTo(.3,-.86,.62,-.62);go('#e23b2e');c.beginPath();c.moveTo(.0,-.46);c.quadraticCurveTo(.3,-.2,.7,-.5);c.quadraticCurveTo(.62,-.78,.5,-.76);c.lineTo(.66,-1);c.lineTo(.42,-1.02);c.lineTo(.3,-.78);c.quadraticCurveTo(.05,-.7,0,-.46);go('#3f9a3f')}
  else if(t==='chop'){el(0,0,.86,.86,'#4fa62f');el(0,0,.68,.68,'#f4f9cf',0);for(let i=0;i<6;i++){const a=i*PI/3+.26;c.beginPath();c.moveTo(Math.cos(a)*.1,Math.sin(a)*.1);c.arc(0,0,.58,a-.4,a+.4);c.closePath();c.fillStyle='#a5d63c';c.fill()}}
  else if(t==='smash'){c.beginPath();c.moveTo(-.12,-.98);c.quadraticCurveTo(-.1,-.5,-.5,-.25);c.quadraticCurveTo(-1.05,.2,-.55,.72);c.quadraticCurveTo(0,1,.55,.72);c.quadraticCurveTo(1.05,.2,.5,-.25);c.quadraticCurveTo(.1,-.5,.16,-.98);c.closePath();go('#fff1de');c.lineWidth=.07;c.strokeStyle='#b98aa6';for(const k of[-1,1]){c.beginPath();c.moveTo(k*.05,-.4);c.quadraticCurveTo(k*.62,.1,k*.2,.74);c.stroke()}}
  else if(t==='drop'){c.beginPath();c.moveTo(0,-.98);c.quadraticCurveTo(.72,-.1,.66,.28);c.arc(0,.28,.66,0,PI);c.quadraticCurveTo(-.72,-.1,0,-.98);go('#d9691f');el(-.26,.32,.13,.24,'#ffd9a0',0,.35)}
  else{c.beginPath();c.ellipse(0,.12,.68,.86,0,0,7);go('#f3b98a');el(-.24,-.2,.13,.22,'#fff0dc',0,.5)}c.restore()};
/* ลูกศรบอกทิศเหวี่ยง: ขึ้น ลง เบา ฟาด ตรง */
const cue=(c,t,x,y,s,col='#7a6248',b=1)=>{c.save();c.translate(x,y);c.strokeStyle=c.fillStyle=col;c.lineWidth=s*.2;c.lineCap=c.lineJoin='round';const ar=(X,a,l,w=1)=>{c.save();c.translate(X,0);c.rotate(a);c.lineWidth=s*.2*w*b;c.beginPath();c.moveTo(0,l);c.lineTo(0,-l);c.moveTo(-s*.34*w,-l+s*.36*w);c.lineTo(0,-l);c.lineTo(s*.34*w,-l+s*.36*w);c.stroke();c.restore()};
  if(t==='top')ar(0,.2,s*.62);else if(t==='chop')ar(0,PI-.35,s*.62);else if(t==='smash'){ar(-s*.24,PI,s*.68,1.5)}else if(t==='drive')ar(0,PI/2,s*.62);else{c.beginPath();c.arc(0,0,s*.2,0,7);c.fill();c.lineWidth=s*.14*b;c.beginPath();c.arc(0,0,s*.56,0,7);c.stroke()}c.restore()};
const tick=(c,x,y,s,col)=>{c.beginPath();c.arc(x,y,s,0,7);c.fillStyle='#fff';c.fill();c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.lineWidth=s*.38;c.beginPath();c.moveTo(x-s*.45,y+s*.02);c.lineTo(x-s*.1,y+s*.4);c.lineTo(x+s*.5,y-s*.4);c.stroke()};
const disc=(c,x,y,r)=>{c.fillStyle='#fffaf0';c.beginPath();c.arc(x,y,r,0,7);c.fill()};
const TW=452,TH=548,tkt=cvs(TW,TH,()=>{}),net=cvs(1024,104,()=>{}),font=(c,p,w=700)=>{c.font=w+' '+p+'px Kanit, Tahoma, sans-serif'};
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const DEF={name:'ต้มยำ',sl:['top','chop','drop'],own:[-1,-1,-1],win:-1,gold:false,done:[0,0]};
const paint=S=>{const c=tkt.image.getContext('2d'),w=TW,h=TH,g=S.gold;c.clearRect(0,0,w,h);c.fillStyle=g?'#ffe27a':'#fffaf0';c.fillRect(0,0,w,h);c.fillStyle=g?'#f2a51f':'#e2574a';c.fillRect(0,0,w,112);c.textBaseline='middle';c.textAlign='left';c.fillStyle='#fff';c.lineJoin='round';c.strokeStyle=DARK;c.lineWidth=12;c.font='italic 800 70px Kanit, Tahoma, sans-serif';c.strokeText(S.name,26,62);c.fillText(S.name,26,62);
  c.textAlign='right';font(c,54,800);const pt=g?'+2':'+1';c.strokeText(pt,w-20,62);c.fillStyle=g?'#fff':'#ffd23f';c.fillText(pt,w-20,62);
  S.sl.forEach((t,i)=>{const y=124+i*114,o=S.own[i];rr(c,14,y,w-28,104,20);c.fillStyle=o>=0?OWN[o]:g?'#fff3c4':'#f3e6d0';c.fill();if(o>=0)disc(c,64,y+52,45);icon(c,t,66,y+53,o>=0?31:38);c.textAlign='left';font(c,58,700);c.fillStyle=o>=0?'#fff':DARK;c.fillText(SH[t][0],116,y+56);o>=0?tick(c,w-60,y+52,34,OWN[o]):cue(c,t,w-58,y+52,40)});
  c.textAlign='center';font(c,46,700);const y=TH-36;c.fillStyle=DARK;c.fillText('จานที่ได้',w/2-84,y);[0,1].forEach(k=>{const x=w/2+58+k*92;rr(c,x-34,y-30,72,60,14);c.fillStyle=OWN[k];c.fill();c.fillStyle='#fff';c.fillText(String(S.done[k]),x+2,y+3)});
  if(S.win>=0){c.save();c.translate(w/2,300);c.rotate(-.16);c.lineWidth=14;c.strokeStyle=OWN[S.win];c.fillStyle='rgba(255,253,246,.94)';rr(c,-196,-68,392,136,26);c.fill();c.stroke();c.fillStyle=OWN[S.win];font(c,80,800);c.textAlign='center';c.fillText('เสร็จแล้ว',0,8);c.restore()}tkt.needsUpdate=true;
  const n=net.image.getContext('2d');n.clearRect(0,0,1024,104);S.sl.forEach((t,i)=>{const o=S.own[i],x=i*346+40;rr(n,x,5,252,94,18);n.fillStyle=o>=0?OWN[o]:g?'#ffd95a':'#fffaf0';n.fill();n.lineWidth=8;n.strokeStyle=DARK;n.stroke();if(o>=0)disc(n,x+68,52,39);icon(n,t,x+68,52,o>=0?29:39);if(o>=0)tick(n,x+180,52,34,OWN[o]);else cue(n,t,x+180,52,54,DARK,1.5)});net.needsUpdate=true};
const bill=[];for(const k of[1,-1]){const b=new THREE.Group();b.position.set(2.6*k,-.12,-5.3*k);b.rotation.y=(k>0?0:PI)-.2;R0.add(b);
  add(b,merge([P(rod(.055,.05,2.95,8).translate(0,1.47,-.22),'wood'),P(rbox(1.6,1.92,.05,.02,2).translate(0,1.86,-.05),'cream'),P(rbox(.26,.36,.26,.06,2).translate(.12,2.86,-.02),'yellow'),P(ball(.3,1.3,.5,1,12).translate(0,.1,-.22),'lime')]),PM,{ink:true});
  const p=add(b,new THREE.PlaneGeometry(1.52,1.84),flat(0xffffff,{map:tkt}),{at:[0,1.86,.0]});bill.push(p)}
const nm=flat(0xffffff,{map:net,transparent:true}),tags=[[.014,0],[-.014,PI]].map(([z,ry])=>{const m=add(R0,new THREE.PlaneGeometry(1.26,.128),nm,{at:[0,K.H+K.NET/2+.002,z],rot:[0,ry,0]});m.userData.play=true;return m});
paint(DEF);

/* ---------- จานที่ปรุงเสร็จ ---------- */
const dome=(r,sy,c,x=0,y=.04,z=0,n=10,sz=1)=>P(new THREE.SphereGeometry(r,n,4,0,PI*2,0,PI/2).scale(1,sy,sz).translate(x,y,z),c),leaf=(x,y,z,a)=>P(ball(.1,1,.3,.5,5).rotateY(a).rotateZ(.4).translate(x,y,z),'dgreen'),slice=(x,y,z,a)=>P(cyl(.1,.1,.035,9).rotateX(1.1).rotateY(a).translate(x,y,z),'lime'),prawn=(x,y,z,a)=>P(tor(.095,.045,6,PI*1.35,4).rotateX(-.5).rotateY(a).translate(x,y,z),'pink'),nib=(x,y,z,c,r=.055)=>P(ball(r,1,1,1,5).translate(x,y,z),c);
const FOOD={'ต้มยำ':()=>[P(lathe([[.14,.03],[.27,.11],[.3,.23],[.27,.225]],14),'white'),P(new THREE.CircleGeometry(.285,14).rotateX(-PI/2).translate(0,.224,0),'soup'),prawn(-.1,.3,.02,.4),slice(.12,.3,.05,.2),leaf(.02,.28,-.14,.8),nib(.02,.27,.17,'red',.045)],
'ส้มตำ':()=>{const o=[dome(.25,.6,'pale')];for(let i=0;i<8;i++)o.push(P(rod(.025,.018,.36,3).rotateZ(1.2+.3*Math.sin(i*1.9)).rotateY(i*2.1).translate(.03*Math.cos(i*3),.13+.03*(i%4),.03*Math.sin(i*3)),i%4?'pale':'green'));o.push(nib(.16,.13,.15,'red',.08),nib(-.17,.12,.13,'red',.08),nib(.02,.25,.05,'red',.065));return o},
'กะเพรา':()=>[dome(.22,.85,'white',-.05),dome(.17,.7,'brown',.17,.04,.08,8),leaf(.2,.17,.12,.5),leaf(-.2,.1,.17,2),dome(.19,.2,'cream',-.05,.205,.02),dome(.085,.8,'yolk',-.05,.225,.03,8)],
'หมูมะนาว':()=>[dome(.29,.25,'green',0,.04,0,10,.85),...[-.17,0,.17].map((x,i)=>P(ball(.15,.55,.75,1,6).rotateZ(-.5).translate(x,.14,.02*(i%2)),'egg2')),slice(-.08,.24,.09,.3),slice(.11,.24,.07,-.3)],
'ผัดไทย':()=>[P(tor(.18,.07,10,PI*2,4).rotateX(PI/2).translate(0,.09,0),'soup'),dome(.17,.9,'soup',0,.1,0,8),prawn(-.05,.27,.05,.5),slice(.24,.13,.06,.9),leaf(-.2,.17,.1,1)],
'ไข่เจียว':()=>[dome(.24,.8,'white',0,.04,-.03),dome(.27,.4,'yolk',.02,.17,.05,10,.85),dome(.11,.4,'red',.02,.26,.07,7),leaf(-.22,.1,.17,.6),slice(.25,.1,.08,.8)],
'ข้าวผัด':()=>[dome(.25,.95,'egg2'),nib(.1,.22,.1,'red'),nib(-.08,.24,.08,'yolk'),nib(-.17,.14,.14,'red'),nib(.17,.14,.13,'green'),slice(-.25,.12,.1,-.7),slice(.03,.13,.25,.1)]};
const dish={},plate=(n,by,g)=>dish[n+by+g]||(dish[n+by+g]=merge([P(lathe([[.2,0],[.33,.06],[.3,.08],[.2,.04],[0,.04]],16),'white'),P(lathe([[.3,.045],[.4,.09],[.29,.085]],16),by?'royal':'red'),...(g?[P(lathe([[.385,.07],[.47,.115],[.375,.105]],16),'yellow')]:[]),...FOOD[n]()]));
const SLOT=[[1.34,-3.3],[1.72,-4.05],[2.18,-3.35]],plates=[];for(let i=0;i<6;i++){const s=i<3?-1:1,[x,z]=SLOT[i%3];for(const k of[1,-1]){const m=add(R0,plate('ต้มยำ',i<3?0:1,false),PM,{ink:INKF});m.visible=false;plates.push({m,i,k,x:s*x,z:k>0?z:z-.35,sx:s*7.5,n:null})}}

/* ---------- เคลื่อนไหว ---------- */
const D=new THREE.Object3D(),W=[[-9.2,2.6,-13.4],[7.8,2.7,13]];let seen=null,ver=-1,pop=0,life=0,redo=0,cheer=0,look=0,blink=3;const toss=[0,0];
const live={update(t,dt,G){const S=G.s&&G.s.sl?G.s:DEF,k=Math.min(dt||0,.05);life+=k;
  if(S!==seen||S.v!==ver||redo<3&&life>[.6,2,5][redo]){if(S===seen&&S.v===ver)redo++;else pop=1;seen=S;ver=S.v;paint(S)}
  if(S.fx)while(S.fx.length){const e=S.fx.shift();if(e.done){toss[e.by]=1;flames[e.by].f=1.6;if(!e.by)cheer=1.9}else{for(const o of ing)if(o.k===e.t&&o.side===e.by){o.u=0;o.gr=1}}}
  pop=Math.max(0,pop-k*3);const ps=1+Math.sin(pop*PI)*.09;for(const b of bill)b.scale.setScalar(ps);for(const b of tags)b.scale.set(1+Math.sin(pop*PI)*.12,1+Math.sin(pop*PI)*.12,1);
  /* เครื่องปรุง: อันที่ใบสั่งยังขาดจะเด้งเรียก อันที่ตีได้แล้วกระโดดลงกระทะ */
  for(const o of ing){const m=o.o;if(o.u>=0){o.u+=k/.85;const u=Math.min(o.u,1),e=u*u*(3-2*u)*.5+u*.5,w=W[o.side];m.position.set(lerp(o.x,w[0],e),lerp(0,w[1],u)+4*u*(1-u)*2.1,lerp(o.z,w[2],e));m.rotation.set(-u*5.6*(o.side?-1:1),o.ry,u*1.2);m.scale.setScalar(o.s*(1+.5*u)*(u>.93?(1-u)/.07:1)+1e-4);if(o.u>=1){flames[o.side].f=Math.max(flames[o.side].f,.7);toss[o.side]=Math.max(toss[o.side],.35);o.u=-1;o.gr=-.25;m.position.set(o.x,0,o.z);m.rotation.set(0,o.ry,0);m.scale.setScalar(1e-4)}continue}
    if(o.gr<1){o.gr=Math.min(1,o.gr+k*1.7);const u=Math.max(0,o.gr);m.scale.setScalar(o.s*(u*(1+.7*Math.sin(u*PI))+1e-4));continue}
    const i=S.sl.indexOf(o.k),need=i>=0&&S.own[i]<0&&S.win<0,a=need&&!calm?Math.max(0,Math.sin(t*5.2+o.ph)):0;m.position.y=a*.2;m.scale.set(o.s*(1-a*.05),o.s*(1+a*.08-(need&&!calm?.03:0)),o.s*(1-a*.05))}
  /* จาน: ลอยจากเตามาวาง กระดกนิดตอนถึงพื้น */
  for(const q of plates){const d=S.pl?S.pl[q.i]:null,u=d?(G.t-d.t)/.7:-1,m=q.m;m.visible=u>0&&(q.k>0||G.two);if(!m.visible)continue;if(q.n!==d){q.n=d;m.geometry=m.children[0].geometry=plate(d.n,q.i<3?0:1,d.g)}
    if(u<1){const e=1-(1-u)*(1-u);m.position.set(q.k*lerp(q.sx,q.x,e),lerp(2.6,0,u*u)+4*u*(1-u)*1.5,q.k*lerp(-11,q.z,e));m.rotation.set(0,(1-u)*9+(q.k<0?PI:0),(1-u)*.5);m.scale.setScalar(lerp(1.9,1,u))}
    else{const v=Math.min(1,(u-1)*1.6),w=calm?0:Math.sin(v*PI*4)*(1-v);m.position.set(q.k*q.x,Math.abs(w)*.05,q.k*q.z);m.rotation.set(0,q.k<0?PI:0,w*.12);m.scale.set(1-w*.1,1+w*.22,1-w*.1)}}
  /* ไฟ กระทะ ฝาหม้อ */
  for(let i=0;i<2;i++){const f=flames[i];f.f=Math.max(0,f.f-k);const q=Math.min(1,f.f);f.g.scale.set(1+q*.18,(calm?1:1+.12*Math.sin(t*17+i)+.08*Math.sin(t*29))+q*1.0,1+q*.18);f.m.color.set(q>.3?0xff8a1e:0x2f86ff);toss[i]=Math.max(0,toss[i]-k*.9);const a=Math.sin(toss[i]*PI*3)*toss[i];(i?pot:wok).rotation.z=a*.1;(i?pot:wok).position.y=(i?.5:1.2)+Math.abs(a)*.7}
  const l=calm?0:Math.max(0,Math.sin(t*11))*Math.max(0,Math.sin(t*1.3));lid.position.y=C+3.5+l*.16;lid.rotation.z=l*.05*Math.sin(t*9);
  /* แมวมองตามลูก */
  const b=G.ball?.p,tx=b?clamp(b.x*.12-(b.z>0?0:.02),-.14,.14):0,ty=b?clamp((b.y-1.1)*.06,-.05,.07):0;look=lerp(look,tx,1-Math.exp(-k*9));pup.position.set(look*.9,ty,0);cheer=Math.max(0,cheer-k);blink-=k;if(blink<-.13)blink=2.4+(t*7.3%2);joy.visible=cheer>0||blink<0;eyes.visible=!joy.visible;
  head.rotation.set(0,look*1.3,look*.5+(cheer>0&&!calm?Math.sin(t*14)*.07:0));head.position.y=(calm?0:Math.sin(t*1.7)*.03)+(cheer>0&&!calm?Math.abs(Math.sin(t*9))*.14:0);tail.rotation.z=calm?0:Math.sin(t*1.9)*.16;
  /* มดเดินวน ไอน้ำลอย */
  for(let i=0;i<ANT;i++){const a=-(calm?0:t*.055)-i*.1+5.15,r=5.15+.07*Math.sin(i*2.1+t*3);D.position.set(Math.cos(a)*r,calm?0:Math.abs(Math.sin(t*9+i))*.02,Math.sin(a)*r);D.rotation.set(0,-a+PI/2,0);D.scale.setScalar(.66);D.updateMatrix();ants.setMatrixAt(i,D.matrix)}ants.instanceMatrix.needsUpdate=true;
  D.rotation.set(0,0,0);for(let i=0;i<NS;i++){const s=STM[i%4],u=((calm?0:t*.27)+Math.floor(i/4)/3+(i%4)*.13)%1,q=Math.sin(u*PI);D.position.set(s[0]+Math.sin(i*2.2+u*3)*.55,s[1]+u*2.4,s[2]+Math.cos(i*1.7)*.6);D.scale.setScalar(Math.max(.001,s[3]*q*(1+.25*(i%3))));D.updateMatrix();steam.setMatrixAt(i,D.matrix)}steam.instanceMatrix.needsUpdate=true}};
live.update(0,0,{});return live;
}};
