/* จอมพลซูม เจ้าจักรวาลตัวจิ๋ว สามตากะพริบไม่พร้อมกัน ชนะแล้วหัวพอง แพ้แล้วหน้าแดงร้องไห้ */
/* ทางลูกเป็นตัวเอส: x(d) = A(sin 2πu - sin(4πu)/2) เริ่มและจบขนานแนวเล็ง จึงยังลงโต๊ะตรงที่เล็ง
   d = ระยะก่อนถึงเน็ต แรงตั้งฉากกับทางลูกและคูณความเร็วยกกำลังสอง ลูกช้าลูกเร็วจึงเลี้ยวเป็นรูปเดียวกัน */
const PI2=Math.PI*2,SIZE=.078,span=S=>{const b=Math.min(1.35,Math.max(.4,S.z0*S.s));return[b,b+1]},way=S=>S.seed<.5?-1:1;
/* เกมเรียกหลายหมื่นครั้งต่อการตีหนึ่งที จึงคิดมุมสองเท่าจาก sin cos ชุดเดียว และใช้วัตถุผลลัพธ์ซ้ำ (ผู้เรียกอ่านค่าทันที) */
const F={x:0,y:0,z:0};
const bend=(p,v,S)=>{const b=Math.min(1.35,Math.max(.4,S.z0*S.s)),l=b+1,u=(b-p.z*S.s)/l;if(u<=0||u>=1){F.x=F.z=0;return F}const c=Math.cos(PI2*u),n=Math.sin(PI2*u),a=way(S)*SIZE*PI2,x1=a*(c-2*c*c+1),m=1+x1*x1,k=-a*PI2/l*n*(1-4*c)/(m*Math.sqrt(m))*Math.min(15,Math.sqrt(v.x*v.x+v.z*v.z))*S.s;F.x=-k*v.z;F.z=k*v.x;return F};
export default {
id:'zoom', name:'จอมพลซูม', title:'เจ้าจักรวาลตัวจิ๋ว',
quote:{hi:'จักรวาลนี้ของเรา โต๊ะนี้ก็ด้วย',win:'ตามคาด ปรบมือให้เราได้เลย',lose:'ไม่นับ! ลมสุริยะมันพัดลูก'},
stats:{power:4,speed:3,reach:4,spin:4,control:2}, style:{top:3,smash:2.5,drop:1,lob:1},
super:{name:'หลุมดำจิ๋ว',text:'หลุมดำสองลูกดูดลูกปิงปองเลี้ยวซ้ายทีขวาทีเป็นตัวเอส',color:'#ff5fd2',v:.84,spin:1.25,bite:.26,
  force:bend,
  bounce(b,side,S){b.v.x*=.6},
  /* เสียงวูบถูกดูด แล้วเปิดหลุมดำสองจุดไว้ด้านในของโค้ง */
  hit(G,S){const n=G.snd;n.tone(1500,70,.7,.3,'sine');n.tone(48,120,.8,.6,'sine');n.noise(300,1.4,.8,.4,'bandpass',0,.35,2600);G.men?.[S.side]?.look?.hole?.(G,S);
    for(let i=1;i<7;i++)G.later(i*.07,()=>{if(G.phase==='rally'&&G.last===S.side)G.burst(G.ball.p,1)})}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,v3,clamp,lerp,INKF,calm}=K,o={cast:true,ink:true},PI=Math.PI,amp=calm?.35:1;
  const TQ=0x2fd6c6,TD=0x17a3a6,VI=0x5a2fb8,VD=0x34207a,GD=0xffc02e,PK=0xff5aa8,WH=0xffffff,NK=0x1b2233,RAGE=0xff6470;
  /* รวมหลายสีเป็นชิ้นเดียว */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=()=>toon(0xffffff,{vertexColors:true}),vf=()=>flat(0xffffff,{vertexColors:true});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const horn=(pts,r,seg=10,rad=7)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>v3(...p))),g=new THREE.TubeGeometry(c,seg,1,rad),a=g.attributes.position;for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),k=r(i/seg);for(let j=0;j<=rad;j++){const m=i*(rad+1)+j;a.setXYZ(m,q.x+(a.getX(m)-q.x)*k,q.y+(a.getY(m)-q.y)*k,q.z+(a.getZ(m)-q.z)*k)}}return g};
  /* ตารางจุดเป็นผืน f(u,v,out)->[x,y,z,U,V] */
  const sheet=(nu,nv,f,flip)=>{const g=new THREE.BufferGeometry(),P=[],T=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);P.push(q[0],q[1],q[2]);T.push(q[3],q[4])}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}g.setIndex(I);g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.computeVertexNormals();return g};
  const uvTo=(g,u,v)=>{const a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,u,v);return g};

  /* ---------- ภาพรวมแผ่นเดียว: ผ้าคลุม จานดาวเทียม หน้าไม้ ---------- */
  const hex=h=>'#'+h.toString(16).padStart(6,'0');
  const atlas=cvs(1024,512,c=>{const disc=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
    /* ผ้าคลุม 0..512: ดาวเคราะห์มีวงแหวนกับดาว */
    c.fillStyle=hex(VI);c.fillRect(0,0,512,512);c.fillStyle='#46219a';for(const x of[52,124,196,316,388,460]){c.beginPath();c.moveTo(x-3,60);c.lineTo(x+3,60);c.lineTo(x+20,512);c.lineTo(x-20,512);c.fill()}const star=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4-PI/2,q=i%2?r*.34:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.fill()};
    const el=(a0,a1,w,k)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.ellipse(256,268,128,36,-.3,a0,a1);c.stroke()};c.lineCap='round';
    el(PI,2*PI,38,hex(NK));el(PI,2*PI,22,hex(GD));disc(256,268,86,hex(NK));disc(256,268,76,hex(GD));c.save();c.beginPath();c.arc(256,268,76,0,7);c.clip();c.fillStyle=hex(PK);c.translate(256,268);c.rotate(-.3);c.fillRect(-90,-46,180,22);c.fillRect(-90,34,180,16);c.restore();
    el(-.05,PI+.05,38,hex(NK));el(0,PI,22,hex(WH));
    for(const [x,y,r] of[[90,170,36],[424,150,28],[84,404,30],[430,410,38],[256,436,24]])star(x,y,r,hex(GD));
    /* จานด้านใน 512..768 ด้านนอก 768..1024 */
    c.fillStyle='#efe8ff';c.fillRect(512,0,256,256);disc(640,128,128,'#efe8ff');disc(640,128,98,'#8f6be8');disc(640,128,84,'#efe8ff');disc(640,128,56,'#8f6be8');disc(640,128,42,'#efe8ff');
    c.fillStyle='#d3cdf0';c.fillRect(768,0,256,256);c.strokeStyle='#7d64cf';c.lineWidth=9;for(let i=0;i<12;i++){c.beginPath();c.moveTo(896,128);c.lineTo(896+Math.cos(i*PI/6)*140,128+Math.sin(i*PI/6)*140);c.stroke()}c.lineWidth=11;c.beginPath();c.arc(896,128,80,0,7);c.stroke();disc(896,128,34,hex(GD));
    /* ซับในผ้าคลุม กับสีทอง */
    c.fillStyle=hex(PK);c.fillRect(512,256,128,256);c.fillStyle=hex(GD);c.fillRect(640,256,128,256);
    /* หน้าไม้: ก้นหอยกาแล็กซี */
    c.save();c.beginPath();c.rect(768,256,256,256);c.clip();c.fillStyle='#4a1fa6';c.fillRect(768,256,256,256);c.strokeStyle=hex(PK);c.lineWidth=27;for(const k of[0,PI]){c.beginPath();for(let i=0;i<=40;i++){const a=i/40*5+k,r=10+i*2.6;c.lineTo(896+Math.cos(a)*r,384+Math.sin(a)*r)}c.stroke()}disc(896,384,30,'#ffe95a');for(const [x,y,q] of[[840,330,11],[960,430,12],[930,300,8],[850,452,9]])disc(x,y,q,'#fff');c.restore()});
  const atM=()=>toon(0xffffff,{map:atlas});
  /* โครเมียมแบบการ์ตูน: แถบฟ้า เส้นขอบฟ้า แถบม่วง */
  const chrome=new THREE.MeshMatcapMaterial({matcap:cvs(128,128,c=>{const g=c.createLinearGradient(26,8,98,122);for(const [s,k] of[[0,'#8fb4ea'],[.2,'#cfe6ff'],[.3,'#ffffff'],[.43,'#ffffff'],[.44,'#39497d'],[.56,'#39497d'],[.57,'#a99be0'],[.76,'#e4dcff'],[1,'#7d78b8']])g.addColorStop(s,k);c.fillStyle=g;c.fillRect(0,0,128,128)})});

  /* ---------- หัว ---------- */
  const prof=new THREE.SplineCurve([[0,-.215],[.058,-.21],[.11,-.18],[.15,-.125],[.2,-.05],[.25,.035],[.274,.115],[.25,.19],[.18,.245],[.09,.27],[0,.275]].map(a=>new THREE.Vector2(...a))).getPoints(17),SZ=.84;
  const HR=y=>{for(let i=1;i<prof.length;i++)if(prof[i].y>=y){const a=prof[i-1],b=prof[i];return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y||1)}return 0},HZ=(x,y)=>SZ*Math.sqrt(Math.max(0,HR(y)**2-x*x));
  const skinM=toon(TQ),spotM=toon(TD),cT=new THREE.Color(TQ),cD=new THREE.Color(TD),cR=new THREE.Color(RAGE),cRD=new THREE.Color(0xc23a5e);
  const E3=[[-.118,.034,-.126,.09],[0,.16,-.165,.077],[.118,.034,-.126,.09]];
  let h,mc,mt,crown,orb,sun,root,cape,cB,cP,cW,dish,arcs,glow,holes=[];const lid=[],eye=[],tip=[],ant=[],wis=[],tear=[];
  const mouth=f=>{const c=mc.getContext('2d');c.clearRect(0,0,256,160);c.lineCap=c.lineJoin='round';c.strokeStyle=hex(NK);c.lineWidth=13;c.beginPath();
    if(f==='happy'){c.moveTo(34,34);c.quadraticCurveTo(128,62,222,34);c.quadraticCurveTo(212,146,128,148);c.quadraticCurveTo(44,146,34,34);c.closePath();c.fillStyle='#7a1746';c.fill();c.save();c.clip();c.fillStyle=hex(PK);c.beginPath();c.ellipse(128,142,48,32,0,0,7);c.fill();c.fillStyle='#fff';for(const x of[82,174]){c.beginPath();c.moveTo(x-17,36);c.lineTo(x+17,36);c.lineTo(x,82);c.fill()}c.restore();c.stroke()}
    else if(f==='sad'){c.moveTo(60,122);c.quadraticCurveTo(44,34,128,32);c.quadraticCurveTo(212,34,196,122);c.quadraticCurveTo(178,104,160,120);c.quadraticCurveTo(144,134,128,118);c.quadraticCurveTo(112,104,96,120);c.quadraticCurveTo(78,136,60,122);c.closePath();c.fillStyle='#7a1746';c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(84,24,88,28);c.restore();c.stroke()}
    else if(f==='focus'){c.rect(58,48,140,54);c.fillStyle='#fff';c.fill();c.stroke();c.lineWidth=8;c.beginPath();for(const x of[93,128,163]){c.moveTo(x,50);c.lineTo(x,100)}c.moveTo(60,75);c.lineTo(196,75);c.stroke()}
    else{c.moveTo(62,82);c.quadraticCurveTo(130,112,192,56);c.stroke();c.lineWidth=11;c.beginPath();c.moveTo(178,42);c.quadraticCurveTo(200,48,206,70);c.stroke()}
    mt.needsUpdate=true};
  const sp=()=>({x:0,v:0}),pull=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sA=sp(),sC=sp(),sG=sp(),sX=sp(),sZ=sp(),sD=sp(),sL=sp();
  let lx=0,lp=0,md='normal',nb=0,spin=0,wav=0,rage=0,first=true,lt=[.3,.3,.3],lz=.2,HO=null,mad=false,off=-1;

  return{shoulder:.15,shoulderY:.32,neck:.605,
    limbs:{arm:{c:VD,r:[.04,.036]},fore:{m:skinM,r:[.038,.032]},sleeve:{c:PK,r:[.066,.05],l:.075},leg:{c:VD,r:[.06,.048]},shin:{m:chrome,r:[.082,.064]},sock:{c:GD,r:[.074,.074],l:.022},hand:{c:WH,r:.05}},
    torso(g){
      const star=(R,r,d)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?r:R;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).rotateY(PI)};
      /* ตัวเล็กนิดเดียว: ชุดเครื่องแบบ เข็มขัด อินทรธนู เหรียญที่มอบให้ตัวเอง */
      const ep=[];for(const x of[-1,1])ep.push([new THREE.SphereGeometry(.07,12,6,0,PI*2,0,PI/2).scale(1.05,.75,1.1).rotateZ(-x*.35).translate(x*.156,.335,0),GD],[new THREE.TorusGeometry(.07,.013,5,16).rotateX(PI/2).scale(1.05,1,1.1).rotateZ(-x*.35).translate(x*.156,.335,0),GD]);
      add(g,paint([[lathe([[0,-.13],[.09,-.125],[.128,-.08],[.136,-.01],[.128,.06],[.126,.15],[.13,.25],[.118,.32],[.075,.365],[0,.37]],20).scale(1.06,1,.88),VD],
        [lathe([[.125,-.03],[.147,-.03],[.15,.0],[.147,.03],[.125,.03]],22).scale(1.06,1,.9),GD],[ball(.045,0,0,-.128,1,1,.45),PK],[new THREE.TorusGeometry(.062,.011,5,18).scale(1,.4,1).rotateZ(.35).translate(0,0,-.146),GD],
        [star(.052,.025,.016).translate(-.055,.235,-.1),GD],[ball(.016,-.055,.235,-.118,1,1,.5,8),PK],[ball(.013,.05,.27,-.105,1,1,.6,8),GD],[ball(.013,.05,.21,-.112,1,1,.6,8),GD],[ball(.013,.05,.15,-.112,1,1,.6,8),GD],...ep]),vc(),o);
      add(g,new THREE.CylinderGeometry(.045,.055,.12,14),skinM,{at:[0,.4,0],ink:true});
      /* คอปกจานดาวเทียม: เอียงเปิดมาข้างหน้า ตัดขอบล่างให้แขนโผล่ */
      dish=new THREE.Group();dish.position.set(0,.265,.1);g.add(dish);const R=.338,T=.86,cT_=Math.cos(T),sT_=Math.sin(T);
      const DP=(a,q,off=0)=>{const ca=Math.cos(a),m=ca<0?Math.min(R,.13/Math.max(.001,-ca)):R,r=q*m,X=Math.sin(a)*r,Z=ca*r,H=.115*r*r/R/R-off;return[X,H*cT_+Z*sT_,Z*cT_-H*sT_,X/R/2,Z/R/2]};
      const face=(u0,off,flip)=>sheet(32,4,(u,v)=>{const q=DP(u*PI*2,.02+v*.98,off);return[q[0],q[1],q[2],u0+q[3]*.226,.75+q[4]*.452]},flip),rim=[];for(let i=0;i<44;i++)rim.push(v3(...DP(i/44*PI*2,1,.006).slice(0,3)));
      add(dish,merge([face(.625,0,false),face(.875,.014,true),uvTo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim,true),48,.0155,5,true),.69,.25)]),atM(),o);
      /* ผ้าคลุมใหญ่เกินตัว: ผืนนอก ซับใน และกุ๊นทอง รวมเป็นชิ้นเดียวแล้วขยับจุด */
      const CP=(u,v,off)=>{const e=Math.pow(v,.8),fm=1.32+.12*v,ph=(u*2-1)*fm,fo=Math.cos(ph*7)*.026*v,rx=lerp(.14,.345,e)+fo-off,rz=lerp(.115,.405,Math.pow(v,1.1))+fo-off;return[Math.sin(ph)*rx,lerp(.3,-.405,v)+Math.cos(ph*7)*.012*v*v,Math.cos(ph)*rz]};
      const cl=(off,flip,U)=>sheet(24,5,(u,v)=>[...CP(u,v,off),...U(u,v)],flip),ed=[];for(let i=0;i<=8;i++)ed.push(CP(0,i/8,.006));for(let i=1;i<=28;i++)ed.push(CP(i/28,1,.006));for(let i=7;i>=0;i--)ed.push(CP(1,i/8,.006));
      const cg=merge([cl(0,false,(u,v)=>[(.02+u*.96)*.5,1-v]),cl(.013,true,()=>[.56,.25]),uvTo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ed.map(p=>v3(...p))),56,.0145,4),.69,.25)]);
      cape=add(g,cg,atM(),o);cape.frustumCulled=cape.children[0].frustumCulled=false;cP=cg.attributes.position;cB=cP.array.slice();cW=new Float32Array(cP.count*4);for(let i=0;i<cP.count;i++){const y=cB[i*3+1],w=clamp((.3-y)/.7,0,1),f=Math.atan2(cB[i*3],cB[i*3+2]);cW.set([w*w,Math.sin(f*3+y*5),Math.cos(f*3+y*5),.5*Math.sin(f)],i*4)}
    },
    head(top){root=top.parent;h=new THREE.Group();top.add(h);
      add(h,new THREE.LatheGeometry(prof,20).scale(1,1,SZ),skinM,o);
      /* ลายจุดท้ายทอย ให้ด้านหลังไม่โล่ง */
      const dot=(x,y,r,s=1)=>{const n=v3(x/HR(y)**2,(HR(y-.02)-HR(y+.02))/.04/HR(y),s*HZ(x,y)/SZ/SZ/HR(y)**2).normalize(),g=new THREE.SphereGeometry(r,10,6).scale(1,1,.22);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0,0,1),n));return g.translate(x,y,s*HZ(x,y))};
      add(h,merge([dot(.03,.13,.07),dot(-.12,.09,.054),dot(.145,.06,.046),dot(-.02,.02,.04)]),spotM);
      /* สามตา เปลือกตาแยกกัน */
      add(h,merge(E3.map(([x,y,z,r])=>ball(r,x,y,z,1,1,1,16))),toon(WH),{cast:true,ink:INKF});
      const cap=(r,th)=>new THREE.SphereGeometry(r,14,4,0,PI*2,0,th).rotateX(-PI/2);
      E3.forEach(([x,y,z,r])=>{const e=new THREE.Group();e.position.set(x,y,z);h.add(e);eye.push(e);add(e,paint([[cap(r*1.018,.6),NK],[cap(r*1.035,.2).rotateX(.3).rotateY(.26),WH]]),vf());
        const l=new THREE.Group();l.position.set(x,y,z);l.rotation.order='ZXY';h.add(l);lid.push(l);add(l,new THREE.SphereGeometry(r*1.09,16,6,0,PI*2,0,PI/2),spotM,{ink:INKF})});
      arcs=add(h,merge([0,2].map(i=>{const [x,y,z,r]=E3[i];return new THREE.TorusGeometry(r*.6,.0095,5,12,PI*.94).rotateZ(PI*.03).translate(0,-r*.22,-r*1.08).rotateY(x*-1.1).translate(x,y,z)})),flat(NK));arcs.visible=false;
      mc=document.createElement('canvas');mc.width=256;mc.height=160;mt=new THREE.CanvasTexture(mc);mt.colorSpace=THREE.SRGBColorSpace;
      add(h,sheet(10,7,(u,v)=>{const y=-.052-v*.146,x=(.5-u)*.25;return[x,y,-HZ(x,y)-.005,1-(1-u),1-v]},false),flat(0xffffff,{map:mt,transparent:true,side:THREE.DoubleSide}));
      /* หนวดเรียวเหมือนหนวดปลาหมึก ม้วนปลายอย่างผู้ยิ่งใหญ่ */
      for(const x of[-1,1]){const w=new THREE.Group();w.position.set(x*.018,-.052,-.178);h.add(w);wis.push(w);add(w,horn([[-x*.018,.006,0],[x*.055,-.022,-.004],[x*.135,-.024,.026],[x*.205,.008,.058],[x*.208,.06,.062],[x*.17,.074,.045]],u=>.0205*Math.sin(PI*Math.min(1,.32+u*.6))+.003,13,6),toon(VI),{cast:true,ink:INKF})}
      /* เสาอากาศปลายเรืองแสง */
      for(const x of[-1,1]){const a=new THREE.Group();a.position.set(x*.2,.17,-.01);h.add(a);ant.push(a);add(a,horn([[-x*.03,-.025,0],[x*.035,.022,-.006],[x*.08,.034,-.01],[x*.098,.09,-.012]],u=>.021-.009*u,8,6),spotM,{ink:INKF});
        const m=flat(0xffe95a);tip.push(m);add(a,new THREE.SphereGeometry(.037,12,9),m,{at:[x*.1,.113,-.012],ink:INKF})}
      /* มงกุฎ กับดาวเคราะห์โคจรรอบ */
      crown=new THREE.Group();crown.position.set(0,.238,.005);h.add(crown);const cr=[[lathe([[.088,-.02],[.112,-.018],[.118,0],[.11,.022],[.092,.036]],20),GD],[ball(.093,0,.026,0,1,.82,1,12),VI]];
      for(let i=0;i<5;i++){const a=i*PI*.4+PI;cr.push([new THREE.ConeGeometry(.054,.115,6).scale(1,1,.5).rotateX(.2).translate(0,.066,.106).rotateY(a),GD],[ball(.02,0,.126,.118,1,1,1,8).rotateY(a),0xfff6e6])}
      add(crown,paint(cr),vc(),o);sun=flat(0xfff3a0);add(crown,new THREE.SphereGeometry(.036,12,9),sun,{at:[0,.13,0],ink:INKF});
      const ot=new THREE.Group();ot.position.set(0,.1,0);ot.rotation.set(-.2,0,.17);crown.add(ot);orb=new THREE.Group();ot.add(orb);const on=(g,a,r=.21)=>g.translate(0,0,r).rotateY(a);
      add(orb,paint([[new THREE.TorusGeometry(.21,.0065,4,32).rotateX(PI/2),GD],[on(ball(.056,0,0,0,1,1,1,12),0),0xff8a3c],[on(new THREE.TorusGeometry(.077,.0095,4,18).rotateX(PI/2-.5),0),0xffe9b0],[on(ball(.044,0,0,0,1,1,1,10),2.25),PK],[on(ball(.034,0,0,0,1,1,1,10),3.9),0x7be04a]]),vc(),{cast:true,ink:INKF});
      /* น้ำตาพุ่งตอนแพ้ */
      for(const x of[-1,1]){const t=add(h,lathe([[0,-.034],[.024,-.022],[.031,0],[.018,.03],[0,.07]],10),flat(0x7fd8ff),{ink:INKF});t.visible=false;t.userData.x=x;tear.push(t)}
      /* หลุมดำของท่าไม้ตาย ลอยอยู่ในสนาม ไม่ติดตัว */
      const ht=cvs(256,256,c=>{c.clearRect(0,0,256,256);c.translate(128,128);c.lineCap='round';for(const [w,k,s] of[[30,'#1b2233',0],[20,'#ff5fd2',0],[9,'#fff0b8',.12]])for(let j=0;j<4;j++){for(let i=0;i<22;i++){const a=i/22*2.3+j*PI/2+s,r=50+i*2.9;c.strokeStyle=k;c.lineWidth=w*(1-i/24);c.beginPath();c.arc(0,0,r,a,a+.12);c.stroke()}}for(const [r,k] of[[60,'#1b2233'],[53,'#ffd9f4'],[45,'#8a3dff'],[36,'#0d0620']]){c.fillStyle=k;c.beginPath();c.arc(0,0,r,0,7);c.fill()}});
      const gt=cvs(128,128,c=>{const g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,190,240,.95)');g.addColorStop(.45,'rgba(255,95,210,.55)');g.addColorStop(1,'rgba(255,95,210,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
      const sprite=m=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:m,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=3;root?.add(s);return s};holes=[sprite(ht),sprite(ht)];glow=sprite(gt);mouth('normal')},
    foot(g){add(g,merge([ball(1,0,.082,-.05,.076,.066,.13,14)]),chrome,o);
      add(g,rbox(.145,.055,.27,.018,2).translate(0,.028,-.045),toon(GD),o)},
    racket:{grip:VD,build(g){const d=(r,w,z)=>new THREE.CylinderGeometry(r,r,w,28).rotateX(PI/2).scale(1,1.05,1).translate(0,.158,z);add(g,merge([d(.092,.018,0),ball(.024,0,-.048,0,1,1,1,9)]),toon(GD),{cast:true,ink:INKF});
      const f=d(.078,.004,.0095),u=f.attributes.uv,p=f.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,.875+p.getX(i)/.09*.12,.25+(p.getY(i)-.158)/.09*.24);add(g,f,atM());add(g,d(.078,.004,-.0095),toon(VD))}},
    mood(f){md=f;mouth(f);if(f==='blink')nb++;arcs.visible=f==='happy';
      /* [ซ้าย กลาง ขวา] ยิ่งน้อยยิ่งปิด, เอียงเปลือกตา */
      const q={normal:[[.3,.62,.3],.2],blink:nb%2?[[-1.15,.95,-1.15],0]:[[.3,-1.15,.3],.2],happy:[[-1.3,.95,-1.3],0],sad:[[.45,.3,.45],-.5],focus:[[.3,.18,.3],.42]}[f]||[[.3,.6,.3],.2];lt=q[0];lz=q[1]},
    /* เรียกจากท่าไม้ตาย: เดาวิถีแล้ววางหลุมดำไว้ด้านในของโค้งทั้งสอง */
    hole(G,S){const b=G.ball,E=G.E,p={...b.p},v={...b.v},w=b.w,dt=1/120,[b0,ln]=span(S),D=[b0-ln/3,b0-ln*2/3],at=[null,null];
      for(let i=0;i<220&&p.y>.7;i++){const s=E.kd*Math.hypot(v.x,v.y,v.z),f=bend(p,v,S),ax=-s*v.x+E.km*(w.y*v.z-w.z*v.y)+f.x,ay=-E.G-s*v.y+E.km*(w.z*v.x-w.x*v.z),az=-s*v.z+E.km*(w.x*v.y-w.y*v.x)+f.z;v.x+=ax*dt;v.y+=ay*dt;v.z+=az*dt;p.x+=v.x*dt;p.y+=v.y*dt;p.z+=v.z*dt;
        D.forEach((d,j)=>{if(!at[j]&&p.z*S.s<d)at[j]={x:p.x+way(S)*(j?1:-1)*.2,y:p.y+.03,z:p.z,t:i*dt}})}
      HO={G,side:S.side,t:0,at}},
    /* ด่านยานแม่สั่งได้: rage = เตือนภัยแดง หัวพองพลังล้น, fall = แพ้ทั้งเกม มงกุฎกระเด็น, calm = เริ่มเกมใหม่ */
    rage(){mad=true;off=-1;sG.v+=2.6*amp;sC.v+=5*amp},calm(){mad=false;off=-1},fall(){mad=false;off=0},
    tick({t,dt,vx,speed,act,power}){dt=Math.min(dt,.04);const ez=k=>first?1:1-Math.exp(-dt*k),ax=clamp((vx-lx)/Math.max(dt,.004),-30,30);lx=vx;const win=act==='win',lose=act==='lose';
      if(lp>.98&&power<.5&&act==='swing'){sG.v+=2.4*amp;sD.v+=5*amp}lp=power;
      /* ชนะแล้วหัวพองขึ้นเรื่อย ๆ แพ้แล้วหน้าแดงสั่นงอแง */
      const s=1+pull(sG,(win?.1:lose?-.06:0)+(mad?.06+Math.sin(t*5)*.015*amp:0),130,9,dt);h.scale.set(s,s,s);h.position.y=(s-1)*.2;rage+=((lose?1:0)-rage)*ez(lose?7:4);
      const tr=rage*amp;h.rotation.z=Math.sin(t*41)*.035*tr+(win?Math.sin(t*7)*.05*amp:0);h.rotation.y=Math.sin(t*9)*.16*tr;h.rotation.x=rage*.42;h.position.x=Math.sin(t*37)*.004*tr;
      skinM.color.copy(cT).lerp(cR,rage*.92);spotM.color.copy(cD).lerp(cRD,rage*.92);
      /* เสาอากาศกับหนวดแกว่งตามตัว */
      pull(sA,-vx*.16*amp-ax*.012*amp,120,6,dt);pull(sL,lose?1:0,80,8,dt);const full=(power>=1||mad)&&!lose,hot=full?.5+.5*Math.sin(t*16):0;
      ant.forEach((a,i)=>{const x=i?1:-1;a.rotation.z=clamp(sA.x,-.5,.5)-x*sL.x*.95+Math.sin(t*2.4+i*1.6)*.07*amp+(win?Math.sin(t*15+i)*.16*amp:0);a.rotation.x=Math.sin(t*3.1+i)*.06*amp});
      tip.forEach((m,i)=>{const k=full?hot:.5+.5*Math.sin(t*3.2+i*PI);m.color.setRGB(1,lerp(.75,.09,k),lerp(.05,.45,k));if(lose)m.color.setRGB(1,.09+.07*Math.sin(t*12+i*PI),.05)});
      wis.forEach((w,i)=>{const x=i?1:-1;w.rotation.z=clamp(sA.x*.5,-.3,.3)-x*sL.x*.5+x*(win?.16+Math.sin(t*14)*.14*amp:Math.sin(t*2+i*2)*.05*amp)});
      /* มงกุฎเอียง ดาวเคราะห์โคจร เร็วขึ้นเมื่อพลังเต็ม แพ้แล้วหมุนโซเซ */
      pull(sC,-ax*.01*amp-vx*.03,110,7,dt);crown.rotation.set(sL.x*-.1,0,.1+sC.x*.6-sL.x*.38);crown.position.set(sL.x*.035,.238+(win?Math.abs(Math.sin(t*7-.5))*.03*amp:0),.005);
      if(off>=0){off+=dt;const u=off,hop=u<.6?3.3*u-5.5*u*u:u<.86?1.3*(u-.6)-5*(u-.6)**2:0;crown.position.y+=hop*amp-.03*Math.min(1,u*2);crown.position.x+=.07*Math.min(1,u*2);crown.rotation.z-=.42*Math.min(1,u*2);crown.rotation.y=u<.86?u*14.6:0}
      spin+=dt*(lose?.5:full?6.5:win?4.5:1.5+Math.min(speed,3)*.5)*(calm?.5:1);orb.rotation.y=spin;orb.position.y=lose?-.045:0;orb.rotation.z=lose?Math.sin(t*5)*.12*amp:0;sun.color.setRGB(1,.85-.6*hot,.25);
      /* ตา: กะพริบคนละจังหวะ มองคนละทาง พอตั้งใจจึงมองทางเดียวกัน */
      lid.forEach((l,i)=>{const P=[3.7,2.9,4.6][i],bl=act!=='win'&&md!=='blink'&&(t+[.4,1.7,2.9][i])%P<.15;const x=i-1;l.rotation.x+=((bl?-1.2:lt[i]+(i===1&&md==='normal'?Math.sin(t*1.1)*.16:0))-l.rotation.x)*ez(34);l.rotation.z+=(x*lz-l.rotation.z)*ez(16)});
      eye.forEach((e,i)=>{const x=i-1,q=md==='focus'?[-.04,x*.2]:md==='sad'?[-.12,x*.12]:md==='happy'?[.05+Math.sin(t*6)*.08,Math.cos(t*6)*.18]:[Math.sin(t*.9+i*2.1)*.12,x*.1+Math.sin(t*(.7+i*.23)+i*2)*.3],k=ez(9);e.rotation.x+=(q[0]-e.rotation.x)*k;e.rotation.y+=(q[1]-e.rotation.y)*k;const z=md==='sad'?1.12:1;e.scale.setScalar(z)});
      tear.forEach((m,i)=>{m.visible=lose&&rage>.3;if(!m.visible)return;const x=m.userData.x,u=(t*1.5+i*.5)%1;m.position.set(x*(.2+u*.16),.05+u*.3-u*u*.46,-.17-u*.02);m.rotation.z=Math.atan2(x*.16,-(.3-u*.92));m.scale.setScalar(clamp(u*6,.2,1)*(1.1-u*.25))});
      /* จานดาวเทียมส่ายหาสัญญาณ */
      pull(sD,-ax*.008*amp,150,7,dt);dish.rotation.set(Math.sin(t*1.3)*.02*amp-(lose?.1:0),Math.sin(t*.8)*.03*amp,clamp(sD.x*.4,-.14,.14));
      /* ผ้าคลุมสะบัด */
      pull(sX,-vx*.075,60,7,dt);pull(sZ,(win?.02+Math.sin(t*7)*.03*amp:0)+Math.min(speed,3)*.012,60,8,dt);const A=(.012+Math.min(speed,3)*.007+(win?.02:0))*amp,bx=clamp(sX.x,-.16,.16)*amp,bz=clamp(sZ.x,-.05,.07),P=cP.array,ph=wav+=dt*(win?6:3.2+Math.min(speed,3)),cs=Math.cos(ph)*A,sn=Math.sin(ph)*A,up=Math.abs(bx)*.25;
      for(let i=0,j=0;j<P.length;i+=4,j+=3){const w=cW[i],q=cW[i+1]*cs-cW[i+2]*sn;P[j]=cB[j]+w*(bx+q*cW[i+3]);P[j+1]=cB[j+1]+w*(q*.5+up);P[j+2]=cB[j+2]+w*(bz+q)}cP.needsUpdate=true;
      /* หลุมดำ */
      if(HO){HO.t+=dt;const G=HO.G,on=G.phase==='rally'&&G.last===HO.side&&HO.t<2,c=root.rotation.y>1?-1:1,put=(m,p)=>m.position.set((p.x-root.position.x)*c,p.y,(p.z-root.position.z)*c);let any=on;
        holes.forEach((m,i)=>{const q=HO.at[i];if(!q){m.visible=false;return}const a=HO.t-i*.06,end=q.t+.42,u=clamp(a/.16,0,1),k=(u<1?u*(2.2-1.2*u):1)*clamp((end-a)/.2,0,1);m.visible=k>.01;if(!m.visible)return;any=true;put(m,q);m.scale.setScalar(.42*k*(1+.05*Math.sin(HO.t*30)));m.material.rotation=way({seed:i?1:0})*HO.t*11});
        glow.visible=on;if(on){put(glow,G.ball.p);glow.scale.setScalar(.3+.05*Math.sin(HO.t*40))}if(!any)HO=null}
      first=false}};
}};
