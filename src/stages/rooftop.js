/* ดาดฟ้ายามเย็น: สนามซ้อม ไม่มีกติกาพิเศษ */
export default {
id:'rooftop', name:'ดาดฟ้ายามเย็น', bg:'#f79a6b',
light:{sun:0xfff0d8,sunI:2.5,pos:[-4.5,7.5,4.2],sky:0xffd9bd,ground:0x7e6a86,hemi:1.25},
rule:{bot:{k:.6},title:'กติกาปกติ',text:'สนามซ้อม ไม่มีลูกเล่น วัดฝีมือล้วน ๆ',
  mission:{text:'โต้กันให้ได้ 8 ครั้งในแต้มเดียว',done:G=>G.best>=8}},
build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,add,lerp}=K,scene=K.root;
{ /* ท้องฟ้าเย็น */
  const t=cvs(2048,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);[[0,'#2f7f9f'],[.24,'#6fb3b4'],[.36,'#f6c99b'],[.45,'#ff9f68'],[.52,'#ff7a4c'],[1,'#d9573f']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h);
    const sx=w*.784,sy=h*.462;c.fillStyle='rgba(255,226,150,.35)';c.beginPath();c.arc(sx,sy,58,0,7);c.fill();c.fillStyle='#fff0b8';c.beginPath();c.arc(sx,sy,42,0,7);c.fill();
    let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
    for(let i=0;i<17;i++){const x=r()*w,y=h*(.2+r()*.24),s=18+r()*34,k=5+(r()*4|0);const pts=[...Array(k)].map((_,j)=>[x+(j-k/2)*s*.95,y-r()*s*.55,s*(.55+r()*.5)]);
      for(const [col,dy] of[['#e98a6d',13],['#ffd9b0',0],['#fff3dd',-9]])for(const p of pts)for(const q of[-w,0,w]){c.fillStyle=col;c.beginPath();c.ellipse(p[0]+q-(dy<0?8:0),p[1]+dy*(s/60),p[2]*(dy<0?.8:1),p[2]*.62*(dy<0?.78:1),0,0,7);c.fill()}}});
  add(scene,new THREE.SphereGeometry(90,48,24),flat(0xffffff,{map:t,side:THREE.BackSide,depthWrite:false}));
}
{ /* ตึกรอบดาดฟ้า สามชั้นระยะ */
  let sd=31;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const win=(base,lit,dark)=>cvs(256,256,(c,w)=>{c.fillStyle=base;c.fillRect(0,0,w,w);for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=r()<.2?lit:dark;c.fillRect(x*32+7,y*32+8,18,15)}});
  [[24,30,'#2d6478','#ffd98a','#285a6d',-6,-1.6],[36,34,'#6d7f8b','#ffe2a6','#667886',-4,2.6],[56,40,'#d98a72','#ffdca8','#d2836c',-2,10]].forEach(([d,n,b,l,k,lo,hi])=>{const t=win(b,l,k);t.wrapS=t.wrapT=THREE.RepeatWrapping;const list=[];
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r()*.12,w=3+r()*4*(d/30),top=lo+r()*(hi-lo),h=top+26,g=new THREE.BoxGeometry(w,h,w*.8),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*Math.round(w/2.4),u.getY(j)*Math.round(h/3));
      g.rotateY(-a);g.translate(Math.sin(a)*d,top-h/2,Math.cos(a)*d);list.push(g)}
    add(scene,merge(list),flat(0xffffff,{map:t}))});
}
{ /* ดาดฟ้า */
  const tile=cvs(512,512,(c,w)=>{c.fillStyle='#d8a98a';c.fillRect(0,0,w,w);for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=['#dcae8f','#d5a484','#d9aa8a','#cf9d7e'][(x*3+y*5)%4];c.fillRect(x*128+3,y*128+3,122,122)}});tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.repeat.set(5,5.5);
  add(scene,new THREE.PlaneGeometry(13,14),toon(0xffffff,{map:tile}),{rot:[-Math.PI/2,0,0],at:[0,-.012,.4],recv:true});
  const mat=cvs(1024,1536,(c,w,h)=>{c.fillStyle='#c9412f';c.fillRect(0,0,w,h);c.strokeStyle='#ffe9d2';c.lineWidth=12;c.strokeRect(34,34,w-68,h-68)});
  add(scene,new THREE.PlaneGeometry(5.4,8.1),toon(0xffffff,{map:mat}),{rot:[-Math.PI/2,0,0],at:[0,0,.15],recv:true});
  const wall=toon(0xf0d3b4),cap=toon(0xb0553f);
  for(const [w,d,x,z] of[[13,.22,0,-5.2],[13,.22,0,7.1],[.22,12.6,-6,.9],[.22,12.6,6,.9]]){add(scene,new THREE.BoxGeometry(w,.82,d),wall,{at:[x,.41,z],recv:true});add(scene,rbox(w+.12,.09,d+.12,.03),cap,{at:[x,.85,z],ink:true})}
  const sign=cvs(1024,192,(c,w,h)=>{c.fillStyle='#1b4fa8';c.fillRect(0,0,w,h);c.strokeStyle='#fff8ec';c.lineWidth=9;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#fff8ec';c.font='800 italic 104px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ไม้เด็ด',w/2,h/2+8)});
  for(const [z,ry] of[[-5.08,0],[6.98,Math.PI]])add(scene,new THREE.PlaneGeometry(3.1,.58),toon(0xffffff,{map:sign}),{at:[0,.41,z],rot:[0,ry,0]});
  document.fonts?.load('800 italic 104px Kanit','ไม้เด็ด').then(()=>{const c=sign.image.getContext('2d');c.fillStyle='#1b4fa8';c.fillRect(24,24,976,144);c.fillStyle='#fff8ec';c.fillText('ไม้เด็ด',512,104);sign.needsUpdate=true}).catch(()=>{});
  const steel=toon(0xe6f1f7),dark=toon(0x4a5663);
  const tank=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(const a of[[-.42,-.42],[.42,-.42],[-.42,.42],[.42,.42]])add(g,new THREE.CylinderGeometry(.035,.035,1.2,8),dark,{at:[a[0],.6,a[1]],cast:true,ink:true});add(g,rbox(1.1,.08,1.1,.02),dark,{at:[0,1.2,0],ink:true});
    const pr=[[0,0],[.5,0],[.55,.05],[.55,.35],[.55,.7],[.55,1.0],[.53,1.08],[.44,1.17],[.26,1.25],[0,1.29]].map(a=>new THREE.Vector2(...a));add(g,new THREE.LatheGeometry(pr,28),steel,{at:[0,1.24,0],cast:true,ink:true});for(const y of[1.55,1.9])add(g,new THREE.TorusGeometry(.552,.022,8,28),toon(0xb9c6ce),{at:[0,y,0],rot:[Math.PI/2,0,0],ink:INKF});add(g,new THREE.CylinderGeometry(.17,.17,.07,18),toon(0xb9c6ce),{at:[0,2.53,0],ink:INKF})};
  tank(-4.5,-4.1);tank(-5.1,-2.6);
  const ac=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);add(g,rbox(.95,.72,.4,.04),toon(0xf6efe2),{at:[0,.46,0],cast:true,ink:true});add(g,new THREE.CylinderGeometry(.27,.27,.03,24),dark,{at:[-.13,.46,.2],rot:[Math.PI/2,0,0],ink:INKF});for(let i=0;i<3;i++)add(g,new THREE.BoxGeometry(.48,.035,.012),steel,{at:[-.13,.46,.222],rot:[0,0,i*Math.PI/3]})};
  ac(4.1,-4.55,0);ac(5.3,-3.2,-Math.PI/2);ac(5.3,-1.9,-Math.PI/2);
  const pot=(x,z,s)=>{add(scene,new THREE.CylinderGeometry(.2*s,.15*s,.3*s,14),toon(0xb0553f),{at:[x,.15*s,z],cast:true,ink:true});const lf=[];for(let i=0;i<9;i++){const g=new THREE.SphereGeometry(.09*s,8,6);g.scale(.55,2.7,.3);g.translate(0,.24*s,0);g.rotateX(.35+(i%3)*.32);g.rotateY(i*2.4);g.translate(x,.3*s,z);lf.push(g)}add(scene,merge(lf),toon(0x3f9a6d),{cast:true,ink:true})};
  pot(-3.1,-4.7,1.35);pot(-2.6,-4.75,.95);pot(2.75,-4.7,1.2);pot(-5.4,1.2,1.4);pot(5.4,.6,1.5);pot(-2.9,6.6,1.3);pot(2.6,6.65,1.1);pot(3.2,6.6,.8);tank(4.7,6.0);
  const poles=[[-5.6,-4.9],[5.6,-4.9],[5.6,8.2],[-5.6,8.2]];poles.forEach(p=>add(scene,new THREE.CylinderGeometry(.045,.055,3.7,8),dark,{at:[p[0],1.85,p[1]],ink:true}));
  const bulbs=[],wires=[],glow=cvs(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,240,190,.95)');g.addColorStop(.3,'rgba(255,214,120,.45)');g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(0,0,64,64)});
  const flags=[],cols=[];poles.forEach((p,i)=>{const q=poles[(i+1)%4],n=13,pts=[];for(let k=0;k<=n;k++){const t=k/n,v=new THREE.Vector3(lerp(p[0],q[0],t),3.62-Math.sin(t*Math.PI)*.62,lerp(p[1],q[1],t));pts.push(v);if(k&&k<n)bulbs.push(v)}wires.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.011,4))});
  K.hideP2(add(scene,merge(wires),flat(0x1b2233)));const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.062,12,10),flat(0xfff0b5),bulbs.length),M=new THREE.Matrix4();bulbs.forEach((b,i)=>{im.setMatrixAt(i,M.makeTranslation(b.x,b.y-.07,b.z));const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,depthWrite:false,transparent:true}));s.position.set(b.x,b.y-.07,b.z);s.scale.setScalar(.62);scene.add(s);K.hideP2(s)});scene.add(im);K.hideP2(im);
}
}};
