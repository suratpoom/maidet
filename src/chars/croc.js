/* เข้ฟันเหล็ก นักมวยจระเข้ หน้าดุ ใจนุ่ม */
export default {
id:'croc', name:'เข้ฟันเหล็ก', title:'นักมวยหนังเหนียวใจนุ่ม',
quote:{hi:'ขึ้นมาเลย พี่ไม่กัดหรอก',win:'ชนะแล้ว เดี๋ยวพี่เลี้ยงข้าว',lose:'น้ำตาจริงนะ ไม่ใช่น้ำตาจระเข้'},
stats:{power:5,speed:3,reach:3,spin:1,control:3}, style:{drive:3,smash:3,block:1},
/* ศอกกลับ: พุ่งเตี้ย แล้วหักข้างตรงเน็ตเหมือนข้อศอก ตกโต๊ะแล้วไถลต่ำ คนรับจุก ก้าวช้า */
super:{name:'ศอกกลับ',text:'พุ่งเตี้ยแล้วหักศอกตรงเน็ต คนรับจุกจนก้าวช้า',color:'#ff4b3a',v:1.3,spin:.6,bite:.22,
  force(p,v,S){const k=1-Math.abs(p.z)/.3;return{x:k>0?(S.x0>0?-1:1)*165*k:0,y:-13,z:0}},
  bounce(b){b.v.y*=.62;b.v.z*=1.15},
  /* เสียงศอกกระแทก แล้วจอสะเทือนอีกทีตรงจังหวะลูกหักที่เน็ต */
  hit(G,S){const b=G.ball,t=Math.abs(b.p.z)/Math.max(4,Math.abs(b.v.z));G.snd.tone(120,38,.3,.8);G.snd.noise(300,.7,.12,.6,'lowpass');G.later(.03,()=>G.shake(2));G.later(t,()=>{if(G.phase!=='rally')return;G.shake(2.4);G.burst(G.ball.p,2);G.snd.tone(900,110,.09,.5,'square');G.snd.noise(1800,.8,.06,.5)})},
  foe:{slow:.5}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,clamp,INKF}=K,o={cast:true,ink:true},V=THREE.Vector3;
  const green=0x46b455,dark=0x1d7a4a,yel=0xffdb66,red=0xe2352f,gold=0xf9b61c,white=0xfff9ec,ink=0x1b2233,silver=0x93a9c6;
  /* รวมหลายสีเป็นชิ้นเดียว ประหยัดการวาด */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=()=>toon(0xffffff,{vertexColors:true});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const cone=(r,h,x,y,z,rx=0,rz=0,n=7,sz=1)=>new THREE.ConeGeometry(r,h,n).translate(0,h*.42,0).scale(1,1,sz).rotateX(rx).rotateZ(rz).translate(x,y,z);
  let jaw,glint,ribbon,tail=[],eyes=[],tears=[],puffs=[],blush,hands=[],mood='normal',jo=0,lid=0,tilt=0;const wag=[0,0,0,0];
  const _y=new V,_z=new V,_x=new V,_m=new THREE.Matrix4;
  const last=(g,m)=>{const a=g.parent?.children||[];for(let i=a.length;i--;)if(a[i].material===m)return a[i]};
  const armM=toon(green),foreM=toon(green),legM=toon(green);
  return{shoulder:.212,shoulderY:.4,neck:.655,
    limbs:{arm:{c:green,m:armM,r:[.082,.066]},fore:{c:green,m:foreM,r:[.062,.066]},leg:{c:green,m:legM,r:[.086,.07]},shin:{c:green,r:[.074,.05]},hand:{c:red},sock:{c:white,r:[.056,.055],l:.05}},
    racket:{front:0x2f7ff2,back:0x222a40,wood:0xfff1d0,grip:0xc98b4e},

    torso(g){
      add(g,merge([lathe([[0,-.03],[.09,-.03],[.108,.05],[.125,.14],[.155,.24],[.176,.33],[.168,.4],[.12,.455],[.092,.49],[.088,.56],[0,.6]],20).scale(1.2,1,.84)]),toon(green),o);
      /* แผ่นท้องสีเหลืองเรียงเป็นซิกซ์แพ็ก */
      const pl=[];for(const s of[-1,1]){const p=(w,h,x,y,z,ry,rx=0)=>pl.push(rbox(w,h,.05,.024,3).rotateX(rx).rotateY(-s*ry).translate(s*x,y,z));p(.165,.125,.083,.345,-.127,.34,.1);p(.112,.072,.057,.242,-.119,.26,-.12);p(.1,.066,.051,.171,-.1,.26,-.16);p(.088,.06,.045,.106,-.084,.26,-.1)}
      add(g,merge(pl),toon(yel),o);
      /* กางเกงมวยแดง ขอบเอวทอง */
      add(g,paint([[lathe([[0,-.13],[.1,-.13],[.145,-.1],[.14,-.02],[.122,.04],[0,.05]],20).scale(1.08,1,.9),red],[lathe([[.1,.03],[.13,.032],[.133,.05],[.131,.078],[.1,.085]],20).scale(1.07,1,.9),gold]]),vc(),o);
      const tx=cvs(256,64,(c,w,h)=>{c.fillStyle='#f9b61c';c.fillRect(0,0,w,h);c.fillStyle='#c4231f';c.font='800 50px Kanit, Tahoma';c.textAlign='center';c.textBaseline='middle';c.fillText('เข้ฟันเหล็ก',w/2,h*.56)});
      const lb=a=>new THREE.CylinderGeometry(.1355,.1365,.044,12,1,true,a-.72,1.44).scale(1.07,1,.9).translate(0,.055,0);add(g,merge([lb(Math.PI),lb(0)]),toon(0xffffff,{map:tx}));
      /* เกล็ดหลังสองแถว */
      const sc=[];for(const [y,z,r] of[[.5,.09,.036],[.425,.135,.044],[.34,.148,.048],[.255,.135,.045],[.175,.112,.04]])for(const s of[-1,1])sc.push(cone(r,r*1.35,s*r*1.18,y,z-.008,1.42,0,4,1));
      add(g,merge(sc),toon(dark),{cast:true,ink:INKF});
      /* หางหนา 4 ข้อ ปลายพันผ้าแบบนักมวย */
      let p=g;const L=[.16,.155,.135,.16],R=[.112,.095,.072,.05,.004],P=[.9,-.3,-.42,-.95],Y=[-.48,-.4,-.24,.4];
      L.forEach((l,i)=>{const j=new THREE.Group();j.position.set(0,i?0:-.055,i?L[i-1]:.055);j.rotation.set(P[i],Y[i],0);p.add(j);tail.push(j);p=j;const a=R[i],b=R[i+1],q=[];
        q.push([lathe(i<3?[[0,-a*.8],[a*.75,-a*.55],[a,0],[b,l],[b*.7,l+b*.6],[0,l+b*.85]]:[[0,-a*.8],[a*.75,-a*.55],[a,0],[a*.86,.05],[a*.45,l*.8],[0,l]],12).rotateX(Math.PI/2).scale(1.05,.95,1),green]);
        if(i<2)for(const k of i?[.2,.75]:[.7])for(const s of[-1,1])q.push([cone(.04-i*.004,.074-i*.006,s*(.048-i*.012),(a+(b-a)*k)*.8,l*k,.25,-s*.3,4),dark]);
        else for(const k of i<3?[.05,.6]:[.52])q.push([cone(.036,.074-.012*(i-2),0,(a+(b-a)*k)*(i<3?.82:.5),l*k,.3,0,4),dark]);
        if(i===3){q.push([new THREE.TorusGeometry(a*.94,.013,5,14).scale(1.08,1,1.5).translate(0,0,.012),white],[new THREE.TorusGeometry(a*.86,.013,5,14).scale(1.08,1,1.5).translate(0,0,.044),red])}
        add(j,paint(q),vc(),o)})},

    head(h){
      const snout=(r,k,y,z,sy,b=1,n=16)=>lathe([[0,-.05],[r*b,-.04],[r*(1+b)/2,.03],[r*.86,.14],[r*.82,.2],[r*.95,.265],[r*.98,.31],[r*.78,.35],[0,.372]].map(a=>[a[0],a[1]*k]),n).rotateX(-Math.PI/2).scale(1,sy,1).translate(0,y,z);
      /* กะโหลก กราม จมูก เบ้าตา */
      const g=[[ball(1,0,.03,.03,.178,.125,.15,18),green],[snout(.136,1,.008,-.005,.48),green]];
      for(const s of[-1,1]){g.push([ball(.06,s*.128,-.02,-.005,1,1,1.15,10),green],[ball(.034,s*.05,.055,-.318,1.05,.85,1,9),green],[ball(.066,s*.083,.128,-.058,1,1,1,11),green],[ball(.0135,s*.053,.068,-.345,1.15,1,.7,7),ink]);
        for(const [x,y,z,r] of[[.045,.02,.165,.036],[.05,-.055,.15,.034]])g.push([cone(r,r*1.4,s*x,y,z,1.5,0,4),dark])}
      for(const [z,y] of[[.03,.148],[.1,.128]])for(const s of[-1,1])g.push([cone(.034,.046,s*.042,y,z,z*4,-s*.25,4),dark]);
      add(h,paint(g),vc(),o);
      /* ฟันบน ซี่ใหญ่ซี่หนึ่งเป็นเหล็ก */
      const up=[];const t=(x,y,z,r,l,rz=0)=>lathe([[0,-l],[r*.52,-l*.5],[r,-l*.06],[r*.72,r*.62],[0,r*.95]],6).scale(1,1,.85).rotateZ(rz).translate(x,y,z);
      up.push(t(-.026,-.034,-.35,.025,.044),t(.026,-.034,-.35,.025,.044),t(-.08,-.03,-.332,.031,.078,.05));
      for(const s of[-1,1])up.push(t(s*.088,-.034,-.235,.023,.04),t(s*.088,-.034,-.165,.022,.036));
      add(h,merge(up),toon(white),{ink:INKF});
      const st=t(.082,-.03,-.334,.037,.09,-.05);add(h,paint([[st,silver],[ball(.011,.074,-.044,-.362,.8,2.4,.6,7),0xffffff]]),toon(0xffffff,{vertexColors:true,emissive:0x10202e}),{ink:INKF});
      /* ประกายฟันเหล็ก */
      const sp=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.012:.055;sp[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}glint=add(h,new THREE.ShapeGeometry(sp),flat(0xffffff,{side:THREE.DoubleSide}),{at:[.1,-.05,-.382],sc:.001});
      /* ขากรรไกรล่าง อ้าได้ */
      jaw=new THREE.Group();jaw.position.set(0,-.045,-.01);h.add(jaw);
      const low=[[snout(.118,.92,-.022,0,.36,.55,14),yel],[ball(.112,0,-.036,.03,.8,.6,1.1,9),yel],[snout(.1,.86,.004,-.012,.2,.6,10),0x8c2036],[ball(.055,0,.022,-.2,1,.4,1.9,10),0xff8593]];
      add(jaw,paint(low),vc(),o);
      /* ตา: ลูกตา ตาดำ เปลือกตา */
      const half=paint([[new THREE.SphereGeometry(.0615,16,6,0,Math.PI*2,0,Math.PI/2),green],[new THREE.TorusGeometry(.059,.0055,5,18).rotateX(Math.PI/2),ink]]),arcG=new THREE.TorusGeometry(.031,.0068,6,14,Math.PI);
      for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.083,.135,-.088);e.rotation.y=-s*.1;h.add(e);add(e,new THREE.SphereGeometry(.056,14,10),toon(white),{ink:true});
        const pu=new THREE.Group();e.add(pu);add(pu,paint([[ball(.029,-s*.008,-.004,-.046,.82,1.2,.45,14),ink],[ball(.0095,-s*.008-.009,.012,-.0575,1,1,.6,8),0xffffff]]),flat(0xffffff,{vertexColors:true}));
        const l=new THREE.Group();l.rotation.order='ZXY';e.add(l);add(l,half,vc());const a=add(e,arcG,flat(ink),{at:[0,-.012,-.0625]});eyes.push({s,pu,l,a});
        /* น้ำตาจระเข้ */
        tears.push(add(h,lathe([[0,-.03],[.018,-.024],[.024,-.008],[.016,.012],[0,.042]],9),toon(0x7fd4ff,{emissive:0x1c4a66}),{at:[s*.135,.08,-.13],sc:.001,ink:INKF}));
        puffs.push(add(h,merge([ball(.03,0,0,0,1,1,1,8),ball(.022,s*.028,.012,0,1,1,1,7)]),flat(0xffffff,{transparent:true,opacity:.85}),{at:[s*.06,.075,-.37],sc:.001}))}
      blush=add(h,merge([ball(.03,-.146,.035,-.092,.9,.62,.4,12),ball(.03,.146,.035,-.092,.9,.62,.4,12)]),flat(0xff8a8a));
      /* เชือกคาดหัวแดงขาว */
      const rp=[],n=18,Q=new V(0,.1,.066),u=new V(0,.56,-.83),C=new V(0,.03,.03),D=new V,T=new V,q=new THREE.Quaternion,pt=f=>{D.set(Math.cos(f),u.y*Math.sin(f),u.z*Math.sin(f));const a=(D.x/.178)**2+(D.y/.125)**2+(D.z/.15)**2,b=((Q.y-C.y)*D.y/.125**2+(Q.z-C.z)*D.z/.15**2),c=((Q.y-C.y)/.125)**2+((Q.z-C.z)/.15)**2-1,r=(-b+Math.sqrt(b*b-a*c))/a+.014;return D.clone().multiplyScalar(r).add(Q)};
      for(let i=0;i<n;i++){const f=i/n*Math.PI*2,a=pt(f);T.copy(pt(f+.05)).sub(a).normalize();const e=new THREE.SphereGeometry(.031,6,5).scale(.82,1.25,1).rotateZ(.6);q.setFromUnitVectors(new V(1,0,0),T);rp.push([e.applyQuaternion(q).translate(a.x,a.y,a.z),i%2?red:white])}
      add(h,paint(rp),vc(),{cast:true,ink:INKF});
      const bk=pt(-Math.PI/2);ribbon=new THREE.Group();ribbon.position.copy(bk);h.add(ribbon);
      add(ribbon,paint([[ball(.03,0,0,.012),red],[rbox(.042,.17,.014,.006,1).translate(0,-.085,0).rotateZ(.24).rotateX(-.25).translate(0,0,.018),red],[rbox(.042,.15,.014,.006,1).translate(0,-.075,0).rotateZ(-.26).rotateX(-.2).translate(0,0,.022),white]]),vc(),{cast:true,ink:INKF})},

    hand(g,side){const s=side==='R'?1:-1,fa=last(g,foreM),ua=last(g,armM);
      /* ประเจียดแดงรัดต้นแขน */
      if(ua)add(ua,paint([[new THREE.TorusGeometry(.078,.018,5,14).rotateX(Math.PI/2).scale(1,1.25,1).translate(0,.012,0),red],[new THREE.TorusGeometry(.0895,.008,4,14).rotateX(Math.PI/2).translate(0,.012,0),white]]),vc(),{cast:true,ink:INKF});
     
      add(g,paint([[ball(.08,0,.03,0,1.04,1.1,.98,14),red],[ball(.035,-s*.05,.014,-.055,.9,1.3,1,9),red],[lathe([[.05,-.125],[.076,-.12],[.08,-.1],[.076,-.045],[.05,-.03]],14),white],[new THREE.TorusGeometry(.077,.01,5,14).rotateX(Math.PI/2).scale(1,1.5,1).translate(0,-.082,0),gold]]),vc(),o);
      if(fa)hands.push({g,fa,s})},
    foot(g){
      const a=[ball(.068,0,.05,.0,.95,.85,1.25,11)],c=[];for(const x of[-1,0,1]){a.push(ball(.036,x*.044,.034,-.092-(x?0:.018),.95,.85,1.5,7));c.push(cone(.017,.042,x*.05,.03,-.135-(x?0:.02),-1.75,0,5))}
      add(g,paint([...a.map(e=>[e,green]),...c.map(e=>[e,white])]),vc(),o);
      /* ขากางเกงมวยบานติดไปกับต้นขา */
      const th=last(g,legM);if(th)add(th,paint([[lathe([[.07,-.19],[.098,-.14],[.124,.0],[.09,.0]],14),red],[lathe([[.1,-.006],[.122,-.012],[.129,.004],[.126,.02],[.1,.02]],14),gold]]),vc(),o)},

    mood(f){mood=f;const shut=f==='happy'||f==='blink';for(const e of eyes){e.a.visible=shut;e.a.rotation.z=f==='happy'?0:Math.PI;e.a.position.y=f==='happy'?-.014:.006;e.pu.visible=!shut;const k=f==='focus'?.88:f==='sad'?1.15:1;e.pu.scale.set(k,k,1)}
      blush.visible=f==='happy';lid=shut?-1.57:f==='focus'?.34:f==='sad'?.3:.5;tilt=f==='focus'?.34:f==='sad'?-.42:.1;jo=f==='happy'?.5:f==='sad'?.2:f==='focus'?.02:.1;
      for(const e of eyes){e.l.rotation.x=lid;e.l.rotation.z=shut?0:e.s*tilt}jaw.rotation.x=-jo;for(const q of tears)q.visible=f==='sad'},

    tick({t,dt,vx,speed,act,yaw,power}){
      const r=1-Math.exp(-dt*12),win=act==='win',lose=act==='lose',full=power>=1;
      /* หางแกว่งหน่วงทีละข้อ ชนะแล้วส่ายเหมือนลูกหมา */
      const w=win?8.5:full?4.6:2.3,A=(win?.42:lose?.04:full?.24:.17)*(K.calm?.35:1);
      for(let i=0;i<4;i++){const src=i?wag[i-1]:clamp(-yaw*.5-vx*.16,-.75,.75);wag[i]+=(src-wag[i])*(1-Math.exp(-dt*(11-i*2)));tail[i].rotation.y=[-.48,-.4,-.24,.4][i]+wag[i]*(i?.5:.7)+Math.sin(t*w-i*.75)*A*(i?1:.6)}
      tail[3].rotation.x+=((lose?.1:-.95+Math.sin(t*w*.5)*.12)-tail[3].rotation.x)*r;
      ribbon.rotation.z+=(clamp(vx*.3+yaw*.35,-.9,.9)+Math.sin(t*3.1)*.06-ribbon.rotation.z)*r;ribbon.rotation.x+=(clamp(speed*-.18,-.7,0)+(win?-.35+Math.sin(t*14)*.25:0)-ribbon.rotation.x)*r;
      /* กราม: ขบฟันตอนวิ่ง หัวเราะตอนชนะ สะอื้นตอนแพ้ */
      const j=jo+(win?Math.sin(t*14)*.12:lose?Math.sin(t*9)*.07:mood==='normal'?Math.sin(t*2.3)*.03:0);jaw.rotation.x+=(-j-jaw.rotation.x)*r;
      /* ประกายฟัน และควันจมูกตอนท่าไม้ตายพร้อม */
      const c=(t%(full?1.1:2.9))/.42,k=c<1?Math.sin(c*Math.PI):0;glint.scale.setScalar(Math.max(.001,k*(lose?0:1.15)));glint.rotation.z=t*2.2;
      for(let i=0;i<2;i++){const u=(t*1.15)%1,q=puffs[i],s=i?1:-1;q.scale.setScalar(full?.35+u*1.1:.001);q.position.set(s*(.06+u*.12),.075+u*.07,-.37-u*.05);q.material.opacity=full?.9*(1-u):0;
        const e=(t*.85+i*.5)%1,d=tears[i];if(mood==='sad'){d.scale.setScalar(clamp(e*5,.001,1.25));d.position.set(s*(.118+e*.028),.09-e*e*.4,-.142)}}
      for(const q of hands){_y.set(0,1,0).applyQuaternion(q.fa.quaternion);_z.set(q.s*.55,-.75,.35).addScaledVector(_y,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z);q.g.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}}};
}};
