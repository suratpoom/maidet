/* ยักษ์จ๊ะเอ๋ ยักษ์ตัวโตแต่ขี้อาย แอบเหลือบตาหนีแล้วแก้มแดง */
export default {
id:'yak', name:'ยักษ์จ๊ะเอ๋', title:'ยักษ์ใหญ่ใจขี้อาย',
quote:{hi:'อย่าจ้องนานนะ เดี๋ยวเราเขิน',win:'จ๊ะเอ๋! เราชนะด้วยแหละ',lose:'อายจัง ขอไปหลบหลังเสาก่อน'},
stats:{power:5,speed:1,reach:4,spin:2,control:3}, style:{smash:4,lob:1.5,block:1},
/* ลูกหนักเหมือนก้อนหิน: หน่วงกลางอากาศเหนือเน็ต ทิ้งดิ่ง ตกแล้วกระดอนออกข้าง คนรับเท้าหนักวิ่งช้า
   แรงทุกตัวคิดจากความเร็วกำลังสอง ทางลูกจึงเป็นรูปเดียวกันไม่ว่าตีเบาหรือแรง */
super:{name:'ตบแผ่นดินไหว',text:'ลูกหน่วงเหนือเน็ตแล้วทิ้งดิ่ง พื้นสั่นจนคู่แข่งวิ่งช้าลง',color:'#ff6b2b',v:1.15,spin:.5,bite:.12,
  force(p,v,S){const d=-p.z*S.s,q=Math.hypot(v.x,v.z),e=d>-.4&&d<.4?-1*Math.min(1,(.4-Math.abs(d))/.15)*q:0;return{x:e*v.x,y:d>0&&v.y<0?-1.6*q*q*Math.min(1,d/.15):0,z:e*v.z}},
  bounce(b,side,S){b.v.x+=Math.max(-1,Math.min(1,b.p.x/.2))*1.8;b.v.y*=.45},
  foe:{slow:.3},
  /* พื้นสั่นสามระลอก ฝุ่นฟุ้งที่เท้าคนรับ */
  hit(G,S){const m=G.men[S.to],q=k=>{G.shake(1.3-k*.3);G.snd.tone(74-k*9,30,.34,.8-k*.15);G.snd.noise(150,.6,.3,.45-k*.1,'lowpass');for(const x of[-.3,0,.3])G.dust({x:m.x+x,y:.04,z:m.z-m.s*.12})};q(0);G.later(.2,()=>q(1));G.later(.42,()=>q(2))}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,v3,INKF,calm}=K,o={cast:true,ink:true},PI=Math.PI,amp=calm?.35:1;
  const green=0x55bb3c,HEX=['#55bb3c','#2f8f35','#d9322b','#f8bd2c','#6a3fb5','#fff6e0','#1b2233','#ff8f86','#38c3ea','#ffffff'],[GR,DG,RD,GD,PU,CR,NK,PK,CY,WH]=HEX.keys(),N=HEX.length;
  /* สีทั้งตัวอยู่ในแถบเดียว จึงรวมชิ้นที่ไม่ขยับเป็นชิ้นเดียวได้ */
  const pal=cvs(N*16,16,c=>HEX.forEach((h,i)=>{c.fillStyle=h;c.fillRect(i*16,0,16,16)})),skinM=()=>toon(0xffffff,{map:pal});
  const col=(i,...gs)=>gs.map(g=>{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(i+.5)/N,.5);return g});
  const ball=(r,x,y,z,sx=1,sy=1,sz=1,a=14,b=9)=>new THREE.SphereGeometry(r,a,b).scale(sx,sy,sz).translate(x,y,z);
  const horn=(pts,r,seg=8,rad=7)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>v3(...p))),g=new THREE.TubeGeometry(c,seg,1,rad),a=g.attributes.position;for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),k=r(i/seg);for(let j=0;j<=rad;j++){const m=i*(rad+1)+j;a.setXYZ(m,q.x+(a.getX(m)-q.x)*k,q.y+(a.getY(m)-q.y)*k,q.z+(a.getZ(m)-q.z)*k)}}return g};
  /* ตัว: ถังกลม ๆ พุงยื่น */
  const SX=1.1,SZ=.92,prof=new THREE.SplineCurve([[.16,-.05],[.205,.04],[.222,.13],[.212,.23],[.204,.31],[.182,.385],[.13,.435],[.085,.462],[.076,.52]].map(a=>new THREE.Vector2(...a))).getPoints(13);
  const RY=y=>{for(let i=1;i<prof.length;i++)if(prof[i].y>=y){const a=prof[i-1],b=prof[i];return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return .07};
  const open=y=>1.8-1.05*Math.max(0,Math.min(1,(y-.05)/.38)),on=(ph,y,e)=>v3(Math.sin(ph)*(RY(y)+e)*SX,y,Math.cos(ph)*(RY(y)+e)*SZ);
  const band=cvs(8,256,c=>{c.fillStyle='#55bb3c';c.fillRect(0,0,8,256);const y=v=>256*(1-v);c.fillStyle='#1b2233';c.fillRect(0,y(.578),8,256*.05);c.fillStyle='#f8bd2c';c.fillRect(0,y(.573),8,256*.04)});
  const CWY=.134;let belly,clF,clB,crown,mc,mt;const eye=[],lid=[],brow=[],chk=[],ring=[],toe=[],arc=[];
  const mouth=f=>{const c=mc.getContext('2d');c.clearRect(0,0,320,160);c.lineCap=c.lineJoin='round';c.strokeStyle='#1b2233';c.lineWidth=13;c.beginPath();
    if(f==='happy'){c.moveTo(62,48);c.quadraticCurveTo(160,74,258,48);c.quadraticCurveTo(250,148,160,150);c.quadraticCurveTo(70,148,62,48);c.closePath();c.fillStyle='#8c1f2e';c.fill();c.save();c.clip();c.fillStyle='#ff8f86';c.beginPath();c.ellipse(160,146,54,34,0,0,7);c.fill();c.fillStyle='#fff6e0';c.fillRect(110,40,100,36);c.restore();c.stroke()}
    else if(f==='sad'){c.moveTo(78,118);c.quadraticCurveTo(104,66,132,90);c.quadraticCurveTo(160,112,188,90);c.quadraticCurveTo(216,66,242,118);c.stroke()}
    else if(f==='focus'){c.roundRect?c.roundRect(76,56,168,58,24):c.rect(76,56,168,58);c.fillStyle='#fff6e0';c.fill();c.stroke();c.lineWidth=8;c.beginPath();for(const x of[118,160,202]){c.moveTo(x,60);c.lineTo(x,110)}c.stroke()}
    else{c.moveTo(70,64);c.quadraticCurveTo(112,112,160,92);c.quadraticCurveTo(208,112,250,64);c.stroke()}
    mt.needsUpdate=true};
  const cloth=(w,h)=>{const ex=(a,y0,y1,p,d)=>{const q=new THREE.Shape();q.moveTo(-a,y0);q.lineTo(-a*1.12,y1);q.lineTo(0,y1-p);q.lineTo(a*1.12,y1);q.lineTo(a,y0);return new THREE.ExtrudeGeometry(q,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
    return merge([...col(GD,ex(w,0,-h*.72,h*.28,.016),ex(w*.8,-h*.5,-h*.53,h*.24,.034)),...col(RD,ex(w*.76,0,-h*.68,h*.2,.027))])};
  /* สปริงเล็ก ๆ สำหรับของที่สั่นตามตัว */
  const sp=()=>({x:0,v:0}),pull=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sY=sp(),sT=sp(),sB=sp(),sC=sp(),sE=sp();let lx=0,lp=0,shy=0,md='normal',first=true,lidA=.78,lidT=.78,lidZ=0,lidU=0;
  return{shoulder:.252,shoulderY:.385,neck:.655,
    limbs:{arm:{m:toon(0xffffff,{map:band}),r:[.092,.076]},fore:{m:toon(0xffffff,{map:band}),r:[.08,.072],c:green},leg:{c:0x6a3fb5,r:[.128,.142]},shin:{c:0x6a3fb5,r:[.148,.1]},hand:{c:green,r:.072}},
    torso(g){
      const vp=prof.filter(p=>p.y>.045&&p.y<.45).map(p=>[p.x+.013,p.y]),vest=lathe(vp,30),a=vest.attributes.position,n=vest.attributes.normal,uv=vest.attributes.uv;
      for(let i=0;i<a.count;i++){const y=a.getY(i),r=Math.hypot(a.getX(i),a.getZ(i)),op=open(y),ph=PI+op/2+uv.getX(i)*(2*PI-op),nr=Math.hypot(n.getX(i),n.getZ(i));a.setXYZ(i,Math.sin(ph)*r,y,Math.cos(ph)*r);n.setXYZ(i,Math.sin(ph)*nr,n.getY(i),Math.cos(ph)*nr)}
      vest.scale(SX,1,SZ);const y0=vp[0][1],y1=vp[vp.length-1][1],loop=[];
      for(let i=0;i<=8;i++){const y=y0+(y1-y0)*i/8;loop.push(on(PI+open(y)/2,y,.014))}for(let i=1;i<12;i++)loop.push(on(PI+open(y1)/2+i/12*(2*PI-open(y1)),y1,.014));
      for(let i=8;i>=0;i--){const y=y0+(y1-y0)*i/8;loop.push(on(PI-open(y)/2,y,.014))}for(let i=1;i<14;i++)loop.push(on(PI-open(y0)/2-i/14*(2*PI-open(y0)),y0,.014));
      const trim=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop,true),76,.0145,5,true);
      const pads=[],tips=[];for(const x of[-1,1]){pads.push(new THREE.SphereGeometry(.112,14,5,0,PI*2,0,PI/2).scale(1,.86,1.08).rotateZ(-x*.3).translate(x*.252,.4,0));
        tips.push(new THREE.TorusGeometry(.112,.015,5,18).rotateX(PI/2).scale(1,1,1.08).rotateZ(-x*.3).translate(x*.252,.4,0),horn([[x*.255,.475,0],[x*.315,.482,0],[x*.354,.512,0],[x*.36,.572,0]],u=>.034*(1-u)+.002,6,6))}
      add(g,merge([...col(PU,lathe([[0,-.18],[.1,-.175],[.18,-.12],[.212,-.04],[.2,.02]],18).scale(SX,1,SZ)),...col(GR,lathe(prof.map(p=>[p.x,p.y]),18).scale(SX,1,SZ)),
        ...col(RD,vest,...pads,ball(.03,0,.0,-.236,1,1,.5)),...col(GD,trim,...tips,lathe([[.19,-.035],[.222,-.035],[.234,0],[.222,.035],[.19,.035]],24).scale(SX,1,SZ),ball(.056,0,0,-.212,1,1,.4),new THREE.TorusGeometry(.098,.021,6,18).rotateX(PI/2).scale(1.08,1,.96).translate(0,.462,0))]),skinM(),o);
      belly=new THREE.Group();belly.position.set(0,.14,-.105);g.add(belly);add(belly,merge([...col(GR,ball(1,0,0,0,.176,.15,.16,18,12)),...col(DG,ball(.017,0,-.012,-.159,1,1.35,.4,8,6))]),skinM(),{cast:true,ink:INKF});
      const tx=cvs(512,256,c=>{c.clearRect(0,0,512,256);c.font='700 178px Kanit, Tahoma';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=22;c.strokeStyle='#1b2233';c.strokeText('จ๊ะเอ๋',250,150);c.fillStyle='#ffd23f';c.fillText('จ๊ะเอ๋',250,150)});
      const pt=lathe([[1,.075],[1,.15],[1,.22],[1,.29],[1,.375]],14),pa=pt.attributes.position,pu=pt.attributes.uv,pn=pt.attributes.normal;for(let i=0;i<pa.count;i++){const y=pa.getY(i),ph=(pu.getX(i)-.5)*2.1,q=on(ph,y,.018);pa.setXYZ(i,q.x,y,q.z);pn.setXYZ(i,Math.sin(ph),0,Math.cos(ph));pu.setY(i,(y-.075)/.3)}
      add(g,pt,toon(0xffffff,{map:tx,transparent:true}));
      clF=new THREE.Group();clF.position.set(0,-.015,-.236);g.add(clF);add(clF,cloth(.1,.215),skinM(),o);clB=new THREE.Group();clB.position.set(0,-.02,.212);g.add(clB);add(clB,cloth(.125,.27),skinM(),o)},
    head(top){const h=new THREE.Group();h.scale.setScalar(.9);top.add(h);
      const ears=[],tusk=[],eb=[];for(const x of[-1,1]){ears.push(horn([[x*.15,-.015,.01],[x*.225,.0,.015],[x*.278,.035,.03],[x*.318,.095,.045]],u=>.05*(1-u*u)+.001,7,7));tusk.push(horn([[x*.092,-.145,-.125],[x*.108,-.118,-.176],[x*.124,-.088,-.186],[x*.126,-.05,-.176]],u=>.026*(1-u*u)+.001,7,7));eb.push(ball(.067,x*.078,.046,-.138,1,1,1,16,11))}
      add(h,merge([...col(GR,ball(1,0,.012,0,.2,.172,.176,20,14),ball(1,0,-.092,-.055,.182,.104,.128,20,11),...ears,ball(1,0,-.03,-.186,.046,.031,.036,12,8)),...col(CR,...tusk),...col(WH,...eb)]),skinM(),o);
      const cap=(r,th)=>new THREE.SphereGeometry(r,14,4,0,PI*2,0,th).rotateX(-PI/2),em=flat(0xffffff,{map:pal});
      for(const x of[-1,1]){const e=new THREE.Group();e.position.set(x*.078,.046,-.138);h.add(e);eye.push(e);add(e,merge([...col(NK,cap(.0683,.6)),...col(WH,cap(.0698,.18).rotateX(.3).rotateY(.26))]),em);
        const l=new THREE.Group();l.position.copy(e.position);l.rotation.order='ZXY';h.add(l);lid.push(l);add(l,new THREE.SphereGeometry(.0725,16,7,0,PI*2,0,PI/2),toon(0x3da336),{ink:INKF});
        arc.push(add(h,new THREE.TorusGeometry(.036,.0085,5,10,PI*.94).rotateZ(PI*.03).translate(0,-.014,-.0735),flat(0x1b2233),{at:[x*.078,.046,-.138],rot:[0,x*-.12,0]}));
        const b=new THREE.Group();b.position.set(x*.082,.116,-.196);h.add(b);brow.push(b);add(b,horn([[-x*.058,-.014,0],[-x*.02,.006,-.004],[x*.03,.012,.004],[x*.075,.036,.024]],u=>.0185*Math.sin(PI*Math.min(1,.22+u*.78))+.002,8,6),flat(0x1b2233));
        chk.push(add(h,new THREE.SphereGeometry(1,10,6),toon(0xff8f86),{at:[x*.163,-.042,-.112],rot:[0,x*-.8,0],sc:[.03,.022,.012]}));
        const r=new THREE.Group();r.position.set(x*.222,-.03,.012);h.add(r);ring.push(r);add(r,new THREE.TorusGeometry(.028,.0095,6,14),toon(0xf8bd2c),{at:[0,-.034,0],rot:[0,.5*x,0],ink:INKF})}
      mc=document.createElement('canvas');mc.width=320;mc.height=160;mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;
      add(h,new THREE.SphereGeometry(1,16,8,PI*1.5-.92,1.84,PI/2-.62,1.3).scale(.1835,.1055,.1295).translate(0,-.092,-.055),flat(0xffffff,{map:mt,transparent:true}));
      /* ชฎาทองของเล่น: ชั้น ๆ มีกลีบแหลมรอบวง กับกนกข้างหู */
      crown=new THREE.Group();crown.position.y=CWY;h.add(crown);const leaf=(ang,k,t)=>lathe([[0,0],[.034,.014],[.04,.05],[.026,.098],[0,.15]],7).scale(k,k,k*.5).rotateX(-t).translate(0,.03,-.176).rotateY(-ang),gem=(ang,r,y)=>ball(r,0,y,-.196,1,1.15,.5,9,6).rotateY(-ang);
      const wing=x=>horn([[x*.18,.0,.0],[x*.235,.035,.01],[x*.262,.105,.02],[x*.238,.165,.02],[x*.27,.225,.02]],u=>.036*(1-u*u)+.001,10,6);
      add(crown,merge([...col(GD,merge([lathe([[.16,-.014],[.19,-.012],[.2,.006],[.194,.022],[.194,.034],[.2,.05],[.186,.066],[.156,.07],[.15,.092],[.154,.104],[.11,.12],[.104,.14],[.107,.152],[.066,.168],[.05,.19],[.052,.202],[.03,.218],[.014,.285],[0,.3]],22),leaf(0,1.2,.1),leaf(.72,1,.2),leaf(-.72,1,.2),leaf(2.3,1,.2),leaf(-2.3,1,.2),leaf(PI,1.2,.1)]).scale(1,1,.92),wing(1),wing(-1)),
        ...col(RD,merge([lathe([[.19,.02],[.1985,.022],[.1985,.034],[.19,.036]],22),gem(0,.024,.085),gem(PI,.026,.085),lathe([[.104,.118],[.119,.12],[.115,.138],[.102,.14]],18)]).scale(1,1,.92))]).scale(1,.86,1),skinM(),o);mouth('normal')},
    hand(g){add(g,new THREE.SphereGeometry(.074,12,9),toon(green),o)},
    foot(g,side){add(g,merge([...col(RD,ball(1,0,.05,-.035,.08,.062,.135,14,8)),...col(GD,rbox(.158,.03,.27,.012,2).translate(0,.016,-.035),lathe([[.08,-.03],[.108,-.026],[.114,0],[.108,.026],[.08,.03]],16).translate(0,.13,.0))]),skinM(),o);
      const t=new THREE.Group();t.position.set(0,.05,-.135);g.add(t);toe.push(t);add(t,merge([...col(RD,horn([[0,0,.03],[0,-.006,-.045],[0,.03,-.105],[0,.095,-.112],[0,.125,-.066]],u=>.055-.037*u,9,8)),...col(GD,ball(.029,0,.128,-.052,1,1,1,9,7))]),skinM(),o)},
    racket:{grip:0x8a4b2a,build(g){const d=(r,h,z,y=.158)=>new THREE.CylinderGeometry(r,r,h,24).rotateX(PI/2).scale(1,1.05,1).translate(0,y,z);add(g,merge(col(GD,d(.092,.018,0),ball(.026,0,-.05,0,1,1,1,9,7))),skinM(),{cast:true,ink:INKF});add(g,merge([...col(CY,d(.077,.006,.0085)),...col(NK,d(.077,.006,-.0085))]),skinM())}},
    mood(f){md=f;mouth(f);const q={normal:[.78,-.1,0],blink:[-1,0,-.004],happy:[-1.2,0,.012],sad:[.36,-.5,.006],focus:[.42,.38,-.014]}[f];lidT=q[0];lidZ=q[1];lidU=q[2];arc.forEach(a=>a.visible=f==='happy');brow.forEach((b,i)=>{const x=i?1:-1;b.rotation.z=x*({sad:-.6,focus:.3,happy:-.45}[f]??-.32);b.position.y=.117+q[2]});},
    tick({t,dt,vx,speed,act,power}){dt=Math.min(dt,.04);const ease=k=>first?1:1-Math.exp(-dt*k),ax=Math.max(-30,Math.min(30,(vx-lx)/Math.max(dt,.004)));lx=vx;
      /* ปล่อยท่าไม้ตาย: ชฎาเด้งพุงกระเพื่อม */
      if(lp>.98&&power<.5&&act==='swing'){sY.v=2.2*amp;sB.v=6*amp}lp=power;
      /* ขี้อาย: เหลือบตาหนี แก้มแดง แล้วแอบมองกลับ */
      const c=t%5.4,peek=act==='ready'&&md!=='focus'&&c>3.5&&c<4.8?1:0,happy=md==='happy';shy+=((happy?1:peek)-shy)*ease(peek?9:6);
      const tw=power>=1&&act!=='lose'?Math.sin(t*46)*.02*amp:0,step=Math.abs(Math.sin(t*9))*Math.min(speed,3)*.006*amp;
      pull(sY,act==='win'?.03+Math.abs(Math.sin(t*7-.6))*.045*amp:step,260,13,dt);pull(sT,act==='lose'?1:0,90,11,dt);pull(sC,-ax*.012*amp-vx*.03,120,8,dt);pull(sB,-ax*.02*amp,190,7,dt);pull(sE,-vx*.22*amp-ax*.012*amp,110,5,dt);
      crown.position.set(sT.x*.03,CWY+Math.max(-.01,sY.x)-sT.x*.012,0);crown.rotation.set(sT.x*.08,0,sC.x*.5-sT.x*.3+tw+shy*(happy?0:.07));
      const bw=act==='win'?Math.sin(t*14)*.05*amp:Math.sin(t*2.1)*.012;belly.scale.set(1+bw,1-bw,1+bw*.5);belly.rotation.z=Math.max(-.3,Math.min(.3,sB.x*.5));belly.position.x=Math.max(-.03,Math.min(.03,sB.x*.05));
      clF.rotation.set(.44+Math.min(speed,3)*.05+Math.abs(Math.sin(t*8))*Math.min(speed,2)*.06,0,sC.x*.8);clB.rotation.set(-.06-Math.min(speed,3)*.09-Math.abs(Math.cos(t*8))*Math.min(speed,2)*.06,0,sC.x*.9);
      ring.forEach((r,i)=>{r.rotation.z=Math.max(-.9,Math.min(.9,sE.x));r.rotation.x=act==='win'?Math.sin(t*14+i)*.35*amp:0});
      toe.forEach((q,i)=>{q.rotation.x=(act==='win'?Math.sin(t*14+i*2)*.28:Math.sin(t*2.6+i*1.7)*.07+Math.min(speed,3)*.05)*amp});
      lidA+=(lidT-lidA)*ease(md==='blink'?40:22);const lz=lidZ;
      eye.forEach((e,i)=>{const x=i?1:-1,fo=md==='focus';e.rotation.y+=((fo?x*.2:peek?.62:0)-e.rotation.y)*ease(12);e.rotation.x+=((peek?-.3:md==='sad'?.18:0)-e.rotation.x)*ease(12);const l=lid[i];l.rotation.x+=((lidA-peek*.25)-l.rotation.x)*ease(30);l.rotation.z+=(x*lz-l.rotation.z)*ease(20)});
      chk.forEach(m=>m.scale.set(.03+shy*.014,.022+shy*.009,.012+shy*.003));first=false}};
}};
