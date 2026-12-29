/* เร็กซ์แขนสั้น ไดโนเสาร์ใจร้อน คำรามทุกลูก แขนสั้นแต่ใจสู้ */
export default {
id:'rex', name:'เร็กซ์แขนสั้น', title:'ไดโนเสาร์คำรามไม่พัก',
quote:{hi:'โฮก! แขนสั้นแต่ใจถึงนะ',win:'โฮก! ใครว่าแขนสั้นตีไม่ถึง',lose:'เอื้อมไม่ถึง แขนมันสั้นอะ'},
stats:{power:5,speed:4,reach:1,spin:2,control:3}, style:{smash:4,drive:2,top:1},
/* คำรามลาวา: ลอยข้ามเน็ตสูง ทิ้งดิ่งเหมือนลูกปืนใหญ่ แตะโต๊ะแล้วระเบิดพุ่งขึ้นพร้อมท็อปสปินจัด
   ตบสวนตอนลูกกำลังขึ้นได้ ช้าแล้วลอยข้ามหัว */
super:{name:'คำรามลาวา',text:'ลูกไฟทิ้งดิ่งลงโต๊ะ แล้วระเบิดพุ่งขึ้นฟ้า ช้านิดเดียวลอยข้ามหัว',color:'#ff5a1f',v:1.25,spin:.7,bite:.3,
  /* d = ระยะเลยเน็ต ก่อนถึงเน็ตลูกลอย เลยแล้วโดนกดลง แรงคูณความเร็วยกกำลังสองจึงได้รูปโค้งเดียวกันทุกความเร็ว */
  force(p,v,S){const d=-p.z*S.s,q=Math.min(v.z*v.z,150);return{x:0,y:d<.1?.08*q:d>.2&&d<1.33&&v.y<0?-2.4*q*Math.min(1,(d-.2)/.15):0,z:0}},
  bounce(b,side,S){b.v.y=5.3;b.v.z=-S.s*2.9;b.v.x*=.7;b.w.x=-S.s*420;b.w.y=b.w.z=0},
  /* คำรามตอนตี ไฟลุกตามลูก แตะโต๊ะแล้วตูม */
  hit(G,S){const n=G.snd;G.men?.[S.side]?.look?.roar?.(.9);n.tone(230,62,.65,.4,'sawtooth');n.tone(118,46,.7,.45,'square');n.noise(1100,.8,.7,.6,'bandpass',0,.05,190);let dn=0;
    const f=()=>{const b=G.ball,p=b.p;if(G.phase!=='rally'||G.last!==S.side)return;if(b.v.y<-1)dn=1;if(!(dn&&b.v.y>1&&p.z*S.s<0)){G.burst(p,1);G.later(.04,f);return}
      const q={x:p.x,y:.8,z:p.z};G.shake(3);G.burst(q,3);for(const x of[-.12,0,.12])G.dust({x:q.x+x,y:q.y,z:q.z});G.later(.06,()=>G.burst({x:q.x,y:q.y+.3,z:q.z-S.s*.1},3));G.splat(S.to,{color:'#ff5a1f',n:4,size:.5,sec:1});
      n.tone(150,28,.55,.9);n.noise(520,.5,.6,.85,'lowpass',0,0,70);n.noise(2400,.7,.14,.4)};G.later(.03,f)}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,clamp,INKF,calm}=K,amp=calm?.3:1,o={cast:true,ink:true},V=THREE.Vector3,PI=Math.PI;
  const OR=0xff8b25,DK=0xd2451b,CR=0xffe7b8,TL=0x10a39c,WH=0xfffaf0,NK=0x1b2233,MT=0x8c1f3a,TG=0xff7f96;
  /* รวมหลายสีเป็นชิ้นเดียว ประหยัดการวาด */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=()=>toon(0xffffff,{vertexColors:true}),fc=q=>flat(0xffffff,{vertexColors:true,...q});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const cone=(r,h,x,y,z,rx=0,rz=0,n=8,sx=1,sz=1)=>new THREE.ConeGeometry(r,h,n).translate(0,h*.42,0).scale(sx,1,sz).rotateX(rx).rotateZ(rz).translate(x,y,z);
  const box=(w,h,d,r,x,y,z,n=4)=>rbox(w,h,d,r,n).translate(x,y,z);
  /* ฟันกับเล็บปลายมน เส้นขอบจึงเรียบ */
  const peg=(r,l,x,y,z,rx=0,rz=0,n=7)=>lathe([[r*.9,-r*.1],[r,l*.2],[r*.7,l*.62],[r*.32,l*.92],[0,l]],n).rotateX(rx).rotateZ(rz).translate(x,y,z);
  /* ลายสามเหลี่ยมแปะข้าง */
  const wedge=(w,h,s,x,y,z)=>{const q=new THREE.Shape();q.moveTo(0,h/2);q.lineTo(w,h*.1);q.lineTo(0,-h/2);return new THREE.ExtrudeGeometry(q,{depth:.014,bevelEnabled:false}).translate(0,0,-.007).rotateY(PI/2).translate(x*s,y,z)};
  const last=(g,m)=>{const a=g.parent?.children||[];for(let i=a.length;i--;)if(a[i].material===m)return a[i]};
  const foreM=toon(OR),spk=toon(TL),cold=new THREE.Color(TL),hot=new THREE.Color(0xffc21a),hot2=new THREE.Color(0xfff3a8),mix=new THREE.Color;
  let N,jaw,tongue,brow=[],pup=[],lids=[],arcs,wave,flame,tears,body,tail=[],hands=[],toes=[],mood='normal',jo=.12,ro=0,big=0,pout=0,lz=0,lx=.95,heat=0,jig=0,jv=0,pvx=0;const wag=[0,0,0,0];
  const _y=new V,_z=new V,_x=new V,_m=new THREE.Matrix4,_e=new THREE.Quaternion,_ax=new V(0,0,1);
  const EY=[[-1,.08],[1,.067]],ex=s=>s*.093,ey=.158,ez=-.108;
  const P=[.72,-.12,-.42,-.7],Y=[-.36,-.34,-.28,-.05];
  return{shoulder:.15,shoulderY:.335,neck:.59,
    limbs:{arm:{c:OR,r:[.036,.031]},fore:{c:OR,m:foreM,r:[.031,.027]},leg:{c:OR,r:[.148,.084]},shin:{c:OR,r:[.058,.043]},hand:{c:OR}},

    /* ไม้โดนเจ้าของงับแหว่งไปคำหนึ่ง */
    racket:{build(g){const S=(R,k)=>{const s=new THREE.Shape();for(let i=0;i<=64;i++){const a=i/64*PI*2,d=Math.abs(a-.95),r=d<.42?R-k*(.62+.38*Math.abs(Math.cos(d*11.2))):R;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r*1.05)}return s},ex=(s,t,z)=>new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).translate(0,.158,z-t/2);
      add(g,ex(S(.087,.034),.016,0),toon(CR),{cast:true,ink:INKF});add(g,paint([[ex(S(.08,.034),.006,.0095),TL],[ex(S(.08,.034),.006,-.0095),0x262b38]]),vc())}},

    torso(g){
      const pts=new THREE.SplineCurve([[0,-.27],[.12,-.258],[.204,-.195],[.254,-.085],[.264,.03],[.244,.14],[.212,.24],[.178,.33],[.152,.42],[.138,.51],[.118,.575],[0,.6]].map(a=>new THREE.Vector2(...a))).getSpacedPoints(18).map(q=>[Math.max(0,q.x),q.y]);
      const T=cvs(1024,512,(c,w,h)=>{c.fillStyle='#ff8b25';c.fillRect(0,0,w,h);
        /* ลายหลังสีเข้ม */
        c.fillStyle='#d2451b';for(const [y,l,t] of[[.31,150,42],[.47,185,48],[.64,165,46]])for(const X of[0,w])for(const s of[-1,1]){c.beginPath();c.moveTo(X,h*y-t*.6);c.quadraticCurveTo(X+s*l*.6,h*y-t*.35,X+s*l,h*y+t*.75);c.quadraticCurveTo(X+s*l*.5,h*y+t*.55,X,h*y+t*.6);c.fill()}
        /* พุงครีมลายขวาง */
        c.save();c.beginPath();c.moveTo(w/2,h*1.0);c.bezierCurveTo(w*.29,h*.99,w*.3,h*.5,w*.375,h*.34);c.bezierCurveTo(w*.41,h*.2,w*.41,h*.1,w*.41,0);c.lineTo(w*.59,0);c.bezierCurveTo(w*.59,h*.1,w*.59,h*.2,w*.625,h*.34);c.bezierCurveTo(w*.7,h*.5,w*.71,h*.99,w/2,h);c.closePath();c.fillStyle='#ffe7b8';c.fill();c.lineWidth=13;c.strokeStyle='#1b2233';c.stroke();c.clip();
        c.strokeStyle='#f0a95c';c.lineWidth=15;for(let i=0;i<6;i++){const y=h*(.2+i*.135);c.beginPath();c.moveTo(w*.28,y-14);c.quadraticCurveTo(w/2,y+22,w*.72,y-14);c.stroke()}
        c.restore()});
      body=add(g,lathe(pts,24).scale(1,1,.92),toon(0xffffff,{map:T}),o);
      /* หนามหลัง */
      const fin=(r,h,x,y,z,rx)=>cone(r,h,x,y,z,rx,0,6,.72,1.1);
      add(g,merge([fin(.058,.115,0,.45,.122,1.1),fin(.068,.14,0,.315,.162,1.2),fin(.07,.145,0,.165,.212,1.3)]),spk,{cast:true,ink:INKF});
      /* หางอ้วน 4 ข้อ ลายปล้อง */
      let p=g;const L=[.13,.13,.12,.13],R=[.175,.138,.102,.067,.02];
      L.forEach((l,i)=>{const j=new THREE.Group();j.position.set(0,i?0:-.045,i?L[i-1]:.085);j.rotation.set(P[i],Y[i],0);p.add(j);tail.push(j);p=j;const a=R[i],b=R[i+1],m=a+(b-a)*.55,q=[];
        q.push([lathe([[0,-a*.8],[a*.75,-a*.55],[a,0],[m,l*.55]],16).rotateX(PI/2),OR],[lathe(i<3?[[m,l*.55],[b,l],[b*.7,l+b*.6],[0,l+b*.85]]:[[m,l*.55],[b*1.5,l*.86],[b*.7,l+b*.5],[0,l+b*.7]],16).rotateX(PI/2),DK]);
        add(j,paint(q),vc(),o);if(i<3)add(j,fin(.056-i*.008,.12-i*.022,0,m*.86,l*.5,.3),spk,{cast:true,ink:INKF})})},

    head(h){
      N=new THREE.Group();h.add(N);
      /* กะโหลกเหลี่ยม จมูกเหลี่ยม แก้ม */
      const g=[[box(.36,.33,.29,.1,0,.11,.07,5),OR],[rbox(.296,.15,.33,.06,5).rotateX(-.1).translate(0,.026,-.16),OR],[box(.25,.03,.3,.012,0,-.047,-.15),MT]];
      for(const s of[-1,1]){g.push([ball(.075,s*.128,-.02,.035,1,1,1.1),OR],[ball(.034,s*.08,.074,-.288,1.1,.85,1,9),OR],[ball(.016,s*.08,.08,-.317,1.2,.95,.6,6),NK],[ball(.08,s*.09,.14,-.045,1,1,1,10),OR]);
      }
      add(N,paint(g),vc(),o);
      /* ลายบนหัวและข้างแก้ม */
      const lay=(w,l,x,z,s)=>{const q=new THREE.Shape();q.moveTo(0,l/2);q.quadraticCurveTo(w*.6,l*.4,w,-l*.1);q.quadraticCurveTo(w*.5,-l*.42,0,-l/2);return new THREE.ExtrudeGeometry(q,{depth:.03,bevelEnabled:false,curveSegments:4}).rotateX(-PI/2).rotateY(s<0?PI:0).rotateZ(-s*.16).translate(s*x,.256,z)},st=[];
      for(const s of[-1,1])st.push(wedge(.12,.06,s,.1735,.04,.165),wedge(.09,.045,s,.1735,-.012,.155),lay(.115,.055,.012,.055,s),lay(.105,.052,.012,.145,s));
      add(N,merge(st),toon(DK,{side:THREE.DoubleSide}));
      /* ผ้าคาดหน้าผาก วงรีเหลี่ยมมน ผิวเรียบ */
      const ring=(a,b,l)=>{const q=lathe(l,36),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),c=Math.abs(x/r),e=Math.abs(z/r),f=Math.pow(c**4.2+e**4.2,-1/4.2);p.setX(i,x*f*a);p.setZ(i,z*f*b)}q.computeVertexNormals();return q};
      add(N,paint([[ring(.186,.153,[[.88,-.03],[1,-.031],[1.055,-.018],[1.055,.018],[1,.031],[.88,.03]]),WH],[ring(.186,.153,[[1.04,-.0095],[1.072,-.008],[1.072,.008],[1.04,.0095]]),TL]]),vc(),{...o,at:[0,.165,.07],rot:[.27,0,0]});
      /* หนามหัว */
      const fin=(r,h,y,z,rx)=>cone(r,h,0,y,z,rx,0,6,.72,1.1);
      add(N,merge([fin(.048,.085,.262,.01,-.1),fin(.056,.105,.255,.115,.4),fin(.056,.11,.03,.205,1.3)]),spk,{cast:true,ink:INKF});
      /* ฟันบน */
      const up=[];for(const s of[-1,1])up.push(peg(.021,.05,s*.042,-.052,-.295,PI,0,7),peg(.024,.058,s*.108,-.05,-.285,PI,0,7),peg(.02,.044,s*.128,-.042,-.19,PI,0,7));
      add(N,merge(up),toon(WH),{ink:INKF});
      /* ขากรรไกรล่างยื่นกว่าบน ฟันล่างโผล่ */
      jaw=new THREE.Group();jaw.position.set(0,-.05,.04);N.add(jaw);
      const low=[[box(.35,.105,.41,.048,0,-.052,-.205,5),CR],[box(.285,.02,.33,.009,0,-.001,-.19),MT]];
      for(const [x,z,r,l] of[[-.118,-.376,.03,.085],[.112,-.374,.036,.115],[-.042,-.386,.022,.044],[.03,-.386,.022,.044],[-.15,-.235,.022,.048],[.15,-.235,.022,.048]])low.push([peg(r,l,x,-.012,z,0,x*-.5),WH]);
      add(jaw,paint(low),vc(),o);
      tongue=new THREE.Group();tongue.position.set(0,.012,-.09);jaw.add(tongue);add(tongue,merge([box(.15,.035,.2,.017,0,0,-.1),ball(.075,0,0,-.2,1,.24,.9)]),toon(TG),{ink:INKF});
      /* ตาโปนไม่เท่ากัน */
      add(N,merge(EY.map(([s,r])=>ball(r,ex(s),ey,ez,1,1,.92,14))),toon(WH),{ink:true});
      const shut=[];for(const [s,r] of EY){
        pup.push(add(N,paint([[ball(.026,0,0,0,.95,1.15,.5,14),NK],[ball(.0095,-.009,.012,-.0095,1,1,.6,8),0xffffff]]),fc(),{at:[ex(s),ey,ez-r*.86]}));
        const l=new THREE.Group();l.position.set(ex(s),ey,ez);l.rotation.order='ZXY';N.add(l);add(l,paint([[new THREE.SphereGeometry(r*1.06,14,5,0,PI*2,0,PI/2).scale(1,1,.95),OR],[new THREE.TorusGeometry(r*1.02,.006,4,16).rotateX(PI/2),NK]]),vc());lids.push({s,l});
        shut.push(new THREE.TorusGeometry(r*.52,.0085,4,10,PI).translate(ex(s),ey-.012,ez-r*1.1));
        brow.push({s,m:add(N,rbox(.115,.036,.05,.017,3),toon(DK),{at:[ex(s),.24,ez-.034],ink:INKF})})}
      arcs=add(N,merge(shut),flat(NK));
      /* น้ำตาก้อนโต */
      tears=add(N,merge([-1,1].map(s=>lathe([[0,-.036],[.021,-.029],[.028,-.01],[.018,.014],[0,.05]],8).scale(1.25,1.25,1.25).translate(s*.188,0,0))),toon(0x7fd4ff,{emissive:0x1c4a66}),{at:[0,.06,-.24],ink:INKF});
      /* คลื่นเสียงคำราม */
      const ar=[];for(const s of[0,PI])for(const [r,a] of[[.25,.5],[.32,.62]])ar.push(new THREE.TorusGeometry(r,.0115,4,9,a*2).rotateZ(s-a));
      wave=add(N,merge(ar),flat(0xfff3c4),{at:[0,-.03,-.2],sc:.001,ink:INKF});
      /* ไฟในปาก: คุกรุ่นตอนเกจเต็ม พุ่งแรงตอนปล่อยท่าไม้ตาย */
      const fire=(r,l,c0,c1,...d)=>{const q=new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),new V(...d).normalize()),f=(c,a)=>[lathe(a.map(k=>[k[0]*r,k[1]*l]),7).applyQuaternion(q),c];return[f(c0,[[0,-.05],[.75,.06],[1,.25],[.9,.45]]),f(c1,[[.9,.45],[.58,.68],[.25,.88],[0,1]])]},fl=fire(.07,.33,0xffc83a,0xfff0a0,0,.1,-1);
      for(let i=0;i<5;i++){const a=PI/2+i*PI*.4;fl.push(...fire(.056,.28,0xffb52e,0xff4216,Math.cos(a)*.7,Math.sin(a)*.6+.12,-1))}
      flame=add(N,paint(fl),fc(),{at:[0,-.075,-.25],sc:.001,ink:INKF});},

    hand(g,side){const s=side==='R'?1:-1,fa=last(g,foreM);
      /* มือจิ๋วสองนิ้ว ปลอกข้อมือใหญ่กว่าแขน */
      const q=[[ball(.037,0,.008,0,1,1.05,.95,12),OR]];for(const k of[-1,1])q.push([new THREE.CapsuleGeometry(.0145,.03,3,8).rotateZ(-k*.35).translate(k*.022,.046,-.006),OR],[peg(.0125,.032,k*.032,.064,-.006,0,-k*.35,6),CR]);
      add(g,paint(q),vc(),o);
      if(fa){hands.push({g,fa,s});add(fa,paint([[lathe([[.02,-.03],[.046,-.026],[.052,0],[.046,.026],[.02,.03]],14).translate(0,.07,0),WH],[lathe([[.05,-.009],[.0545,-.007],[.0545,.007],[.05,.009]],14).translate(0,.07,0),TL]]),vc(),{cast:true,ink:INKF})}},

    foot(g,side){const f=new THREE.Group();f.position.z=.05;g.add(f);if(side==='L')toes.push(f);
      const a=[[ball(.078,0,.062,-.02,1.05,.95,1.2,12),OR]];for(const x of[-1,0,1])a.push([ball(.05,x*.062,.043,-.135-(x?0:.03),.95,.86,1.5,8),OR],[peg(.027,.066,x*.066,.034,-.178-(x?0:.032),-1.68,0,7),CR]);
      add(f,paint(a),vc(),o)},

    mood(f){mood=f;const sh=f==='happy'||f==='blink';arcs.visible=sh;arcs.scale.y=f==='happy'?1:-.55;arcs.position.y=f==='happy'?0:ey*1.55;
      pup.forEach((p,i)=>{p.visible=!sh;p.scale.setScalar(f==='focus'?.72:f==='sad'?1.35:1)});
      lx=sh?-1.5:f==='focus'?.62:f==='sad'?.55:1.05;lz=f==='focus'?.42:f==='sad'?-.45:0;for(const l of lids){l.l.rotation.x=lx;l.l.rotation.z=sh?0:l.s*lz}
      jo=f==='happy'?.5:f==='sad'?0:f==='focus'?.4:.13;pout=f==='sad'?1:0;tears.visible=f==='sad';
      for(const b of brow){b.m.rotation.z=b.s*(f==='focus'?.42:f==='sad'?-.5:f==='happy'?-.12:.08);b.m.position.y=f==='focus'?.212:f==='happy'?.25:f==='sad'?.236:.24}
      jaw.rotation.x=-jo},

    roar(s=1){big=s},
    tick({t,dt,vx,speed,act,yaw,power}){
      const e=k=>1-Math.exp(-dt*k),win=act==='win',lose=act==='lose',full=power>=1;big=Math.max(0,big-dt);
      /* คำราม: ยืนรอก็คำราม ตีก็คำราม ชนะยิ่งคำราม */
      const c=t%5,idle=act==='ready'&&c<1&&speed<.6?Math.sin(Math.min(1,c*1.15)*PI):0,want=big>0?1.25:win?.75+.3*Math.sin(t*8):lose?0:act==='swing'?.75:Math.max(idle,0);ro+=(want-ro)*e(16);
      const o=clamp(jo+(full&&!lose?.16:0)+ro*(mood==='focus'?.3:mood==='happy'?.22:.5),0,.72);jaw.rotation.x+=(-o-jaw.rotation.x)*e(24);
      jaw.position.set(0,-.05+pout*(.012+Math.sin(t*13)*.004),.04-pout*.016);
      N.rotation.set(ro*.09+(lose?-.1:0),0,(ro*Math.sin(t*41)*.03+Math.sin(t*5.2)*.025)*amp);N.position.y=Math.abs(Math.sin(t*5.2))*.008;
      tongue.rotation.x=ro*.28+Math.sin(t*(win?21:9))*.09*(.4+ro);tongue.scale.z=1+ro*.35;
      const u=(t*2.6)%1,wv=ro>.45&&(act==='ready'||big>0)?.72+u*.42:.001;wave.scale.setScalar(wv);
      /* ลูกตาอยู่ไม่สุข */
      const lk=Math.sin(t*1.9)+Math.sin(t*3.7);pup.forEach((p,i)=>{const s=EY[i][0],r=EY[i][1];p.position.x=ex(s)-s*.014+clamp(lk*.009,-.014,.014);p.position.y=ey+(mood==='sad'?-.012:ro*.012);p.position.z=ez-r*.84;p.scale.x=p.scale.y});
      if(mood==='sad'){const k=(t*.9)%1;const q=clamp(k*4,.01,1.15);tears.scale.set(q*(.86+k*.16),q,q);tears.position.set(0,.1-k*k*.34,-.15-Math.min(1,k*2)*.09)}
      /* หนามร้อนแดง ไฟในปาก ตอนเกจเต็ม */
      heat+=((full||big>0?1:0)-heat)*e(6);mix.copy(hot).lerp(hot2,.5+.5*Math.sin(t*9)*amp);spk.color.copy(cold).lerp(mix,heat);spk.emissive.copy(hot).multiplyScalar(heat*.35);
      const fl=big>0?Math.min(1,big*3):lose?0:heat*.5;flame.scale.set(fl*(1+.14*Math.sin(t*33))+.001,fl*(1+.14*Math.sin(t*27))+.001,fl*(1.05+.2*Math.sin(t*39))+.001);
      /* หางส่ายเหมือนหมาดีใจ พุงเด้งตามแรงวิ่ง */
      const w=win?13:lose?1.4:full?8:5.2,A=win?.3:lose?.05:.15;
      for(let i=0;i<4;i++){const src=i?wag[i-1]:clamp(-yaw*.5-vx*.16,-.7,.7);wag[i]+=(src-wag[i])*e(11-i*2);tail[i].rotation.y=Y[i]+wag[i]*(i?.45:.6)+Math.sin(t*w-i*.7)*A*(i?1:.6);tail[i].rotation.x+=((lose?(i?-.12:1.05):P[i]+(win&&i?-.12:0))-tail[i].rotation.x)*e(8)}
      jv+=((-jig*170)-jv*9+(vx-pvx)*1.6)*Math.min(dt,.033);jig=clamp(jig+jv*Math.min(dt,.033),-.09,.09);pvx=vx;body.scale.set(1+jig+Math.sin(t*5.2)*.008,1-jig*.5+ro*.02,1+Math.abs(jig)*.5);
      for(const f of toes)f.rotation.x=act==='ready'&&speed<.3?Math.max(0,Math.sin(t*10.4))*.22:0;
      /* มือจิ๋วหันตามแขน มือว่างกระพือตอนคำราม */
      for(const q of hands){_y.set(0,1,0).applyQuaternion(q.fa.quaternion);_z.set(q.s*.55,-.75,.35).addScaledVector(_y,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z);q.g.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));q.g.quaternion.multiply(_e.setFromAxisAngle(_ax,q.s*Math.sin(t*(win?24:17))*(.12+ro*.5)*(q.s<0||win?1:0)))}}};
}};
