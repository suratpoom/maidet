/* คนจริง: ตาข่ายผิวเดียวหุ้มกระดูก ขยับตามโครงเดิมของเกม (สะโพก ลำตัว ไม้ เท้า หัว) ด้วยความยาวแขนขาของตัวเอง
   ข้อมูลมาจาก Blender ผ่าน human/export.py: meta = {joints, parts[], palm, finger ...} bin = ตัวเลขทั้งหมด tex = รูปผิวและผ้า */
const B64=s=>{const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a};
const picture=async u=>{if(typeof Image==='undefined')return null;const i=new Image();i.src=u;try{await i.decode();return i}catch(e){console.warn('รูปผิวเปิดไม่ได้',e);return null}};
/* แกะข้อมูลครั้งเดียว ใช้ซ้ำได้ทุกคนที่ใส่ตัวนี้ */
/* z = บีบด้วย zlib มา */
const puff=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
export async function unpack(d){const bin=d.z?await puff(B64(d.bin)):B64(d.bin),T={};await Promise.all(Object.entries(d.tex).map(async([k,u])=>{T[k]=await picture(u)}));return{meta:d.meta,buf:bin.buffer,img:T,geo:null,tx:{}}}

const BASE=['pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','upperarm_l','lowerarm_l','hand_l','clavicle_r','upperarm_r','lowerarm_r','hand_r','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r','eye_l','eye_r','twist_l','twist_r'];

/* แสงรอบตัว: ท้องฟ้าอุ่น พื้นมืดกว่า มีแผ่นไฟสองแผ่นให้ผิวกับตามีประกาย */
let envT=null;export function env(THREE,r){if(envT||typeof Image==='undefined')return envT;try{const s=new THREE.Scene(),g=new THREE.SphereGeometry(10,24,16),p=g.attributes.position,c=[];const a=new THREE.Color(0xdfeaff),b=new THREE.Color(0xffe2c4),e=new THREE.Color(0x6a5a55),x=new THREE.Color();for(let i=0;i<p.count;i++){const y=p.getY(i)/10;y>0?x.copy(b).lerp(a,Math.min(1,y*1.6)):x.copy(b).lerp(e,Math.min(1,-y*3));c.push(x.r,x.g,x.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  for(const[w,h,X,Y,Z,k]of[[5,3,-5,6,3,7],[3,5,6,3,-4,3.5]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k*.95,k*.86),side:THREE.DoubleSide}));m.position.set(X,Y,Z);m.lookAt(0,0,0);s.add(m)}
  const q=new THREE.PMREMGenerator(r);envT=q.fromScene(s,.03).texture;envT.dispose=()=>{};q.dispose()}catch(z){console.warn('แสงรอบตัว',z);envT=null}return envT}

/* ผิวคน: แสงซึมใต้ผิวให้ขอบเงาอมแดง */
function skinShade(m){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Skin(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial M,inout ReflectedLight R){
  RE_Direct_Physical(L,P,N,V,C,M,R);float d=dot(N,L.direction);
  vec3 w=clamp((vec3(d)+vec3(.42,.17,.1))/vec3(1.42,1.17,1.1),0.,1.),k=max(w*w-vec3(clamp(d,0.,1.)),0.);
  R.directDiffuse+=k*vec3(1.,.55,.42)*L.color*BRDF_Lambert(M.diffuseColor);}
#undef RE_Direct
#define RE_Direct RE_Skin`)};m.customProgramCacheKey=()=>'skin2';return m}

export function human(K,D,opt={}){
  const{THREE,lerp,clamp,v3}=K,M=D.meta,J=M.joints,EX=M.extra||[],BONES=BASE.concat(EX.map(e=>e.name)),id=new Map(BONES.map((n,i)=>[n,i])),V=n=>v3(...J[n]);
  /* กระดูกทุกท่อนเป็นลูกของตัวละครโดยตรง ตั้งตำแหน่งกับทิศเองทุกเฟรม */
  const root=new THREE.Group(),bones=BONES.map(n=>{const b=new THREE.Bone();b.name=n;b.position.copy(V(n));root.add(b);return b}),inv=BONES.map(n=>new THREE.Matrix4().makeTranslation(...J[n].map(x=>-x))),skel=new THREE.Skeleton(bones,inv);
  if(!D.geo)D.geo=M.parts.map(p=>{const g=new THREE.BufferGeometry(),n=p.n,at=(T,o,c)=>new T(D.buf,o,c),pq=at(Uint16Array,p.pos,n*3),P=new Float32Array(n*3);for(let i=0;i<n*3;i++)P[i]=p.lo[i%3]+pq[i]/65535*p.ex[i%3];
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(at(Int8Array,p.nor,n*4),4,true));g.setAttribute('uv',new THREE.BufferAttribute(at(Uint16Array,p.uv,n*2),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(at(Uint8Array,p.ji,n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(at(Uint8Array,p.jw,n*4),4,true));g.setIndex(new THREE.BufferAttribute(at(n>65535?Uint32Array:Uint16Array,p.ix,p.k),1));
    if(p.morph?.length){g.morphTargetsRelative=true;g.morphAttributes.position=p.morph.map(m=>{const a=new Float32Array(n*3),q=at(Uint16Array,m.i,m.n),d=at(Int16Array,m.d,m.n*3);for(let i=0;i<m.n;i++)for(let c=0;c<3;c++)a[q[i]*3+c]=d[i*3+c]/32767*m.s;const b=new THREE.BufferAttribute(a,3);b.name=m.name;return b})}
    g.boundingSphere=new THREE.Sphere(v3(0,.9,0),1.6);g.__keep=true;return g});
  const tex=(k,srgb=true,rep)=>{if(!k||!D.img[k])return null;const c=k+srgb+(rep||'');if(D.tx[c])return D.tx[c];const t=new THREE.Texture(D.img[k]);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=4;t.flipY=true;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.setScalar(rep)}t.needsUpdate=true;t.dispose=()=>{};return D.tx[c]=t};
  const e=env(THREE,K.renderer),mats={},meshes=[];
  for(let i=0;i<M.parts.length;i++){const p=M.parts[i],o=p.mat,c={map:tex(o.map),normalMap:tex(o.nor,false),roughness:o.rough??.8,metalness:0,envMap:e,envMapIntensity:o.env??.5};if(o.color!=null)c.color=o.color;if(c.normalMap)c.normalScale=new THREE.Vector2(o.ns??1,o.ns??1);if(o.rmap)c.roughnessMap=tex(o.rmap,false);
    if(o.alpha){c.alphaTest=o.alpha;c.side=THREE.DoubleSide;if(o.a2c!==false){c.alphaToCoverage=true}}if(o.blend){c.transparent=true;c.depthWrite=false;c.side=THREE.DoubleSide}if(o.two)c.side=THREE.DoubleSide;
    const m=new THREE.MeshStandardMaterial(c);if(o.skin)skinShade(m);mats[p.name]=m;
    const q=new THREE.SkinnedMesh(D.geo[i],m);q.bind(skel,new THREE.Matrix4());q.castShadow=o.cast!==false;q.receiveShadow=!!o.recv;q.frustumCulled=false;q.name=p.name;root.add(q);meshes.push(q)}
  /* ขนาดจริงของคนนี้ */
  const len=(a,b)=>V(a).distanceTo(V(b)),A1={},A2={},L1={},L2={};for(const s of['l','r']){A1[s]=len('upperarm_'+s,'lowerarm_'+s);A2[s]=len('lowerarm_'+s,'hand_'+s);L1[s]=len('thigh_'+s,'calf_'+s);L2[s]=len('calf_'+s,'foot_'+s)}
  const sole=M.sole||0,hipY=J.thigh_l[1]+sole,ank=J.foot_l[1]+sole,pel=V('pelvis'),drop=J.thigh_l[1]-pel.y,girth=M.girth||.2,reachY=J.upperarm_r[1]+sole+(A1.r+A2.r)*.86;
  /* ทิศตอนพัก ของแขน ขา และมือ */
  const Q=()=>new THREE.Quaternion(),mx=new THREE.Matrix4(),t1=v3(),t2=v3(),t3=v3();
  const base=(y,h,q=Q())=>{t1.copy(y).normalize();t2.copy(h).addScaledVector(t1,-h.dot(t1)).normalize();t3.crossVectors(t2,t1);return q.setFromRotationMatrix(mx.makeBasis(t2,t1,t3))};
  const rest={};for(const s of['l','r']){const a=V('upperarm_'+s),b=V('lowerarm_'+s),c=V('hand_'+s),h=v3(...M.elbow[s]);rest['ua'+s]=base(v3().subVectors(b,a),h).invert();rest['fa'+s]=base(v3().subVectors(c,b),h).invert();const i=V('thigh_'+s),k=V('calf_'+s),f=V('foot_'+s),x=v3(1,0,0);rest['ul'+s]=base(v3().subVectors(k,i),x).invert();rest['ll'+s]=base(v3().subVectors(f,k),x).invert();
    const H=M.hand[s],fd=v3(...H.finger).normalize(),n=v3(...H.normal).normalize(),th=v3(...H.thumb);const u=v3().copy(th).addScaledVector(n,-th.dot(n)).normalize(),w=v3().copy(fd).addScaledVector(n,-fd.dot(n)).normalize(),gy=H.axis?v3(...H.axis):v3().addScaledVector(u,.814).addScaledVector(w,.581);gy.addScaledVector(n,-gy.dot(n)).normalize();
    /* ไม้: y = ด้ามไปปลาย, z = หน้าโฟร์แฮนด์ = ด้านฝ่ามือ */
    rest['g'+s]=Q().setFromRotationMatrix(mx.makeBasis(v3().crossVectors(gy,n),gy,n)).invert();rest['h'+s]=base(fd,n).invert();rest['p'+s]=v3(...H.palm).sub(V('hand_'+s))}
  const o=(n,p)=>V(n).sub(V(p)),off={s1:o('spine_01','pelvis'),s2:o('spine_02','spine_01'),s3:o('spine_03','spine_02'),nk:o('neck_01','spine_03'),hd:o('head','neck_01')};for(const s of['l','r']){off['cl'+s]=o('clavicle_'+s,'spine_03');off['ua'+s]=o('upperarm_'+s,'clavicle_'+s);off['th'+s]=o('thigh_'+s,'pelvis');off['ey'+s]=o('eye_'+s,'head')}
  const set=(n,p,q)=>{const b=bones[id.get(n)];b.position.copy(p);b.quaternion.copy(q)},at=(p,q,f)=>f.clone().applyQuaternion(q).add(p),qc=Q(),qp=Q(),qi=Q();
  /* งอสองท่อน คืนข้อกลาง ปลาย และแกนบานพับ */
  const ik=(a,t,l1,l2,pole)=>{const d=v3().subVectors(t,a),D0=Math.max(d.length(),1e-4),ln=clamp(D0,Math.abs(l1-l2)+.02,(l1+l2)*.995);d.multiplyScalar(1/D0);const end=a.clone().addScaledVector(d,ln),ca=clamp((l1*l1+ln*ln-l2*l2)/(2*l1*ln),-1,1),h=l1*Math.sqrt(1-ca*ca),b=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),mid=a.clone().addScaledVector(d,l1*ca).addScaledVector(b,h);return{mid,end,hinge:v3().crossVectors(d,b).normalize()}};
  /* ข้อมือคนจริง: งอ/แอ่น เอียงข้าง และบิดปลายแขน มีขอบเขต ศอกกับมุมจับด้ามต้องช่วยหมุน
     st = [ศอกกาง, หมุนรอบด้าม, เอียงด้ามในฝ่ามือ] หาค่าที่ข้อมือสบายสุดใกล้ของเดิมทุกเฟรม แขนจึงขยับต่อเนื่อง */
  const D2=Math.PI/180,LIM={flex:50*D2,dev:26*D2,twist:80*D2},wrist={flex:0,dev:0,twist:0},w1=Q(),w2=Q(),w3=Q(),e1=v3(),e2=v3(),e3=v3(),e4=v3(),X1=v3(0,1,0),X2=v3(0,0,1),wrap=a=>a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a;
  const HN={},HT={};for(const k of['l','r']){HN[k]=v3(...M.hand[k].normal).normalize();HT[k]=v3(...M.hand[k].thumb).normalize()}
  const measure=(k,fq,hr,fd,o)=>{w1.copy(fq).invert().premultiply(hr);o.twist=wrap(2*Math.atan2(w1.x*fd.x+w1.y*fd.y+w1.z*fd.z,w1.w));w2.setFromAxisAngle(fd,-o.twist);w1.multiply(w2);if(w1.w<0)w1.set(-w1.x,-w1.y,-w1.z,-w1.w);const a=2*Math.acos(Math.min(1,w1.w)),l=Math.hypot(w1.x,w1.y,w1.z)||1;e4.set(w1.x/l,w1.y/l,w1.z/l).applyQuaternion(w2.copy(hr).invert());o.dev=a*e4.dot(HN[k]);o.flex=a*e4.dot(HT[k]);return o};
  const compose=(k,fq,fd,o,out)=>{out.setFromAxisAngle(fd,o.twist).multiply(fq);e4.copy(HN[k]).multiplyScalar(o.dev).addScaledVector(HT[k],o.flex);const a=e4.length();if(a>1e-5)out.multiply(w2.setFromAxisAngle(e4.multiplyScalar(1/a),a));return out};
  /* แขนข้างหนึ่งจากไหล่ถึงข้อมือ */
  const arm=(k,sg,sh,tgt,phi,tq,A)=>{const d=A.d||(A.d=v3());d.subVectors(tgt,sh);const D0=Math.max(d.length(),1e-4),l1=A1[k],l2=A2[k],ln=clamp(D0,Math.abs(l1-l2)+.02,(l1+l2)*.995);d.multiplyScalar(1/D0);(A.end||(A.end=v3())).copy(sh).addScaledVector(d,ln);e1.set(sg*.75,-1,.5).applyQuaternion(tq);e1.addScaledVector(d,-e1.dot(d)).normalize().applyAxisAngle(d,phi*sg);const ca=clamp((l1*l1+ln*ln-l2*l2)/(2*l1*ln),-1,1);(A.mid||(A.mid=v3())).copy(sh).addScaledVector(d,l1*ca).addScaledVector(e1,l1*Math.sqrt(1-ca*ca));(A.hinge||(A.hinge=v3())).crossVectors(d,e1).normalize();(A.fd||(A.fd=v3())).subVectors(A.end,A.mid).normalize();base(A.fd,A.hinge,A.fq||(A.fq=Q())).multiply(rest['fa'+k]);return A};
  const gripQ=(k,p,out)=>out.setFromAxisAngle(X1,p[1]).multiply(w3.setFromAxisAngle(X2,p[2]*(k==='r'?1:-1))).multiply(rest['g'+k]);
  const TR={},ms={flex:0,dev:0,twist:0},hq0=Q(),gq=Q(),bw=(x,l)=>{const r=x/l,z=Math.abs(r)-1;return r*r+(z>0?14*z*z:0)};
  const cost=(k,sg,sh,s,tq,p)=>{hq0.copy(s.bq).multiply(gripQ(k,p,gq));e2.copy(s.grip).sub(e3.copy(rest['p'+k]).applyQuaternion(hq0));arm(k,sg,sh,e2,p[0],tq,TR);measure(k,TR.fq,hq0,TR.fd,ms);
    /* ศอกไม่จมเข้าลำตัว */
    e3.subVectors(TR.mid,s.hip).applyQuaternion(w3.copy(s.tq).invert());const inx=Math.max(0,girth-e3.x*sg),dz=Math.max(0,.17-Math.abs(e3.z)),body=e3.y<.42?inx*dz*900*inx:0,over=Math.max(0,p[0]-1.75,-.75-p[0]),r1=Math.max(0,Math.abs(p[1])-.6),r2=Math.max(0,Math.abs(p[2])-.25);
    return bw(ms.flex,LIM.flex*.75)+bw(ms.dev,LIM.dev*.8)+bw(ms.twist,LIM.twist*.8)+.22*p[0]*p[0]+.7*p[1]*p[1]+.6*p[2]*p[2]+body+60*(over*over+r1*r1+r2*r2)};
  const ST=[0,0,0],GO=[0,0,0],tr=[0,0,0];let seen=0,tickN=0,loose=.36;const PH=[-.5,.1,.7,1.3];
  const settle=(k,sg,sh,s,tq)=>{let c=cost(k,sg,sh,s,tq,GO);const tryP=(a,b,d)=>{tr[0]=a;tr[1]=b;tr[2]=d;const x=cost(k,sg,sh,s,tq,tr);if(x<c){c=x;GO[0]=a;GO[1]=b;GO[2]=d}};
    if(!seen)for(const a of PH)for(const b of[-.3,0,.3])for(const d of[-.15,0,.15])tryP(a,b,d);else{const a=PH[tickN++&3];tryP(a,GO[1],GO[2]);tryP(a,-GO[1],.1)}
    for(const h of seen?[.3,.1]:[.3,.15,.07])for(let i=0;i<3;i++){const g=GO[i];tr[0]=GO[0];tr[1]=GO[1];tr[2]=GO[2];const v=[...GO];v[i]=g+h;tryP(...v);v[i]=g-h;tryP(...v)}
    const r=seen?1-Math.exp(-s.dt*20):1;seen=1;for(let i=0;i<3;i++)ST[i]+=(GO[i]-ST[i])*r};
  const mood={blink:0,smile:0,sad:0,focus:0},want={...mood},grip={l:0,r:0},out={rk:v3(),free:v3(),q:Q()},AR={l:{},r:{}};
  const morph=()=>{for(const m of meshes){const a=m.geometry.morphAttributes.position;if(!a)continue;for(let i=0;i<a.length;i++){const n=a[i].name;m.morphTargetInfluences[i]=n==='gripL'?grip.l:n==='gripR'?grip.r:mood[n]??0}}};
  let clock=0,phase=0;const x_=new Map(),hang=new Map(),qw=Q(),qy=Q(),ax=v3(),X0=v3(0,-1,0),yaw=q=>{const l=Math.hypot(q.y,q.w)||1;return qy.set(0,q.y/l,0,q.w/l)};
  const envI=Object.values(mats).map(m=>[m,m.envMapIntensity]);
  return{root,mats,meshes,bones,skel,hipY,wrist,
    /* แสงสะท้อนบนผิวตามความสว่างของด่าน */
    light(h){const c=h.color,k=clamp((c.r*.3+c.g*.59+c.b*.11)*h.intensity/.95,.12,1.35);for(const[m,i]of envI)m.envMapIntensity=i*k},
    mood(m){want.blink=m==='blink'?1:0;want.smile=m==='happy'?1:0;want.sad=m==='sad'?1:0;want.focus=m==='focus'?1:0;if(m==='happy'||m==='focus')want.blink=m==='happy'?.18:.12},
    /* คืน rk, q = ด้ามไม้ในมือกับทิศไม้ (ต่างจาก bq ได้เล็กน้อยเมื่อข้อมือสุดระยะ), free = ฝ่ามือข้างว่าง
       s = {hip, tq, blade, bq, hand, left(จุดมือว่าง), feet:[{k,p,lift}], head:{x,y}, act, dt, eye} ทุกอย่างอยู่ในพิกัดตัวละคร */
    pose(s){const dt=s.dt,up=hipY-.76-(s.act==='win'?0:.045),hip=s.hip.clone();hip.y+=up;
      /* ดีใจ: ชูแขนให้สุดตามความสูงจริง */
      s.grip=v3(0,-.155,0).applyQuaternion(s.bq).add(s.blade);s.left=s.left.clone();if(s.act==='win'){s.grip.set(.32*s.hand,reachY+(s.blade.y-1.62),-.14);s.left.x-=.02*s.hand;s.left.y+=.2}
     qp.copy(qi).slerp(s.tq,.42);const P0=at(hip,qp,v3(0,-drop,0));set('pelvis',P0,qp);
     
      const a=qp.clone().slerp(s.tq,.4),b=qp.clone().slerp(s.tq,.75),p1=at(P0,qp,off.s1),p2=at(p1,a,off.s2),p3=at(p2,b,off.s3);qc.copy(s.tq);set('spine_01',p1,a);set('spine_02',p2,b);set('spine_03',p3,qc);
      const hq=Q().setFromEuler(new THREE.Euler(s.head.x,s.head.y,0,'YXZ')),nq=qc.clone().slerp(hq,.45),pn=at(p3,qc,off.nk),ph=at(pn,nq,off.hd);set('neck_01',pn,nq);set('head',ph,hq);
      for(const k of['l','r']){const e=hq.clone();e.multiply(Q().setFromEuler(new THREE.Euler(0,k==='l'?-.045:.045,0)));if(s.eye)e.multiply(Q().setFromEuler(new THREE.Euler(clamp(s.eye.x,-.35,.35),clamp(s.eye.y,-.45,.45),0,'YXZ')));set('eye_'+k,at(ph,hq,off['ey'+k]),e)}
      for(const k of['l','r']){const sg=k==='r'?1:-1,rk=sg===s.hand,pc=at(p3,qc,off['cl'+k]);
        /* จุดที่มือต้องไป ใช้ประมาณไหล่ก่อน */
        const up_=s.act==='serve'||s.act==='toss',near=rk?s.grip:s.left,sh0=at(pc,qc,off['ua'+k]),lift=clamp((near.y-sh0.y+.12)*.9,0,.42),fwd=clamp(-(v3().subVectors(near,sh0).applyQuaternion(qc.clone().invert()).z)*.35-.05,-.1,.22),cq=qc.clone().multiply(Q().setFromEuler(new THREE.Euler(0,sg*fwd,sg*lift,'YZX'))),sh=at(pc,cq,off['ua'+k]),hq_=Q().slerp(qc,.5),A=AR[k];set('clavicle_'+k,pc,cq);let hr=Q(),tw=0;
        if(rk){if(s.act==='win'||s.act==='lose'){
            /* ไม่ได้ตี: ข้อมือตรงสบาย ไม้ไปตามมือ */
            arm(k,sg,sh,s.grip,.1,hq_,A);wrist.flex=0;wrist.dev=-8*D2;wrist.twist=0;compose(k,A.fq,A.fd,wrist,hr);seen=0;GO.fill(0);ST.fill(0);out.q.copy(hr).multiply(gripQ(k,ST,gq).invert())}
          else{loose+=((s.act==='swing'?1:.36)-loose)*(1-Math.exp(-s.dt*14));settle(k,sg,sh,s,hq_);out.q.copy(s.bq);const t=v3();for(let n=0;n<3;n++){gripQ(k,ST,gq);hr.copy(out.q).multiply(gq);t.set(0,-.155,0).applyQuaternion(out.q).add(s.blade).sub(e3.copy(rest['p'+k]).applyQuaternion(hr));arm(k,sg,sh,t,ST[0],hq_,A);measure(k,A.fq,hr,A.fd,wrist);let hit=false;for(const q in LIM){const mx=LIM[q]*(q==='twist'?.5+.5*loose:loose);if(Math.abs(wrist[q])>mx){wrist[q]=clamp(wrist[q],-mx,mx);hit=true}}if(!hit)break;compose(k,A.fq,A.fd,wrist,hr);out.q.copy(hr).multiply(gripQ(k,ST,gq).invert())}}tw=wrist.twist}
        else if(up_){
          /* หงายมือรับลูก ปลายนิ้วไปทางเดียวกับแขน */
          const t=s.left.clone();arm(k,sg,sh,t,-.35,hq_,A);for(let n=0;n<2;n++){const f=v3(A.fd.x,0,A.fd.z).normalize();f.y=.12;base(f,X1,hr).multiply(rest['h'+k]);t.copy(s.left).sub(e3.copy(rest['p'+k]).applyQuaternion(hr));arm(k,sg,sh,t,-.35,hq_,A)}measure(k,A.fq,hr,A.fd,ms);for(const q in LIM)ms[q]=clamp(ms[q],-LIM[q],LIM[q]);compose(k,A.fq,A.fd,ms,hr);tw=ms.twist}
        else{arm(k,sg,sh,s.left,.1,hq_,A);ms.flex=-6*D2;ms.dev=0;ms.twist=.25*sg;compose(k,A.fq,A.fd,ms,hr);tw=ms.twist}
        const ud=v3().subVectors(A.mid,sh).normalize();set('upperarm_'+k,sh,base(ud,A.hinge).multiply(rest['ua'+k]));set('lowerarm_'+k,A.mid,Q().setFromAxisAngle(A.fd,tw*.22).multiply(A.fq));set('twist_'+k,A.mid,Q().setFromAxisAngle(A.fd,tw*.9).multiply(A.fq));set('hand_'+k,A.end,hr);const pp=at(A.end,hr,rest['p'+k]);out[rk?'rk':'free'].copy(pp);grip[k]=lerp(grip[k],rk?1:s.act==='serve'||s.act==='toss'?0:.35,1-Math.exp(-dt*14))}
      for(const f of s.feet){const k=f.k>0?'r':'l',hp=at(P0,qp,off['th'+k]),r=ik(hp,v3(f.p.x,f.p.y+ank,f.p.z),L1[k],L2[k],v3(f.k*.2,0,-1)),x=v3(1,0,0);const hg=r.hinge.dot(x)<0?r.hinge.negate():r.hinge;set('thigh_'+k,hp,base(v3().subVectors(r.mid,hp),hg).multiply(rest['ul'+k]));set('calf_'+k,r.mid,base(v3().subVectors(r.end,r.mid),hg).multiply(rest['ll'+k]));set('foot_'+k,r.end,Q().setFromEuler(new THREE.Euler(-f.p.y*2.6-Math.max(0,r.end.y-f.p.y-ank)*3,f.k*-.16,0)))}
      /* ของที่ขยับเอง: ปีกกระพือ ของห้อยแกว่งตามแรง */
      clock+=dt;for(const x of EX){const pb=bones[id.get(x.parent)],pq=pb.quaternion,p=v3(...J[x.name]).sub(V(x.parent)).applyQuaternion(pq).add(pb.position),b=bones[id.get(x.name)];
        if(x.kind==='flap'){const go=s.act==='swing'||s.act==='win'?1:0;x_.set(x.name,lerp(x_.get(x.name)??0,go,1-Math.exp(-dt*6)));const k=x_.get(x.name);phase+=dt*(5+9*k)/EX.length;b.quaternion.copy(pq).multiply(qw.setFromAxisAngle(ax.set(...x.axis).normalize(),(x.rest??0)+(x.amp??.3)*(.45+.55*k)*Math.sin(phase)))}
        else{/* ลูกตุ้ม: ปลายหน่วงตามจุดห้อย แล้วบังคับความยาวคงที่ */
          let h=hang.get(x.name);const L=x.len,r=t1.set(0,-1,0).applyQuaternion(pq).lerp(X0,.65).normalize();if(!h)hang.set(x.name,h={p:p.clone().addScaledVector(r,L),v:v3()});const d=Math.min(dt,.05),n=Math.max(1,Math.ceil(d/.012)),e=d/n;for(let i=0;i<n;i++){t2.copy(p).addScaledVector(r,L).sub(h.p);h.v.addScaledVector(t2,(x.stiff??.3)*260*e).multiplyScalar(Math.exp(-e*7));h.p.addScaledVector(h.v,e);t2.copy(h.p).sub(p);const l=t2.length()||1;h.p.copy(p).addScaledVector(t2,L/l)}
          t2.copy(h.p).sub(p).normalize();b.quaternion.copy(qw.setFromUnitVectors(X0,t2)).multiply(yaw(pq))}
        b.position.copy(p)}
      for(const n in mood)mood[n]=lerp(mood[n],want[n],1-Math.exp(-dt*(n==='blink'?38:9)));morph();return out}}
}

/* ไม้ปิงปองจริง: ยางเม็ดในสองสี ฟองน้ำ ไม้อัด ด้ามบาน */
export function paddle(K,g,w={}){const{THREE,add}=K,S=(c,r,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,envMap:envT,envMapIntensity:.35,...o}),disc=(r,h,n=40)=>{const s=new THREE.Shape();for(let i=0;i<=n;i++){const a=-Math.PI/2+.42+i/n*(Math.PI*2-.84),x=Math.cos(a)*r,y=Math.sin(a)*r*1.05;i?s.lineTo(x,y):s.moveTo(x,y)}const q=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,steps:1});q.translate(0,0,-h/2);return q};
  const wood=S(w.wood??0xc79a63,.7),dark=S(w.grip2??0x5d3520,.65);add(g,disc(.0835,.0062),wood,{at:[0,.155,0],cast:true});
  const neck=new THREE.CylinderGeometry(.034,.0135,.05,16,1);neck.scale(1,1,.2);add(g,neck,wood,{at:[0,.0655,0]});
  for(const[z,c]of[[1,w.front??0xb3160f],[-1,w.back??0x15161a]]){add(g,disc(.0815,.0022),S(0xe7c25a,.95),{at:[0,.157,z*.0042]});add(g,disc(.0818,.0018),S(c,.42,{envMapIntensity:.55}),{at:[0,.157,z*.0062]})}
  const face=(fn,z)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');fn(x,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const q=new THREE.CircleGeometry(.0815,40);const m=add(g,q,S(0xffffff,.5,{map:t,envMapIntensity:.45}),{at:[0,.157,z*.0073],rot:[0,z<0?Math.PI:0,0]});return m};if(typeof document!=='undefined'){if(w.printF)face(w.printF,1);if(w.printB)face(w.printB,-1)}
  const pr=[[0,-.052],[.0135,-.052],[.0168,-.048],[.0172,-.04],[.0142,-.012],[.0136,.02],[.015,.046],[.0125,.052],[0,.052]].map(a=>new THREE.Vector2(...a)),h=new THREE.LatheGeometry(pr,18);h.scale(1,1,.76);add(g,h,wood,{at:[0,.008,0],cast:true});const st=new THREE.LatheGeometry(pr.map(a=>new THREE.Vector2(a.x*1.02,a.y*.999)),18,Math.PI/2-.32,.64);st.scale(1,1,.79);add(g,st,dark,{at:[0,.008,0]});const s2=new THREE.LatheGeometry(pr.map(a=>new THREE.Vector2(a.x*1.02,a.y*.999)),18,-Math.PI/2-.32,.64);s2.scale(1,1,.79);add(g,s2,dark,{at:[0,.008,0]})}
/* รูปหน้าในหน้าเลือกตัวละคร */
export function portrait(K,D,f){const{THREE,v3}=K,h=human(K,D),q=new THREE.Quaternion(),[P,Y]=D.meta.pic||[1.42,1.5];h.root.scale.setScalar(P);h.root.position.y=.6-P*Y;f.add(h.root);h.mood('happy');for(let i=0;i<30;i++)h.pose({hip:v3(0,.805,0),tq:q.clone().setFromEuler(new THREE.Euler(-.04,.12,0,'YXZ')),bq:q.clone(),blade:v3(.42,.9,-.2),hand:1,left:v3(-.32,.75,-.08),feet:[{k:-1,p:v3(-.12,0,0)},{k:1,p:v3(.12,0,0)}],head:{x:-.02,y:.2},act:'ready',dt:.1})}
