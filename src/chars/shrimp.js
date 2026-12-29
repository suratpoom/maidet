/* เชฟกุ้ง กุ้งพ่อครัวหลงตัวเอง ใครเรียกว่ากับข้าวเป็นงอน */
export default {
id:'shrimp', name:'เชฟกุ้ง', title:'กุ้งตัวใหญ่ใจน้อย',
quote:{hi:'เรียกเชฟ อย่าเรียกกับข้าว',win:'แพ้รสมือเชฟไปอีกราย',lose:'งอนแล้ว วันนี้เชฟปิดครัว'},
stats:{power:3,speed:4,reach:2,spin:5,control:2}, style:{top:4,chop:2,smash:1.5,drop:1},
/* ผัดไฟแดง: เหมือนกระดกกระทะ ลูกติดไฟลอยข้ามเน็ตสูง แล้วหักหัวมุดลงโต๊ะ เด้งพรวดใส่คนรับ
   d = ระยะเลยเน็ต แรงคูณความเร็วยกกำลังสอง ตีเบาหรือแรงก็โค้งเป็นรูปเดียวกัน เด้งแล้วไม่กดซ้ำ ลูกจึงยังรับได้ */
super:{name:'ผัดไฟแดง',text:'ลูกติดไฟลอยข้ามเน็ตแล้วมุดลง ซอสพริกกระเด็นเปื้อนจอ',color:'#ffa01f',v:1.18,spin:1.4,bite:.26,
  force(p,v,S){const d=-p.z*S.s,q=v.x*v.x+v.z*v.z,c=x=>x<0?0:x>1?1:x;return{x:0,y:d<0?.17*q:d>1.4?0:-(6+(1.3+5*Math.max(0,d-.7))*q)*c((d-.12)/.12)*(v.y<0?1:c((.6-d)/.15)),z:0}},
  bounce(b,side,S){b.v.y=Math.min(b.v.y,3.4);b.v.z=-S.s*Math.min(9.5,Math.max(6,Math.abs(b.v.z)))},
  /* เสียงน้ำมันฉ่า ไฟแลบตามลูกจนกว่าคนรับจะตีโต้ */
  hit(G,S){G.snd.noise(5200,.7,.75,.4,'highpass');G.snd.noise(420,.6,.4,.6,'lowpass');G.snd.tone(140,520,.28,.3,'sawtooth');
    if(G.human(S.to))G.splat(S.to,{color:'#ff7a1a',n:4,size:.4,sec:1.7});
    for(let i=1;i<9;i++)G.later(i*.055,()=>{if(G.phase==='rally'&&G.last===S.side)G.burst(G.ball.p,i<2?2:1)})},
  foe:{splat:{color:'#e0241c',n:6,size:.8,sec:2}}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,clamp,lerp,INKF,calm}=K,o={cast:true,ink:true},V=THREE.Vector3,PI=Math.PI,amp=calm?.35:1;
  const org=0xff6f2c,red=0xdb3316,pale=0xffc79a,white=0xffffff,shade=0xdfe6f2,crim=0xc8102e,navy=0x26335a,ink=0x1b2233,gold=0xffbf2b;
  /* รวมหลายสีเป็นชิ้นเดียว สีเป็นฟังก์ชันของตำแหน่งได้ */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color(),P=g.attributes.position;let k=0;for(const [e,h] of l){const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++,k++){q.set(typeof h==='function'?h(P.getX(k),P.getY(k),P.getZ(k)):h);c.push(q.r,q.g,q.b)}}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=toon(0xffffff,{vertexColors:true}),skin=toon(0xffffff,{vertexColors:true}),fvc=flat(0xffffff,{vertexColors:true});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const horn=(pts,r0,r1,n=8,m=6,pw=1)=>{const c=new THREE.CatmullRomCurve3(pts.map(a=>new V(...a))),g=new THREE.TubeGeometry(c,n,1,m),p=g.attributes.position,q=new V;for(let i=0;i<=n;i++){const t=i/n,r=lerp(r0,r1,Math.pow(t,pw));c.getPointAt(t,q);for(let j=0;j<=m;j++){const k=i*(m+1)+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}return g};
  /* ปล้องกุ้งบนแขนขา */
  const band=cvs(8,512,c=>{c.fillStyle='#ff6f2c';c.fillRect(0,0,8,512);c.fillStyle='#db3316';for(const v of[.425,.49,.555])c.fillRect(0,512*(1-v)-7,8,13)});
  const armM=toon(white),foreM=toon(white,{map:band}),legM=toon(white,{map:band}),shinM=toon(white,{map:band}),hot=[skin,foreM,legM,shinM];
  const last=(g,m)=>{const a=g.parent?.children||[];for(let i=a.length;i--;)if(a[i].material===m)return a[i]};
  const J=[[.16,-.075],[.166,-.05],[.143,.02],[.134,.1],[.142,.2],[.156,.3],[.152,.36],[.122,.412],[.088,.44]],SX=1.1,SZ=.88;
  const RY=y=>{for(let i=1;i<J.length;i++)if(J[i][1]>=y){const a=J[i-1],b=J[i];return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return .088},on=(ph,y,e)=>new V(Math.sin(ph)*(RY(y)+e)*SX,y,Math.cos(ph)*(RY(y)+e)*SZ);
  let top,hat,puff,must=[],eyes=[],brows=[],mc,mt,knot,tail=[],fan=[],ants=[],hands=[],egg,fire,steam=[],tears=[],blush,md='normal',lid=.4,tilt=0,heat=0,first=true,lp=0,raise=0,open=1,sulk=0;
  const sp=()=>({x:0,v:0}),pull=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sH=sp(),sHx=sp(),sHy=sp(),sK=sp(),sE=sp(),wag=[sp(),sp(),sp(),sp(),sp()];let lx=0;
  const mouth=f=>{const c=mc.getContext('2d');c.clearRect(0,0,256,128);c.lineCap=c.lineJoin='round';c.strokeStyle='#1b2233';c.lineWidth=14;c.beginPath();
    if(f==='happy'){c.moveTo(48,30);c.quadraticCurveTo(128,52,208,30);c.quadraticCurveTo(200,116,128,118);c.quadraticCurveTo(56,116,48,30);c.closePath();c.fillStyle='#8c1f2e';c.fill();c.save();c.clip();c.fillStyle='#ff8f86';c.beginPath();c.ellipse(128,116,44,28,0,0,7);c.fill();c.restore();c.stroke()}
    else if(f==='sad'){c.moveTo(82,86);c.quadraticCurveTo(100,44,128,58);c.quadraticCurveTo(156,44,174,86);c.stroke()}
    else if(f==='focus'){c.moveTo(72,40);c.lineTo(184,40);c.lineTo(174,84);c.lineTo(82,84);c.closePath();c.fillStyle='#ffffff';c.fill();c.stroke();c.lineWidth=7;c.beginPath();for(const x of[108,148]){c.moveTo(x,42);c.lineTo(x,82)}c.moveTo(80,62);c.lineTo(176,62);c.stroke()}
    else{c.moveTo(84,62);c.quadraticCurveTo(130,88,182,40);c.stroke()}
    mt.needsUpdate=true};
  /* หนวดยาวเด้งได้: จุดเรียงกัน ปลายตามหลังโคน */
  const N=13,M=5,feeler=s=>{const cv=new THREE.CatmullRomCurve3([[.112,-.05,-.075],[.18,-.065,-.165],[.258,-.005,-.195],[.312,.13,-.12],[.322,.28,.03],[.305,.385,.18],[.268,.4,.325]].map(a=>new V(a[0]*s,a[1],a[2]))),sv=new THREE.CatmullRomCurve3([[.112,-.05,-.075],[.17,-.01,-.155],[.232,.0,-.18],[.278,-.06,-.165],[.298,-.15,-.12],[.3,-.24,-.07],[.32,-.3,-.03]].map(a=>new V(a[0]*s,a[1],a[2]))),rest=[],sad=[],d=[],v=[],w=[],cur=[];
    for(let i=0;i<N;i++){rest.push(cv.getPointAt(i/(N-1)));sad.push(sv.getPointAt(i/(N-1)).sub(rest[i]));d.push(new V);v.push(new V);w.push(new V);cur.push(new V)}
    const g=new THREE.BufferGeometry(),ix=[];for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*M*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(N*M*2),2));
    for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}g.setIndex(ix);const a={s,rest,sad,d,v,w,cur,g};shape(a);const m=add(top,g,toon(red),o);m.frustumCulled=m.children[0].frustumCulled=false;a.m=m;return a};
  const T=new V,U=new V,W=new V,Q=new THREE.Quaternion,Z=new V;
  function shape(a){const P=a.g.attributes.position,Nn=a.g.attributes.normal;for(let i=0;i<N;i++)a.cur[i].copy(a.rest[i]).add(a.d[i]);U.set(0,1,0);for(let i=0;i<N;i++){T.subVectors(a.cur[Math.min(N-1,i+1)],a.cur[Math.max(0,i-1)]).normalize();U.addScaledVector(T,-U.dot(T)).normalize();W.crossVectors(T,U);const u=i/(N-1),r=i===N-1?.003:lerp(.0175,.0085,u);
      for(let j=0;j<M;j++){const f=j/M*2*PI,x=U.x*Math.cos(f)+W.x*Math.sin(f),y=U.y*Math.cos(f)+W.y*Math.sin(f),z=U.z*Math.cos(f)+W.z*Math.sin(f),k=i*M+j;P.setXYZ(k,a.cur[i].x+x*r,a.cur[i].y+y*r,a.cur[i].z+z*r);Nn.setXYZ(k,x,y,z)}}P.needsUpdate=Nn.needsUpdate=true}
  return{shoulder:.18,shoulderY:.375,neck:.62,
    limbs:{arm:{c:white,m:armM,r:[.07,.062]},fore:{c:org,m:foreM,r:[.044,.04]},leg:{c:org,m:legM,r:[.062,.05]},shin:{c:org,m:shinM,r:[.05,.036]},hand:{c:org}},

    torso(g){
      const wrap=(w,y0,y1,e,n=10)=>{const q=lathe([0,1,2,3,4].map(i=>[1,lerp(y0,y1,i/4)]),n),a=q.attributes.position,uv=q.attributes.uv,nn=q.attributes.normal;for(let i=0;i<a.count;i++){const y=a.getY(i),ph=(uv.getX(i)-.5)*w,p=on(ph,y,e);a.setXYZ(i,p.x,p.y,p.z);nn.setXYZ(i,Math.sin(ph),0,Math.cos(ph));uv.setY(i,(y-y0)/(y1-y0))}return q};
      /* เสื้อเชฟสองแถวกระดุม ขลิบแดง */
      const edge=[[.42,.405],[.5,.36],[.56,.28],[.6,.18],[.62,.08],[.58,-.0],[.55,-.066]].map(([a,y])=>on(PI-a,y,.002)),bt=[];
      for(const y of[.325,.225,.125])for(const s of[-1,1]){const p=on(PI+s*.36,y,.004);bt.push([ball(.0215,0,0,0,1,1,.55,7).rotateY(s*.36).translate(p.x,p.y,p.z),gold])}
      add(g,paint([[lathe([[0,-.08],...J,[.07,.46],[0,.465]],20).scale(SX,1,SZ),white],[lathe([[.15,-.092],[.172,-.09],[.177,-.074],[.17,-.056],[.15,-.05]],24).scale(SX,1,SZ),crim],
        [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge),12,.0085,4),crim],...bt]),vc,o);
      const tx=cvs(512,360,c=>{c.clearRect(0,0,512,360);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#c8102e';c.font='800 138px Kanit, Tahoma';c.fillText('ไม่ใช่',256,150);c.font='800 128px Kanit, Tahoma';c.fillText('วัตถุดิบ',256,300)});
      add(g,wrap(2.1,.095,.365,.004),toon(white,{map:tx,transparent:true}));
      /* คอ กับผ้าพันคอแดงผูกปม */
      add(g,paint([[lathe([[0,.4],[.064,.4],[.07,.47],[.062,.49],[.07,.515],[.06,.56],[0,.565]],14),org]]),skin,o);
      add(g,paint([[new THREE.TorusGeometry(.088,.034,7,18).rotateX(PI/2).scale(1.12,1,1).rotateX(-.16).translate(0,.452,-.006),crim],[ball(.036,0,.425,-.118,1.1,1,.8,10),crim]]),vc,o);
      knot=new THREE.Group();knot.position.set(0,.42,-.138);g.add(knot);
      const fl=s=>{const q=rbox(.07,.155,.022,.01,2),a=q.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),k=.5+.68*(.0775-y)/.155;a.setX(i,a.getX(i)*k)}return q.translate(0,-.078,0).rotateZ(s*.5)};
      add(knot,paint([[fl(1),crim],[fl(-1).translate(0,0,.006),0xa30b25]]),vc,o);
      /* หางกุ้ง 5 ปล้อง ปลายเป็นพัด */
      let p=g;const Ls=[.092,.086,.078,.07,.06],R=[.122,.112,.098,.082,.066,.05];
      Ls.forEach((l,i)=>{const j=new THREE.Group();j.position.set(0,i?0:-.035,i?Ls[i-1]:.075);p.add(j);tail.push(j);p=j;const a=R[i],b=R[i+1],q=[];
        q.push([lathe([[0,-.03],[a*.7,-.026],[a*.97,.0],[a*1.03,l*.45],[a,l*.8],[0,l]],12).rotateX(PI/2).scale(1.08,.9,1),org],...(i<3?[[ball(1,0,-a*.42,l*.45,a*.82,a*.62,l*.62,7),pale]]:[]),[lathe([[a*.8,l*.6],[a*1.07,l*.66],[a*1.09,l*.95],[a*.96,l*1.08],[0,l*1.1]],12).rotateX(PI/2).scale(1.08,.9,1),red]);
        if(i<2)for(const s of[-1,1])q.push([horn([[s*a*.55,-a*.6,l*.4],[s*a*.8,-a*1.1,l*.5],[s*a*.7,-a*1.1-.045,l*.85]],.02,.009,4,5),pale]);
        add(j,paint(q),skin,o)});
      const blade=(w,l)=>[[ball(1,0,0,0,w,.013,l/2,10).translate(0,0,l*.5),org],[ball(1,0,0,0,w*.93,.0165,l*.27,8).translate(0,0,l*.74),red]];
      const f=new THREE.Group();f.position.set(0,0,Ls[4]);p.add(f);tail.push(f);
      add(f,paint(blade(.032,.18)),skin,o);for(const [s,k] of[[-1,1],[1,1],[-1,2],[1,2]]){const u=new THREE.Group();u.position.set(s*.012*k,-.004*k,0);f.add(u);add(u,paint(blade(k===1?.045:.05,k===1?.205:.2)),skin,o);fan.push({u,s,k})}
      pose(0,1,0)},

    head(h){top=new THREE.Group();h.add(top);
      const saw=[.205,.262].map((z,i)=>new THREE.ConeGeometry(.021-.003*i,.05,5).scale(.7,1,1).translate(0,.014,0).rotateX(.45).translate(0,.084+i*.014,-z));
      add(top,paint([[ball(1,0,0,.022,.157,.142,.172,18),org],...[[-.006,.027],[-.068,.025]].map(([y,h])=>[new THREE.LatheGeometry([0,1,2].map(i=>{const v=y+h*(i/2-.5);return new THREE.Vector2(.1605*Math.sqrt(1-(v/.145)**2),v)}),14,-1.5,3).scale(1,1,1.095).translate(0,0,.022),red]),[ball(1,0,-.07,-.092,.112,.082,.092,12),pale],
        [horn([[0,.05,-.11],[0,.06,-.2],[0,.078,-.28],[0,.112,-.35]],.036,.004,8,7,.85),red],...saw.map(q=>[q,red]),
        ...[-1,1].map(s=>[horn([[s*.06,.03,-.08],[s*.1,.055,-.15]],.045,.045,2,8),org])]),skin,o);
      /* ตาก้านกลมโต หนังตาครึ่งหนึ่งแบบคนหยิ่ง */
      const cap=paint([[new THREE.SphereGeometry(.0655,14,5,0,PI*2,0,PI/2),0xf0561c],[new THREE.TorusGeometry(.063,.006,5,18).rotateX(PI/2),ink]]),arc=new THREE.TorusGeometry(.034,.0085,5,12,PI);
      for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.1,.056,-.152);e.rotation.y=-s*.16;top.add(e);add(e,new THREE.SphereGeometry(.0605,14,10),toon(white),o);
        const pu=new THREE.Group();e.add(pu);add(pu,paint([[ball(.03,0,0,-.05,.86,1.15,.45,14),ink],[ball(.0105,-.01,.014,-.062,1,1,.6,8),white]]),fvc);
        const l=new THREE.Group();l.rotation.order='ZXY';e.add(l);add(l,cap,skin);const a=add(e,arc,flat(ink),{at:[0,-.012,-.062]});eyes.push({s,e,pu,l,a});
        const b=new THREE.Group();b.position.set(s*.102,.146,-.19);top.add(b);brows.push({s,b});add(b,horn([[-s*.052,-.01,0],[-s*.01,.006,-.004],[s*.05,-.002,.012]],.017,.007,6,6),flat(ink));
        /* หนวดจิ๋วปลายงอน */
        const m=new THREE.Group();m.position.set(s*.008,-.03,-.186);top.add(m);must.push({s,m});add(m,horn([[0,0,0],[s*.034,-.02,.0],[s*.07,-.017,.012],[s*.09,.01,.024],[s*.074,.026,.026]],.021,.006,10,7,1.2),flat(0x3a2233));
        ants.push(feeler(s));
        steam.push(add(top,merge([ball(.034,0,0,0,1,1,1,8),ball(.026,s*.034,.014,0,1,1,1,7)]),flat(white,{transparent:true,opacity:.9}),{sc:.001}));
        tears.push(add(top,lathe([[0,-.03],[.018,-.024],[.024,-.008],[.016,.012],[0,.042]],9),toon(0x7fd4ff,{emissive:0x1c4a66}),{sc:.001,ink:INKF}))}
      blush=add(top,merge([ball(.03,-.14,-.03,-.1,.7,.7,.7,9),ball(.03,.14,-.03,-.1,.7,.7,.7,9)]),flat(0xff9d9d));
      mc=document.createElement('canvas');mc.width=256;mc.height=128;mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;
      add(top,new THREE.SphereGeometry(1,14,7,PI*1.5-.76,1.52,PI/2-.16,1.02).scale(.1145,.0845,.0945).translate(0,-.07,-.092),flat(white,{map:mt,transparent:true}));
      /* หมวกเชฟทรงสูง: ขอบตั้ง กับพองเป็นลอนเหมือนซาลาเปา */
      hat=new THREE.Group();hat.position.set(0,.1,.02);top.add(hat);
      add(hat,paint([[lathe([[0,-.01],[.128,-.01],[.135,.0],[.136,.05],[.138,.092],[.126,.097],[0,.097]],24),white],[lathe([[.13,.006],[.1415,.007],[.1425,.034],[.13,.036]],24),crim]]),vc,o);
      puff=new THREE.Group();puff.position.y=.083;hat.add(puff);
      const q=lathe([[.112,-.004],[.132,.009],[.168,.037],[.184,.075],[.177,.114],[.146,.145],[.09,.162],[.036,.159],[0,.153]],40),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=Math.hypot(x,z),k=1+.085*Math.cos(Math.atan2(x,z)*8)*clamp(r/.12,0,1);a.setXYZ(i,x*k,y+(y>.09?.008*Math.cos(Math.atan2(x,z)*8):0),z*k)}
      q.computeVertexNormals();{const n=q.attributes.normal,m=a.count/41;for(let j=0;j<m;j++){const e=40*m+j;T.set(n.getX(j)+n.getX(e),n.getY(j)+n.getY(e),n.getZ(j)+n.getZ(e)).normalize();n.setXYZ(j,T.x,T.y,T.z);n.setXYZ(e,T.x,T.y,T.z)}}
      add(puff,q,toon(white),o);mouth('normal')},

    hand(g,side){const s=side==='R'?1:-1,fa=last(g,foreM),ua=last(g,armM);
      if(ua)add(ua,paint([[lathe([[.05,.045],[.072,.045],[.08,.06],[.08,.108],[.068,.122],[.04,.122]],16),white],[new THREE.TorusGeometry(.079,.0085,5,18).rotateX(PI/2).translate(0,.056,0),crim]]),vc,o);
      /* มือก้ามคีบ */
      const q=[[ball(.05,0,.005,0,1.1,1,1,12),org]];
      if(s>0)q.push([ball(.024,-.034,.012,-.034,1,1.5,1,8),org]);else q.push([horn([[.03,.02,0],[.052,.066,0],[.03,.112,0],[.004,.124,0]],.032,.007,6,7),red],[horn([[-.03,.02,0],[-.046,.055,0],[-.034,.085,0],[-.02,.096,0]],.026,.006,5,7),red]);
      add(g,paint(q),skin,o);hands.push({g,fa,s})},
    foot(g){add(g,paint([[rbox(.12,.1,.25,.048,3).translate(0,.066,-.045),navy],[rbox(.128,.032,.262,.014,2).translate(0,.025,-.045),white],[new THREE.TorusGeometry(.05,.012,5,14).rotateX(PI/2).scale(1.05,1,1.2).translate(0,.112,.012),navy]]),vc,o)},

    /* กระทะใบเล็ก มีไข่ดาว ก้นกระทะไหม้แดง */
    racket:{grip:0xd9792e,build(g){const pan=(l,n=24)=>lathe(l,n).rotateX(PI/2).translate(0,.158,0);
      add(g,paint([[pan([[0,-.018],[.07,-.018],[.096,.008],[.103,.01],[.103,.02],[.094,.019],[.068,-.007],[0,-.007]]),(x,y,z)=>z>-.012&&Math.hypot(x,y-.158)<.098?0x5a678f:0x2e3a5e],[rbox(.026,.05,.018,.007,2).translate(0,.057,.004),0x8f9dbd]]),vc,{cast:true,ink:INKF});
      add(g,paint([[pan([[0,-.021],[.046,-.021],[.046,-.017]],22),0xff8a2b],[pan([[0,-.0225],[.024,-.0225],[.024,-.017]],18),0xffd23f]]),fvc);
      egg=new THREE.Group();egg.position.set(0,.158,-.004);g.add(egg);const wh=lathe([[0,.0],[.058,.0],[.06,.006],[.045,.011],[0,.012]],22),a=wh.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),k=1+.13*Math.cos(Math.atan2(x,z)*3+.6);a.setX(i,x*k);a.setZ(i,z*k)}
      add(egg,paint([[wh.rotateX(PI/2),0xfffdf4],[ball(.026,.004,.006,.013,1,1,.55,12),0xffb81f]]),vc,{ink:INKF});
      fire=new THREE.Group();fire.position.set(0,.158,0);g.add(fire);const fl=[];for(let i=0;i<9;i++){const t=(i-4)*.5,k=1-.09*Math.abs(i-4)+(i%2?.18:0);for(const [r,h,c,z] of[[.036,.115,0xff6a1c,.5],[.021,.072,0xffd23f,1.05]])fl.push([new THREE.ConeGeometry(r,h*k,6).scale(1,1,z).translate(0,h*k*.5+.084,0).rotateZ(-t),c])}
      add(fire,paint(fl),fvc);fire.scale.setScalar(.001)}},

    mood(f){md=f;mouth(f);const shut=f==='happy'||f==='blink';for(const e of eyes){e.a.visible=shut;e.a.rotation.z=f==='happy'?0:PI;e.a.position.y=f==='happy'?-.014:.004;e.pu.visible=!shut;const k=f==='focus'?.8:f==='sad'?1.14:1;e.pu.scale.set(k,k,1)}
      blush.visible=f==='happy';lid=shut?-1.57:f==='focus'?.3:f==='sad'?.36:.26;tilt=f==='focus'?.42:f==='sad'?-.36:-.02;for(const e of eyes){e.l.rotation.x=lid;e.l.rotation.z=shut?0:e.s*tilt}
      for(const {s,b} of brows){b.rotation.z=s*({focus:.5,sad:-.48,happy:-.25,normal:s>0?.02:-.3,blink:s>0?.02:-.3}[f]);b.position.y=.142+({focus:-.018,sad:.006,happy:.03,normal:s>0?-.004:.026,blink:s>0?-.004:.026}[f])}
      for(const q of tears)q.visible=f==='sad'},

    tick({t,dt,vx,speed,act,yaw,power}){dt=Math.min(dt,.04);const ez=k=>first?1:1-Math.exp(-dt*k),win=act==='win',lose=act==='lose',full=power>=1&&!lose,ax=clamp((vx-lx)/Math.max(dt,.004),-30,30);lx=vx;
      if(lp>.98&&power<.5&&act==='swing'){sHy.v=1.6*amp;sE.v=9}lp=power;
      /* ยิ่งพลังเต็มตัวยิ่งแดงเหมือนกุ้งสุก */
      heat+=((lose?0:clamp((power-.35)/.65,0,1))-heat)*ez(5);for(const m of hot)m.color.setRGB(1,1-.27*heat,1-.32*heat);
      /* เชิดหน้า แพ้แล้วสะบัดหน้าหนี */
      sulk+=((lose?1:0)-sulk)*ez(5);top.rotation.set(.07+sulk*.62+(win?.12:0),sulk*.62,(win?Math.sin(t*7)*.1*amp:Math.sin(t*1.7)*.025)+sulk*.1);
      /* หมวกโยกตามแรง พลังเต็มแล้วเต้นเหมือนฝาหม้อเดือด */
      const rat=full?Math.abs(Math.sin(t*21))*.02*amp:0;pull(sH,-ax*.01*amp-vx*.05,130,8,dt);pull(sHx,speed*.03+(win?Math.sin(t*14)*.1*amp:0),110,9,dt);pull(sHy,win?.012:0,240,11,dt);
      hat.position.y=.095+rat+Math.max(-.004,sHy.x);hat.rotation.set(.05+sHx.x*.4,0,-.07+clamp(sH.x,-.4,.4)*.35+(full?Math.sin(t*34)*.03*amp:0));puff.rotation.set(sHx.x+sulk*.18,0,-.05+clamp(sH.x,-.5,.5)-sulk*.12);const sq=clamp(sHy.v*.05,-.12,.12)+(win?Math.sin(t*14)*.05*amp:Math.sin(t*2.3)*.012);puff.scale.set(1-sq*.6,1+sq,1-sq*.6);
      for(const {s,m} of must)m.rotation.z=s*((md==='focus'?-.3:md==='happy'?.26:md==='sad'?-.42:.04)+(win?Math.sin(t*16)*.16*amp:t%4.2<.5?Math.sin(t*25)*.16*amp:0));
      for(const e of eyes){const f=md==='focus';e.pu.rotation.y+=((lose?-.42:0)-e.pu.rotation.y)*ez(10);e.pu.rotation.x+=((f||lose?0:-.2)-e.pu.rotation.x)*ez(10)}
      /* ผ้าพันคอ */
      pull(sK,clamp(-vx*.3-ax*.012,-.8,.8),110,7,dt);knot.rotation.set(.16+Math.min(speed,3)*.12+(win?.3+Math.sin(t*14)*.2*amp:0),0,sK.x+Math.sin(t*2.6)*.04);
      /* หาง: ชนะแล้วรำแพนเหมือนนกยูง แพ้แล้วหุบ */
      raise+=((win?1:lose?-1:full?.4:0)-raise)*ez(win?6:4);open+=((win?1.25:lose?.35:full?1.25:1-Math.min(speed,3)*.12)-open)*ez(7);
      for(let i=0;i<5;i++)pull(wag[i],i?wag[i-1].x*.9:clamp(-yaw*.3-vx*.12,-.5,.5),200-i*22,13-i*1.4,dt);pose(raise,open,t,win?9:full?7:2.2,lose?.25:win?1.6:1);
      /* หนวดยาว */
      top.updateWorldMatrix(true,false);top.getWorldQuaternion(Q);Q.invert();const sub=dt/2;
      for(const a of ants){for(let i=1;i<N;i++){const u=i/(N-1),k=Math.pow(u,1.4);T.copy(a.rest[i]).applyMatrix4(top.matrixWorld);if(!first){U.subVectors(T,a.w[i]);if(U.lengthSq()<.25)a.d[i].addScaledVector(U.applyQuaternion(Q),-k*.85*amp)}a.w[i].copy(T);
          Z.set(a.s*Math.sin(t*1.9+u*3+a.s)*.02*k+(win?a.s*Math.sin(t*13-u*4)*.05*k:0),Math.sin(t*2.4+u*2.6+a.s*.7)*.022*k+(full?Math.sin(t*30+i)*.008*k:0),0).addScaledVector(a.sad[i],sulk);
          for(let r=0;r<2;r++){const K1=150-60*u,C1=9-3*u;for(const c of['x','y','z']){a.v[i][c]+=((Z[c]-a.d[i][c])*K1-a.v[i][c]*C1)*sub;a.d[i][c]+=a.v[i][c]*sub}}a.d[i].clampLength(0,.03+.95*u)}shape(a)}
      /* ไอน้ำพ่นใต้หมวก ไฟลุกบนกระทะ น้ำตา */
      for(let i=0;i<2;i++){const s=i?1:-1,u=(t*1.25+i*.5)%1,q=steam[i];q.scale.setScalar(full?.5+u*1.4:.001);q.position.set(s*(.15+u*.13),.11+u*.09,.0);q.material.opacity=full?.92*(1-u):0;
        const e=(t*.8+i*.5)%1,d=tears[i];if(md==='sad'){d.scale.setScalar(clamp(e*5,.001,1.15));d.position.set(s*(.12+e*.03),.02-e*e*.15,-.17)}}
      const fk=full?1:0;fire.scale.x+=(fk-fire.scale.x)*ez(9);fire.scale.x=Math.max(.001,fire.scale.x);fire.scale.y=fire.scale.x*(1+Math.sin(t*23)*.1*amp);fire.scale.z=fire.scale.x;fire.rotation.z=Math.sin(t*17)*.07*amp;fire.visible=fire.scale.x>.02;
      pull(sE,act==='swing'?.2:0,320,9,dt);egg.scale.set(1+clamp(sE.x,-.3,.3)*.4,1-clamp(sE.x,-.3,.3)*.4,1+Math.abs(sE.x)*1.4);
      for(const q of hands)if(q.fa)q.g.quaternion.copy(q.fa.quaternion);first=false}};
  /* ท่าหาง: k 0 = ลากหลัง 1 = รำแพน */
  function pose(k,op,t,w=2.2,A=1){const D=[.72,-.18,-.44,-.6,-.5,-.18],Up=[-1.12,-.3,-.12,0,.04,.1],Dn=[.95,.2,.05,-.15,-.3,-.15];tail.forEach((j,i)=>{j.rotation.x=k<0?lerp(D[i],Dn[i],-k):lerp(D[i],Up[i],k)+Math.sin(t*w*.5-i*.7)*.035*A*amp;j.rotation.y=(wag[i]?.x||0)*(i?.6:.8)+Math.sin(t*w-i*.8)*.055*A*amp});
    const e=Math.max(0,k);tail[0].scale.setScalar(1+.1*e+.25*e*e);tail[5].scale.setScalar(1+.3*e+.25*e*e);for(const {u,s,k:n} of fan){u.rotation.y=s*(n===1?.5:1.02)*op;u.rotation.z=s*-.1*n}}
}};
