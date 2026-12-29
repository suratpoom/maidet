/* ต่ายจันทร์ กระต่ายบนดวงจันทร์ ใจเย็น มั่นหน้า ใช้ค้อนตำโมจิแทนไม้ปิงปอง */
/* จุดตกของดาวตก: ลึกตื้นไม่เท่ากันทุกครั้ง (ระยะเลยเน็ต) */
const deep=S=>.7+.42*S.seed, HI=2.12, HANG=.2;
export default {
id:'bunny', name:'ต่ายจันทร์', title:'กระต่ายอวกาศติดโมจิ',
quote:{hi:'ขอชนะก่อนโมจิเย็นนะ',win:'ลอยตัวเลย ขอไปกินโมจิต่อ',lose:'แค่แรงโน้มถ่วงไม่เข้าข้าง'},
stats:{power:3,speed:3,reach:3,spin:3,control:5}, style:{lob:3,drop:2,block:2},
/* ดึงดาวตก: d = ระยะเลยเน็ต (ลบ = ยังอยู่ฝั่งคนตี)
   ช่วงแรกแรงดึงบังคับความเร็วให้ลูกไต่ขึ้นไปลอยค้างเหนือเน็ต เหลือแต่ทิศซ้ายขวาตามที่เล็ง พอพ้นระยะค้างก็ถูกดูดลงโต๊ะ
   เด้งแล้วไม่มีแรงอะไรอีก */
super:{name:'ดึงดาวตก',text:'ลูกลอยสูงค้างฟ้า แล้วพุ่งดิ่งเป็นดาวตก รีบตีก่อนมีวืด',color:'#5ec8ff',v:.7,spin:.4,bite:.2,
  force(p,v,S){const s=S.s,d=-p.z*s,u=-v.z*s,wall=(m,k)=>{const o=Math.abs(p.x)-m;return o>0?-Math.sign(p.x)*o*k:0};
    if(d<HANG){const near=Math.hypot(p.x-S.x0,p.y-S.y0,p.z-S.z0)<.12,K=near?140:26,fu=K*(.36+5.4*Math.max(0,-d-.02)-u),q=v.x/Math.max(u,.3),tn=q>1.4?1.4:q<-1.4?-1.4:q,m=.5+Math.max(0,-d)*.6;
      return{x:(u<.3?-K*v.x:tn*fu)+wall(m,160)-(Math.abs(p.x)>m?14*v.x:0),y:K*(7*(HI-p.y)-v.y),z:-s*fu}}
    const e=deep(S);if(d>e+.1||v.y>0&&p.y<1.6)return{x:0,y:0,z:0};
    const a=e+.06-d,b=.66-p.y,n=Math.hypot(a,b),i=a/n,j=b/n,q=v.y*i-u*j; /* q = ความเร็วที่เบี้ยวออกจากแนวดิ่ง */
    return{x:wall(.5,190)-26*v.x,y:36*j-26*q*i,z:-s*(36*i+26*q*j)}},
  bounce(b,side,S){b.v.y=1.9+.0815*(S.G??9.81);b.v.z=-S.s*4.7;b.v.x*=.5;b.w.x=-S.s*140;b.w.y=b.w.z=0},
  /* ระฆังไล่เสียงตอนลอย ดาวกะพริบตอนค้าง วงเตือนบนโต๊ะบอกจุดตก แล้วหวีดลงมาตูม */
  hit(G,S){const n=G.snd,m=G.men?.[S.side]?.look,b=G.ball;S.G=G.E.G;
    /* แรงดึงบังคับวิถีทั้งหมดอยู่แล้ว เกมจึงหาความเร็วต้นให้คอมพิวเตอร์เพี้ยนได้ ถ้าลูกจะพุ่งถอยหลังหรือแรงเกินจริง ให้เริ่มใหม่ด้วยทิศที่เล็งไว้ */
    if(!(b.v.z*-S.s>.8&&Math.hypot(b.v.x,b.v.y,b.v.z)<20)){const t=(S.seed-.5)*.8;b.v.x=(t-b.p.x)/Math.max(.6,Math.abs(b.p.z))*3.2;b.v.y=2.4;b.v.z=-S.s*3.2}
    m?.meteor?.(1.5);for(let i=0;i<7;i++)n.tone(520*Math.pow(1.19,i),520*Math.pow(1.19,i),.22,.15,'triangle',i*.07);
    let st=0,k=0,z=null;const end=()=>{z?.remove();z=null},f=()=>{const p=G.ball.p,v=G.ball.v,d=-p.z*S.s;k++;if(G.phase!=='rally'||G.last!==S.side)return end();
      if(!st&&d>-.3){st=1;z=G.zone?.({x:Math.max(-.5,Math.min(.5,p.x)),z:-S.s*deep(S),r:.3,color:'#5ec8ff'})}
      if(st===1){z?.set({x:Math.max(-.5,Math.min(.5,p.x))});z?.pulse(-.5*(.5+.5*Math.sin(k*.75)));if(k%4===0){G.burst(p,1);n.tone(2100+(k%3)*260,2000,.13,.12)}
        if(v.y<-1.5){st=2;G.burst(p,3);n.tone(2400,130,.32,.3,'sawtooth');n.noise(3800,.8,.36,.5,'bandpass',0,.03,420)}}
      else if(st===2){if(v.y>0){end();G.shake(2.6);const q={x:p.x,y:.79,z:p.z};G.burst(q,3);for(const x of[-.1,0,.1])G.dust({x:q.x+x,y:q.y,z:q.z});G.later(.05,()=>G.burst({x:q.x,y:q.y+.12,z:q.z},2));n.tone(170,34,.42,.85);n.noise(700,.6,.35,.7,'lowpass',0,0,90);return}G.burst(p,1)}
      else if(k%3===0)G.burst(p,1);
      G.later(.03,f)};G.later(.03,f)}},
look(K){
  const {THREE,add,rbox,lathe,toon,flat,merge,cvs,clamp,lerp,INKF,calm}=K,o={cast:true,ink:true},V=THREE.Vector3,PI=Math.PI,amp=calm?.4:1;
  const white=0xfbf9ff,lav=0xb9a1f7,vio=0x7a5bd6,deepV=0x33276e,gold=0xffc62e,pale=0xffe58a,carrot=0xff8326,leaf=0x3fae5a,wood=0xc98a4b,cream=0xf6d9a8;
  /* รวมหลายสีเป็นชิ้นเดียว */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);for(let n=(e.index||e.attributes.position).count;n--;)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=toon(0xffffff,{vertexColors:true}),fvc=flat(0xffffff,{vertexColors:true});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const cone=(r,l,x,y,z,dx,dy,dz,n=7)=>new THREE.ConeGeometry(r,l,n).translate(0,l*.38,0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),new V(dx,dy,dz).normalize())).translate(x,y,z);
  /* จันทร์เสี้ยวหนา ๆ หันหน้าไป +z รัศมี r */
  const moon=(r,d=.014,b=.004)=>{const s=new THREE.Shape(),c=.44,q=.78,x=(1-q*q+c*c)/2/c,y=Math.sqrt(1-x*x),a=Math.atan2(y,x),e=Math.atan2(y,x-c);s.absarc(0,0,r,a,2*PI-a,false);s.absarc(c*r,0,q*r,2*PI-e,e,true);return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:12})};
  const star=(R,r,d)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?r:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
  /* แขนขาชุดอวกาศพองเหมือนลูกโป่ง รัดข้อสีม่วง
     เกมสร้างแขนขาทรงแคปซูลให้ก่อน แล้วสลับรูปทรงตอนสร้างมือข้างเดียวกัน ถ้าหาไม่เจอก็ใช้ของเดิมได้ */
  const LM={arm:toon(white),fore:toon(white),leg:toon(white),shin:toon(white)};
  const cuff=(r,y)=>[lathe([[r*.7,y-.02],[r,y-.013],[r,y+.013],[r*.7,y+.02]],12),lav];
  const PUFF={arm:()=>[[lathe([[0,-.155],[.05,-.142],[.076,-.1],[.084,-.03],[.076,.045],[.056,.085],[.05,.13],[0,.148]],12),white],cuff(.062,.092)],
    fore:()=>[[lathe([[0,-.14],[.046,-.125],[.056,-.085],[.075,-.03],[.076,.03],[.058,.08],[0,.1]],12),white],cuff(.062,.086)],
    leg:()=>[[lathe([[0,-.2],[.075,-.18],[.102,-.12],[.112,-.03],[.102,.06],[.072,.115],[.062,.17],[0,.196]],12),white],cuff(.077,.13)],
    shin:()=>[[lathe([[0,-.2],[.064,-.185],[.076,-.135],[.1,-.075],[.106,.0],[.092,.085],[.07,.14],[0,.17]],12),white]]};
  const inflate=g=>{const a=g.parent?.children||[];for(const k in LM)for(let i=a.length;i--;)if(a[i].material===LM[k]){const m=a[i],q=paint(PUFF[k]());m.geometry.dispose();m.geometry=q;for(const c of m.children)c.geometry=q;m.material=vc;break}};

  /* ---------- หน้า ---------- */
  const HC=[0,-.008,-.022],hr=(x,y,z)=>1/Math.hypot(x/.158,y/.146,z/.15)+(z<0?.024*Math.exp(-(x*x*8+(y+.34)*(y+.34)*12)):0)+.014*Math.exp(-((Math.abs(x)-.74)**2*8+(y+.42)**2*9));
  let fc,ft,md='normal',top,ears=[],tail,flames=[],orbit,mochi;
  const X=q=>256-q*270,Y=q=>(.6-q)*270;
  const face=f=>{const c=fc.getContext('2d'),ink='#1b1f3d';c.clearRect(0,0,512,384);c.lineCap=c.lineJoin='round';c.strokeStyle=ink;
    c.fillStyle=f==='happy'?'#ff8fb4':'#ffb3cb';for(const s of[-1,1]){c.beginPath();c.ellipse(X(s*.76),Y(-.31),38,23,0,0,7);c.fill()}
    for(const s of[-1,1]){const x=X(s*.46),y=Y(.03),w=s>0?-1:1;c.save();c.translate(x,y);c.scale(1.6,1.52);c.translate(-x,-y); /* w = ทิศหางตาบนภาพ */
      c.lineWidth=13;
      if(f==='happy'){c.beginPath();c.moveTo(x-38,y+14);c.quadraticCurveTo(x,y-46,x+38,y+14);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(x+w*38,y+14);c.lineTo(x+w*52,y+2);c.stroke()}
      else if(f==='blink'){c.beginPath();c.moveTo(x-38,y+8);c.quadraticCurveTo(x,y+34,x+38,y+8);c.stroke();c.lineWidth=10;c.beginPath();c.moveTo(x+w*38,y+8);c.lineTo(x+w*53,y+10);c.stroke()}
      else{const lid=f==='sad'?-62:f==='focus'?-26:-10,sl=f==='sad'?w*14:f==='focus'?-w*15:w*3,ry=56,rx=41;
        c.save();c.beginPath();c.moveTo(x-70,y+lid+-70*sl/41);c.lineTo(x+70,y+lid+70*sl/41);c.lineTo(x+70,y+90);c.lineTo(x-70,y+90);c.closePath();c.clip();
        c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.fillStyle='#7a5bd6';c.beginPath();c.ellipse(x,y+14,rx-10,ry-24,0,0,7);c.fill();c.fillStyle=ink;c.beginPath();c.ellipse(x,y+4,rx-14,ry-26,0,0,7);c.fill();
        /* แววตาเป็นจันทร์เสี้ยว */
        c.fillStyle='#ffe58a';c.beginPath();c.arc(x-8,y+10,19,0,7);c.fill();c.fillStyle=ink;c.beginPath();c.arc(x+1,y+5,17,0,7);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(x+13,y-2+(f==='sad'?-22:f==='focus'?-4:6),8,0,7);c.fill();if(f==='sad'){c.beginPath();c.arc(x-12,y+32,9,0,7);c.fill()}
        c.restore();
        if(f!=='sad'){const hw=rx*Math.sqrt(Math.max(0,1-(lid/ry)**2))+7;c.lineWidth=14;c.beginPath();c.moveTo(x-hw,y+lid-hw*sl/41);c.lineTo(x+hw,y+lid+hw*sl/41);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(x+w*hw,y+lid+w*hw*sl/41);c.lineTo(x+w*(hw+17),y+lid+w*hw*sl/41-13);c.stroke()}
        else{c.lineWidth=10;c.beginPath();c.ellipse(x,y,rx,ry,0,PI*1.08,PI*1.92);c.stroke()}}
      /* คิ้ว ข้างหนึ่งยกสูงแบบมั่นหน้า */
      c.strokeStyle='#8d74d8';c.lineWidth=12;c.beginPath();const by=y-(f==='sad'?70:f==='focus'?50:f==='happy'?56:s<0?66:44);
      if(f==='sad'){c.moveTo(x-w*24,by-10);c.quadraticCurveTo(x+w*8,by-4,x+w*30,by+16)}else if(f==='focus'){c.moveTo(x-w*30,by+14);c.lineTo(x+w*28,by-10)}else{c.moveTo(x-28,by+(s<0?10:2));c.quadraticCurveTo(x,by-(s<0?14:6),x+28,by+(s<0?8:4))}c.stroke();c.strokeStyle=ink;c.restore()}
    /* จมูก ฟันกระต่าย ปาก */
    const nx=256,ny=Y(-.25);c.save();c.translate(nx,ny);c.scale(1.28,1.22);c.translate(-nx,-ny);c.lineWidth=9;
    const teeth=(y,h)=>{c.fillStyle='#ffffff';c.lineWidth=7;for(const x of[-15,1]){c.beginPath();c.rect(nx+x,y,15,h);c.fill();c.stroke()}};
    if(f==='happy'){c.beginPath();c.moveTo(nx-44,ny+26);c.quadraticCurveTo(nx,ny+40,nx+44,ny+26);c.quadraticCurveTo(nx+36,ny+84,nx,ny+86);c.quadraticCurveTo(nx-36,ny+84,nx-44,ny+26);c.closePath();c.fillStyle='#8c2350';c.fill();c.save();c.clip();c.fillStyle='#ff8fa8';c.beginPath();c.ellipse(nx,ny+88,26,20,0,0,7);c.fill();c.restore();teeth(ny+33,19);c.lineWidth=9;c.beginPath();c.moveTo(nx-46,ny+25);c.quadraticCurveTo(nx,ny+41,nx+46,ny+25);c.stroke()}
    else if(f==='sad'){c.beginPath();c.moveTo(nx-32,ny+54);c.quadraticCurveTo(nx-16,ny+32,nx,ny+44);c.quadraticCurveTo(nx+16,ny+32,nx+32,ny+54);c.stroke()}
    else if(f==='focus'){teeth(ny+36,17);c.lineWidth=9;c.beginPath();c.moveTo(nx-28,ny+36);c.lineTo(nx+28,ny+36);c.stroke()}
    else{teeth(ny+38,18);c.lineWidth=9;c.beginPath();c.moveTo(nx-32,ny+33);c.quadraticCurveTo(nx-14,ny+46,nx,ny+37);c.quadraticCurveTo(nx+22,ny+48,nx+50,ny+13);c.stroke()}
    c.lineWidth=8;c.beginPath();c.moveTo(nx,ny+10);c.lineTo(nx,ny+(f==='happy'?30:36));c.stroke();c.fillStyle='#ff7fa6';c.beginPath();c.moveTo(nx-23,ny-10);c.quadraticCurveTo(nx,ny-20,nx+23,ny-10);c.quadraticCurveTo(nx+18,ny+10,nx,ny+16);c.quadraticCurveTo(nx-18,ny+10,nx-23,ny-10);c.closePath();c.fill();c.stroke();c.restore();ft.needsUpdate=true};

  /* ---------- หูยาว: ข้อสามข้อ โคน กลาง ปลาย แต่ละข้อเป็นสปริง a = เอนหลัง b = เอนออกข้าง ---------- */
  const N=13,M=12,LEN=.4,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
  const POSE={normal:{'1':[[.2,.3,.85],[.22,.12,.35]],'-1':[[.1,.1,.15],[.05,1.9,.65]]},up:{'1':[[.05,0,.1],[.16,0,.06]],'-1':[[.05,0,.1],[.16,0,.06]]},lose:{'1':[[-.1,-.1,0],[1.15,1.15,.3]],'-1':[[-.1,-.1,0],[1.2,1.2,.3]]}};
  const Rz=new THREE.Euler(0,0,0,'ZXY'),T=new V,Wd=new V,Nn=new V,Pp=new V;
  const shape=e=>{const P=e.g.attributes.position,Q=e.g.attributes.normal,x=e.x;Pp.copy(e.at);for(let i=0;i<N;i++){const u=i/(N-1),k1=sm(.16,.52,u),k2=sm(.5,.95,u),a=x[0]+x[1]*k1+x[2]*k2,b=x[3]+x[4]*k1+x[5]*k2;Rz.set(a,0,-e.s*b,'ZXY');T.set(0,1,0).applyEuler(Rz);Nn.set(0,0,-1).applyEuler(Rz);Wd.set(1,0,0).applyEuler(Rz);if(i)Pp.addScaledVector(T,LEN/(N-1));
      const w=i===N-1?.006:lerp(.03,.054,sm(0,.5,u))*Math.sqrt(1-Math.pow(clamp((u-.55)/.47,0,1),2.4)),h=Math.max(.006,w*.4);
      for(let j=0;j<=M;j++){const f=j/M*2*PI,c=Math.cos(f),s=Math.sin(f),k=i*(M+1)+j,l=1/Math.hypot(c*h,s*w);P.setXYZ(k,Pp.x+Wd.x*c*w+Nn.x*s*h,Pp.y+Wd.y*c*w+Nn.y*s*h,Pp.z+Wd.z*c*w+Nn.z*s*h);Q.setXYZ(k,(Wd.x*c*h+Nn.x*s*w)*l,(Wd.y*c*h+Nn.y*s*w)*l,(Wd.z*c*h+Nn.z*s*w)*l)}}P.needsUpdate=Q.needsUpdate=true};
  const ear=(s,mat)=>{const g=new THREE.BufferGeometry(),uv=[],ix=[];for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*(M+1)*3),3));for(let i=0;i<N;i++)for(let j=0;j<=M;j++)uv.push(j/M,i/(N-1));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,c=a+M+1;ix.push(a,a+1,c,a+1,c+1,c)}g.setIndex(ix);const p=POSE.normal[s],e={s,g,at:new V(s*.086,.178,.03),x:[...p[0],...p[1]],v:[0,0,0,0,0,0]};shape(e);const m=add(top,g,mat,o);m.frustumCulled=m.children[0].frustumCulled=false;return e};
  const KS=[230,120,74],CS=[15,8.5,6];

  let first=true,lvx=0,lyaw=0,up=0,run=0,jig=0,jv=0,tx=0,tv=0,flick=0;
  return{shoulder:.19,shoulderY:.35,neck:.665,
    limbs:{arm:{c:white,m:LM.arm,r:[.078,.068]},fore:{c:white,m:LM.fore,r:[.07,.066]},leg:{c:white,m:LM.leg,r:[.096,.08]},shin:{c:white,m:LM.shin,r:[.08,.08]},hand:{c:vio}},

    torso(g){
      const J=[[0,-.11],[.11,-.108],[.165,-.08],[.184,-.032],[.172,.012],[.15,.034],[.178,.06],[.2,.12],[.203,.19],[.192,.265],[.168,.335],[.125,.388],[.09,.41],[0,.41]];
      const em=()=>moon(.056).rotateZ(.5).rotateY(PI);
      const cr=s=>{const x=s*.158,y=.215,z=.21,q=[[lathe([[0,-.135],[.012,-.13],[.024,-.08],[.037,-.02],[.045,.04],[.043,.066],[.026,.082],[0,.084]],10),carrot],[lathe([[.0405,-.012],[.0455,-.008],[.047,.01],[.0445,.014]],10),0xe05f12],[lathe([[.024,-.082],[.031,-.076],[.033,-.062],[.029,-.058]],10),0xe05f12]];
        for(const [a,b] of[[-.35,.1],[.35,.1],[0,-.25]])q.push([cone(.017,.085,0,.075,0,a,1,b,5),leaf]);return q.map(([e,h])=>[e.rotateZ(s*.12).translate(x,y,z),h])};
      add(g,paint([[lathe(J,22).scale(1.08,1,.9),white],
        [lathe([[.14,.01],[.174,.014],[.178,.034],[.174,.054],[.14,.058]],20).scale(1.08,1,.9),lav],[rbox(.076,.06,.03,.014,2).translate(0,.034,-.16),gold],
        [lathe([[.09,.375],[.142,.384],[.156,.402],[.156,.424],[.142,.446],[.11,.452],[.1,.44]],20),lav],[lathe([[.15,.404],[.163,.407],[.163,.419],[.15,.422]],20),gold],
        /* ป้ายอก */
        [new THREE.CylinderGeometry(.08,.084,.03,20).rotateX(PI/2+.14).translate(0,.262,-.168),lav],[em().rotateX(.14).translate(0,.262,-.182),gold],
        /* เป้พระจันทร์ กับแครอทไอพ่นสองข้าง */
        [lathe([[.1,-.03],[.135,-.02],[.156,.006],[.158,.03],[.146,.05],[.128,.058],[0,.056]],22).rotateX(PI/2).translate(0,.225,.175),gold],[new THREE.BoxGeometry(.33,.05,.04).translate(0,.225,.18),vio],...cr(-1),...cr(1)]),vc,o);
      /* พระจันทร์เต็มดวง มีเงากระต่าย */
      const mt=cvs(256,256,c=>{c.fillStyle='#ffe58a';c.fillRect(0,0,256,256);c.fillStyle='#ffd04a';c.beginPath();c.arc(128,128,128,0,7);c.arc(100,106,122,0,7,true);c.fill();c.fillStyle='#f0ad2c';for(const [x,y,r] of[[52,92,17],[74,196,13],[206,70,14],[214,168,20]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
        c.save();c.translate(132,150);c.rotate(.12);c.beginPath();c.ellipse(0,26,46,38,0,0,7);c.fill();for(const [x,a] of[[-20,-.12],[22,.3]]){c.save();c.translate(x,-4);c.rotate(a);c.beginPath();c.ellipse(0,-40,14,48,0,0,7);c.fill();c.restore()}c.restore()});
      add(g,new THREE.CircleGeometry(.132,30),toon(0xffffff,{map:mt}),{at:[0,.225,.2335]});
      /* หางปุย */
      tail=new THREE.Group();tail.position.set(0,-.05,.155);g.add(tail);add(tail,merge([ball(.06,0,0,.035,1,1,1,10),...[[-.038,.014],[.038,.014],[0,.044],[-.024,-.036],[.026,-.036]].map(([x,y])=>ball(.036,x,y,.052,1,1,1,7))]),toon(white),o);
      /* ไฟไอพ่นออกปลายแครอท */
      for(const s of[-1,1]){const f=new THREE.Group();f.position.set(s*.173,.085,.21);f.rotation.z=s*.12;g.add(f);add(f,paint([[lathe([[.027,-.045],[.03,-.02],[.02,.004],[0,.012]],10),0xe8fbff],[lathe([[0,-.15],[.01,-.115],[.021,-.08],[.027,-.045]],10),0x38b6ff]]),fvc,{ink:INKF});f.scale.set(.6,.3,.6);flames.push(f)}},

    head(h){top=new THREE.Group();h.add(top);
      /* โหลแก้ว: เปลือกขาวด้านหลัง ขอบม่วง หน้าเปิดใส */
      const C=[0,.012,.02],SR=.22,AL=1.14,arcs=(a0,a1,r,n)=>[...Array(n+1)].map((_,i)=>{const a=lerp(a0,a1,i/n);return[Math.max(0,Math.sin(a)*r),-Math.cos(a)*r]}); /* แกน y -> z, a วัดจากหน้า */
      const shell=(a0,a1,r,n,seg=28)=>lathe(arcs(a0,a1,r,n),seg).rotateX(PI/2).translate(...C),RZ=C[2]-Math.cos(AL)*SR,RR=Math.sin(AL)*SR;
      const grom=s=>new THREE.TorusGeometry(.041,.015,6,12).rotateX(PI/2).scale(1.05,1,.86).rotateX(.12).rotateZ(-s*.36).translate(s*.082,.204,.028);
      const cup=s=>new THREE.CylinderGeometry(.052,.058,.03,16).rotateZ(-s*PI/2).translate(s*.218,.0,.045);
      add(top,paint([[shell(AL,PI,SR,10,24),white],[new THREE.TorusGeometry(RR,.027,8,28).translate(0,C[1],RZ),lav],[grom(1),lav],[grom(-1),lav],[cup(1),lav],[cup(-1),lav],...[-1,1].map(s=>[new THREE.CylinderGeometry(.032,.036,.02,16).rotateZ(-s*PI/2).translate(s*.238,0,.045),gold]),
        [new THREE.SphereGeometry(SR+.003,3,12,PI*.5-.2,.4,.3,1.8).translate(...C),lav],[moon(.062,.01,.003).rotateZ(.5).translate(0,0,SR-.004).rotateX(-.18).translate(...C),gold]]),vc,o);
      add(top,shell(AL,PI,SR-.012,7,20),flat(deepV,{side:THREE.BackSide}));
      /* หัวขนปุย */
      const hg=new THREE.SphereGeometry(1,26,17).rotateY(PI/2),a=hg.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=hr(x,y,z);a.setXYZ(i,x*r,y*r,z*r)}hg.computeVertexNormals();
      const fluff=[[hg,white]];for(const s of[-1,1])fluff.push([cone(.034,.075,s*.136,-.052,-.03,s,-.25,-.15,6),white],[cone(.036,.075,s*.118,-.092,-.035,s*.8,-.75,-.12,6),white]);
      /* หน้าม้าปัดข้างสีม่วง */
      const lock=(r,l,x,y,z,...d)=>[lathe([[0,-r*.7],[r*.75,-r*.4],[r,r*.25],[r*.72,l*.5],[r*.3,l*.82],[0,l]],10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),new V(...d).normalize())).translate(x,y,z),lav];
      fluff.push(lock(.036,.13,.04,.112,-.07,-.92,.02,-.38),lock(.032,.1,.036,.1,-.09,-.8,-.42,-.42),lock(.03,.085,.03,.112,-.07,.88,-.12,-.4));
      add(top,paint(fluff),vc,{...o,at:HC});
      fc=document.createElement('canvas');fc.width=512;fc.height=384;ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=8;
      const pg=new THREE.PlaneGeometry(1,1,20,14),b=pg.attributes.position,U=pg.attributes.uv;for(let i=0;i<b.count;i++){const yw=(.5-U.getX(i))*512/270,pt=.6-(1-U.getY(i))*384/270,x=Math.sin(yw)*Math.cos(pt),y=Math.sin(pt),z=-Math.cos(yw)*Math.cos(pt),r=hr(x,y,z)+.0022;b.setXYZ(i,x*r,y*r,z*r)}
      add(top,pg,flat(0xffffff,{map:ft,transparent:true,side:THREE.DoubleSide}),{at:HC});face('normal');
      /* แก้วใสกับเงาวาว */
      const gl=add(top,shell(0,AL,SR-.002,5,22),flat(0xd9f1ff,{transparent:true,opacity:.08,depthWrite:false}));gl.renderOrder=1;
      const shine=(a0,a1,p0,p1)=>new THREE.LatheGeometry(arcs(a0,a1,SR,3).map(q=>new THREE.Vector2(...q)),10,p0,p1).rotateX(PI/2).translate(...C),gs=add(top,merge([shine(.8,.94,1.75,.75),shine(.8,.94,2.62,.16)]),flat(0xffffff,{transparent:true,opacity:.85,depthWrite:false}));gs.renderOrder=2;
      /* หู */
      const et=cvs(128,256,c=>{c.fillStyle='#fbf9ff';c.fillRect(0,0,128,256);c.fillStyle='#b9a1f7';c.fillRect(0,0,128,46);c.fillStyle='#ff9fc0';c.beginPath();c.ellipse(32,140,17,92,0,0,7);c.fill()}),em=toon(0xffffff,{map:et});ears=[ear(1,em),ear(-1,em)];
      /* ดาวโคจรตอนท่าไม้ตายพร้อม */
      orbit=new THREE.Group();orbit.position.set(0,.03,.01);orbit.visible=false;h.add(orbit);add(orbit,merge([0,1,2,3].map(i=>star(.036,.016,.012).translate(0,0,.29).rotateY(i*PI/2))),flat(gold),{ink:INKF})},

    foot(g){add(g,paint([[new THREE.CylinderGeometry(1,1.03,.05,20).scale(.096,1,.17).translate(0,.026,-.055),deepV],[ball(1,0,.05,-.055,.092,.125,.164,16),lav],[lathe([[.05,.118],[.094,.124],[.108,.148],[.104,.176],[.082,.19],[.05,.19]],14).translate(0,0,.016),white]]),vc,o)},
    hand(g,s){inflate(g);const k=s==='R'?1:-1;add(g,merge([ball(.058,0,0,0,1,1,1,12),ball(.026,-k*.038,.032,-.03,1,1.2,1,7)]),toon(vio),o)},
    /* ค้อนตำโมจิ หน้าค้อนกลมเท่าหน้าไม้ มีโมจิติดหนึบอยู่ด้านหน้า */
    racket:{grip:0x8a5a34,build(g){const cy=(r,d,z,n=22)=>new THREE.CylinderGeometry(r,r,d,n).rotateX(PI/2).translate(0,.158,z);
      add(g,paint([[cy(.085,.1,0),wood],[cy(.0885,.012,.034),0x8a5a34],[cy(.0885,.012,-.034),0x8a5a34],[cy(.076,.004,-.051),cream],[new THREE.CylinderGeometry(.016,.016,.07,10).translate(0,.055,0),0x8a5a34],[moon(.046,.004,.001).rotateZ(.5).rotateY(PI).translate(0,.158,-.054),vio]]),vc,o);
      mochi=new THREE.Group();mochi.position.set(0,.158,.05);g.add(mochi);add(mochi,merge([ball(.078,0,.004,.0,1,.98,.36,14),ball(.026,.044,-.064,.0,1,1.6,.7,8),ball(.021,-.03,-.072,.0,1,1.3,.7,8)]),toon(0xffffff),{ink:INKF,cast:true})}},

    mood(f){md=f;face(f)},
    /* ดาวตกกำลังมา หูตั้งชี้ฟ้า */
    meteor(sec){up=sec},
    tick({t,dt,vx,speed,act,yaw,power}){dt=Math.min(dt,1/30);if(first){lvx=vx;lyaw=yaw;first=false}const h=dt/2,ax=clamp((vx-lvx)/Math.max(dt,.004),-40,40),dy=clamp((yaw-lyaw)/Math.max(dt,.004),-9,9);lvx=vx;lyaw=yaw;up=Math.max(0,up-dt);run=lerp(run,Math.min(1,speed/2.6),1-Math.exp(-dt*9));
      const win=act==='win',lose=act==='lose',P=win?POSE.up:POSE[up>0?'up':lose?'lose':'normal'],tw=(t%4.6)<.2?Math.sin((t%4.6)/.2*PI):0;
      for(const e of ears){const p=P[e.s];for(let j=0;j<3;j++){const g=[.35,.8,1][j];
          let a=p[0][j]+amp*(Math.sin(t*1.7+j*.9+e.s)*.035+run*Math.sin(t*11+j*1.1)*.13*g),b=p[1][j]+amp*(Math.sin(t*1.3+j*.8)*.03-e.s*vx*.09*g+e.s*dy*.045*g);
          if(win)b+=amp*(.3+.42*Math.sin(t*7-j*.9))*g;if(e.s>0&&j===1&&!win&&!lose)b+=tw*.5;if(e.s<0&&j===0)a+=tw*.12;
          for(let n=0;n<2;n++){e.v[j]+=((a-e.x[j])*KS[j]-e.v[j]*CS[j])*h;e.v[j+3]+=((b-e.x[j+3])*KS[j]-e.v[j+3]*CS[j]-e.s*ax*.9*g*amp)*h;e.x[j]+=e.v[j]*h;e.x[j+3]+=e.v[j+3]*h}
          e.x[j]=clamp(e.x[j],-.9,1.3);e.x[j+3]=clamp(e.x[j+3],-.7,2.4)}shape(e)}
      /* หัวเอียงมั่นหน้า ลอยเบา ๆ เหมือนอยู่บนดวงจันทร์ */
      const k=1-Math.exp(-dt*8);top.rotation.z=lerp(top.rotation.z,win?Math.sin(t*3.5)*.12*amp:lose?.16:md==='focus'?0:-.07+Math.sin(t*.9)*.035*amp,k);top.position.y=Math.sin(t*1.8)*.005*amp;
      /* ไอพ่น: ยืนเฉยไฟเลี้ยงนิดเดียว วิ่งแล้วพ่นยาว */
      flick=(Math.sin(t*47)+Math.sin(t*31+1))*.5*amp;const pw=lose?.16+.1*Math.max(0,Math.sin(t*23)):win?1.05:lerp(.32,1.25,run);flames.forEach((f,i)=>{const q=Math.max(.08,pw*(1+(i?1:-1)*flick*.14));f.scale.set(.55+.45*Math.min(1,q),q,.55+.45*Math.min(1,q))});
      /* หางกระดิก โมจิเด้งดึ๋ง */
      tv+=((-vx*.22-dy*.05+(win?Math.sin(t*16)*.4:0)*amp-tx)*150-tv*9)*dt;tx+=tv*dt;tail.rotation.y=clamp(tx,-.7,.7);tail.rotation.x=lose?.35:0;
      jv+=((clamp(Math.abs(dy)*.03,0,.3)-jig)*260-jv*9)*dt;jig=clamp(jig+jv*dt,-.35,.5);mochi.scale.set(1-jig*.25,1+jig*.35,1+jig*.8);
      orbit.visible=power>=1;if(orbit.visible){orbit.rotation.y=t*2.2*(calm?.4:1);orbit.rotation.z=.22}}}
}};
