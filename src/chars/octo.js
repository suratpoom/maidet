/* หมึกป่วน กะลาสีหมึกจอมเนียน ผิวปากทำไม่รู้ไม่ชี้ แต่ข้างหลังแอบถือป้ายเพิ่มแต้มให้ตัวเอง */
/* ลูกที่เพิ่งถูกพ่นหมึกใส่ ตัวละครฝั่งนั้นใช้วาดหยดหมึกตามลูก */
let inked=null;
export default {
id:'octo', name:'หมึกป่วน', title:'กะลาสีแปดหนวดขี้โกง',
quote:{hi:'ไม่ได้โกงนะ แค่มือเยอะเฉยๆ',win:'แต้มงอกเองนะ หมึกไม่รู้เรื่อง',lose:'หมึกหมดพอดี ไม่งั้นไม่แพ้หรอก'},
stats:{power:2,speed:2,reach:5,spin:5,control:2}, style:{top:3,drop:2.5,chop:1.5},
/* พ่นหมึก: ลูกควงเป็นเกลียวรอบแนววิ่งเหมือนหนวดหมึก แล้วเด้งหนืดเหมือนโดนปุ่มดูดยึดไว้
   d = ระยะที่วิ่งมาแล้ว แรงคูณความเร็วยกกำลังสอง ตีเบาหรือแรงเกลียวจึงกว้างเท่ากัน
   นับรอบให้ลูกอยู่ยอดเกลียวพอดีตอนข้ามเน็ต แล้วม้วนลงครบสองรอบก่อนถึงโต๊ะ */
super:{name:'พ่นหมึก',text:'หมึกเลอะจอ ลูกควงเป็นเกลียว พอเด้งแล้วหนืดช้าลง อย่ารีบตี',color:'#5a2be0',v:1.12,spin:.8,bite:.26,
  force(p,v,S){const h=Math.max(.9,S.z0*S.s),d=(S.z0-p.z)*S.s,k=3*Math.PI/h,q=v.z*v.z*k*k,e=d>h&&v.y>0?0:Math.max(0,Math.min(1,d/.15,(h*4/3-d)/.2));return{x:-S.hand*S.s*.085*q*e*Math.sin(k*d),y:.05*q*e*Math.cos(k*d),z:0}},
  bounce(b,side,S){b.v.z=-S.s*Math.min(5,Math.max(3,Math.abs(b.v.z)*.6));b.v.y=Math.min(3.1,Math.max(2.5,b.v.y));b.v.x*=.6},
  /* เสียงพ่นพรวด ฟองปุด แล้วเสียงจุ๊บตอนลูกติดปุ่มดูด */
  hit(G,S){inked={G,S};G.snd.noise(900,.7,.5,.55,'lowpass');G.snd.noise(2600,1.4,.22,.3);G.snd.tone(420,90,.34,.4,'sawtooth');let y=-1,done=false;
    for(let i=1;i<34;i++)G.later(i*.03,()=>{if(done||G.E.shot!==S)return;const v=G.ball.v.y;if(i<14&&i%3===0)G.snd.tone(260+i*34,620+i*40,.07,.16);if(y<-.4&&v>.8&&G.ball.p.z*S.s<-.2){done=true;G.snd.tone(190,980,.11,.5);G.snd.noise(1500,3,.06,.35)}y=v})},
  foe:{splat:{color:'#2f1569',n:9,size:1.15,sec:2.3}}},
look(K){
  const {side=0,THREE,add,rbox,lathe,toon,flat,merge,cvs,clamp,lerp,INKF,calm}=K,o={cast:true,ink:true},V=THREE.Vector3,PI=Math.PI,amp=calm?.35:1;
  const pur=0xa552f0,deep=0x7430cf,pink=0xf79ad6,cream=0xffe3f0,rose=0xd8609f,white=0xffffff,navy=0x27408f,ink=0x1b2233,sun=0xffc928,squid=0x2f1569;
  /* รวมหลายสีเป็นชิ้นเดียว */
  const paint=l=>{const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);for(let i=(e.index||e.attributes.position).count;i--;)c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
  const vc=toon(white,{vertexColors:true}),skin=toon(white,{vertexColors:true}),fvc=flat(white,{vertexColors:true});
  const ball=(r,x,y,z,a=1,b=1,c=1,n=14)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
  /* ผิวโค้งจากสูตร f(u,v,ที่เก็บ) ใช้ทำหัว จุด ปาก ปกเสื้อ */
  const A=new V,B=new V,C=new V,D=new V,X=new V;
  const surf=(nu,nv,f,hub)=>{const P=[],N=[],U=[],ix=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const u=j/nu,v=i/nv,e=.004;f(u,v,A);P.push(A.x,A.y,A.z);U.push(u,v);f(Math.min(u+e,1+e),v,B);f(u-e,v,C);D.subVectors(B,C);f(u,Math.min(1,v+e),B);f(u,Math.max(0,v-e),C);B.sub(C);D.cross(B);if(D.lengthSq()<1e-14)D.copy(A).sub(hub||X);D.normalize();N.push(D.x,D.y,D.z)}
    for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*(nu+1)+j,b=a+1,c=a+nu+1;ix.push(a,b,c,b,c+1,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(ix);return g};

  /* ================= หนวด: ท่อปลายเรียว ใต้ท้องสีชมพู มีปุ่มดูดสลับซ้ายขวา คำนวณรูปใหม่ทุกเฟรม ================= */
  const AN=[-47,0,47,47,95,138,180,222,265,313].map(a=>[Math.cos(a*PI/180),Math.sin(a*PI/180)]),M=AN.length;
  const cup=paint([[lathe([[1,-.3],[.86,.6],[.5,.32]],8),cream],[new THREE.CircleGeometry(.54,8).rotateX(-PI/2).translate(0,.34,0),rose]]);
  const T=new V,U=new V,W=new V,N=new V,mx=new THREE.Matrix4,M4=new THREE.Matrix4,none=new THREE.Matrix4().makeScale(1e-5,1e-5,1e-5);
  const horn=(pts,r0,r1,n=6,m=6)=>{const c=new THREE.CatmullRomCurve3(pts.map(a=>new V(...a))),g=new THREE.TubeGeometry(c,n,1,m),p=g.attributes.position,q=new V;for(let i=0;i<=n;i++){const r=lerp(r0,r1,i/n)*Math.sqrt(Math.max(.02,1-Math.pow(2*i/n-1,6)));c.getPointAt(i/n,q);for(let j=0;j<=m;j++){const k=i*(m+1)+j;p.setXYZ(k,q.x+(p.getX(k)-q.x)*r,q.y+(p.getY(k)-q.y)*r,q.z+(p.getZ(k)-q.z)*r)}}return g};
  function rope(parent,n,NR,first){const g=new THREE.BufferGeometry(),ct=n*NR*M,col=[],ix=[],p=new THREE.Color(pur),q=new THREE.Color(pink);for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(ct*3),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(ct*2),2));
    for(let k=0;k<n;k++)for(let i=0;i<NR;i++)for(let j=0;j<M;j++){const c=j<3?q:p;col.push(c.r,c.g,c.b);if(i<NR-1&&j<M-1){const a=(k*NR+i)*M+j,b=a+1,d=a+M;ix.push(a,b,d,b,d+1,d)}}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);const pads=[];for(let i=first;i<NR-2;i++)pads.push([i,i%2?1:-1]);
    const m=add(parent,g,skin,o),s=new THREE.InstancedMesh(cup,vc,n*pads.length);m.frustumCulled=m.children[0].frustumCulled=s.frustumCulled=false;parent.add(s);
    const r={c:[],r:[],u:[]};for(let k=0;k<n;k++){r.c.push([...Array(NR)].map(()=>new V));r.r.push(new Float32Array(NR).fill(.03));r.u.push(new V(0,0,-1))}
    /* เขียนตรงลงอาร์เรย์ เร็วพอสำหรับมือถือสองตัวพร้อมกัน */
    const P=g.attributes.position,Q=g.attributes.normal,I=s.instanceMatrix,np=pads.length;
    r.draw=()=>{const p=P.array,q=Q.array,e=I.array;let o3=0,z=0;for(let k=0;k<n;k++){const c=r.c[k],R=r.r[k];let ux=r.u[k].x,uy=r.u[k].y,uz=r.u[k].z,h=0;
        for(let i=0;i<NR;i++){const a=c[i?i-1:0],b=c[i<NR-1?i+1:i],m0=c[i];let tx=b.x-a.x,ty=b.y-a.y,tz=b.z-a.z,l=Math.sqrt(tx*tx+ty*ty+tz*tz);if(l<1e-5){tx=0;ty=-1;tz=0}else{tx/=l;ty/=l;tz/=l}
          let d=ux*tx+uy*ty+uz*tz;ux-=tx*d;uy-=ty*d;uz-=tz*d;l=ux*ux+uy*uy+uz*uz;if(l<1e-6){d=tx*ty+ty*tz+tz*tx;ux=ty-tx*d;uy=tz-ty*d;uz=tx-tz*d;l=ux*ux+uy*uy+uz*uz||1}l=1/Math.sqrt(l);ux*=l;uy*=l;uz*=l;
          const wx=ty*uz-tz*uy,wy=tz*ux-tx*uz,wz=tx*uy-ty*ux,end=i===NR-1,rr=end?.0015:R[i];
          for(let j=0;j<M;j++,o3+=3){const A0=AN[j][0],B0=AN[j][1],x=ux*A0+wx*B0,y=uy*A0+wy*B0,w=uz*A0+wz*B0;p[o3]=m0.x+x*rr;p[o3+1]=m0.y+y*rr;p[o3+2]=m0.z+w*rr;q[o3]=end?tx:x;q[o3+1]=end?ty:y;q[o3+2]=end?tz:w}
          if(h<np&&pads[h][0]===i){const sg=.52*pads[h++][1],w=clamp(R[i]*.5,.0075,.025),x=ux*.854+wx*sg,y=uy*.854+wy*sg,v=uz*.854+wz*sg,bx=ty*v-tz*y,by=tz*x-tx*v,bz=tx*y-ty*x,O=R[i]*.97;
            e[z]=(y*bz-v*by)*w;e[z+1]=(v*bx-x*bz)*w;e[z+2]=(x*by-y*bx)*w;e[z+3]=0;e[z+4]=x*w;e[z+5]=y*w;e[z+6]=v*w;e[z+7]=0;e[z+8]=bx*w;e[z+9]=by*w;e[z+10]=bz*w;e[z+11]=0;e[z+12]=m0.x+x*O;e[z+13]=m0.y+y*O;e[z+14]=m0.z+v*O;e[z+15]=1;z+=16}}}
      P.needsUpdate=Q.needsUpdate=I.needsUpdate=true};
    return r}

  /* ================= สัดส่วนหัวกับลำตัว ================= */
  const prof=new THREE.CatmullRomCurve3([[0,-.2],[.09,-.192],[.147,-.155],[.174,-.1],[.178,-.045],[.174,.01],[.189,.06],[.221,.115],[.24,.178],[.232,.242],[.194,.297],[.13,.336],[.06,.353],[0,.356]].map(([r,y])=>new V(r,y,0)),false,'centripetal');
  const lean=y=>.085*Math.pow(clamp((y-.0)/.33,0,1),1.3),hd=(f,t,out,e=0)=>{prof.getPoint(clamp(t,0,1),X);const r=Math.max(0,X.x+e),y=X.y;return out.set(Math.sin(f)*r*1.03,y+(e&&y>.3?e*.8:0),Math.cos(f)*r+lean(y))};
  const tY=y=>{let a=0,b=1;for(let i=0;i<22;i++){const m=(a+b)/2;prof.getPoint(m,X).y<y?a=m:b=m}return a};
  const dot=(f,y,r)=>{const t=tY(y),q=prof.getPoint(t,X).x,a=new V,b=new V;prof.getPoint(t+.01,a);prof.getPoint(t-.01,b);const sp=a.distanceTo(b)/.02;return surf(13,2,(u,v,w)=>hd(f-r*v*Math.cos(u*2*PI)/q,t+r*v*Math.sin(u*2*PI)/sp,w,.003),new V(0,.1,0))};
  const J=[[.15,-.012],[.162,-.004],[.161,.016],[.147,.05],[.139,.13],[.14,.22],[.146,.31],[.134,.372],[.1,.415],[.07,.44]],SX=1.1,SZ=.92;
  const RY=y=>{for(let i=1;i<J.length;i++)if(J[i][1]>=y){const a=J[i-1],b=J[i];return a[0]+(b[0]-a[0])*clamp((y-a[1])/(b[1]-a[1]),0,1)}return .07},on=(f,y,e,w=new V)=>w.set(Math.sin(f)*(RY(y)+e)*SX,y,Math.cos(f)*(RY(y)+e)*SZ);

  let top,man,base,bend,hA,cap,rib=[],eyes=[],brows=[],lips,grin,puffs=[],splash,drip,hips,limbs,knot,card,rk,md='normal',lid=[0,0],tilt=0,first=true,lp=0,lx=0,jet=9,puff=0,show=0,sulk=0,joy=0;
  const L={},R={},foot=[],tint=new THREE.Color(1,1,1),goal=new THREE.Color(1,1,1),sp=()=>({x:0,v:0}),pull=(s,to,k,c,dt)=>{s.v+=((to-s.x)*k-s.v*c)*dt;s.x+=s.v*dt;return s.x},sX=sp(),sZ=sp(),sQ=sp(),sK=sp(),sR=sp(),sw=[sp(),sp(),sp(),sp()];
  const last=(g,m)=>{const a=g.children;for(let i=a.length;i--;)if(a[i].material===m)return a[i]};
  const armM=toon(pur),foreM=toon(pur),legM=toon(pur),shinM=toon(pur);

  /* หนวดเสริม 4 เส้นรอบเอว: 0 1 = ข้างซ้ายขวา 2 = หลังขวา 3 = หลังซ้าย (ถือป้ายแอบเพิ่มแต้ม)
     a ทิศที่ยื่นออก h มุมเงยตอนโคน b โค้งทั้งเส้น c ม้วนที่ปลาย l ยาว */
  const HN=16,HB=[[-.125,-.075,.03],[.125,-.075,.03],[.075,-.075,.1],[-.06,-.07,.105]].map(a=>new V(...a)),H0=[{a:PI+.12,h:-.6,b:1.5,c:4.9,l:.44},{a:-.12,h:-.6,b:1.5,c:4.9,l:.44},{a:-1.02,h:-.5,b:1.5,c:5,l:.5},{a:-1.95,h:-.55,b:2.35,c:-.1,l:.4}],HS={a:-2.95,h:-.35,b:1.95,c:-.1,l:.5},HL=[{h:-1.15,b:.2,c:.9},{h:-1.15,b:.2,c:.9},{h:-1.1,b:.1,c:.8},{h:-1.2,b:.25,c:-.2}],cur=H0.map(h=>({...h}));
  function hipPose(t,w,A,quiver){for(let k=0;k<4;k++){const q=cur[k],c=hips.c[k],Rr=hips.r[k],ph=k*1.9;D.copy(HB[k]);const ds=q.l/(HN-1);for(let i=0;i<HN;i++){const u=i/(HN-1),th=q.h+q.b*u+q.c*u*u*u+(Math.sin(t*w-u*4.2+ph)*.34*u+Math.sin(t*31+i)*.05*quiver*u)*A,az=q.a+(sw[k].x*1.2+Math.sin(t*w*.7+ph*2-u*2)*.2*A*(k===3?.4:1))*u,cs=Math.cos(th);c[i].copy(D);Rr[i]=k===3?lerp(.044,.017,u):lerp(.05,.0135,Math.pow(u,.85));D.x+=ds*cs*Math.cos(az);D.y+=ds*Math.sin(th);D.z-=ds*cs*Math.sin(az)}
      hips.u[k].set(0,-1,0)}hips.draw();
    if(card){const c=hips.c[3];T.subVectors(c[HN-1],c[HN-3]).normalize();N.set(0,0,1).addScaledVector(T,-T.z).normalize();B.crossVectors(T,N);mx.makeBasis(B,T,N);card.quaternion.setFromRotationMatrix(mx);card.position.copy(c[HN-2])}}

  /* แขนขา: ใช้ตำแหน่งข้อจากโครงของเกม แต่วาดเป็นหนวดโค้งไร้กระดูก */
  const LN=22,S1=new V,M1=new V,E1=new V,C1=new V,Fq=new THREE.Quaternion,G1=new V,G2=new V,up=new V(0,1,0);
  const ends=(m,l,a,b)=>{A.copy(up).applyQuaternion(m.quaternion).multiplyScalar(l/2);a?.copy(m.position).sub(A);b?.copy(m.position).add(A)};
  const bez=(c,n,k)=>{C1.copy(S1).add(E1).multiplyScalar(-.5).add(M1).multiplyScalar(k).add(M1);for(let i=0;i<n;i++){const u=i/(n-1),v=1-u;c[i].set(0,0,0).addScaledVector(S1,v*v).addScaledVector(C1,2*u*v).addScaledVector(E1,u*u)}};
  const toe=(()=>{const c=new THREE.CatmullRomCurve3([[0,.09,0],[0,.06,-.004],[0,.043,-.035],[0,.042,-.09],[0,.05,-.15],[0,.082,-.188],[0,.122,-.18],[0,.136,-.148],[0,.119,-.124],[0,.103,-.138]].map(a=>new V(...a)));return[...Array(11)].map((_,i)=>c.getPointAt((i+1)/11))})();
  function limbPose(t,act,A){for(let k=0;k<2;k++){const s=k?1:-1,id=k?'R':'L',p=R[id];if(!p||!foot[k])continue;
      /* แขน */
      ends(p.ua,.25,S1,M1);ends(p.fa,.24,null,E1);const c=limbs.c[k],r=limbs.r[k],grip=rk&&rk.position.distanceToSquared(p.h.position)<1e-5,n=9;
      if(grip){Fq.copy(rk.quaternion).invert();G1.subVectors(M1,E1).applyQuaternion(Fq);const f0=Math.atan2(G1.z,G1.x);for(let i=0;i<LN-n+1;i++){const u=i/(LN-n),f=f0+s*u*PI*3.1,q=.034-.006*u;G2.set(Math.cos(f)*q,lerp(-.034,.05,u),Math.sin(f)*q).applyQuaternion(rk.quaternion).add(rk.position);if(i)c[n-1+i].copy(G2);else E1.copy(G2)}}
      bez(c,n,.8);
      if(!grip){T.subVectors(E1,C1).normalize();N.set(s*.7*joy,1,-.45);N.addScaledVector(T,-N.dot(T)).normalize();const sv=act==='serve',tw=sv?1.5:lerp(lerp(6.6,3.4+Math.sin(t*14)*1.5*A,joy),1.2,sulk)+Math.sin(t*2.1+k)*.5*A,ln=sv?.13:lerp(.24,.2,sulk);D.copy(E1);for(let i=n;i<LN;i++){const u=(i-n+1)/(LN-n),th=tw*Math.pow(u,1.35),ds=ln/(LN-n)*(1.3-.6*u);D.addScaledVector(T,Math.cos(th)*ds).addScaledVector(N,Math.sin(th)*ds);c[i].copy(D)}}
      for(let i=0;i<LN;i++)r[i]=i<n?lerp(.056,.035,i/(n-1)):grip?lerp(.026,.011,(i-n)/(LN-n-1)):lerp(.034,.0125,(i-n)/(LN-n-1));limbs.u[k].set(-s*.35,-.35,-1).normalize();
      /* ขา */
      const f=foot[k],d=limbs.c[2+k],z=limbs.r[2+k],m=11;ends(p.ul,.35,S1,M1);ends(p.ll,.35,null,null);E1.set(0,.09,0).applyQuaternion(f.quaternion).add(f.position);bez(d,m,.75);
      for(let i=1;i<m-1;i++)d[i].x+=s*.026*Math.sin(i/(m-1)*2*PI);for(let i=m;i<LN;i++)d[i].copy(toe[i-m]).applyQuaternion(f.quaternion).add(f.position);for(let i=0;i<LN;i++)z[i]=i<m?lerp(.07,.052,i/(m-1)):lerp(.05,.0135,Math.pow((i-m)/(LN-m-1),1.1));limbs.u[2+k].set(s*.95,0,-.8).normalize()}
    limbs.draw()}

  /* หยดหมึก: พุ่งจากปากตอนปล่อยท่า แล้วทิ้งรอยตามลูกเป็นเกลียว เก็บตำแหน่งเป็นพิกัดโลก */
  const IN=46,drops=[...Array(IN)].map(()=>({p:new V,v:new V,t:1,d:1,r:0})),Lp=new V;let di=0,on_=false,trk=null,gone=true;
  const blot=(p,r,d,vx=0,vy=0,vz=0)=>{const q=drops[di++%IN];q.p.copy(p);q.v.set(vx,vy,vz);q.r=r;q.d=d;q.t=0;gone=false};
  const spit=()=>{if(!limbs)return;lips.updateWorldMatrix(true,false);lips.getWorldPosition(A);lips.getWorldQuaternion(Fq);for(let i=0;i<13;i++){const a=i*2.4,w=.25+.5*((i*5)%7)/7;B.set(Math.cos(a)*w,Math.sin(a)*w+.35,-1.6-.9*((i*3)%5)/5).applyQuaternion(Fq);blot(A,.024+.03*((i*7)%5)/5,.42+.03*(i%5),B.x,B.y,B.z)}};
  function splat(dt){if(inked&&inked.S.side===side&&inked!==trk){trk=inked;Lp.set(inked.S.x0,inked.S.y0,inked.S.z0);on_=true}
    if(on_){const {G,S}=trk,b=G.ball;if(G.E.shot!==S||b.p.z*S.s<-.25&&b.v.y>.8){on_=false;if(inked===trk)inked=null}else{A.set(b.p.x,b.p.y,b.p.z);let n=Math.floor(A.distanceTo(Lp)/.07);if(n>9){Lp.copy(A);n=0}for(;n>0;n--){B.subVectors(A,Lp).normalize().multiplyScalar(.07);Lp.add(B);blot(Lp,.02+Math.random()*.021,.5,(Math.random()-.5)*.12,-.12,(Math.random()-.5)*.12)}}}
    if(gone)return;const f=splash.parent;f.updateWorldMatrix(true,false);M4.copy(f.matrixWorld).invert();let live=0;drops.forEach((q,i)=>{q.t+=dt/q.d;if(q.t>=1){splash.setMatrixAt(i,none);return}live++;q.v.y-=(q.v.z*q.v.z+q.v.x*q.v.x>.2?2.6:.3)*dt;q.p.addScaledVector(q.v,dt);const k=q.r*Math.min(1,.55+q.t*3)*Math.min(1,(1-q.t)*2.2);mx.makeRotationY(i).scale(X.set(k,k,k)).setPosition(q.p).premultiply(M4);splash.setMatrixAt(i,mx)});splash.instanceMatrix.needsUpdate=true;splash.visible=live>0;gone=!live}

  /* หัวถุงนิ่ม: ยอดหัวไหวตามแรง ยืดหดได้ */
  const mold=(x,y,z,sx,sz,q,e,w)=>{const h=clamp((y-.02)/.31,0,1),g=h*(1+.4*h)/1.4,k=1+(e-q*.55)*Math.min(1,h*1.6);return w.set(x*k+sx*g,y+Math.max(0,y-.02)*q-Math.abs(sx)*g*.25,(z-lean(y))*k+lean(y)+sz*g)};
  function manPose(sx,sz,q,e){const P=man.geometry.attributes.position,p=P.array,ke=e-q*.55;for(let i=0,j=0;j<p.length;i+=4,j+=3){const g=bend[i],k=1+ke*bend[i+1],z=bend[i+2];p[j]=base[j]*k+sx*g;p[j+1]=base[j+1]+bend[i+3]*q-Math.abs(sx)*g*.25;p[j+2]=(base[j+2]-z)*k+z+sz*g}P.needsUpdate=true;mold(hA.x,hA.y,hA.z,sx,sz,q,e,cap.position);cap.rotation.set(-.1+sz*2.2,0,-.36-sx*2.4);for(const {b,q:p} of brows)mold(p.x,p.y,p.z,sx,sz,q,e,b.position)}

  return{shoulder:.158,shoulderY:.362,neck:.62,
    limbs:{arm:{c:pur,m:armM,r:[.056,.05]},fore:{c:pur,m:foreM},leg:{c:pur,m:legM},shin:{c:pur,m:shinM},hand:{c:pur},sleeve:{c:white,r:[.078,.074],l:.085}},

    torso(g){
      const ring=(y0,y1,e=.003)=>lathe([0,.5,1].map(u=>{const y=lerp(y0,y1,u);return[RY(y)+e,y]}),22).scale(SX,1,SZ);
      /* ปกกะลาสี: หลังเป็นแผ่นเหลี่ยม หน้าเป็นคอวี ขอบเข้มรองข้างใต้แทนเส้นหมึก */
      const F=[-PI,-2.7,-2.3,-1.9,-1.55,-1.3,-1.2,-1.17,-.8,-.4,0,.4,.8,1.17,1.2,1.3,1.55,1.9,2.3,2.7,PI],lo=f=>{f=Math.abs(f);return f<1.185?.205:f<1.25?.33:lerp(.345,.275,clamp((f-1.3)/1.75,0,1))},hi=f=>{f=Math.abs(f);return f<1.6?.425:lerp(.425,.283,Math.pow(clamp((f-1.6)/(PI-1.6),0,1),1.3))};
      const collar=(e,gr)=>surf(F.length-1,4,(u,v,w)=>{const x=clamp(u,0,1)*(F.length-1),i=Math.min(F.length-2,Math.floor(x)),f=lerp(F[i],F[i+1],x-i)*(1+gr*.35),y=lerp(lo(f)-gr,hi(f)+gr*.5,v);return on(f,y,e+(.425-y)*.045,w)},new V(0,.3,0));
      const line=pts=>{const q=[];for(let i=1;i<pts.length;i++)for(let j=0;j<(i<pts.length-1?6:7);j++){const u=j/6,f=lerp(pts[i-1][0],pts[i][0],u),y=lerp(pts[i-1][1],pts[i][1],u);q.push(on(f,y,.021+(.425-y)*.045))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q),30,.0048,4)};
      add(g,paint([[lathe([[.15,-.012],[.162,-.004],[.161,.016],[.147,.05],[.139,.13],[.14,.22],[.146,.31],[.134,.372],[.1,.415],[0,.43]],22).scale(SX,1,SZ),white],[ring(.055,.088),navy],[ring(.125,.158),navy],
        [collar(.009,.011),ink],[collar(.015,0),navy],[line([[-1.02,.33],[-1.02,.232],[1.02,.232],[1.02,.33]]),white]]),vc,o);
      /* สะโพกบานเป็นพังผืดก่อนแตกเป็นหนวด กับคอสั้น ๆ */
      add(g,paint([[lathe([[0,-.14],[.09,-.138],[.142,-.115],[.158,-.075],[.153,-.035],[.14,0],[0,.01]],24).scale(SX,1,SZ),pur],[lathe([[0,.38],[.078,.38],[.08,.45],[.092,.5],[0,.51]],18),pur]]),skin,o);
      knot=new THREE.Group();{const p=on(PI,.29,.02);knot.position.copy(p)}g.add(knot);const tail=s=>{const q=rbox(.062,.125,.02,.009,2),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setX(i,a.getX(i)*(.5+.75*(.0625-a.getY(i))/.125));return q.translate(0,-.066,0).rotateZ(s*.42)};
      add(knot,paint([[ball(.03,0,0,0,1.15,.95,.8,12),sun],[tail(1),sun],[tail(-1).translate(0,0,.007),0xe8a012]]),vc,o);
      /* ป้ายแอบเพิ่มแต้ม */
      card=new THREE.Group();g.add(card);const tx=cvs(256,192,(c,w,h)=>{c.fillStyle='#ffc928';c.fillRect(0,0,w,h);c.fillStyle='#1b2233';c.fillRect(22,82,104,30);c.fillRect(59,45,30,104);c.beginPath();for(const [x,y] of[[196,30],[230,30],[230,164],[192,164],[192,78],[158,92],[150,60]])c.lineTo(x,y);c.fill()});
      add(card,paint([[rbox(.186,.146,.016,.007,2).translate(0,.13,0),white],[new THREE.CylinderGeometry(.009,.009,.12,8).translate(0,.02,0),0xc98b4e]]),vc,o);const f=new THREE.PlaneGeometry(.164,.123);add(card,merge([f.clone().translate(0,.13,.0092),f.clone().rotateY(PI).translate(0,.13,-.0092)]),toon(white,{map:tx}));
      hips=rope(g,4,HN,2);hipPose(0,1.6,0,0)},

    head(h){top=new THREE.Group();h.add(top);
      /* จุดบนหัว: กลุ่มใหญ่อยู่หลังให้คนเล่นเห็น */
      const sk=paint([[surf(26,19,(u,v,w)=>hd(u*2*PI,v,w),new V(0,.1,0)),pur],...[[-.42,.17,.064],[.36,.235,.048],[.42,.09,.05],[-.06,.065,.028],[-1.2,.215,.05],[1.3,.17,.044],[-.1,.3,.034],[PI-.72,.215,.042],[PI-.36,.268,.024],[PI+.98,.15,.036]].map(a=>[dot(...a),deep])]);
      base=sk.attributes.position.array.slice();bend=new Float32Array(base.length/3*4);for(let i=0,j=1;j<base.length;i+=4,j+=3){const y=base[j],h=clamp((y-.02)/.31,0,1);bend[i]=h*(1+.4*h)/1.4;bend[i+1]=Math.min(1,h*1.6);bend[i+2]=lean(y);bend[i+3]=Math.max(0,y-.02)}man=add(top,sk,skin,o);man.frustumCulled=man.children[0].frustumCulled=false;
      for(const s of[-1,1])puffs.push(add(top,paint([[ball(.066,0,0,0,1,.88,.9,12),pur]]),skin,{...o,at:[s*.098,-.092,-.098]}));
      const iris=(q,r,x,y,a,b,n,m)=>surf(n,m,(u,v,w)=>{const c=x+r*v*a*Math.cos(u*2*PI),d=y+r*v*b*Math.sin(u*2*PI);return w.set(c,d,-Math.sqrt(q*q-c*c-d*d))});
      /* ตาโตวาว หนังตาตกครึ่งหนึ่งแบบคนมีพิรุธ */
      const lidG=paint([[new THREE.SphereGeometry(.0815,16,5,0,PI*2,0,PI/2),0x8a3fdd],[new THREE.TorusGeometry(.079,.0065,4,18).rotateX(PI/2),ink]]),arc=new THREE.TorusGeometry(.043,.0105,5,14,PI);
      for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.099,.012,-.142);e.rotation.y=-s*.2;top.add(e);add(e,new THREE.SphereGeometry(.076,15,10),toon(white),o);
        const pu=new THREE.Group();e.add(pu);add(pu,paint([[iris(.0772,.049,0,0,.92,1.1,20,3),ink],[iris(.0782,.0185,-.017,.024,1,1,12,1),white],[iris(.0782,.009,.02,-.022,1,1,8,1),white]]),fvc);
        const l=new THREE.Group();l.rotation.order='ZXY';e.add(l);add(l,lidG,skin);const a=add(e,arc,flat(ink),{at:[0,-.016,-.079]});eyes.push({s,e,pu,l,a});
        const b=add(top,horn([[-.036,-.004,.004],[0,.004,-.004],[.036,-.004,.004]],.0085,.0125),flat(ink));b.rotation.order='YXZ';brows.push({s,b,q:new V})}
      /* ปากจู๋เป็นท่อพ่นน้ำ */
      lips=new THREE.Group();lips.position.set(0,-.098,-.165);top.add(lips);add(lips,paint([[lathe([[.03,-.02],[.027,.016],[.034,.034],[.04,.044],[.039,.056],[.029,.06],[.02,.054]],16).rotateX(-PI/2),pink],[lathe([[.022,.05],[0,.046]],14).rotateX(-PI/2),squid]]),vc,o);
      const mt=cvs(256,160,c=>{c.clearRect(0,0,256,160);c.lineCap=c.lineJoin='round';c.strokeStyle='#1b2233';c.lineWidth=13;c.beginPath();c.moveTo(20,34);c.quadraticCurveTo(128,62,236,34);c.quadraticCurveTo(226,146,128,148);c.quadraticCurveTo(30,146,20,34);c.closePath();c.fillStyle='#5b1550';c.fill();c.save();c.clip();c.fillStyle='#ff8fc0';c.beginPath();c.ellipse(134,150,62,42,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(62,30);c.lineTo(112,40);c.lineTo(90,82);c.closePath();c.fill();c.lineWidth=8;c.stroke();c.restore();c.stroke()});
      const t0=tY(-.158),t1=tY(-.052);grin=add(top,surf(12,6,(u,v,w)=>hd(PI+.56-u*1.12,lerp(t0,t1,v),w,.004),new V(0,-.1,0)),flat(white,{map:mt,transparent:true,side:THREE.DoubleSide}));grin.visible=false;
      drip=add(top,lathe([[0,-.024],[.015,-.019],[.02,-.007],[.013,.01],[0,.034]],10),flat(squid),{sc:.001});
      /* หมวกกะลาสีใบจิ๋ว พู่เหลือง ริบบิ้นสองเส้น */
      hA=new V(.09,.318,.045);cap=new THREE.Group();top.add(cap);
      add(cap,paint([[lathe([[0,-.02],[.07,-.02],[.078,-.012],[.08,.03],[0,.03]],22),navy],[lathe([[.074,.026],[.1,.036],[.107,.052],[.097,.069],[.06,.079],[0,.081]],22),white],[ball(.022,0,.088,0,1,.9,1,10),sun]]),vc,o);
      for(const s of[-1,1]){const r=new THREE.Group();r.position.set(s*.018,0,.076);r.rotation.z=s*.2;cap.add(r);rib.push({s,r});add(r,rbox(.027,.115,.008,.003,2).translate(0,-.055,.004),toon(navy),{ink:INKF})}
      manPose(0,0,0,0)},

    hand(g,side){const f=g.parent,ua=last(f,armM),fa=last(f,foreM),ul=last(f,legM),ll=last(f,shinM);if(!limbs){limbs=rope(f,4,LN,3);splash=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),flat(squid),IN);for(let i=0;i<IN;i++)splash.setMatrixAt(i,none);splash.frustumCulled=false;splash.visible=false;f.add(splash)}R[side]={h:g,ua,fa,ul,ll};for(const m of[ua,fa,ul,ll])m?.removeFromParent()},
    foot(g,side){foot[side==='R'?1:0]=g},

    /* ไม้ปิงปองเปลือกหอยเชลล์ */
    racket:{grip:0xe8a86a,build(g){rk=g;const fan=(n,z,r0,dz)=>{const P=[],N=[],U=[],ix=[],c=n*4;P.push(0,.078,z);N.push(0,0,dz);U.push(0,0);for(let i=0;i<=c;i++){const a=-.72+i/c*(PI+1.44),w=Math.abs(Math.sin(i/4*PI)),r=r0*(1+.05*w);P.push(Math.cos(a)*r*1.02,.16+Math.sin(a)*r,z);N.push(0,0,dz);U.push(0,0);if(i)dz>0?ix.push(0,i,i+1):ix.push(0,i+1,i)}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(ix);return q};
      const s=new THREE.Shape(),n=7;s.moveTo(-.02,.07);for(let i=n*4;i>=0;i--){const a=-.72+i/(n*4)*(PI+1.44),r=.086*(1+.05*Math.abs(Math.sin(i/4*PI)));s.lineTo(Math.cos(a)*r*1.02,.16+Math.sin(a)*r)}s.lineTo(.02,.07);
      const body=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:1}).translate(0,0,-.006),ribs=[];for(let i=1;i<n;i++){const a=-.72+i/n*(PI+1.44),x=Math.cos(a)*.082,y=.16+Math.sin(a)*.081,l=Math.hypot(x,y-.082);for(const z of[-1,1])ribs.push([new THREE.CylinderGeometry(0.0072,.003,l,5).scale(1,1,.6).translate(0,l/2,0).rotateZ(-Math.atan2(x,y-.082)).translate(0,.082,z*.009),z>0?0xffb59a:0xffe0c8])}
      add(g,paint([[body,0xff6a5a],[fan(n,-.0092,.08,-1),0xff6a5a],[fan(n,.0092,.08,1),0xe0453f],...ribs,[rbox(.07,.026,.026,.01,2).translate(0,.074,0),0xffe0c8]]),vc,{cast:true,ink:INKF})}},

    mood(f){md=f;const shut=f==='happy'||f==='blink';for(const e of eyes){e.a.visible=shut;e.a.rotation.z=f==='happy'?0:PI;e.a.position.y=f==='happy'?-.02:.004;e.pu.visible=!shut;const k=f==='sad'?1.12:1;e.pu.scale.set(k,f==='focus'?.8:k,1)}
      grin.visible=f==='happy';lips.visible=f!=='happy';
      /* เปลือกตา: 0 = ปิดครึ่ง บวก = เปิดกว้าง */
      lid=shut?[-1.57,-1.57]:f==='focus'?[.34,.34]:f==='sad'?[.42,.42]:[.4,.92];tilt=f==='focus'?.4:f==='sad'?-.42:0;eyes.forEach((e,i)=>{e.l.rotation.x=lid[i];e.l.rotation.z=shut?0:e.s*tilt});
      brows.forEach(({s,b,q},i)=>{b.rotation.z=s*({focus:.5,sad:-.5,happy:-.3}[f]??(i?-.22:.12));const y=.122+({focus:-.012,sad:.004,happy:.012}[f]??(i?.026:-.008));hd(PI-s*(f==='focus'?.44:.52),tY(y),q,.006);b.position.copy(q);b.rotation.y=-s*.5;b.rotation.x=.25})},

    tick({t,dt,vx,speed,act,yaw,power}){dt=Math.min(dt,.04);const ez=k=>first?1:1-Math.exp(-dt*k),win=act==='win',lose=act==='lose',full=power>=1&&!lose,ax=clamp((vx-lx)/Math.max(dt,.004),-30,30),run=Math.min(speed,3);lx=vx;
      if(lp>.98&&power<.5&&act==='swing'){jet=0;spit();sQ.v=-2.6*amp;sZ.v=1.1*amp}lp=power;jet+=dt;
      sulk+=((lose?1:0)-sulk)*ez(5);joy+=((win?1:0)-joy)*ez(7);
      /* เปลี่ยนสีตามอารมณ์แบบหมึกจริง: ดีใจชมพู เศร้าซีดฟ้า หมึกเต็มถุงเข้มเป็นคราม */
      const gl=full?.5+.5*Math.sin(t*6):0;if(win)goal.setRGB(1.3,1.12,.92);else if(lose)goal.setRGB(.86,1.5,1.02);else if(full)goal.setRGB(lerp(.8,.42,gl),lerp(.8,.55,gl),lerp(1,.8,gl));else goal.setRGB(1,1,1);tint.lerp(goal,ez(5));skin.color.copy(tint);
      /* หัวถุงน้ำ */
      const hopS=Math.abs(Math.sin(t*7));pull(sX,clamp(-vx*.022-ax*.006,-.11,.11)*amp+sulk*.07,95,6.5,dt);pull(sZ,run*.012+sulk*-.05,95,7,dt);pull(sQ,win?(hopS-.45)*.2*amp:sulk*-.13+(act==='prep'?-.05:0),170,8,dt);
      puff+=((full?1:act==='swing'&&jet>.4?.42:md==='focus'?.3:0)-puff)*ez(jet<.4?22:7);manPose(sX.x+Math.sin(t*1.6)*.007*amp,sZ.x,clamp(sQ.x,-.3,.3)+Math.sin(t*1.9)*.012*amp,puff*.05+(full?Math.sin(t*12)*.018*amp:0));
      puffs.forEach((p,i)=>{const k=.72+.66*puff+(full?Math.sin(t*12+i)*.05*amp:0);p.scale.set(k,k,k);p.position.x=(i?1:-1)*(.09+.022*puff);p.visible=md!=='happy'});
      if(!limbs){top.scale.setScalar(.82);top.position.y=-.052}
      top.rotation.set(sulk*.1+(win?.14:0),0,.05+Math.sin(t*1.3)*.03*amp+(win?Math.sin(t*7)*.12*amp:0)+sulk*-.12);
      for(const {s,r} of rib){pull(sR,clamp(speed*.22+Math.abs(ax)*.01,0,1),80,6,dt);r.rotation.x=-(.25+sR.x*.5+Math.sin(t*3.1+s)*.1*amp)*(1-sulk*.6);r.rotation.z=s*.2-clamp(vx*.12,-.4,.4)}
      /* ตาล่อกแล่กมองซ้ายขวาว่ามีใครเห็นไหม */
      const sly=md==='normal'&&act==='ready',c=t%5.4,gx=sly?(c<1.1?.34:c<2.1?-.34:c<2.8?.12:0):0;for(const e of eyes){e.pu.rotation.y+=(gx-e.pu.rotation.y)*ez(16);e.pu.rotation.x+=((lose?-.3:0)-e.pu.rotation.x)*ez(9)}
      /* ผิวปาก พ่น แล้วเหลือหยดสุดท้าย */
      const wh=sly?Math.max(0,Math.sin(t*9))*Math.max(0,Math.sin(t*1.15)):0,lk=md==='sad'?.8:jet<.35?1.5:md==='focus'?1.12+puff*.12:.92+wh*.14;lips.scale.x+=(lk-lips.scale.x)*ez(16);lips.scale.y=lips.scale.x;lips.scale.z=lips.scale.x*(jet<.35?1.25:1+wh*.3);lips.rotation.set(md==='sad'?-.5:.06,sly?-.24:0,0);lips.position.x=sly?.014:0;
      const dr=(t*.75)%1;drip.scale.setScalar(md==='sad'?clamp(Math.min(dr*4,(1-dr)*5),.001,1.1):.001);if(md==='sad')drip.position.set(0,-.135-dr*dr*.11,-.232);
      if(splash)splat(dt);
      pull(sK,clamp(-vx*.25-ax*.012,-.7,.7),110,7,dt);knot.rotation.set(-.06-run*.1+(win?-.3-Math.sin(t*14)*.16*amp:0),0,sK.x+Math.sin(t*2.4)*.04);
      /* หนวดรอบเอว กับป้ายที่โผล่มาแวบ ๆ */
      const peek=act==='ready'&&t%8.5>7.2;show+=((win?1:peek?.8:0)-show)*ez(win?7:6);for(let k=0;k<4;k++){pull(sw[k],clamp(yaw*.35*(k%2?1:1)-vx*.16-ax*.008,-.7,.7)*(k===3?.35:1),90-k*9,6.5,dt);const q=cur[k],b=H0[k],l=HL[k],e=ez(9);for(const n of['a','h','b','c','l']){let v=b[n];if(k===3)v=lerp(v,HS[n],show);else if(win)v+=n==='h'?.55:n==='c'?-1.2:0;v=lerp(v,l[n]??v,sulk);q[n]+=(v-q[n])*e}}
      hipPose(t,win?9:full?6:lose?1:2.3+run*.8,(lose?.35:win?1.3:1)*amp,full?1:0);if(limbs)limbPose(t,act,amp);first=false}};
}};
