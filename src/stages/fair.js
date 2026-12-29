/* งานวัดกลางคืน: เจาะลูกโป่งบนโต๊ะครบสามลูก แล้วดาวทองโผล่มาวิ่งไปมาแบบเป้าเคลื่อนที่ในซุ้มยิงของงานวัด
   กติกาเก็บสถานะไว้ใน G.s ส่วนฉากอ่านไปวาดใน update */
const COL=['#ff4a63','#35c6ff','#62dd6a'],GOLD='#ffd23f';
/* ตำแหน่งลูกโป่งในมุมคนตี: ขวา, ลึกจากเน็ต / ดาวทองวิ่งบนรางลึก GD กว้างข้างละ GX
   ใครได้แจ็กพอตไปแล้ว ชุดต่อไปวงเล็กลงและดาววิ่งเร็วขึ้น คนตามจึงมีลุ้นเสมอ
   เจาะลูกโป่งแล้วลูกปิงปองเด้งสูง อีกฝั่งได้จังหวะตบ จึงต้องเลือกว่าจะเก็บลูกโป่งหรือคุมเกม */
const SPOT=[[-.45,.94],[0,.68],[.45,.94]],GX=.5,GD=.95,PAY=2,mv={x:0,z:0};
const LAP=[5,3.9,3.2],R1=[.17,.145,.125],RG=[.165,.145,.13],lv=o=>Math.min(o.jack,2);
/* แรงลูกโป่งแตกดันลูกปิงปองลอยเป็นโค้งเดิมทุกครั้ง คนรับจึงจับจังหวะตบได้ */
const HOP=3.65,HMIN=1.7,HMAX=2.7;
const at=(s,x,d)=>s?{x:-x,z:d}:{x,z:-d};
const hush=G=>G.mode==='menu';

const rule={title:'ปาโป่งลุ้นดาวทอง',text:'ตีลงวงให้ลูกโป่งแตก ครบ 3 ใบ ดาวทองโผล่ ตีโดนได้ 2 แต้ม แต่ระวัง แตกทีไรลูกเด้งสูงให้อีกฝั่งตบ',
  mission:{text:'ตีโดนดาวทองก่อนคู่แข่ง',done:G=>G.s.first===0},
  bot:{k:.45,w:.6,tf:.85,v:2.02,rc:.3},
  start(G){const s=G.s;s.fx=[];s.first=null;s.party=s.cheer=-99;s.side=[0,1].map(i=>({z:SPOT.map((p,k)=>G.zone({...at(i,...p),r:R1[0],color:COL[k],face:i})),up:[true,true,true],left:3,gold:false,hide:false,done:false,k:0,ph:0,t0:0,miss:-99,born:G.t+.2,hop:-99,fx:0,fz:0,jack:0}));this.tell(G);
    /* ใช้เฉพาะลูกที่ข้ามเน็ตมา (เสิร์ฟเด้งแรกบนฝั่งตัวเองไม่นับ) และอ่านแค่ลูกกับวงที่ยังอยู่ ซึ่งไม่เปลี่ยนระหว่างลูกลอย */
    G.E.bounce=(b,side)=>{const v=b.v,d=side?-1:1;if(v.z*d<=0)return;const o=s.side[1-side];for(let k=0;k<3;k++)if(o.up[k]&&o.z[k].has(b.p)){const q=G.clamp(v.z*d*.72,HMIN,HMAX);v.x=G.clamp(v.x*.7,-1.1,1.1);v.z=q*d;v.y=HOP;return}}},
  tell(G){const [a,b]=G.s.side,n=(o,g,d)=>o.done?d:o.gold?g:3-o.left+'/3';const u=o=>(o.gold||o.done?'':'แตก ')+n(o,'ลุ้นดาว','ได้ดาว');G.hint(G.two?u(a)+' : '+u(b):(a.done?'ได้ดาวแล้ว':a.gold?'ลุ้นดาวทอง':'ลูกโป่ง '+(3-a.left)+'/3')+' คู่แข่ง '+n(b,'ลุ้นดาว','ได้ดาว'))},
  /* ลูกโป่งชุดใหม่ลอยขึ้น */
  fresh(G,i){const o=G.s.side[i];o.up=[true,true,true];o.left=3;o.gold=o.hide=o.done=false;o.born=G.t;o.z.forEach((z,k)=>{z.pulse(0);z.set({...at(i,...SPOT[k]),r:R1[lv(o)],color:COL[k],...(z.text?{text:''}:{})}).show(true)});this.tell(G);if(o.jack<3)G.msg(i,'รอบนี้วงเล็กลงนะ',.9);if(!hush(G))G.snd.tone(340,820,.26,.16,'sine')},
  /* ครบชุดแล้วชุดใหม่มาแต้มถัดไป ส่วนดาวทองหลบอยู่บนฟ้าตอนเจ้าของเป็นคนเสิร์ฟ ต้องเจาะในจังหวะโต้เท่านั้น */
  point(G){G.s.side.forEach((o,i)=>{if(o.done)this.fresh(G,i);else if(o.gold){o.hide=G.srv===i;o.z[o.k].show(!o.hide)}})},
  hit(G,{side}){const o=G.s.side[1-side];if(o.gold&&o.hide){o.hide=false;o.z[o.k].show(true);if(!hush(G))G.snd.tone(1100,620,.16,.16,'sine')}},
  bounce(G,{by,p,good}){if(!good)return;const s=G.s,o=s.side[by],q=!hush(G);
    if(o.gold){if(o.hide)return;const z=o.z[o.k];this.slide(G,o,by);
      if(z.has(p)){o.gold=false;o.done=true;o.jack++;s.first??=by;z.show(false);s.party=s.cheer=G.t;s.fx.push({k:3,x:z.x,z:z.z,c:GOLD});G.burst({x:z.x,y:G.H+.2,z:z.z},3);G.bonus(by,PAY,'แจ็กพอต +'+PAY);G.msg(1-by,'โดนแจ็กพอตไป '+PAY,.9);this.tell(G);
        if(q){G.shake(1);G.snd.noise(1700,.7,.12,.6);[523,659,784,1047,1319].forEach((f,i)=>G.snd.tone(f,f,.24,.3,'triangle',.05+i*.085));G.snd.noise(240,.6,.7,.4,'lowpass',.35);G.snd.crowd(true)}}
      /* เฉียดจริงเท่านั้นดาวถึงตีลังกาหลบ */
      else if(Math.hypot(p.x-z.x,p.z-z.z)<z.r+.2){o.miss=G.t;G.msg(by,'เฉียดไปนิด',.7);if(q){G.snd.tone(300,760,.17,.24,'sine');G.snd.crowd(false)}}
      return}
    const k=o.z.findIndex((z,i)=>o.up[i]&&z.has(p));if(k<0)return;const z=o.z[k];o.up[k]=false;o.left--;z.show(false);s.cheer=G.t;s.fx.push({k:1,x:z.x,z:z.z,c:COL[k]});G.burst({x:z.x,y:G.H+.18,z:z.z},2);G.meter(by,.15);
    /* ลูกลอยจริงค่อยชวนตบ ท่าไม้ตายบางตัวกดลูกให้ต่ำอยู่ดี */
    if(G.ball.v.y>2.8){G.msg(1-by,'ลูกลอย ตบเลย',.75);if(q)G.snd.tone(260,900,.3,.2,'sine',.04)}
    if(q){G.snd.noise(1900,.7,.07,.65);G.snd.tone(420,130,.08,.4,'square');const f=[0,784,659,523][o.left+1]||523;G.snd.tone(f,f,.22,.3,'triangle',.05)}
    /* ลูกที่สามแตก ดาวทองพุ่งออกมาแล้วเริ่มวิ่งจากตรงนั้น */
    if(!o.left){o.gold=true;o.hide=false;o.k=k;o.fx=z.x;o.fz=z.z;o.hop=G.t;o.t0=G.clk;o.ph=Math.asin(SPOT[k][0]/GX);this.slide(G,o,by);z.set({r:RG[lv(o)],color:GOLD,text:'+'+PAY}).show(true);G.msg(by,'ดาวทองมาแล้ว',.9);if(q)[880,1175,1568].forEach((f,i)=>G.snd.tone(f,f,.16,.2,'triangle',.16+i*.07))}
    else G.msg(by,'โป๊ะเชะ! เหลือ '+o.left,.7);
    this.tell(G)},
  slide(G,o,i){const x=GX*Math.sin(o.ph+(G.clk-o.t0)*Math.PI*2/LAP[lv(o)]);mv.x=i?-x:x;mv.z=i?GD:-GD;o.z[o.k].set(mv)},
  tick(G){const a=G.s.side;for(let i=0;i<2;i++)if(a[i].gold)this.slide(G,a[i],i)},
  end(G){G.s.cheer=G.t}};

export default {
id:'fair', name:'งานวัด', bg:'#1d1450',
light:{sun:0xffe6c4,sunI:2.35,pos:[-3.6,7.8,4.4],sky:0xa99bff,ground:0x7a4790,hemi:1.45},
fog:{color:0x3a2378,near:15,far:58},
table:{top:'#4b2fb4',line:'#fff3d6',side:0xe8433f,leg:0x2b2360,net:'rgba(28,18,66,.9)',tape:'#ffd23f',
  paint(c,w,h){c.fillStyle='#4329a4';for(let i=0;i<24;i+=2){const a=i/24*Math.PI*2+.13,b=a+Math.PI/12;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2+Math.cos(a)*1400,h/2+Math.sin(a)*1400);c.lineTo(w/2+Math.cos(b)*1400,h/2+Math.sin(b)*1400);c.fill()}
    c.strokeStyle='rgba(255,210,63,.55)';c.lineWidth=7;c.strokeRect(40,40,w-80,h-80);
    /* รางของดาวทองทั้งสองฝั่ง */
    for(const s of[-1,1])for(let i=-5;i<=5;i++){c.fillStyle=i%5?'rgba(255,210,63,.5)':'rgba(255,240,212,.6)';c.beginPath();c.arc(w/2+i*GX/5/1.525*w,h/2+s*GD/2.74*h,i%5?7:10,0,7);c.fill()}}},
ball:0xffffff,
rule,
build(K){
const {THREE,toon,flat,cvs,merge,rbox,add,lerp,clamp,H}=K,root=K.root,PI=Math.PI;
let seed=11;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- จานสี: ของนิ่งทุกสีรวมเป็นชิ้นเดียวได้ ---------- */
const PAL={red:'#f0413d',cream:'#fff0d4',yel:'#ffc93c',org:'#ff8b3d',pink:'#ff78b0',lpink:'#ffc4de',teal:'#22b8ac',blue:'#3b8df2',lblue:'#9adcff',vio:'#7b52dc',navy:'#2a2465',wood:'#bd7b4c',brown:'#7a4738',green:'#43b56f',skin:'#ffcf9f',skin2:'#cf8e62',hair:'#2a2140',white:'#ffffff',lilac:'#b9a6ff',plum:'#553690',dplum:'#38246c',meat:'#c8693a',ember:'#ff6a2a',bush:'#34588c',bush2:'#2b4478'};
const IX={};Object.keys(PAL).forEach((k,i)=>IX[k]=i);
const pal=cvs(256,8,c=>Object.values(PAL).forEach((v,i)=>{c.fillStyle=v;c.fillRect(i*8,0,8,8)}));pal.magFilter=pal.minFilter=THREE.NearestFilter;pal.generateMipmaps=false;pal.anisotropy=1;
const px=(g,c)=>{const a=g.attributes.uv,u=(IX[c]+.5)/32;for(let i=0;i<a.count;i++)a.setXY(i,u,.5);return g};
const fin=(g,c,x,y,z,r)=>{if(r){r[0]&&g.rotateX(r[0]);r[2]&&g.rotateZ(r[2]);r[1]&&g.rotateY(r[1])}return px(g.translate(x,y,z),c)};
const B=(c,w,h,d,x=0,y=0,z=0,r)=>fin(new THREE.BoxGeometry(w,h,d),c,x,y,z,r);
const RB=(c,w,h,d,x=0,y=0,z=0,r,k=.25)=>fin(rbox(w,h,d,Math.min(w,h,d)*k,2),c,x,y,z,r);
const CY=(c,a,b,h,x=0,y=0,z=0,n=8,r)=>fin(new THREE.CylinderGeometry(a,b,h,n),c,x,y,z,r);
const SP=(c,q,x=0,y=0,z=0,s=[1,1,1],n=10)=>{const g=new THREE.SphereGeometry(q,n,Math.max(5,n*.7|0));g.scale(...s);return fin(g,c,x,y,z)};
const TO=(c,R,q,x=0,y=0,z=0,n=36,m=6,a=PI*2)=>fin(new THREE.TorusGeometry(R,q,m,n,a),c,x,y,z);
const wedge=(c,R0,R1,h,i,n,y,z=0,x=0)=>fin(new THREE.CylinderGeometry(R0,R1,h,2,1,true,i/n*PI*2,PI*2/n),c,x,y,z);
const put=(l,x,y,z,ry=0,s=1)=>{for(const g of l){if(s!==1)g.scale(s,s,s);if(ry)g.rotateY(ry);g.translate(x,y,z)}return l};
const palT=toon(0xffffff,{map:pal,side:THREE.FrontSide}),palF=flat(0xffffff,{map:pal}),solid=[],plain=[],lit=[];

/* ---------- หลอดไฟ: จุดเรืองแสงสองชุด กะพริบสลับกัน ---------- */
const glowT=cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);[[0,'rgba(255,255,255,1)'],[.2,'rgba(255,255,255,1)'],[.27,'rgba(255,255,255,.5)'],[.6,'rgba(255,255,255,.13)'],[1,'rgba(255,255,255,0)']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,64,64)});
const pm=(size,o=1)=>new THREE.PointsMaterial({map:glowT,size,vertexColors:true,transparent:true,opacity:o,depthWrite:false,fog:false,blending:THREE.AdditiveBlending});
const mA=pm(.62),mB=pm(.62),mC=pm(1.9,.42),col=new THREE.Color();
const dots=(parent,list,mat)=>{const g=new THREE.BufferGeometry(),p=[],k=[];for(const [x,y,z,c] of list){p.push(x,y,z);col.set(c||'#ffd67a');k.push(col.r,col.g,col.b)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(k,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Points(g,mat);parent.add(m);return m};
const bulbs=[],halos=[],BC=['#ffd67a','#ff8fb8','#8fe6ff','#ffb35c'];

/* ---------- ท้องฟ้า: วาดเฉพาะแถบที่กล้องเห็น เส้นขอบฟ้ากดต่ำเพราะงานอยู่บนเนิน ---------- */
{const HI=35,LO=-20,ye=(e,h)=>(HI-e)/(HI-LO)*h;
  const t=cvs(2048,640,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[35,'#130d3c'],[12,'#1c1356'],[2,'#2c1c7a'],[-3,'#47259a'],[-6.5,'#7d36a6'],[-9,'#c94f98'],[-11,'#ff8f6a'],[-20,'#ff8f6a']].forEach(([e,k])=>g.addColorStop(ye(e,h)/h,k));c.fillStyle=g;c.fillRect(0,0,w,h);
    const st=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?r*.32:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()};
    for(let i=0;i<260;i++){const e=-5+Math.pow(rn(),1.3)*40;st(rn()*w,ye(e,h),rn()<.16?6+rn()*3:1.8+rn()*1.8,rn()<.3?'#ffe9a8':'#d9d2ff')}
    /* จันทร์เสี้ยว */
    const mx=w*.62,my=ye(-.6,h);c.fillStyle='rgba(255,236,170,.16)';c.beginPath();c.arc(mx,my,46,0,7);c.fill();c.fillStyle='#fff0b8';c.beginPath();c.arc(mx,my,27,0,7);c.fill();c.fillStyle='#35208a';c.beginPath();c.arc(mx+13,my-7,23,0,7);c.fill();
    /* เมฆ */
    for(const [x,e,s] of[[.07,-3.5,1],[.3,1.5,.8],[.44,-4.6,1.1],[.74,-3.8,1.2],[.9,2.5,.9],[.55,6,1.2],[.18,8,1.3]]){const pts=[[-46,0,20],[-18,-9,26],[16,-5,23],[44,2,17]];for(const [k,dy] of[['#8a45b4',4],['#5b34a8',-2]]){c.fillStyle=k;for(const q of pts){c.beginPath();c.ellipse(x*w+q[0]*s,ye(e,h)+(q[1]+dy)*s,q[2]*s,q[2]*.62*s,0,0,7);c.fill()}}}
    /* เงาไกล: เนินต้นไม้ แล้วเต็นท์กับต้นมะพร้าว */
    const base=ye(-20,h)+4,fillTo=k=>{c.fillStyle=k};
    fillTo('#7a3298');c.beginPath();c.moveTo(0,base);for(let x=0;x<=w;x+=16)c.lineTo(x,ye(-8.2+Math.sin(x*PI*2/w*5)*.8+Math.sin(x*PI*2/w*13+1)*.5,h));c.lineTo(w,base);c.fill();
    const palm=(x,e,s)=>{c.strokeStyle='#3c1d78';c.lineWidth=5*s;c.lineCap='round';c.beginPath();c.moveTo(x,ye(-12,h));c.quadraticCurveTo(x+4*s,ye(-9,h),x+9*s,ye(e,h));c.stroke();c.fillStyle='#3c1d78';for(let i=0;i<7;i++){c.save();c.translate(x+9*s,ye(e,h));c.rotate(-PI/2+(i-3)*.62);c.beginPath();c.moveTo(0,-3*s);c.quadraticCurveTo(16*s,-12*s,34*s,6*s);c.quadraticCurveTo(16*s,0,0,4*s);c.fill();c.restore()}};
    for(const [x,e,s] of[[.03,-5.4,1],[.075,-6.6,.8],[.27,-6,1.05],[.49,-6.6,.9],[.7,-5.6,1.1],[.735,-6.8,.8],[.97,-6.2,.95]])palm(x*w,e,s);
    fillTo('#4d2589');c.beginPath();c.moveTo(0,base);for(let x=0;x<=w;x+=8)c.lineTo(x,ye(-9.9+Math.abs(Math.sin(x*PI*2/w*16))*.7+Math.sin(x*PI*2/w*3)*.3,h));c.lineTo(w,base);c.fill();
    for(let i=0;i<15;i++){const x=(i+.5+rn()*.5)/15*w,s=26+rn()*20,y=ye(-10.6,h),k=['#6b2f9c','#8a3a98','#5a2b94'][i%3];c.fillStyle=k;c.beginPath();c.moveTo(x-s,y+20);c.lineTo(x-s*.92,y-4);c.lineTo(x,y-s*.95);c.lineTo(x+s*.92,y-4);c.lineTo(x+s,y+20);c.fill();c.fillStyle='#b14a9c';c.beginPath();c.moveTo(x-s*.3,y-4);c.lineTo(x,y-s*.95);c.lineTo(x+s*.3,y-4);c.fill();for(let j=-3;j<=3;j++){c.fillStyle=j%2?'#ffd67a':'#ff9fc4';c.beginPath();c.arc(x+j*s*.29,y-1,2.6,0,7);c.fill()}}
    fillTo('#2f1a63');c.fillRect(0,ye(-12.6,h),w,h);for(let i=0;i<120;i++){c.fillStyle=['#ffd67a','#ff9fc4','#8fe6ff'][i%3];c.beginPath();c.arc(rn()*w,ye(-11.2-rn()*1.2,h),1.8+rn()*1.4,0,7);c.fill()}});
  t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;const g=new THREE.SphereGeometry(90,32,22,0,PI*2,0,PI*.72),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,(Math.asin(clamp(p.getY(i)/90,-1,1))/PI*180-LO)/(HI-LO));
  add(root,g,flat(0xffffff,{map:t,side:THREE.BackSide,depthWrite:false,fog:false}),{at:[0,2.6,0],rot:[0,.35,0]})}

/* ---------- พื้นลานงานกับพรมสนาม ---------- */
{const g=cvs(1024,1024,(c,w,h)=>{c.fillStyle='#5a3a8a';c.fillRect(0,0,w,h);const X=x=>(x+10)/20*w,Z=z=>(z+9)/20*h;
    for(let y=0;y<20;y++)for(let x=0;x<20;x++){c.fillStyle=['#5f3e90','#563785','#5b3b8b'][(x*7+y*5+x*y)%3];c.beginPath();c.roundRect?.(x*51.2+2,y*51.2+2,47,47,9);c.fill()}
    for(const [x,z,r] of[[-4.9,-4.7,2.5],[4.6,-4.7,2.5],[-4.7,6.1,2.5],[4.4,8.3,2.4],[0,8.6,2.2],[-6,1,1.6],[6,1,1.6]]){c.save();c.translate(X(x),Z(z));c.scale(r*51,r*38);const q=c.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(255,190,120,.55)');q.addColorStop(.55,'rgba(255,150,120,.24)');q.addColorStop(1,'rgba(255,140,120,0)');c.fillStyle=q;c.fillRect(-1,-1,2,2);c.restore()}
    for(let i=0;i<150;i++){c.save();c.translate(rn()*w,rn()*h);c.rotate(rn()*6);c.fillStyle=['#ff78b0','#ffc93c','#22b8ac','#fff0d4'][i%4];c.fillRect(-4,-2,8,4);c.restore()}});
  add(root,new THREE.PlaneGeometry(20,20),toon(0xffffff,{map:g}),{rot:[-PI/2,0,0],at:[0,-.014,1],recv:true});
  const m=cvs(640,960,(c,w,h)=>{c.fillStyle='#12808a';c.fillRect(0,0,w,h);const n=16,k=30;for(const [L0,ax] of[[w,0],[h,1]])for(let i=0;i<Math.round(L0/k);i++)for(const e of[0,1]){c.fillStyle=i%2?'#ffc93c':'#f0413d';c.beginPath();const a=i*k,b=a+k;if(ax){const x=e?w:0,d=e?-1:1;c.moveTo(x,a);c.lineTo(x,b);c.lineTo(x+d*n*1.5,(a+b)/2)}else{const y=e?h:0,d=e?-1:1;c.moveTo(a,y);c.lineTo(b,y);c.lineTo((a+b)/2,y+d*n*1.5)}c.fill()}
    c.strokeStyle='#fff0d4';c.lineWidth=7;c.strokeRect(38,38,w-76,h-76);c.fillStyle='#0f727e';for(const y of[h*.13,h*.87]){c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,q=i%2?26:62;c.lineTo(w/2+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()}});
  add(root,new THREE.PlaneGeometry(5.6,8.4),toon(0xffffff,{map:m}),{rot:[-PI/2,0,0],at:[0,0,0],recv:true})}

/* ---------- ป้ายไทย ---------- */
const SG=[['ปาโป่ง','#f0413d'],['สายไหม','#f0559c'],['ลูกชิ้นปิ้ง','#e8632a'],['งานวัด','#2f6fe0']],signC=(c,w,h)=>SG.forEach(([t,k],i)=>{const y=i*h/4,q=h/4;c.fillStyle='#ffc93c';c.fillRect(0,y,w,q);c.fillStyle=k;c.fillRect(10,y+10,w-20,q-20);c.font='800 italic 88px Kanit, "Noto Sans Thai", Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=16;c.strokeStyle='#2a2465';c.strokeText(t,w/2,y+q/2+9);c.fillStyle='#fff8e6';c.fillText(t,w/2,y+q/2+9)}),signT=cvs(512,512,signC),signs=[];
const sign=(i,w,h)=>{const g=new THREE.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<4;k++)u.setY(k,1-(i+1-u.getY(k))/4);return g};

/* ---------- ซุ้มผ้าใบลาย ---------- */
const stall=(w,c1,c2,wall,si,x,z,ry,stuff)=>{const l=[],e=[],q=[];
  l.push(RB('wood',w+.1,.1,.8,0,.95,.35),B(c1,w-.06,.9,.6,0,.45,.35));for(let i=0;i<5;i++)l.push(B(c2,w/11,.78,.03,(i-2)*w/5.4,.47,.66));
  for(const a of[-1,1])for(const b of[.78,-.7])l.push(CY('cream',.05,.05,2.05,a*(w/2-.02),1.02,b,6));
  l.push(B(wall,w-.1,1.5,.06,0,1.6,-.72));
  const n=9,sw=(w+.36)/n;for(let i=0;i<n;i++){const c=i%2?c2:c1,X=(i-4)*sw;l.push(B(c,sw,.06,1.9,X,2.24,.12,[.3,0,0]),B(c,sw,.12,.06,X,1.9,1.04));const s=new THREE.CylinderGeometry(sw/2,sw/2,.06,8,1,false,-PI/2,PI);s.rotateX(PI/2);l.push(fin(s,c,X,1.84,1.04));e.push([X,1.98,1.1])}
  const sg=sign(si,1.75,.44);sg.translate(0,2.5,.66);q.push(sg);l.push(RB('navy',1.86,.55,.1,0,2.5,.6));for(const a of[-1,1])l.push(B('navy',.07,.3,.07,a*.6,2.2,.6));
  stuff(l,e);put(l,x,0,z,ry);put(q,x,0,z,ry);solid.push(...l);signs.push(...q);const c=Math.cos(ry),s=Math.sin(ry);e.forEach((p,i)=>bulbs.push([x+p[0]*c+p[2]*s,p[1],z-p[0]*s+p[2]*c,p[3]||BC[i%2*3]]));halos.push([x+.3*s,1.75,z+.3*c,'#ff9a5a'])};
const teddy=(x,y,z,s,c)=>put([SP(c,.2,0,.2,0,[1,1.05,.9],8),SP('lpink',.13,0,.2,.09,[1,1.1,.75],7),SP(c,.165,0,.5,.01,[1,1,1],9),SP(c,.065,-.13,.63,0,[1,1,.6],7),SP(c,.065,.13,.63,0,[1,1,.6],7),SP('lpink',.07,0,.46,.14,[1.1,.8,.7],7),SP('navy',.022,0,.485,.19,[1.3,1,1],6),SP('navy',.02,-.065,.54,.145,[1,1.3,1],6),SP('navy',.02,.065,.54,.145,[1,1.3,1],6),SP(c,.075,-.2,.3,.06,[1.3,.8,.9],7),SP(c,.075,.2,.3,.06,[1.3,.8,.9],7),SP(c,.09,-.12,.06,.14,[.9,.85,1.2],7),SP(c,.09,.12,.06,.14,[.9,.85,1.2],7)],x,y,z,0,s);
const floss=(x,y,z,s,c)=>put([CY('cream',.025,.02,.6,0,.1,0,5),SP(c,.2,0,.5,0,[1.05,.95,1],8),SP(c,.15,-.13,.42,.04,[1,1,1],7),SP(c,.15,.14,.44,.03,[1,1,1],7),SP(c,.14,.03,.68,0,[1,1,1],7)],x,y,z,0,s);
/* ปาโป่ง */
stall(2.9,'red','cream','navy',0,-4.95,-6.05,.2,(l,e)=>{const k=['yel','pink','teal','org','lblue'];for(let r=0;r<3;r++)for(let i=0;i<6;i++){if(r===1&&i===2)continue;l.push(SP(k[(i+r*2)%5],.155,-1.08+i*.43,1.26+r*.36,-.6,[.92,1.08,.8],7))}
  l.push(...teddy(1.0,1.0,.4,.95,'org'));l.push(...teddy(-1.12,1.0,.42,.72,'lblue'));for(const x of[-.35,-.15,.05])l.push(CY('yel',.012,.012,.26,x,1.06,.5,5,[1.3,0,0]),fin(new THREE.ConeGeometry(.04,.1,4),'red',x,1.09,.62,[-1.8,0,0]))});
/* สายไหม */
stall(2.6,'pink','cream','vio',1,4.75,-6.05,-.2,(l,e)=>{['lpink','lblue','yel','pink','lblue'].forEach((c,i)=>l.push(...floss(-.96+i*.48,1.28,-.45,.8,c)));l.push(CY('teal',.36,.28,.3,-.62,1.15,.35,14),CY('cream',.31,.31,.05,-.62,1.3,.35,14),SP('lpink',.24,-.62,1.36,.35,[1,.55,1],9));l.push(...floss(.35,1.0,.45,.75,'pink'),...floss(.85,1.0,.45,.75,'lblue'))});
/* ลูกชิ้นปิ้ง: ฝั่งที่คนที่ 2 เห็น */
const stick=(x,y,z,c='meat')=>[CY('cream',.013,.013,.8,x,y,z,3,[PI/2,0,0]),SP(c,.078,x,y,z+.02,[1,1,1],5),SP(c,.078,x,y,z+.17,[1,1,1],5),SP(c,.078,x,y,z-.13,[1,1,1],5)];
stall(2.8,'org','cream','plum',2,-4.8,6.9,PI-.2,(l,e)=>{l.push(RB('dplum',1.7,.24,.6,-.3,1.12,.35));for(let i=0;i<7;i++)l.push(...stick(-.96+i*.22,1.3,.36,i%3===1?'org':'meat'));l.push(CY('red',.09,.1,.26,.85,1.13,.45,8),CY('yel',.09,.1,.26,1.08,1.13,.45,8));for(let i=0;i<5;i++){const x=-1+i*.5;l.push(CY('cream',.015,.015,.8,x,1.75,-.6,5));for(let j=0;j<4;j++)l.push(SP(i%2?'org':'meat',.1,x,1.5+j*.17,-.58,[1,1,1],6))}
  const em=[B('ember',1.6,.02,.5,-.3,1.245,.35)];put(em,-4.8,0,6.9,PI-.2);lit.push(...em)});

/* ---------- ซุ้มประตูงาน ฝั่งหลังคนที่ 1 ---------- */
{for(const a of[-1,1]){for(let i=0;i<7;i++)solid.push(CY(i%2?'cream':'red',.17,.17,.43,a*1.75,.215+i*.43,9.6,10));solid.push(SP('yel',.25,a*1.75,3.15,9.6))}solid.push(RB('blue',3.9,.86,.2,0,2.72,9.6));const s=sign(3,2.9,.72);s.rotateY(PI);s.translate(0,2.72,9.47);signs.push(s);for(let i=0;i<13;i++)bulbs.push([-1.8+i*.3,3.2+Math.sin(i/12*PI)*.12,9.45,BC[i%4]]);for(let i=0;i<13;i++)bulbs.push([-1.8+i*.3,2.24,9.45,BC[i%4]])}

/* ---------- รั้วลายรอบลาน ---------- */
const fence=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(d/.62)),ry=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<n;i++){const u=(i+.5)/n;solid.push(B(i%2?'cream':'red',d/n,.44,.16,lerp(x0,x1,u),.22,lerp(z0,z1,u),[0,ry,0]))}solid.push(RB('yel',d+.1,.09,.26,(x0+x1)/2,.48,(z0+z1)/2,[0,ry,0]))};
fence(-3.5,-6.3,3.4,-6.3);fence(-7.4,-5.6,-7.4,8);fence(7.6,-5.2,7.6,9.6);fence(-3.2,8,-1.95,9.6);fence(1.95,9.6,7.6,9.6);

/* ---------- เสาไฟ โคมกระดาษ สายธง ---------- */
const lan=[],wire=[];const flags=['red','yel','teal','pink','blue'];
const rope=(a,b,sag,n,what)=>{const p=[];for(let i=0;i<=14;i++){const u=i/14;p.push(new THREE.Vector3(lerp(a[0],b[0],u),lerp(a[1],b[1],u)-Math.sin(u*PI)*sag,lerp(a[2],b[2],u)))}const c=new THREE.CatmullRomCurve3(p);wire.push(new THREE.TubeGeometry(c,16,.014,4));
  for(let i=1;i<n;i++){const v=c.getPoint(i/n);if(what==='lamp'&&i%2)lan.push(v);else if(what==='flag'){const g=new THREE.ConeGeometry(.13,.27,3);g.scale(1,1,.12);g.rotateX(PI);solid.push(fin(g,flags[i%5],v.x,v.y-.14,v.z,[0,-Math.atan2(b[2]-a[2],b[0]-a[0]),0]))}else bulbs.push([v.x,v.y-.05,v.z,BC[i%4]])}};
for(const [x,z] of[[-6.7,-4.6],[7,-4.4],[-7,3],[7.1,3.2]]){solid.push(CY('vio',.06,.08,3.5,x,1.75,z,7),CY('yel',.17,.2,.24,x,.12,z,8),SP('yel',.11,x,3.56,z,[1,1,1],7))}
rope([-3.45,3.02,-5.75],[3.35,3.02,-5.75],.3,14,'lamp');rope([-6.7,3.45,-4.6],[-3.45,3.02,-5.75],.02,8,'flag');rope([3.35,3.02,-5.75],[7,3.45,-4.4],.02,8,'flag');
rope([-7,3.45,3],[-6.7,3.45,-4.6],.6,16,'bulb');rope([7.1,3.45,3.2],[7,3.45,-4.4],.6,16,'bulb');rope([-7,3.45,3],[-3.4,3.0,6.5],.3,10,'flag');rope([-3.4,3.0,6.5],[-1.75,3.3,9.6],.2,6,'lamp');rope([1.75,3.3,9.6],[7.1,3.45,3.2],.6,16,'lamp');
/* สายไฟลงไปยังลานข้างล่าง */
rope([-3.45,3.02,-5.75],[3.4,2.9,-13],1.1,16,'bulb');rope([3.35,3.02,-5.75],[-4,3.3,-15],1.2,16,'bulb');

/* ---------- ชิงช้าสวรรค์ ---------- */
const WX=-3.7,WY=.2,WZ=-17,WR=3.2,CN=10,wheel=new THREE.Group();wheel.position.set(WX,WY,WZ);root.add(wheel);
{const l=[];for(const z of[-.34,.34]){l.push(TO('pink',WR,.085,0,0,z,40,5),TO('yel',WR*.6,.06,0,0,z,28,4));for(let i=0;i<CN;i++){const a=i/CN*PI*2;l.push(B(i%2?'cream':'teal',WR,.09,.07,Math.cos(a)*WR/2,Math.sin(a)*WR/2,z,[0,0,a]))}}
  for(let i=0;i<CN;i++){const a=i/CN*PI*2;l.push(CY('yel',.05,.05,.8,Math.cos(a)*WR,Math.sin(a)*WR,0,6,[PI/2,0,0]))}
  l.push(CY('red',.55,.55,.9,0,0,0,18,[PI/2,0,0]),CY('yel',.36,.36,1.0,0,0,0,18,[PI/2,0,0]),CY('red',.16,.16,1.08,0,0,0,10,[PI/2,0,0]));add(wheel,merge(l),palT,{ink:true});
  const a=[],b=[];for(let i=0;i<40;i++){const t=i/40*PI*2;(i%2?a:b).push([Math.cos(t)*WR,Math.sin(t)*WR,.48,i%4<2?'#ffe08a':'#ff9cc6'])}for(let i=0;i<CN;i++)for(let j=1;j<5;j++){const t=i/CN*PI*2,r=WR*j/5+.1;((i+j)%2?a:b).push([Math.cos(t)*r,Math.sin(t)*r,.46,i%2?'#ffe08a':'#8fe6ff'])}dots(wheel,a,mA);dots(wheel,b,mB);
  for(const z of[-.62,.62])for(const s of[-1,1])solid.push(B('blue',.2,9.6,.16,WX+s*1.75,WY-4.4,WZ+z,[0,0,s*.38]))}
const cabG=merge([CY('white',.4,.3,.42,0,-.62,0,10),CY('navy',.36,.36,.3,0,-.3,0,8),fin(new THREE.ConeGeometry(.48,.3,10),'white',0,0,0),CY('cream',.42,.42,.06,0,-.4,0,10)]);
const cabs=new THREE.InstancedMesh(cabG,palT,CN),M4=new THREE.Matrix4();['#ff5a5f','#ffc93c','#37c9b8','#4b9bff','#ff86ba','#8f6cf0','#ff9a45','#5ed07e','#ff5a5f','#4b9bff'].forEach((c,i)=>cabs.setColorAt(i,col.set(c)));cabs.frustumCulled=false;root.add(cabs);

/* ---------- ม้าหมุน ---------- */
const CX=3.25,CY0=-.75,CZ=-12.4,car=new THREE.Group();car.position.set(CX,CY0,CZ);root.add(car);const hop=[new THREE.Group(),new THREE.Group()];hop.forEach(g=>car.add(g));
{const l=[],n=14;for(let i=0;i<n;i++){const c=i%2?'cream':'red';l.push(wedge(c,.12,2.15,1.05,i,n,3.2),wedge(c,2.15,2.15,.26,i,n,2.55));const a=(i+.5)/n*PI*2,s=SP(c,.24,Math.sin(a)*2.1,2.42,Math.cos(a)*2.1,[1,.8,.35],5);l.push(s)}
  l.push(CY('vio',2.1,2.2,.3,0,.15,0,26),CY('yel',2.14,2.14,.07,0,.32,0,26),CY('blue',.62,.62,2.2,0,1.4,0,12),CY('yel',.66,.66,.12,0,1.4,0,12),SP('yel',.19,0,3.85,0,[1,1,1],8),fin(new THREE.CylinderGeometry(2.05,2.05,.05,20),'plum',0,2.42,0));
  for(let i=0;i<6;i++){const a=i/6*PI*2;l.push(CY('yel',.04,.04,2.2,Math.sin(a)*1.5,1.4,Math.cos(a)*1.5,6))}add(car,merge(l),toon(0xffffff,{map:pal,side:THREE.DoubleSide}),{ink:true});
  const horse=(c,m)=>[SP(c,.27,0,0,0,[1.45,.9,.8],8),SP(c,.16,.42,.3,0,[.8,1.5,.75],7),SP(c,.15,.56,.52,0,[1.5,.85,.8],7),SP(m,.12,.27,.42,0,[.7,1.8,.5],6),SP(m,.11,-.45,.02,0,[.8,1.7,.6],6),RB('red',.3,.1,.46,-.03,.23,0),...[[-.24,-.12],[-.24,.12],[.24,-.12],[.24,.12]].map(([x,z],i)=>CY(c,.055,.045,.38,x+(i%2?.08:-.04),-.32,z,6,[0,0,i%2?.45:-.35])),SP('navy',.025,.62,.56,.115,[1,1,1],5),SP('navy',.025,.62,.56,-.115,[1,1,1],5)];
  const HC=[['white','pink'],['lpink','vio'],['lblue','blue'],['yel','org'],['lilac','navy'],['white','teal']];for(const k of[0,1]){const h=[];for(let i=k;i<6;i+=2){const a=i/6*PI*2;h.push(...put(horse(...HC[i]),Math.sin(a)*1.5,1.12,Math.cos(a)*1.5,a+0))}add(hop[k],merge(h),palT,{ink:true})}
  const a=[],b=[];for(let i=0;i<28;i++){const t=i/28*PI*2;(i%2?a:b).push([Math.sin(t)*2.22,2.68,Math.cos(t)*2.22,i%4<2?'#ffe08a':'#ffb0d0'])}dots(car,a,mA);dots(car,b,mB);halos.push([CX,CY0+1.5,CZ,'#ffb45a'])}
solid.push(CY('teal',2.6,2.9,7,CX,CY0-3.52,CZ,22));

/* ---------- เรือไวกิ้ง ฝั่งที่คนที่ 2 เห็น ---------- */
const boat=new THREE.Group();boat.position.set(-4.8,3.1,17);root.add(boat);
{const l=[],h=new THREE.TorusGeometry(3.1,.62,6,16,PI*.5);h.scale(1,1,1.15);h.rotateZ(-PI*.75);l.push(px(h,'red'));const d=new THREE.TorusGeometry(2.62,.13,5,18,PI*.54);d.rotateZ(-PI*.77);for(const z of[-.6,.6]){const e=d.clone();e.translate(0,0,z);l.push(px(e,'yel'))}
  for(const s of[-1,1]){l.push(TO('org',.34,.16,s*2.55,-1.75,0,14,6),SP('yel',.24,s*2.72,-1.42,0,[1.4,.9,.9],8));for(const z of[-.5,.5])l.push(B('cream',.09,2.9,.09,s*.95,-1.3,z,[0,0,s*.62]))}
  for(let i=-3;i<=3;i++){const a=-PI/2+i*.17,c=['yel','teal','pink','lblue','org','green','lilac'][i+3];for(const z of[-.24,.26])l.push(SP(c,.2,Math.cos(a)*2.72,Math.sin(a)*2.72,z,[1,1.1,1],7),SP(i%2?'skin':'skin2',.155,Math.cos(a)*2.42,Math.sin(a)*2.42,z,[1,1,1],7),SP('hair',.16,Math.cos(a)*2.36,Math.sin(a)*2.36+.02,z+.03,[1,.8,1],7))}
  l.push(CY('yel',.3,.3,1.5,0,0,0,12,[PI/2,0,0]));add(boat,merge(l),palT,{ink:true});for(const z of[-1.05,1.05])for(const s of[-1,1])solid.push(B('vio',.22,9,.18,-4.8+s*1.9,-1.1,17+z,[0,0,s*.44]));const a=[];for(let i=0;i<15;i++){const t=-PI/2+(i-7)*.12;a.push([Math.cos(t)*3.3,Math.sin(t)*3.3,-.78,BC[i%4]])}dots(boat,a,mA)}

/* ---------- ลานข้างล่าง: เต็นท์กับพุ่มไม้ ---------- */
{const tent=(x,z,y,s,c)=>{for(let i=0;i<8;i++)plain.push(...put([wedge(i%2?'cream':c,.05,1.5,1.1,i,8,1.9),wedge(i%2?'cream':c,1.35,1.35,1.4,i,8,.75)],x,y,z,0,s));halos.push([x,y+1*s,z+1.4*s,'#ff9a5a']);for(let i=0;i<5;i++)bulbs.push([x+(i-2)*.6*s,y+1.4*s,z+(z<0?1.5:-1.5)*s,BC[i%4]])};
  tent(.1,-21,-3.7,1.35,'blue');tent(-8.6,-14,-1.8,1.25,'org');tent(7.6,-18,-3.3,1.6,'teal');tent(-12,-22,-3,1.7,'pink');tent(12.5,-15,-2.3,1.5,'yel');tent(3.4,19,-3,1.6,'pink');tent(8.4,16,-2,1.5,'teal');tent(-10,15,-1.6,1.4,'blue');tent(-12,3,-1.4,1.5,'org');tent(12.4,3,-1.4,1.5,'red');
  for(const [x,z,s] of[[-7.8,-8.4,1.25],[-9,-7.2,1.5],[8.5,-7.6,1.4],[-.9,-9.6,.75],[.5,-9.8,.62],[9.2,9,1.4],[-8.6,7.6,1.4],[-9,.5,1.2],[9,-1,1.3]])for(const [a,b,c,k] of[[0,.1,0,1],[.75,-.1,.1,.75],[-.7,-.15,.15,.7]])plain.push(SP(b>0?'bush':'bush2',k,x+a*s,b*s+.1,z+c*s,[s,s*.9,s],11))}

/* ---------- คนดู: ตัวกลม ๆ เด้งตามเกม ---------- */
const crowd=[];let faces=[];
const who=(x,z,c,h,k,s,up)=>{const ry=Math.atan2(-x*.55,-z),mo=new THREE.CircleGeometry(.055,8,PI,PI);mo.rotateX(.3);faces.push(...put([SP('hair',.03,-.075,.965,.178,[.85,1.25,.5],6),SP('hair',.03,.075,.965,.178,[.85,1.25,.5],6),fin(mo,'red',0,.905,.2)],x,0,z,ry,s));const l=[CY('navy',.07,.07,.2,-.08,.1,0,6),CY('navy',.07,.07,.2,.08,.1,0,6),CY(c,.13,.215,.6,0,.48,0,8),SP(k,.2,0,.95,0,[1,.96,.96],9),SP(h,.212,0,1.0,-.035,[1.02,.92,.98],8),];
  for(const a of[-1,1])l.push(up?CY(c,.05,.055,.36,a*.24,.86,0,6,[0,0,-a*.55]):CY(c,.05,.055,.36,a*.2,.55,.05,6,[0,0,a*.4]),SP(k,.06,a*(up?.34:.27),up?1.04:.38,up?0:.05,[1,1,1],5));
  return put(l,x,0,z,ry,s)};
const gang=(l,mat=palT)=>{const g=new THREE.Group();root.add(g);add(g,merge(l),mat,{ink:true});add(g,merge(faces),palF);faces=[];crowd.push(g)};
gang([...who(-3.05,-5.1,'yel','hair','skin',1,1),...who(-2.1,-5.75,'pink','brown','skin2',.82,1)]);gang([...who(-2.62,-5.55,'teal','hair','skin2',1.08,0),...floss(-2.33,.5,-5.42,.62,'lpink')]);
gang([...who(3.0,-5.2,'org','hair','skin2',1,1),...who(2.05,-5.8,'lblue','hair','skin',.8,1)]);gang([...who(2.52,-5.55,'green','brown','skin',1.06,0),CY('cream',.008,.008,.85,2.26,.92,-5.4,4),SP('red',.17,2.26,1.45,-5.4,[1,1.15,1],9)]);
gang([...who(-2.5,6.9,'pink','hair','skin',1,1),...who(-1.7,7.7,'vio','brown','skin2',.85,0)]);gang([...who(2.7,8.4,'teal','hair','skin2',1,1),...who(3.6,8.1,'yel','hair','skin',1.05,0)]);

/* ---------- รวมชิ้นนิ่ง ---------- */
add(root,merge(solid),palT,{ink:true});add(root,merge(plain),toon(0xffffff,{map:pal,side:THREE.DoubleSide}));if(lit.length)add(root,merge(lit),palF);add(root,merge(signs),flat(0xffffff,{map:signT}));add(root,merge(wire),flat(0x1a1440));
dots(root,bulbs.filter((_,i)=>i%2),mA);dots(root,bulbs.filter((_,i)=>!(i%2)),mB);
{const t=cvs(16,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b8a090');g.addColorStop(.45,'#ffffff');g.addColorStop(1,'#c8a898');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(60,20,80,.28)';for(let y=6;y<h;y+=9)c.fillRect(0,y,w,2)});
  const g=K.lathe([[0,-.2],[.07,-.2],[.13,-.13],[.17,0],[.13,.13],[.07,.2],[0,.2]],12),im=new THREE.InstancedMesh(g,flat(0xffffff,{map:t}),lan.length),LC=['#ff5a4f','#ffc93c','#ff86ba','#46d0c2','#ff9a45'];lan.forEach((v,i)=>{im.setMatrixAt(i,M4.makeTranslation(v.x,v.y-.24,v.z));im.setColorAt(i,col.set(LC[i%5]));halos.push([v.x,v.y-.24,v.z+(v.z<0?.05:-.05),LC[i%5]])});im.frustumCulled=false;root.add(im)}
dots(root,halos,mC);

/* ---------- พลุ ---------- */
const boomT=cvs(256,256,c=>{for(const [n,r0,r1,w,o] of[[16,34,118,7,0],[16,20,78,5,.2]])for(let i=0;i<n;i++){const a=i/n*PI*2+o;c.strokeStyle=c.fillStyle='#fff';c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(128+Math.cos(a)*r0,128+Math.sin(a)*r0);c.lineTo(128+Math.cos(a)*r1*.84,128+Math.sin(a)*r1*.84);c.stroke();c.beginPath();c.arc(128+Math.cos(a)*r1*.96,128+Math.sin(a)*r1*.96,w*.75,0,7);c.fill()}});
const FC=['#ffd23f','#ff7fb3','#7fe8ff','#9cff9a'],booms=[-1,-1,-1,1,1,1].map(z=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:boomT,transparent:true,depthWrite:false,fog:false}));s.visible=false;root.add(s);return{s,z,t:9,near:false}});
/* ปกติขึ้นไกล ๆ บนฟ้า ตอนแจ็กพอตขึ้นใกล้ ๆ หน้าชิงช้าสวรรค์ */
const launch=(b,near)=>{b.t=0;b.near=near;b.s.material.color.set(FC[rn()*4|0]);if(near){b.s.position.set((rn()<.5?-1:1)*(1+rn()*3.2),0,b.z*9.9);b.y=1.1+rn()*1.5;b.r=2.3+rn()*1.1}else{b.s.position.set((rn()-.5)*24,0,b.z*46);b.y=-2+rn()*4;b.r=7+rn()*2.5}};

/* ---------- ลูกโป่งบนโต๊ะ ---------- */
const bg=K.lathe([[0,-.128],[.022,-.13],[.012,-.112],[.05,-.085],[.092,-.03],[.105,.03],[.094,.075],[.056,.108],[0,.12]],14),hg=new THREE.SphereGeometry(.026,8,6);hg.scale(.75,1.25,.4);const sg=new THREE.CylinderGeometry(.004,.004,1,5);sg.translate(0,-.5,0);
const strM=flat(0xfff0d4),hiM=flat(0xffffff);
const ball=[0,1].map(s=>COL.map(c=>{const g=new THREE.Group();g.userData.play=true;root.add(g);add(g,bg,toon(c,{emissive:c,emissiveIntensity:.18}),{ink:true,cast:true});for(const k of[-1,1])add(g,hg,hiM,{at:[-.04,.055,.082*k],rot:[0,0,.5]});g.userData.str=add(g,sg,strM,{at:[0,-.12,0]});return g}));
const starG=(()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.072:.15;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:true,bevelThickness:.028,bevelSize:.024,bevelSegments:3,curveSegments:1});g.translate(0,0,-.0175);return g})();
const star=[0,1].map(()=>{const g=new THREE.Group();g.userData.play=true;root.add(g);g.userData.sp=new THREE.Group();g.add(g.userData.sp);add(g.userData.sp,starG,toon(0xffcf33,{emissive:0xffa400,emissiveIntensity:.35}),{ink:true,cast:true});for(const k of[-1,1])add(g.userData.sp,hg,hiM,{at:[-.05,.05,.047*k],rot:[0,0,.7],sc:[1.2,1,.4]});g.userData.str=add(g,sg,strM,{at:[0,-.09,0]});dots(g,[[0,0,0,'#ffc23a']],mC);g.visible=false;return g});
/* เศษลูกโป่งกับกระดาษสี */
const CN2=K.calm?18:48,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.045),flat(0xffffff,{side:THREE.DoubleSide}),CN2),cp=new Float32Array(CN2*8),eu=new THREE.Euler(),qu=new THREE.Quaternion(),vp=new THREE.Vector3(),vs=new THREE.Vector3();conf.frustumCulled=false;conf.userData.play=true;for(let i=0;i<CN2;i++){conf.setColorAt(i,col.set('#fff'));conf.setMatrixAt(i,M4.makeScale(0,0,0))}conf.visible=false;root.add(conf);let ci=0,alive=0;
/* วงลมตอนลูกโป่งแตก บอกว่าลูกถูกดันขึ้น */
const puff=[0,1].map(()=>{const m=add(root,new THREE.RingGeometry(.78,1,28),flat(0xffffff,{transparent:true,depthWrite:false,side:THREE.DoubleSide}),{rot:[-PI/2,0,0]});m.userData.play=true;m.visible=false;return m});let pt=9;
const spray=(x,z,n,pow,c)=>{for(let k=0;k<n;k++){const i=ci++%CN2,a=rn()*PI*2,o=i*8,h=.3+rn();cp[o]=x;cp[o+1]=H+.2;cp[o+2]=z;cp[o+3]=Math.cos(a)*pow*rn();cp[o+4]=pow*h;cp[o+5]=Math.sin(a)*pow*rn();cp[o+6]=rn()*6;cp[o+7]=pow>2?1.5:.8;conf.setColorAt(i,col.set(c||[...COL,GOLD,'#ff8fc0'][i%5]))}conf.instanceColor.needsUpdate=true;conf.visible=true;alive=1.6};

const back=u=>{u=clamp(u,0,1);const q=u-1;return 1+2.3*q*q*q+1.3*q*q};
let T=0,spin=0,cw=0,font=0,next=2.5,ys=[H+.23,H+.23];
return{update(t,dt,G){const calm=K.calm,S=G.s,party=S?.party!==undefined&&t-S.party<3.2&&t>=S.party,fast=party&&!calm;T+=dt;
  /* ป้ายวาดใหม่เมื่อฟอนต์มาแล้ว */
  if(font<2&&T>(font?5:1.2)){font++;signC(signT.image.getContext('2d'),512,512);signT.needsUpdate=true}
  spin+=dt*(fast?1.5:.2);cw+=dt*(fast?2.4:.55);wheel.rotation.z=spin;car.rotation.y=-cw;
  for(let i=0;i<CN;i++){const a=spin+i/CN*PI*2;cabs.setMatrixAt(i,M4.makeTranslation(WX+Math.cos(a)*WR,WY+Math.sin(a)*WR-.05,WZ))}cabs.instanceMatrix.needsUpdate=true;
  hop[0].position.y=Math.sin(cw*4)*.16;hop[1].position.y=-hop[0].position.y;boat.rotation.z=Math.sin(T*1.15)*.62;
  const f=Math.sin(T*(fast?22:4.2));mA.opacity=.78+.22*f;mB.opacity=.78-.22*f;mA.size=.6+.1*f;mB.size=.6-.1*f;
  /* คนดูเด้งเบา ๆ และกระโดดเมื่อมีเรื่องให้เฮ */
  const ch=S?.cheer!==undefined?clamp(1-(t-S.cheer)/(party?3:1.1),0,1):0;for(let i=0;i<crowd.length;i++)crowd[i].position.y=Math.abs(Math.sin(T*(ch?11:2.6)+i*1.3))*(ch?.09+.2*ch:.025);
  /* พลุ */
  next-=dt;if(party)next=Math.min(next,calm?1:.5);if(next<=0){next=party?(calm?1:.5):2.6+rn()*2.6;for(let i=0;i<3;i++)if(booms[i].t>1.7){launch(booms[i],party);launch(booms[i+3],party);break}}
  for(const b of booms){b.t+=dt;const s=b.s,u=b.t;if(u>1.7){s.visible=false;continue}s.visible=true;if(u<.5){s.position.y=lerp(b.near?.4:-7,b.y,1-(1-u*2)*(1-u*2));s.scale.setScalar(b.near?.16:.6);s.material.opacity=1}else{const k=(u-.5)/1.2;s.position.y=b.y-k*k*b.r*.1;s.scale.setScalar(b.r*(.25+.75*(1-Math.pow(1-k,3))));s.material.opacity=clamp((1-k)*2.2,0,1)}}
  if(alive>0){alive-=dt;for(let i=0;i<CN2;i++){const o=i*8;if(cp[o+7]<=0){vs.setScalar(0)}else{cp[o+7]-=dt;cp[o+4]-=5.2*dt;const dr=Math.exp(-dt*1.6);cp[o+3]*=dr;cp[o+5]*=dr;if(cp[o+4]<-1.1)cp[o+4]=-1.1;cp[o]+=cp[o+3]*dt;cp[o+1]+=cp[o+4]*dt;cp[o+2]+=cp[o+5]*dt;vs.setScalar(clamp(cp[o+7]*3,0,1))}conf.setMatrixAt(i,M4.compose(vp.set(cp[o],cp[o+1],cp[o+2]),qu.setFromEuler(eu.set(cp[o+6]+T*9,T*7+i,0)),vs))}conf.instanceMatrix.needsUpdate=true;if(alive<=0)conf.visible=false}
  /* ลูกโป่ง */
  if(!S?.side){for(const r of ball)for(const b of r)b.visible=false;star[0].visible=star[1].visible=puff[0].visible=puff[1].visible=false;return}

  while(S.fx.length){const e=S.fx.pop();if(e.k===3){spray(e.x,e.z,calm?12:40,3.4)}else{spray(e.x,e.z,calm?5:9,1.5,e.c);pt=0;for(const m of puff){m.position.set(e.x,H+.02,e.z);m.material.color.set(e.c)}}}
  if(pt<.6){pt+=dt;puff.forEach((m,i)=>{const u=clamp((pt-i*.09)/.42,0,1);m.visible=u>0&&u<1;m.position.y=H+.02+(i?.42:.16)*u;m.scale.setScalar(.1+(i?.2:.28)*Math.sqrt(u));m.material.opacity=.95*(1-u)})}
  for(let s=0;s<2;s++){const o=S.side[s],dim=s&&!G.two&&G.mode!=='menu';
    /* เล่นคนเดียว: เป้าของคู่แข่งบนฝั่งเราจางและเล็กลง จะได้รู้ว่าเป้าเราอยู่ฝั่งโน้น */
    if(o.dim!==dim){o.dim=dim;for(const z of o.z){z.g.children[0].material.opacity=dim?.2:.56;z.g.children[1].material.transparent=true;z.g.children[1].material.opacity=dim?.5:1}ball[s].forEach((b,k)=>{const m=b.children[0].material;m.color.set(COL[k]);m.emissive.set(COL[k]);m.emissiveIntensity=dim?.04:.18;if(dim)m.color.lerp(col.set('#7d6bd6'),.6)})}
    for(let k=0;k<3;k++){const b=ball[s][k],on=o.up[k];b.visible=on;if(!on)continue;const z=o.z[k],e=Math.max(.001,back((t-o.born-k*.12)/.45)),w=T*1.6+k*2.1+s,hot=o.left===1&&!dim?Math.sin(T*10):0;if(hot)z.pulse(.07*hot);b.position.set(z.x+Math.sin(w)*.014,H+.02+.22*e+Math.sin(w*1.3)*.01,z.z);b.scale.setScalar(e*(dim?.7:1.08+.07*hot));b.rotation.z=Math.sin(w)*.09;b.userData.str.scale.y=.12}
    const g=star[s];g.visible=o.gold;if(!o.gold){ys[s]=H+.24;continue}
    const z=o.z[o.k],u=clamp((t-o.hop)/.42,0,1),e=u*u*(3-2*u);ys[s]=lerp(ys[s],o.hide?1.84:H+.25,1-Math.exp(-dt*(o.hide?3:9)));g.position.set(lerp(o.fx,z.x,e),ys[s]+Math.sin(u*PI)*.3+Math.sin(clamp((t-o.miss)/.4,0,1)*PI)*.2+Math.sin(T*2.4+s)*.014,lerp(o.fz,z.z,e));g.scale.setScalar(dim?.8:1.25);const q=g.userData.sp;q.rotation.y=Math.sin(T*2.1+s)*.42+e*PI*2;q.rotation.z=Math.sin(T*3.1)*.12-clamp((t-o.miss)/.4,0,1)*PI*2;g.userData.str.scale.y=o.hide?.34:clamp(g.position.y-H-.1,.05,.4);if(!o.hide)z.pulse(.07*Math.sin(T*7))}
}}
}};
