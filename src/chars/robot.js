/* หุ่นยนต์คู่ซ้อม */
export default {
id:'robot', name:'บอทบอท', title:'หุ่นยนต์คู่ซ้อม',
quote:{hi:'ระบบพร้อม เสิร์ฟมาได้เลย',win:'คำนวณไว้แล้ว',lose:'ขอชาร์จแบตแป๊บ'},
stats:{power:3,speed:3,reach:3,spin:3,control:3}, style:{},
super:{name:'เลเซอร์ช็อต',text:'ลูกพุ่งตรงเร็วกว่าปกติ',color:'#7ff0d2',v:1.3,spin:.6,bite:.16},
look(K){
  const {THREE,add,rbox,toon,flat,INKF}=K,o={cast:true,ink:true},cream=0xfff1d8,teal=0x24a7a0,sun=0xf5b82e,navy=0x33415c;
  let ant,ft,fc;
  const face=f=>{const c=fc.getContext('2d');c.clearRect(0,0,160,104);c.strokeStyle=c.fillStyle='#7ff0d2';c.lineWidth=11;c.lineCap=c.lineJoin='round';const ln=(...p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()};
    for(const x of[46,114]){if(f==='normal')ln([x,30],[x,50]);else if(f==='blink')ln([x-10,42],[x+10,42]);else if(f==='happy')ln([x-14,48],[x,30],[x+14,48]);else if(f==='sad')x<80?ln([x-10,28],[x+10,40],[x-10,52]):ln([x+10,28],[x-10,40],[x+10,52]);else ln([x-13,x<80?32:44],[x+13,x<80?44:32])}
    c.lineWidth=8;c.beginPath();if(f==='happy')c.arc(80,64,17,.15,Math.PI-.15);else if(f==='sad')c.arc(80,86,13,Math.PI+.3,-.3);else if(f==='focus'){c.moveTo(68,74);c.lineTo(92,74)}else c.arc(80,64,11,.3,Math.PI-.3);c.stroke();ft.needsUpdate=true};
  return{shoulder:.205,shoulderY:.36,neck:.6,
    limbs:{arm:{c:teal,r:[.045,.05]},fore:{c:cream,r:[.058,.044]},leg:{c:teal,r:[.06,.055]},shin:{c:cream,r:[.07,.055]},hand:{c:navy},shoe:{c:sun,sole:navy}},
    torso(g){add(g,rbox(.34,.36,.25,.09),toon(cream),{...o,at:[0,.25,0]});add(g,rbox(.24,.12,.2,.05),toon(teal),{...o,at:[0,.02,0]});add(g,rbox(.17,.13,.03,.012),toon(sun),{at:[0,.28,-.125],ink:INKF});add(g,rbox(.2,.22,.08,.03),toon(teal),{at:[0,.27,.14],ink:true});
      for(const x of[-.05,.05])add(g,new THREE.CylinderGeometry(.018,.018,.02,12),toon(sun),{at:[x,.32,.185],rot:[Math.PI/2,0,0],ink:INKF})},
    head(h){add(h,rbox(.32,.26,.27,.09),toon(cream),o);add(h,rbox(.27,.185,.04,.02),toon(0x15262f),{at:[0,-.005,-.125],ink:INKF});
      fc=document.createElement('canvas');fc.width=160;fc.height=104;ft=new THREE.CanvasTexture(fc);ft.colorSpace=THREE.SRGBColorSpace;add(h,new THREE.PlaneGeometry(.235,.153),flat(0xffffff,{map:ft,transparent:true}),{at:[0,-.005,-.1465],rot:[0,Math.PI,0]});
      for(const x of[-1,1])add(h,new THREE.CylinderGeometry(.052,.052,.045,16),toon(sun),{...o,at:[x*.172,0,0],rot:[0,0,Math.PI/2]});
      ant=new THREE.Group();ant.position.set(0,.13,.02);h.add(ant);add(ant,new THREE.CylinderGeometry(.009,.009,.1,8),toon(navy),{at:[0,.05,0],ink:INKF});add(ant,new THREE.SphereGeometry(.03,12,10),toon(0xd8352a),{at:[0,.11,0],ink:INKF});face('normal')},
    mood:face,
    tick({dt,vx}){ant.rotation.z+=(vx*.22-ant.rotation.z)*(1-Math.exp(-dt*14))}};
}};
