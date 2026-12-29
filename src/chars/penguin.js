/* กวินลื่น เพนกวินจักรพรรดิพุงพลุ้ย มั่นใจว่าตัวเองเป็นแชมป์ตั้งแต่ยังไม่แข่ง */
export default {
id:'penguin', name:'กวินลื่น', title:'ว่าที่แชมป์ขั้วโลกใต้',
quote:{hi:'แชมป์มาแล้ว ขอลายเซ็นไหม',win:'ง่ายกว่าไถลลงเนินอีก',lose:'พื้นมันลื่น ไม่ได้แพ้สักหน่อย'},
stats:{power:2,speed:5,reach:2,spin:3,control:4}, style:{drive:3,block:2,drop:1.5},
/* สไลด์น้ำแข็ง: ลอยข้ามเน็ตช้ากว่าปกติให้คนรับตายใจ พอแตะโต๊ะแล้วไม่เด้ง ไถลเรียดผิวโต๊ะเหมือนลูกฮอกกี้และพุ่งเร็วขึ้น
   แรงพยุงทำงานเฉพาะลูกที่แตะโต๊ะแล้ว (ต่ำและแทบไม่ตก) เหนือโต๊ะฝั่งคนรับ
   ลูกเริ่มลอยขึ้นเมื่อไรแรงพยุงลดเอง จึงยังเรียดโต๊ะแม้ในด่านแรงดึงดูดต่ำ */
super:{name:'สไลด์น้ำแข็ง',text:'มาช้า ๆ แต่พอแตะโต๊ะแล้วไม่เด้ง ไถลเรียดพุ่งปรู๊ด ต้องช้อนให้ทัน',color:'#8fe6ff',v:.92,spin:.8,bite:.24,
  force(p,v,S){const d=-p.z*S.s;return{x:0,y:d>.08&&d<1.36&&p.y<.87&&v.y>-.75&&v.y<.75?Math.max(0,Math.min(9.4,9.4-(v.y-.3)*30)):0,z:0}},
  bounce(b){b.v.y=.3;b.v.z*=1.6;b.v.x*=1.35;b.w.x*=.2;b.w.y*=.2;b.w.z*=.2},
  /* เสียงใบมีดไถลน้ำแข็ง เกล็ดน้ำแข็งฟุ้งตามรอยลูก */
  hit(G,S){G.snd.tone(1900,2600,.12,.14,'triangle');let on=0;for(let i=1;i<56;i++)G.later(i*.014,()=>{const p=G.ball.p;if(G.phase!=='rally'||G.last!==S.side||p.z*S.s>-.02||p.y>.84||Math.abs(G.ball.v.y)>.76)return;
    if(!on++){G.snd.noise(2600,1.6,.34,.5);G.snd.noise(6800,.8,.22,.28,'highpass');G.snd.tone(900,2300,.2,.18);G.burst(p,2)}else if(on%2)G.dust(p)})}},
look(K){
  const {THREE,add,rbox,lathe,limb,toon,flat,merge,cvs,clamp,lerp,INKF,calm}=K,o={cast:true,ink:true},V=THREE.Vector3,Qn=THREE.Quaternion,PI=Math.PI,amp=calm?.4:1;
  const navy=0x2f4d9c,white=0xffffff,org=0xff8a1c,deep=0xe5640c,red=0xe32b2b,gold=0xffc02e,ice=0x35c3d8,ink=0x1b2233;
  /* รวมหลายสีเป็นชิ้นเดียว ประหยัดการวาด */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=toon(white,{vertexColors:true}),fvc=flat(white,{vertexColors:true}),inkF=flat(ink);
  const ball=(r,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  const horn=(pts,r0,r1,n=8,m=6)=>{const c=new THREE.CatmullRomCurve3(pts.map(a=>new V(...a))),g=new THREE.TubeGeometry(c,n,1,m),p=g.attributes.position,q=new V;for(let i=0;i<=n;i++){const r=lerp(r0,r1,i/n);c.getPointAt(i/n,q);for(let j=0;j<=m;j++){const k=i*(m+1)+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}return g};
  /* ผิวจากสูตร f(u,v) -> [x,y,z,u,v] เชื่อมรอยต่อให้เรียบ cu/cv = วนครบรอบ */
  const grid=(nu,nv,f,cu=true,cv=false)=>{const P=[],U=[],I=[],n=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=f(i/nu,j/nv);P.push(a[0],a[1],a[2]);U.push(a[3]??i/nu,a[4]??j/nv)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;I.push(a,b,d,a,d,c)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
    const N=g.attributes.normal,q=new V,jn=(a,b)=>{q.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,q.x,q.y,q.z);N.setXYZ(b,q.x,q.y,q.z)};
    if(cu)for(let j=0;j<=nv;j++)jn(j*n,j*n+nu);if(cv)for(let i=0;i<=nu;i++)jn(i,nv*n+i);return g};
  /* ทรงลำตัว: [y, กว้าง, พุงหน้า, หลัง] พุงห้อยไปข้างหน้า */
  const PR=[[-.435,.0,.0,.0],[-.42,.14,.14,.1],[-.365,.232,.235,.165],[-.28,.288,.3,.2],[-.16,.316,.332,.218],[-.03,.306,.318,.22],[.09,.274,.27,.21],[.21,.234,.214,.19],[.32,.193,.17,.168],[.42,.155,.14,.146],[.51,.118,.112,.118],[.57,.0,.0,.0]];
  const rad=(y,k)=>{let i=1;while(i<PR.length-1&&PR[i][0]<y)i++;const a=PR[i-1],b=PR[i],h=b[0]-a[0],t=clamp((y-a[0])/h,0,1),pa=PR[i-2]||a,pb=PR[i+1]||b,ma=i<2?(b[k]-a[k])*2.4:(b[k]-pa[k])/(b[0]-pa[0])*h,mb=i>PR.length-2?(b[k]-a[k])*2:(pb[k]-a[k])/(pb[0]-a[0])*h,t2=t*t,t3=t2*t;return Math.max(0,(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*ma+(3*t2-2*t3)*b[k]+(t3-t2)*mb)};
  const zc=y=>y<0?.2*y:0,on=(f,y,e=0)=>[(rad(y,1)+e)*Math.sin(f),y,(rad(y,Math.cos(f)>0?3:2)+e)*Math.cos(f)+zc(y)];

  const armM=toon(navy),foreM=toon(white,{vertexColors:true}),legM=toon(white,{vertexColors:true}),shinM=toon(white,{vertexColors:true});
  let trunk,belly,tailT,top,rk,jaw,beak,gog,strap,lensM,tuft,blush,fishT,md='normal',parts=null,first=true,lp=0;
  const eyes=[],smile=[],cubes=[],puffs=[],hands=[],feet=[],tails=[];
  const sp=()=>({x:0,v:0}),pull=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sB=sp(),sG=sp(),sGz=sp(),sT=sp(),sTx=sp(),sW=sp(),sJ=sp();sG.x=1;
  const ST={ph:0,roll:0,step:0,w:0,d:1,far:0,E:0,X:0,Y:0,E0:0,X0:0,out:1,act:'',ck:0,lim:0,fl:0,wp:0},q2=new Qn,q3=new Qn,DQ=new Qn,RQ=new Qn,HQ=new Qn,DP=new V,O=new V,P0=new V,eu=new THREE.Euler;

  /* ริบบิ้นนุ่ม: แถบสีหลายช่วงบนเส้นกลางเดียวกัน ใช้กับผ้าพันคอ */
  const N=11,RS=8,CS=[];for(let j=0;j<RS;j++){const a=(j+.5)/RS*2*PI,c=Math.cos(a),s=Math.sin(a);CS.push([Math.sign(c)*Math.pow(Math.abs(c),.45),Math.sign(s)*Math.pow(Math.abs(s),.8),c*.5,s])}
  const T=new V,W=new V,M=new V,C=new V,U=new V,Zt=new V,Qi=new Qn,WB=new V;
  const mkTail=(par,rest,hang,slide,w,seed)=>{const S=p=>{const c=new THREE.CatmullRomCurve3(p.map(a=>new V(...a)));return Array.from({length:N},(_,i)=>c.getPointAt(i/(N-1)))};
    const strips=[],R=red,H=0xfff6e6;let u=0;for(const [e,col,n] of[[.6,R,9],[.7,H,2],[.79,R,2],[.86,H,2],[.945,R,2]]){strips.push({a:u,b:e,n,off:0,w:1,col});u=e}
    for(let k=0;k<5;k++)strips.push({a:.935,b:1,n:1,off:(k-2)*.43,w:.15,col:H,tip:1});
    const rings=[],col=[],ix=[],q=new THREE.Color();for(const s of strips){q.set(s.col);const m0=rings.length;for(let i=-1;i<=s.n+1;i++){const f=clamp(i/s.n,0,1);rings.push({u:lerp(s.a,s.b,f),off:s.off,w:s.w*(s.tip?1-.35*f:1),z:i<0||i>s.n?0:1});for(let j=0;j<RS;j++)col.push(q.r,q.g,q.b)}
      for(let i=m0;i<rings.length-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;ix.push(a,b,a+RS,b,b+RS,a+RS)}}
    const g=new THREE.BufferGeometry(),n=rings.length*RS;for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);
    const v=()=>Array.from({length:N},()=>new V),a={rest:S(rest),hang:S(hang),slide:S(slide),cur:v(),d:v(),v:v(),w:v(),rings,g,wd:w,seed};a.cur.forEach((c,i)=>c.copy(a.rest[i]));shape(a,0,0);const m=add(par,g,vc,o);m.frustumCulled=m.children[0].frustumCulled=false;tails.push(a)};
  function shape(a,t,flatK){const P=a.g.attributes.position,Nn=a.g.attributes.normal,c=a.cur;WB.set(lerp(.2,1,flatK),lerp(.85,.05,flatK),lerp(.5,.05,flatK));
    a.rings.forEach((r,ri)=>{const f=Math.min(r.u*(N-1),N-1.001),i=Math.floor(f),k=f-i,p0=c[Math.max(0,i-1)],p1=c[i],p2=c[i+1],p3=c[Math.min(N-1,i+2)],k2=k*k,k3=k2*k;
      for(const x of['x','y','z']){const m1=(p2[x]-p0[x])/2,m2=(p3[x]-p1[x])/2;C[x]=(2*k3-3*k2+1)*p1[x]+(k3-2*k2+k)*m1+(3*k2-2*k3)*p2[x]+(k3-k2)*m2;T[x]=(6*k2-6*k)*p1[x]+(3*k2-4*k+1)*m1+(6*k-6*k2)*p2[x]+(3*k2-2*k)*m2}
      T.normalize();W.copy(WB).addScaledVector(T,-WB.dot(T)).normalize();M.crossVectors(T,W);const tw=Math.sin(t*2.7-r.u*5+a.seed)*.5*r.u*(1-flatK*.6),cw=Math.cos(tw),sw=Math.sin(tw),wx=W.x*cw+M.x*sw,wy=W.y*cw+M.y*sw,wz=W.z*cw+M.z*sw,mx=M.x*cw-W.x*sw,my=M.y*cw-W.y*sw,mz=M.z*cw-W.z*sw;
      const w=a.wd*(.8+.42*r.u),th=.016;for(let j=0;j<RS;j++){const q=CS[j],x=(r.off+q[0]*r.w*r.z)*w,y=q[1]*th*r.z,n=ri*RS+j,l=1/Math.hypot(q[2],q[3]);P.setXYZ(n,C.x+wx*x+mx*y,C.y+wy*x+my*y,C.z+wz*x+mz*y);const e=r.z?0:(a.rings[ri+1]&&a.rings[ri+1].u===r.u&&a.rings[ri+1].off===r.off?-1:1);Nn.setXYZ(n,r.z?(wx*q[2]+mx*q[3])*l:T.x*e,r.z?(wy*q[2]+my*q[3])*l:T.y*e,r.z?(wz*q[2]+mz*q[3])*l:T.z*e)}});
    P.needsUpdate=Nn.needsUpdate=true}

  /* แว่นสกี: ขอบกับเลนส์โค้งตามหัว บากตรงดั้ง */
  const GA=.158,GB=.066,gp=(a,k,r)=>{const c=Math.cos(a),s=Math.sin(a);let x=GA*k*Math.sign(c)*Math.pow(Math.abs(c),.62),y=GB*k*Math.sign(s)*Math.pow(Math.abs(s),.72);if(s<0)y+=.03*k*k*Math.exp(-((x/.034)**2));const z=x/.19,e=y/.19;return[r*Math.sin(z)*Math.cos(e),r*Math.sin(e),-r*Math.cos(z)*Math.cos(e),.5-x/(2*GA),.5+y/(2*GB)]};
  /* สายรัดแว่น: ลากจากข้างแว่นอ้อมไปท้ายทอย ไม่ว่าแว่นจะอยู่ตรงไหน */
  const SN=12,SR=6,SC=[[-1,.35],[-.8,1],[.8,1],[1,.35],[.8,-.6],[-.8,-.6]],sP=new V,sBk=new V(0,-.12,.99),sD=new V,sW2=new V,sM=new V,sA=new V;
  const strapAt=(th,tz)=>{const P=strap.attributes.position,Nn=strap.attributes.normal;for(const s of[-1,1]){sP.set(s*.7,0,-.71).applyAxisAngle(sA.set(1,0,0),th).applyAxisAngle(sA.set(0,0,1),tz);const an=Math.acos(clamp(sP.dot(sBk),-1,1)),q=Math.sin(an);
      for(let i=0;i<=SN;i++){const f=i/SN,a=Math.sin((1-f)*an)/q,b=Math.sin(f*an)/q;sD.copy(sP).multiplyScalar(a).addScaledVector(sBk,b).normalize();sM.copy(sBk).sub(sP);sW2.crossVectors(sD,sM).normalize();
        for(let j=0;j<SR;j++){const c=SC[j],n=((s>0?SN+1:0)+i)*SR+j,w=.021*c[0],h=.004+.008*c[1];sM.set(sD.x*(.182+h),sD.y*(.172+h),sD.z*(.178+h)).addScaledVector(sW2,w);P.setXYZ(n,sM.x,sM.y,sM.z);sM.copy(sD).multiplyScalar(c[1]).addScaledVector(sW2,c[0]).normalize();Nn.setXYZ(n,sM.x,sM.y,sM.z)}}}P.needsUpdate=Nn.needsUpdate=true};

  /* ครีบ: แบนตามแนวแขน หันด้านแบนออกข้างเสมอ */
  const DN=new V,AX=new V,XX=new V,ZZ=new V,q1=new Qn,mt=new THREE.Matrix4;
  const fin=(m,s,tw)=>{AX.set(0,1,0).applyQuaternion(m.quaternion);DN.set(0,-1,0).applyQuaternion(trunk.quaternion);q1.setFromUnitVectors(DN,AX);XX.set(s,0,0).applyQuaternion(trunk.quaternion).applyQuaternion(q1).applyAxisAngle(AX,s*tw);ZZ.crossVectors(XX,AX);m.quaternion.setFromRotationMatrix(mt.makeBasis(XX,AX,ZZ))};
  const leg=m=>{AX.set(0,1,0).applyQuaternion(m.quaternion);ZZ.set(0,0,1).applyQuaternion(trunk.quaternion);ZZ.addScaledVector(AX,-ZZ.dot(AX)).normalize();XX.crossVectors(AX,ZZ);m.quaternion.setFromRotationMatrix(mt.makeBasis(XX,AX,ZZ))};
  const reg=(m,g)=>{m.geometry.dispose();m.geometry=g;if(m.children[0])m.children[0].geometry=g};

  return{shoulder:.168,shoulderY:.35,neck:.655,
    limbs:{arm:{c:navy,m:armM,r:[.06,.058]},fore:{c:navy,m:foreM,r:[.05,.05]},leg:{c:white,m:legM,r:[.075,.056]},shin:{c:org,m:shinM,r:[.044,.036]},hand:{c:navy}},

    torso(g){trunk=g;belly=new THREE.Group();g.add(belly);
      /* พุงขาว อกเหลืองแบบเพนกวินจักรพรรดิ หลังน้ำเงิน */
      const px=y=>(1-(y+.435)/1.005)*512,side=[[.6,.5],[.45,.66],[.33,.82],[.18,.96],[0,1.06],[-.2,1.1],[-.33,1.02],[-.435,.9]];
      const skin=cvs(512,512,c=>{c.fillStyle='#2f4d9c';c.fillRect(0,0,512,512);const X=a=>256+a/(2*PI)*512;c.beginPath();c.moveTo(X(-side[0][1]),px(side[0][0]));for(const [y,a] of side)c.lineTo(X(-a),px(y));for(const [y,a] of[...side].reverse())c.lineTo(X(a),px(y));c.closePath();c.fillStyle='#ffffff';c.fill();c.save();c.clip();
        for(const [y,h] of[[.2,'#ffeaa6'],[.27,'#ffc02e']]){c.fillStyle=h;c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(512,px(y+.14));c.quadraticCurveTo(256,px(y-.1),0,px(y+.14));c.fill()}c.restore()});
      add(belly,grid(36,20,(u,v)=>{const y=-.435+1.005*(.5-.5*Math.cos(PI*v))*.6+1.005*v*.4,p=on(u*2*PI,y);return[...p,u,(y+.435)/1.005]}),toon(white,{map:skin}),o);
      /* ป้ายที่เขียนเองติดหลัง */
      const tx=cvs(512,330,(c,w,h)=>{c.fillStyle='#ffc02e';c.fillRect(0,0,w,h);c.fillStyle='#fffdf4';c.fillRect(20,20,w-40,h-40);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#22366f';c.font='800 178px Kanit, Tahoma';c.fillText('แชมป์',w/2,282);c.save();c.translate(150,112);c.rotate(-.09);c.fillStyle='#e32b2b';c.font='800 82px Kanit, Tahoma';c.fillText('ว่าที่',0,0);c.restore()});
      const bw=.8,y0=-.13,y1=.195,nx=14,ny=9;add(belly,grid(nx,ny,(u,v)=>{const ed=u<.001||u>.999||v<.001||v>.999,a=clamp((u*nx-1)/(nx-2),0,1),b=clamp((v*ny-1)/(ny-2),0,1),y=lerp(y0,y1,b),k=lerp(1,1.12,b);return[...on((a-.5)*2*bw*k*.72,y,ed?-.012:.011),a,b]},false),toon(white,{map:tx}),o);
      tailT=new THREE.Group();tailT.position.set(0,-.285,.115);belly.add(tailT);
      add(tailT,lathe([[0,-.06],[.09,-.04],[.098,.02],[.076,.09],[.046,.15],[.018,.185],[0,.19]],12).scale(1,1,.46).rotateX(PI/2),toon(navy),o);
      /* ผ้าพันคอไหมพรม พันสองรอบ เกลียวเป็นลอนใหญ่ */
      const roll=(R,r,y,tl,k,ph)=>grid(k*3,6,(u,v)=>{const a=u*2*PI,b=v*2*PI,q=r*(1+.13*Math.cos(a*k+b*1+ph)),x=(R+q*Math.cos(b)),h=q*Math.sin(b);return[x*Math.sin(a),y+h+tl*Math.cos(a),x*Math.cos(a)*.98-.004]},true,true);
      add(g,merge([roll(.128,.042,.452,.022,14,0),roll(.112,.04,.515,.03,13,1.5)]),toon(red),o);
      /* ชายผ้ายาวสองข้าง ปลิวไปข้างหลัง */
      add(g,ball(.044,-.07,.475,.142,1.1,1,.9,12),toon(red),o);
      mkTail(g,[[-.075,.485,.145],[-.155,.53,.21],[-.245,.5,.28],[-.31,.44,.34],[-.35,.47,.42]],[[-.075,.485,.145],[-.115,.4,.2],[-.135,.26,.225],[-.15,.1,.24],[-.15,-.06,.24]],[[-.075,.485,.145],[-.1,.38,.25],[-.12,.22,.3],[-.14,.04,.32],[-.13,-.14,.35]],.062,0);
      mkTail(g,[[-.065,.465,.15],[-.105,.42,.24],[-.175,.37,.31],[-.245,.31,.37],[-.285,.31,.45]],[[-.065,.465,.15],[-.05,.38,.2],[-.04,.27,.22],[-.03,.15,.235],[-.03,.03,.24]],[[-.065,.465,.15],[-.05,.35,.25],[-.03,.2,.28],[-.01,.05,.3],[-.02,-.08,.33]],.056,2);
      /* ละอองหิมะตอนไถลพุง */
      const pf=merge([ball(.05,0,0,0,1,1,1,7),ball(.036,.045,-.01,.015,1,1,1,6),ball(.032,-.04,-.012,-.01,1,1,1,6)]);for(let i=0;i<4;i++){const q=add(g,pf,flat(white,{transparent:true,opacity:.95}),{at:[0,.3,-.1],sc:.001});q.visible=false;puffs.push(q)}},

    head(h){top=new THREE.Group();h.add(top);
      /* หน้ากากขาวรูปหัวใจ แก้มเหลืองทอง */
      const skin=cvs(1024,512,c=>{c.fillStyle='#2f4d9c';c.fillRect(0,0,1024,512);const E=(x,y,a,b,r,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()};
        for(const s of[-1,1]){E(768+s*218,272,42,66,s*.3,'#ffc02e');E(768+s*206,330,54,66,0,'#ffc02e')}
        for(const s of[-1,1])E(768+s*76,240,62,80,s*.12,'#ffffff');E(768,326,128,74,0,'#ffffff')});
      add(top,new THREE.SphereGeometry(1,28,18).scale(.182,.172,.178),toon(white,{map:skin}),o);
      /* ตาปรือแบบมั่นหน้า */
      const cap=paint([[new THREE.SphereGeometry(.059,16,6,0,PI*2,0,PI/2),navy],[new THREE.TorusGeometry(.0565,.0062,5,20).rotateX(PI/2),ink]]),arc=new THREE.TorusGeometry(.033,.0085,5,12,PI);
      for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.066,.036,-.134);e.rotation.y=-s*.2;e.scale.set(1.14,1.26,.95);top.add(e);add(e,new THREE.SphereGeometry(.054,14,10),toon(white),o);
        const pu=new THREE.Group();e.add(pu);add(pu,paint([[ball(.0285,-s*.006,-.004,-.0435,.88,1.12,.45,14),ink],[ball(.0095,-s*.006-.009,.008,-.056,1,1,.6,8),white]]),fvc);
        const l=new THREE.Group();l.rotation.order='ZXY';e.add(l);add(l,cap,vc);const a=add(e,arc,inkF,{at:[0,-.012,-.057]});eyes.push({s,pu,l,a,x:0,z:0});
        cubes.push(add(top,rbox(.042,.042,.042,.009,2),toon(0xa6ecff,{emissive:0x1c4a66}),{sc:.001,ink:INKF}))}
      blush=add(top,merge([ball(.03,-.128,-.042,-.128,.8,.6,.5,10),ball(.03,.128,-.042,-.128,.8,.6,.5,10)]),flat(0xff9a9a));
      /* จะงอยปาก บนล่างแยกกัน อ้าหัวเราะได้ */
      beak=new THREE.Group();beak.position.set(0,-.036,-.142);top.add(beak);
      const bill=(p,w,h,dip,n)=>{const q=lathe(p,n).scale(w,1,h).rotateX(-PI/2),a=q.attributes.position;for(let i=0;i<a.count;i++){const l=Math.max(0,-a.getZ(i));a.setY(i,a.getY(i)*(a.getY(i)<0?.72:1.15)-dip*l*l)}q.computeVertexNormals();return q};
      add(beak,bill([[0,-.03],[.076,-.03],[.076,.02],[.064,.065],[.046,.105],[.027,.138],[.012,.155],[0,.158]],1.14,.6,1.7,18).translate(0,.012,0),toon(org),o);
      jaw=new THREE.Group();jaw.position.set(0,-.016,.01);beak.add(jaw);
      add(jaw,paint([[bill([[0,-.03],[.058,-.03],[.056,.02],[.044,.06],[.028,.09],[.011,.108],[0,.11]],1.12,.44,1.2,14).translate(0,-.006,0),deep],[lathe([[0,-.03],[.05,-.02],[.047,.02],[.036,.056],[.02,.08],[0,.092]],12).scale(1.05,1,.2).rotateX(-PI/2+.02).translate(0,.01,0),0xa3203a]]),vc,o);
      for(const s of[-1,1]){const m=add(top,horn([[s*.066,-.054,-.176],[s*.09,-.048,-.164],[s*.108,-.026,-.153]],.0062,.0052,6,5),inkF);smile.push({s,m})}
      /* แว่นสกีดันขึ้นหน้าผาก พลังเต็มเมื่อไรดึงลงมาปิดตา */
      gog=new THREE.Group();top.add(gog);
      const fr=[[.78,.206],[.78,.222],[.84,.2275],[.93,.2255],[1,.215],[1.01,.198],[.99,.165]];
      add(gog,grid(44,6,(u,v)=>{const q=fr[Math.round(v*6)];return gp(u*2*PI,q[0],q[1])}),toon(white),o);
      const lx=cvs(256,128,(c,w,h)=>{const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'#1fd0e6');a.addColorStop(.5,'#1fd0e6');a.addColorStop(.5,'#1498c9');a.addColorStop(1,'#1498c9');c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle='#e9fdff';for(const [x,q] of[[70,30],[112,12]]){c.beginPath();c.moveTo(x+34,0);c.lineTo(x+34+q,0);c.lineTo(x-34+q,h);c.lineTo(x-34,h);c.fill()}});
      lensM=toon(white,{map:lx,emissive:0x0c5a78,emissiveIntensity:.6});add(gog,grid(36,5,(u,v)=>gp(-u*2*PI,(1-v)*.8,.2125+.012*(1-(1-v)*(1-v)))),lensM);
      strap=new THREE.BufferGeometry();{const n=(SN+1)*SR*2,ix=[];for(const k of['position','normal'])strap.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));strap.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));for(const b of[0,1])for(let i=0;i<SN;i++)for(let j=0;j<SR;j++){const a=((b?SN+1:0)+i)*SR,p=a+j,q=a+(j+1)%SR;b?ix.push(p,p+SR,q,q,p+SR,q+SR):ix.push(p,p+SR,q,q,p+SR,q+SR)}strap.setIndex(ix)}
      strapAt(1.02,0);const sm=add(top,strap,toon(red,{side:THREE.DoubleSide}),{ink:INKF});sm.frustumCulled=sm.children[0].frustumCulled=false;gog.rotation.x=1.02;
      /* ขนกระดกท้ายหัว */
      tuft=new THREE.Group();tuft.position.set(0,.155,.055);top.add(tuft);add(tuft,merge([horn([[0,-.02,0],[0,.045,.012],[-.01,.085,.05]],.022,.004,7,6),horn([[.012,-.02,.01],[.035,.035,.03],[.045,.06,.07]],.019,.004,6,6),horn([[-.012,-.02,.01],[-.034,.03,.03],[-.05,.05,.068]],.019,.004,6,6)]),toon(navy),o)},

    hand(g,side){const s=side==='R'?1:-1;add(g,paint(s>0?[[lathe([[0,-.05],[.042,-.04],[.057,0],[.05,.034],[.028,.052],[0,.058]],14).scale(.72,1,1),navy]]:[[lathe([[0,-.05],[.046,-.04],[.058,0],[.05,.055],[.03,.1],[.012,.118],[0,.12]],14).scale(.42,1,1),navy],[ball(1,-.008,.03,0,.019,.066,.042,10),white]]),vc,o);hands.push({g,s})},
    foot(g,side){const s=side==='R'?1:-1,q=[ball(1,0,.026,-.07,.085,.026,.11,10),ball(1,0,.06,.02,.044,.05,.048,8)];for(const a of[-.46,0,.46])q.push(ball(1,0,0,-.075,.043,.034,.097,8).rotateY(-a).translate(0,.034,-.085));
      add(g,merge(q).rotateY(-s*.12).scale(1.08,1,1.05),toon(org),o);feet.push(g)},

    /* ไม้ปิงปองรูปปลา ของโปรด */
    racket:{grip:0xc98b4e,build(g){rk=g;const d=lathe([[0,-.0125],[.07,-.0125],[.084,-.007],[.087,0],[.084,.007],[.07,.0125],[0,.0125]],24).rotateX(PI/2).scale(1,1.09,1).translate(0,.16,0),f=(p,z=.012)=>new THREE.ExtrudeGeometry(new THREE.Shape(p.map(a=>new THREE.Vector2(...a))),{depth:z,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:1,steps:1}).translate(0,0,-z/2);
      add(g,paint([[d,ice],[ball(1,-.03,.155,0,.05,.078,.0165,14),0xe4fbff],[f([[.07,.115],[.118,.13],[.112,.165],[.078,.205]]),gold],[f([[-.07,.14],[-.108,.115],[-.1,.15],[-.078,.175]],.01),gold]]),vc,{cast:true,ink:INKF});
      fishT=add(g,f([[0,.01],[.055,-.062],[.018,-.05],[0,-.038],[-.018,-.05],[-.055,-.062]]),toon(gold),{at:[0,-.05,0],ink:INKF});
      add(g,paint([[ball(.019,.018,.208,0,1,1,1,10),white],[ball(.0115,.02,.21,0,1,1,1.85,8),ink]]),fvc)}},

    mood(f){md=f;const shut=f==='happy'||f==='blink';for(const e of eyes){e.a.visible=shut;e.a.rotation.z=f==='happy'?0:PI;e.a.position.y=f==='happy'?-.014:.004;e.pu.visible=!shut;const k=f==='focus'?.82:f==='sad'?1.18:1;e.pu.scale.set(k,k,1);
        e.x=shut?-1.57:f==='focus'?.3:f==='sad'?.42:e.s>0?.04:.3;e.z=shut?0:e.s*(f==='focus'?.42:f==='sad'?-.42:e.s>0?.06:-.16)}
      blush.visible=f==='happy';for(const {s,m} of smile){const k=f==='happy'?1.15:f==='sad'||f==='focus'?.001:s>0?.75:1.12;m.scale.setScalar(k)}},

    tick({t,dt,vx,speed,act,yaw,power}){dt=Math.min(dt,.04);const ez=k=>first?1:1-Math.exp(-dt*k),win=act==='win',lose=act==='lose',full=power>=1&&!lose&&!win,root=trunk.parent;
      if(!parts&&root){const by=m=>root.children.filter(c=>c.material===m);parts={ua:by(armM),fa:by(foreM),ul:by(legM),ll:by(shinM)};
        const u=limb(.062,.06,.2).scale(.62,1,1),f=paint([[lathe([[0,-.15],[.042,-.135],[.06,-.1],[.068,0],[.062,.09],[.045,.125],[0,.14]],14).scale(.44,1,1),navy],[lathe([[0,-.12],[.035,-.1],[.05,0],[.044,.09],[0,.12]],12).scale(.36,1,1).translate(-.019,0,0),white]]);for(const m of parts.ua)reg(m,u);for(const m of parts.fa)reg(m,f);
        const hf=(p,b)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),8,b?-PI*.4:PI*.4,b?PI*.8:PI*1.2),two=p=>[[hf(p,1),navy],[hf(p,0),white]];
        const lg=paint(two([[0,-.22],[.08,-.2],[.1,-.1],[.1,.1],[.07,.18],[0,.2]])),sh=paint([...two([[0,-.21],[.07,-.19],[.094,-.1],[.1,-.01],[.094,.03],[.05,.035],[0,.035]]),[limb(.042,.04,.24).translate(0,.03,0),org]]);for(const m of parts.ul)reg(m,lg);for(const m of parts.ll)reg(m,sh)}
      motion(t,dt,vx,speed,act,yaw,win,ez);
      /* แว่น: พลังเต็มดึงลงปิดตา ปล่อยท่าแล้วเด้งกลับ แพ้แล้วเอียงกะเท่เร่ */
      if(lp>.98&&power<.5)sG.v=9;lp=power;if(first)sG.x=full?0:1;pull(sG,full?0:lose?.72:1,210,17,dt);pull(sGz,(lose?.3:0)+(win?Math.sin(t*12)*.05*amp:0),120,8,dt);
      const th=sG.x*1.02+Math.sin(t*1.7)*.012;if(!first){gog.rotation.set(th,0,sGz.x,'ZXY');strapAt(th,sGz.x)}lensM.emissiveIntensity=full?1.3+Math.sin(t*9)*.7:.6;
      /* ตา คาง ปาก */
      for(const e of eyes){const k=ez(20);e.l.rotation.x+=(e.x-e.l.rotation.x)*k;e.l.rotation.z+=(e.z-e.l.rotation.z)*k;e.pu.rotation.x+=((lose?-.25:md==='focus'?0:-.1)-e.pu.rotation.x)*ez(10)}
      pull(sJ,md==='happy'?.62+Math.sin(t*19)*.12*amp:md==='focus'?.1:md==='sad'?.12:.06,260,18,dt);jaw.rotation.set(-Math.max(0,sJ.x),0,md==='normal'||md==='blink'?.1:0);beak.rotation.set(md==='sad'?-.16:md==='happy'?.16:.05,0,md==='normal'?-.05:0);
      for(let i=0;i<2;i++){const c=cubes[i],u=(t*.85+i*.5)%1,s=i?1:-1;c.visible=md==='sad';if(c.visible){c.scale.setScalar(clamp(u*6,.001,1)*(u>.9?(1-u)*10:1));c.position.set(s*(.1+u*.07),-.02+u*.09-u*u*.34,-.2-u*.05);c.rotation.set(u*5,u*4*s,u*3)}}
      pull(sTx,clamp(-vx*.12,-.5,.5)+(win?Math.sin(t*15)*.2*amp:0),160,7,dt);tuft.rotation.set(-Math.min(speed,3)*.1+(lose?.5:0)+Math.sin(t*2.2)*.05,0,sTx.x);
      scarf(t,dt,speed,win,lose,full);first=false}};

  /* ท่าทาง: เดินเตาะแตะ ครีบแบน และดีใจด้วยการกระโจนไถลพุง */
  function motion(t,dt,vx,speed,act,yaw,win,ez){const s=ST,qT=trunk.quaternion,pT=trunk.position,h=top.parent;
    s.ph+=dt*(3+Math.min(speed,3)*5.2);const wd=(act==='swing'?.35:1)*(.02+Math.min(speed/1.6,1)*.105)*amp;s.roll+=(Math.sin(s.ph)*wd-s.roll)*ez(16);
    q2.setFromAxisAngle(AX.set(0,0,1),s.roll);qT.multiply(q2);
    /* ก้าวแล้วพุงกระเพื่อม */
    const st=Math.floor(s.ph/PI);if(st!==s.step){s.step=st;if(speed>.6)sB.v+=1.1*amp}
    pull(sB,Math.sin(t*2.1)*.008,190,9,dt);const b=clamp(sB.x,-.12,.12);belly.scale.set(1+b*.7,1-b,1+b*.9);
    pull(sT,Math.sin(s.ph)*(.12+Math.min(speed,3)*.12)-vx*.06+(win?Math.sin(t*22)*.35*amp:0),150,9,dt);tailT.rotation.set(-.25+(win?.35:0),clamp(sT.x,-.7,.7),0);
    if(parts){parts.ua.forEach((m,i)=>fin(m,i?1:-1,.35));parts.fa.forEach((m,i)=>fin(m,i?1:-1,.45));parts.ul.forEach(leg);parts.ll.forEach(leg)}for(const q of hands){const f=parts&&parts.fa[q.s>0?1:0];if(f)q.g.quaternion.copy(f.quaternion)}
    /* มือไหนถือไม้ */
    const hR=hands[1]?.g,hL=hands[0]?.g,hs=rk&&hL&&hR&&rk.position.distanceToSquared(hL.position)<rk.position.distanceToSquared(hR.position)?0:1;
    /* หางปลาหลบเมื่อด้ามไม้อยู่แนวเดียวกับแขน */
    if(rk&&parts&&parts.fa[hs]){AX.set(0,1,0).applyQuaternion(rk.quaternion);DN.set(0,1,0).applyQuaternion(parts.fa[hs].quaternion);const f=clamp((.78-AX.dot(DN))*4,.001,1);fishT.scale.setScalar(f);fishT.rotation.y=Math.sin(t*6)*.25*amp}
    /* จังหวะดีใจ: ย่อ กระโจน ตีพุงลงพื้น ไถลออกข้างโต๊ะ แล้วเด้งขึ้นมาเดินเตาะแตะ */
    const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    if(win){const go=d=>{const x=root0();s.w=0;s.d=Math.abs(x)>.75?-Math.sign(x):d;s.far=clamp(1.08-s.d*x,.3,1.05)*(calm?.4:1);sB.v=3*amp};if(s.act!=='win')go(root0()<0?-1:1);
      const a=s.w+=dt,A0=.4,A1=.88,A2=1.95;if(a>3.9)go(-s.d);
      const j=clamp((a-A0)/(A1-A0),0,1),r=clamp((a-A2)/.38,0,1);s.E=sm(j*1.1)*(1-sm(r));s.X=s.d*s.far*(a<A1?0:1-Math.pow(1-clamp((a-A1)/.9,0,1),2.6))*(1-sm((a-A2-.2)/1.4))-s.d*.33*s.E*(1-clamp((a-A1)/.5,0,1));
      s.Y=(a<A1?4*.5*j*(1-j):a<A1+.36?Math.abs(Math.sin((a-A1)/.18*PI))*.06*(1-(a-A1)/.36):4*.2*r*(1-r))*(calm?.5:1);if(a>=A1&&a-dt<A1)sB.v=-3.4*amp;s.E0=s.E;s.X0=s.X;s.out=0}
    else if(s.out<1&&s.E0+Math.abs(s.X0)>0){s.out=Math.min(1,s.out+dt/.42);const k=1-sm(s.out);s.E=s.E0*k;s.X=s.X0*k;s.Y=4*.16*s.out*(1-s.out)*s.E0}else s.E=s.X=s.Y=0;
    if(s.lim>.01&&parts&&hR)for(const i of[0,1])arm(i,(i?1:-1)*s.lim*.42,i===hs);
    s.act=act;const E=s.E,on=E>1e-3||Math.abs(s.X)>1e-3||s.Y>1e-3;
    /* หัวเอียงตามตัว เชิดคาง */
    const cock=act==='ready'&&t%5.6>4.3?1:0;s.ck+=(cock-s.ck)*ez(7);q3.copy(h.quaternion).invert();
    if(on){const d=s.d;mt.makeBasis(XX.set(0,0,d),AX.set(d,0,0),ZZ.set(0,1,0));q1.setFromRotationMatrix(mt);DQ.copy(qT).slerp(q1,E);q2.setFromAxisAngle(AX.set(1,0,0),Math.sin(t*9)*.05*E*amp);DQ.multiply(q2);
      DP.set(pT.x*(1-E)+s.X,lerp(pT.y,.292,E)+s.Y,pT.z);RQ.copy(qT).invert().premultiply(DQ);O.copy(pT);
      /* ครีบซ้ายกางออกกระพือ อีกข้างชูไม้นำหน้า */
      if(parts&&hR&&E>.01)arm(1-hs,(hs?1:-1)*E*(1.35+Math.sin(t*13)*.3*amp),false);
      const mv=m=>{m.position.sub(O).applyQuaternion(RQ).add(DP);m.quaternion.premultiply(RQ)};
      if(parts)for(const k in parts)parts[k].forEach(mv);for(const q of hands)mv(q.g);for(const [i,f] of feet.entries()){mv(f);q2.setFromAxisAngle(AX.set(1,0,0),E*(.5+Math.sin(t*16+i*PI)*.35*amp));f.quaternion.multiply(q2)}if(rk)mv(rk);
      P0.copy(h.position).sub(O).applyQuaternion(RQ).add(DP).sub(h.position).applyQuaternion(q3);top.position.copy(P0);
      /* ไถลไปหันมายิ้มเยาะ */
      q1.copy(RQ).multiply(h.quaternion);q2.setFromAxisAngle(AX.set(1,0,0),1.2);HQ.copy(DQ).multiply(q2);q2.setFromAxisAngle(AX.set(0,1,0),d*.75);HQ.multiply(q2);q1.slerp(HQ,E);top.quaternion.copy(q3).multiply(q1);
      pT.copy(DP);qT.copy(DQ)}
    else{top.position.set(-Math.sin(s.roll)*.62,0,0).applyQuaternion(q3);q1.setFromEuler(eu.set(.07+s.ck*.12+(act==='lose'?-.1:0),s.ck*.2,-s.roll*.5+s.ck*.13+(act==='lose'?Math.sin(t*3)*.06:0)));top.quaternion.copy(q1)}
    /* หิมะกระจายหน้าอก */
    const sl=win&&s.w>.84&&s.w<1.95;puffs.forEach((p,i)=>{p.visible=sl;if(!sl)return;const u=(s.w*2.6+i*.25)%1,g=i%2?1:-1;p.position.set(g*(.1+u*.26),.36-u*.34,-.25+u*.24);p.scale.setScalar((.5+u*1.3)*(s.w>1.7?clamp((1.95-s.w)*4,.001,1):1));p.material.opacity=1-u*u*u})}
  /* หมุนทั้งแขนรอบหัวไหล่ */
  function arm(i,a,withRk){const qT=trunk.quaternion;P0.set(i?.168:-.168,.35,0).applyQuaternion(qT).add(trunk.position);q2.setFromAxisAngle(AX.set(0,0,1).applyQuaternion(qT),a);for(const m of[parts.ua[i],parts.fa[i],hands[i].g,withRk?rk:null])if(m){m.position.sub(P0).applyQuaternion(q2).add(P0);m.quaternion.premultiply(q2)}}
  function root0(){const r=trunk.parent;return r?r.position.x*Math.cos(r.rotation.y):0}

  /* ผ้าพันคอ: จุดเรียงกัน ปลายตามหลังโคน พลิ้วตามลม ไม่ทะลุตัว */
  function scarf(t,dt,speed,win,lose,full){const s=ST,k=1-Math.exp(-dt*7);s.lim+=((lose?1:0)-s.lim)*(first?1:k);s.fl+=(s.E-s.fl)*(first?1:Math.min(1,k*1.6));trunk.updateWorldMatrix(true,false);trunk.getWorldQuaternion(Qi);Qi.invert();
    const w=full?8.5:win?10:4.2+Math.min(speed,3)*1.4,A=(lose?.12:full?1.35:.85+Math.min(speed,3)*.2)*amp,sub=dt/2;s.wp+=dt*w;
    for(const a of tails){for(let i=1;i<N;i++){const u=i/(N-1),q=Math.pow(u,1.25);T.copy(a.rest[i]).applyMatrix4(trunk.matrixWorld);if(!first){U.subVectors(T,a.w[i]);if(U.lengthSq()<.25)a.d[i].addScaledVector(U.applyQuaternion(Qi),-q*.8*amp)}a.w[i].copy(T);
        const f=s.wp-u*5.2+a.seed,b=(1-s.fl*.6)*A*q;Zt.set(Math.sin(f)*.03*b,Math.sin(f*1.0+.9)*.062*b+(full?.05*q:0),Math.cos(f)*.026*b);
        for(let r=0;r<2;r++){const K1=135-65*u,C1=10-3*u;for(const c of['x','y','z']){a.v[i][c]+=((Zt[c]-a.d[i][c])*K1-a.v[i][c]*C1)*sub;a.d[i][c]+=a.v[i][c]*sub}}a.d[i].clampLength(0,.02+.42*u);
        const c=a.cur[i];c.copy(a.rest[i]).lerp(a.hang[i],s.lim).lerp(a.slide[i],s.fl).add(a.d[i]);
        if(c.y>-.4&&c.y<.5){const rx=rad(c.y,1)+.03,rz=rad(c.y,3)+.03,z0=c.z-zc(c.y),e=Math.hypot(c.x/rx,z0/rz);if(e<1&&z0>-.02){const m=1/Math.max(e,.3);c.x*=m;c.z=z0*m+zc(c.y)}}}
      shape(a,t,Math.max(s.lim,s.fl))}}
}};
