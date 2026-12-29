/* ยอดเขาหิมะ: เน็ตเป็นน้ำแข็งงอกได้
   โต้หนึ่งครั้งน้ำแข็งบนเน็ตงอกหนึ่งชั้น (E.net สูงขึ้นจริง) ลูกจึงต้องโด่งขึ้นเรื่อย ๆ แล้วใครสักคนก็ได้ลูกสูงไว้ตบ
   ลูกตบทะลุน้ำแข็งได้ ยิ่งรอให้หนา ปลาที่แข็งอยู่ข้างในยิ่งเยอะ แต่อีกฝั่งก็รอจังหวะเดียวกัน
   ปลาหนึ่งตัว = หนึ่งแต้ม ได้เมื่อลูกตบลงโต๊ะ พื้นเป็นน้ำแข็ง ทั้งสองฝั่งไถลเท่ากัน
   ลูกที่กำลังมาโด่งพอให้ตบ และมีปลาอยู่ในเน็ต = น้ำแข็งเรืองแสงทอง ปลาดิ้น มีเสียงกรุ๊งกริ๊ง ตั้งแต่ลูกออกจากไม้อีกฝั่ง จึงมีเวลาง้าง */
const MAX=5,NETH=.1525,STEP=.18,FISH=[0,0,0,1,1,2];
const wallTop=lv=>NETH*(1+STEP*lv);
const quiet=G=>G.mode==='menu';

const tell=G=>{const n=G.s.lv,f=FISH[n];G.hint(!n?(G.s.open?'น้ำแข็งแตกแล้ว':'น้ำแข็งยังไม่งอก'):(n<MAX?'น้ำแข็ง '+n+' ชั้น':'น้ำแข็งหนาสุดแล้ว')+(f?' ปลา '+f+' ตัว':''))};
/* ลูกที่เพิ่งออกจากไม้จะเด้งสูงแค่ไหน (คิดแรงต้านกับสปินเหมือนเกม) ไม่ลงโต๊ะฝั่งคนรับ = 0 */
const RIPE=1.19;
const rise=(G,by)=>{const E=G.E,b=G.ball,w=b.w,d=1/120,m=E.km;let {x,y,z}=b.p,{x:u,y:v,z:q}=b.v;for(let i=0;i<300;i++){const k=E.kd*Math.hypot(u,v,q),a=-k*u+m*(w.y*q-w.z*v),e=-E.G-k*v+m*(w.z*u-w.x*q),c=-k*q+m*(w.x*v-w.y*u);x+=(u+a*d/2)*d;y+=(v+e*d/2)*d;z+=(q+c*d/2)*d;u+=a*d;v+=e*d;q+=c*d;
  if(v<0&&y<=G.H+G.R)return Math.abs(x)<G.W/2&&Math.abs(z)<G.L/2&&z<0===(by===0)?G.H+G.R+(v*E.cor)**2/2/E.G:0}return 0};
/* น้ำแข็งแตกตอนลูกผ่านเน็ต */
const smashIce=G=>{const S=G.s,n=S.lv,p=G.ball.p;S.open=true;S.brk=S.pre=S.lv=0;S.n=FISH[n];S.crack={t:G.t,x:G.clamp(p.x,-.85,.85),y:G.H+NETH+.03,dir:S.dir,by:S.by,lv:n,fish:FISH[n]};S.catch=null;
  if(!quiet(G)){const s=G.snd;s.noise(3400,.6,.3,.75,'highpass');s.noise(900,.7,.16,.5);s.tone(170,48,.24,.7);for(let i=0;i<5+n*2;i++)s.tone(G.rnd(2100,4600),G.rnd(1500,2600),.09,.11,'triangle',.04+i*.045);G.shake(.7+n*.25);G.burst({x:p.x,y:S.crack.y,z:0},3);tell(G)}};
/* ลูกที่ทะลุน้ำแข็งลงโต๊ะแล้ว ปลาลงถังคนตี */
const pay=G=>{const S=G.s,by=S.by,n=S.n;S.paid=true;S.catch={t:G.t,by,n};
  if(n){S.got[by]+=n;G.bonus(by,n,'ได้ปลา '+n+' ตัว +'+n);if(!quiet(G)){for(let i=0;i<n;i++){G.snd.tone(330,980,.16,.3,'sine',.05+i*.16);G.snd.tone(1320,1760,.12,.16,'triangle',.14+i*.16)}G.snd.crowd(true)}G.msg(1-by,'โดนฉกปลาไป '+n+' ตัว',.9)}
  else{G.meter(by,.15);G.msg(by,G.online?'น้ำแข็งแตก!':'แตก! พลังเพิ่ม',.7)}};

const rule={
  title:'เน็ตน้ำแข็ง',
  text:'ยิ่งโต้นาน น้ำแข็งบนเน็ตยิ่งหนา เจอลูกโด่งฟาดลงให้แรง น้ำแข็งแตก ได้ปลาตัวละ 1 แต้ม',
  mission:{text:'ตบน้ำแข็งแตก เก็บปลาให้ได้ 2 ตัว',done:G=>(G.s.got?.[0]||0)>=2},
  bot:{k:.75,tf:.98},
  start(G){Object.assign(G.s,{lv:0,pre:0,brk:0,n:0,by:0,dir:1,open:false,paid:false,land:false,fresh:false,crack:null,flee:null,got:[0,0],catch:null,skid:[0,0],top:false,clink:-9,ice:false,ripe:-1,told:[0,0]});G.E.grip=.38;G.E.net=NETH},
  point(G){const S=G.s;if(FISH[S.lv])S.flee={n:FISH[S.lv]};S.lv=S.pre=S.brk=S.n=0;S.ripe=-1;S.open=S.paid=S.land=S.top=S.fresh=S.ice=false;G.E.net=NETH;tell(G)},
  /* ลูกตบเจาะน้ำแข็งได้ ท่าอื่นต้องข้ามให้พ้น */
  before(G,{side,type}){const S=G.s,sm=quiet(G)?S.lv>=MAX:type==='smash'&&(!G.duo&&!G.human(side)||G.ball.p.y>.98);S.by=side;S.dir=side?1:-1;S.ripe=-1;S.open=S.paid=S.land=false;S.pre=S.lv;
    if(sm){S.brk=S.lv;G.E.net=NETH}
    else{S.brk=0;if(S.lv<MAX){S.lv++;S.fresh=true}G.E.net=wallTop(S.lv)}},
  hit(G,{side,sup}){const S=G.s,n=S.lv,s=G.snd,to=1-side;
    /* จังหวะทอง: ลูกโด่งกำลังไปหาคน และมีปลาให้เอา */
    if(FISH[n]&&!S.brk&&!sup&&G.human(to)&&rise(G,side)>RIPE){S.ripe=to;[1760,2349,1760,2349].forEach((f,i)=>s.tone(f,f*1.01,.09,.13,'triangle',.16+i*.075));if(S.told[to]++<2)G.msg(to,'ลูกโด่ง ฟาดลงเลย',.75)}
    if(!S.fresh)return;S.fresh=false;tell(G);if(quiet(G))return;
    s.tone(780+n*170,1250+n*260,.13,.15,'triangle',.05);s.noise(4300+n*500,3,.05,.13,'bandpass',.04);s.noise(6200,4,.04,.1,'bandpass',.1);
    if(n===MAX&&!S.top){S.top=true;[1568,2093,2637].forEach((f,i)=>s.tone(f,f,.16,.11,'sine',.12+i*.07));if(S.ripe<0)G.msg(-1,'ปลาเต็มเน็ตแล้ว',.8)}
    else if(FISH[n]>FISH[n-1])s.tone(420,980,.14,.2,'sine',.16)},
  bounce(G,{by,good}){const S=G.s;if(!good||S.by!==by)return;if(S.ripe>=0&&G.ball.p.y+G.ball.v.y**2/2/G.E.G<1.1)S.ripe=-1;S.land=true;if(S.brk)smashIce(G);if(S.open&&!S.paid)pay(G)},
  score(G,{txt}){const S=G.s;S.ice=txt==='ติดเน็ต'&&S.lv>0&&G.ball.p.y>G.H+NETH},
  end(G,{by}){const S=G.s;S.ripe=-1;if(S.ice){S.clink=G.t;G.msg(by,'ชนน้ำแข็ง ต้องโด่งกว่านี้',1.3);G.snd.tone(1900,1500,.12,.25,'triangle');G.snd.tone(2850,2300,.18,.14,'sine',.03)}
    if(S.open&&!S.paid&&S.n&&by===S.by)G.msg(by,'ออกโต๊ะ ปลาหนีไปแล้ว',1.2)},
  acts:['crack'],
  crack(G){const S=G.s;if(S.open)return;if(!S.brk)S.lv=S.pre;smashIce(G);if(S.land)pay(G)},
  tick(G){const S=G.s;if(S.lv===undefined||G.phase!=='rally')return;
    if(G.last===S.by&&G.ball.p.z*S.dir>0&&!S.open&&(S.brk||S.pre&&G.type==='smash'))G.act('crack')
    /* ไถลแรงมีเสียงครูดกับเกล็ดน้ำแข็งที่เท้า */
    if(!quiet(G))for(let i=0;i<2;i++){const m=G.men?.[i];if(m&&Math.abs(m.vx)>1.7&&G.t>S.skid[i]){S.skid[i]=G.t+.32;G.snd.noise(3600,1.6,.16,.07,'bandpass',0,.03,5600);G.dust({x:m.x+Math.sign(m.vx)*.2,y:.03,z:m.z})}}}};

export default {
id:'ice', name:'ยอดเขาหิมะ', bg:'#3a4fb4',
light:{sun:0xfff1ea,sunI:2.35,pos:[-3.8,7.6,3.6],sky:0xb4c4ff,ground:0x7f8fe6,hemi:1.4},
fog:{color:'#a9a4ee',near:15,far:62},
table:{top:'#28379c',line:'#f4fbff',side:0xe6f3ff,leg:0xf0475a,net:'rgba(30,38,92,.9)',tape:'#ffffff',noLegs:true,
  paint(c,w,h){ /* เกล็ดหิมะใหญ่ฝั่งละดอก กับฝ้าน้ำแข็งที่มุม */
    const flake=(x,y,R,k,lw)=>{c.save();c.translate(x,y);c.strokeStyle=k;c.lineWidth=lw;c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,R);for(const q of[.42,.7]){c.moveTo(0,R*q);c.lineTo(R*.24,R*(q+.2));c.moveTo(0,R*q);c.lineTo(-R*.24,R*(q+.2))}c.stroke()}c.restore()};
    for(const y of[h*.27,h*.73])flake(w/2,y,250,'#3347b4',30);
    c.fillStyle='#4a66cf';for(const [x,y,sx,sy] of[[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]){c.save();c.translate(x,y);c.scale(sx,sy);c.beginPath();c.moveTo(0,0);c.lineTo(250,0);c.lineTo(170,46);c.lineTo(150,110);c.lineTo(84,96);c.lineTo(60,180);c.lineTo(20,176);c.lineTo(0,290);c.fill();c.restore()}}},
ball:0xff8a2a,
rule,

build(K){
const {THREE,toon,flat,INKF,cvs,merge,rbox,lathe,limb,add,lerp,clamp,L,W,H,calm}=K,root=K.root,PI=Math.PI,V=THREE.Vector3;
let sd=41;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
const at=(g,x,y,z)=>g.translate(x,y,z);
/* รวมชิ้นหลายสีเป็นชิ้นเดียว และหมุนครึ่งรอบเป็นฉากของฝั่งที่ 2 */
const paint=(l,two)=>{for(const [e] of l)if(!e.attributes.normal)e.computeVertexNormals();const g=merge(l.map(a=>a[0])),c=[],q=new THREE.Color();for(const [e,h] of l){q.set(h);const n=(e.index||e.attributes.position).count;for(let i=0;i<n;i++)c.push(q.r,q.g,q.b)}
  const d=two?merge([g,g.clone().rotateY(PI)]):g;d.setAttribute('color',new THREE.Float32BufferAttribute(two?[...c,...c]:c,3));return d};
const vc=(o={})=>toon(0xffffff,{vertexColors:true,...o}),face=m=>{m.flatShading=true;return m};
const ball=(R,x,y,z,a=1,b=1,c=1,n=12)=>new THREE.SphereGeometry(R,n,Math.round(n*.7)).scale(a,b,c).translate(x,y,z);
const cyl=(a,b,h,n=10,o=false)=>new THREE.CylinderGeometry(a,b,h,n,1,o),cone=(a,h,n=10,o=false)=>new THREE.ConeGeometry(a,h,n,1,o);
const place=(l,x,y,z,ry=0,s=1)=>{for(const e of l){if(s!==1)e[0].scale(s,s,s);if(ry)e[0].rotateY(ry);e[0].translate(x,y,z)}return l};
/* วัตถุซ้ำพร้อมเส้นขอบ */
const inkI=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:.003}},vertexShader:'uniform float t;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*mat3(instanceMatrix)*normal);p.xyz+=n*t*clamp(-p.z,1.,9.);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.075,.09,.16,1.);}'});
const inst=(g,m,n,q={})=>{const a=new THREE.InstancedMesh(g,m,n);a.frustumCulled=false;a.castShadow=!!q.cast;a.receiveShadow=!!q.recv;if(q.ink){const b=new THREE.InstancedMesh(g,inkI,n);b.instanceMatrix=a.instanceMatrix;b.frustumCulled=false;a.add(b)}if(q.play){a.userData.play=true;a.raycast=()=>{}}root.add(a);return a};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V(),S1=new V(),put=(m,i,x,y,z,rx,ry,rz,a,b=a,c=a)=>m.setMatrixAt(i,M.compose(P.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),S1.set(a,b,c)));
const uT={value:0},rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const redo=[],text=(w,h,f)=>{const t=cvs(w,h,f);redo.push(()=>{const c=t.image.getContext('2d');c.clearRect(0,0,w,h);f(c,w,h);t.needsUpdate=true});return t};
document.fonts?.load?.('800 italic 120px Kanit','ระวังลื่น+1')?.then(()=>redo.forEach(f=>f())).catch(()=>{});
const font=(c,s)=>{c.font='800 italic '+s+'px Kanit, Tahoma, sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'};

/* ---------- ฟ้ายามสนธยา ขอบฟ้ากดต่ำเพราะสนามอยู่บนยอดเขา ---------- */
{const t=cvs(2048,1024,(c,w,h)=>{const ey=e=>(60-e)/80*h,ax=a=>w*(.5-a/180),g=c.createLinearGradient(0,0,0,h);
    [[60,'#0a1240'],[34,'#101c62'],[14,'#1a2c8a'],[3,'#2a45b4'],[-3,'#5468d6'],[-6.5,'#9a8ae6'],[-9,'#f0a4cc'],[-12,'#ffd0b4'],[-20,'#ffd0b4']].forEach(([e,k])=>g.addColorStop((60-e)/80,k));c.fillStyle=g;c.fillRect(0,0,w,h);
    const st=(x,y,q,k)=>{c.fillStyle=k;c.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,z=i%2?q*.3:q;c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z)}c.fill()};
    for(let i=0;i<150;i++){const e=1+Math.pow(r(),1.2)*56;st(r()*w,ey(e),r()<.14?7+r()*4:2+r()*2,r()<.25?'#ffe9b8':'#dfe6ff')}});
  t.wrapS=THREE.RepeatWrapping;t.repeat.x=2;add(root,new THREE.SphereGeometry(78,36,13,0,PI*2,PI/6,PI*4/9),flat(0xffffff,{map:t,side:THREE.BackSide,depthWrite:false,fog:false}),{at:[0,2.6,0]}).renderOrder=-6}

/* ---------- แสงเหนือ ริ้วเขียวชมพูไหลช้า ๆ ---------- */
const auro=add(root,new THREE.CylinderGeometry(66,66,60,72,1,true),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{T:uT,B:{value:1}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform float T,B;
vec4 rib(float a,float e,float c,float s,float len,vec3 lo,vec3 hi,float k){float b=c+2.3*sin(a*2.+s+T*.05)+1.1*sin(a*6.-s*2.-T*.09)+.35*sin(a*18.+T*.3+s);float d=e-b;float q=len*(1.+.45*sin(a*8.+s*3.+T*.13));
 float ray=.72+.28*sin(a*90.+3.*sin(a*22.+T*.2)+s*5.);float i=smoothstep(-.25,.35,d)*exp(-max(d,0.)/q)*ray*(.62+.38*sin(a*4.+s*1.7+T*.07));i=mix(i,floor(i*5.+.5)/5.,.7);return vec4(mix(lo,hi,smoothstep(.25,1.5,d/q)),clamp(i*k*B,0.,1.));}
void main(){float a=atan(p.x,-p.z);if(p.z>0.)a=atan(-p.x,p.z);float e=degrees(atan(p.y,66.));
 vec4 x=rib(a,e,-3.4,.6,4.6,vec3(.36,1.,.66),vec3(1.,.42,.82),1.05),y=rib(a,e,4.2,2.7,7.,vec3(.34,1.,.74),vec3(1.,.4,.86),.85),z=rib(a,e,14.,4.4,11.,vec3(.36,1.,.7),vec3(.95,.38,.95),.75);
 vec4 c=z;c=vec4(mix(c.rgb*c.a,y.rgb,y.a),1.-(1.-c.a)*(1.-y.a));c=vec4(mix(c.rgb,x.rgb,x.a),1.-(1.-c.a)*(1.-x.a));gl_FragColor=vec4(c.rgb/max(c.a,.001),c.a);}`}),{at:[0,2.6,0]});auro.renderOrder=-5;auro.raycast=()=>{};

/* ---------- เทือกเขาแหลม ตัดเงาแบบการ์ตูน แสงเย็นอมชมพูด้านซ้าย ---------- */
{const l=[],poly=(p,k,z)=>{const s=new THREE.Shape();p.forEach((q,i)=>s[i?'lineTo':'moveTo'](q[0],q[1]));return[new THREE.ShapeGeometry(s).translate(0,0,z),k]};
  const peak=(d,az,w,top,C)=>{const B=-15,h=top-B,q=[],lean=(r()-.5)*.25,X=(u,s)=>s*w*u*(1+.16*Math.sin(u*9+az*7+s)),Y=u=>top-h*u,U=[0,.1,.2,.34,.5,.72,1],zig=U.map((u,i)=>[w*(lean*u+(i&&i<6?(i%2?.13:-.1)*Math.sqrt(u):0)),Y(u)]);
    const Lp=U.map((u,i)=>[X(u,-1)*(1+(i%2?.1:-.06)),Y(u)]),Rp=U.map((u,i)=>[X(u,1)*(1+(i%2?-.08:.1)),Y(u)]);
    q.push(poly([...Lp,...zig.slice().reverse()],C[0],0),poly([...zig,...Rp.slice().reverse()],C[1],0));
    /* หมวกหิมะปลายหยัก */
    const cap=(A,Z,k,s)=>{const n=4,a=A.slice(0,n),z=Z.slice(0,n),e0=a[n-1],e1=z[n-1],low=[];for(let i=1;i<6;i++){const u=i/6;low.push([lerp(e0[0],e1[0],u),lerp(e0[1],e1[1],u)+(i%2?-h*(.085+.05*r()):h*.03)])}q.push(poly([...a,...low,...z.slice().reverse()],k,.06))};
    cap(Lp,zig,C[2]);cap(zig,Rp,C[3]);
    for(const e of q){e[0].rotateY(-az).translate(Math.sin(az)*d,0,-Math.cos(az)*d);l.push(e)}};
  const FAR=['#a79be8','#8f88df','#ffd9e2','#c5bdf7'],MID=['#7c84de','#5661c6','#fff0f0','#b4c0fb'],D=PI/180;
  for(const [a,w,t] of[[-84,11,1.6],[-68,9,-.6],[-52,12,2.4],[-37,9,-.2],[-23,10,1.2],[-11,8,-1.6],[3,10,.6],[16,9,-1],[29,12,2.1],[45,9,-.5],[58,11,1.5],[74,10,0]])peak(56,a*D,w,t,FAR);
  for(const [a,w,t] of[[-78,9,.8],[-60,7,-1.6],[-44,9.5,1.5],[-29,6.5,-1.7],[-15,7.5,.25],[8,5.6,-2.3],[21,8,.5],[36,7,-1.2],[50,9,1.3],[67,7,-1.4],[83,8,.6]])peak(40,a*D,w,t,MID);
  const g=paint(l,true);add(root,g,flat(0xffffff,{vertexColors:true,side:THREE.DoubleSide,fog:false})).renderOrder=-4}
/* ทะเลหมอก */
{const l=[];for(let i=0;i<30;i++){const a=(-90+i*6.2)*PI/180,d=21+(i%3)*3,s=2.2+r()*1.5;l.push([ball(s,Math.sin(a)*d,-3.9-(i%3)*.35+r()*.5,-Math.cos(a)*d,1.7,.62,1.2,7),['#f6e2f6','#e4dcfb','#cfd2fb'][i%3]])}add(root,paint(l,true),flat(0xffffff,{vertexColors:true,fog:false}))}

/* ---------- ลานหิมะบนยอดเขา ---------- */
const RX=3.55,RZ=5.35,RC=1.7,sdf=(x,z)=>{const a=Math.abs(x)-RX+RC,b=Math.abs(z)-RZ+RC;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-RC};
const gy=(x,z)=>{if(z>0||z===0&&x>0){x=-x;z=-z}const d=sdf(x,z);if(d<0)return -.03;const R=Math.hypot(x*1.02,z*.95);return Math.min(d,1)*(.12+.1*Math.sin(x*1.3+1)+.09*Math.sin(z*1.7+x*.6)+.05*Math.sin(x*3.1-z*2.3))-Math.pow(Math.max(0,R-9.6),2)*.34};
{const g=new THREE.PlaneGeometry(28,28,36,36).rotateX(-PI/2),p=g.attributes.position,c=[],a=new THREE.Color('#e9f0ff'),b=new THREE.Color('#a9b9f4'),q=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=gy(x,z);p.setY(i,y);q.copy(b).lerp(a,clamp(.55+y*1.9,0,1));c.push(q.r,q.g,q.b)}g.computeVertexNormals();g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));add(root,g,vc(),{recv:true})}
/* ลานน้ำแข็ง: เส้นสนาม รอยไถล เงาสะท้อนนุ่ม ๆ */
const LAN=[];{for(const [x,z] of[[-3.62,-1.1],[-3.62,-3.0],[-2.95,-4.75],[-1.35,-5.42],[1.35,-5.42],[2.95,-4.75],[3.62,-3.0],[3.62,-1.1]])LAN.push([x,z],[-x,-z])}
const rr=(o=0)=>{const s=new THREE.Shape(),x=RX+o,z=RZ+o,c=RC+o;s.moveTo(-x+c,-z);s.lineTo(x-c,-z);s.absarc(x-c,-z+c,c,-PI/2,0);s.lineTo(x,z-c);s.absarc(x-c,z-c,c,0,PI/2);s.lineTo(-x+c,z);s.absarc(-x+c,z-c,c,PI/2,PI);s.lineTo(-x,-z+c);s.absarc(-x+c,-z+c,c,PI,PI*1.5);return s};
{const PX=140,cw=Math.round(RX*2*PX),ch=Math.round(RZ*2*PX);
  const t=cvs(cw,ch,(c,w,h)=>{const X=x=>(x+RX)*PX,Z=z=>(z+RZ)*PX;let g=c.createRadialGradient(w/2,h/2,40,w/2,h/2,h*.56);[[0,'#8fd3f6'],[.45,'#7cc3f2'],[1,'#5b9be6']].forEach(a=>g.addColorStop(...a));c.fillStyle=g;c.fillRect(0,0,w,h);
    /* ฟ้าอมชมพูกับยอดเขาสะท้อนตรงขอบไกล */
    for(const s of[0,1]){c.save();if(s){c.translate(w,h);c.rotate(PI)}g=c.createLinearGradient(0,0,0,h*.3);g.addColorStop(0,'rgba(255,190,220,.75)');g.addColorStop(.5,'rgba(190,170,250,.4)');g.addColorStop(1,'rgba(140,190,250,0)');c.fillStyle=g;c.fillRect(0,0,w,h*.3);
      c.fillStyle='rgba(84,104,210,.28)';for(const [x,q,d] of[[.1,.13,.2],[.3,.1,.13],[.52,.12,.17],[.74,.13,.22],[.93,.1,.14]]){c.beginPath();c.moveTo(w*(x-q),0);c.lineTo(w*(x+q),0);c.lineTo(w*(x+.02),h*d);c.fill()}c.restore()}
    /* แถบเงาวับ */
    c.fillStyle='rgba(255,255,255,.2)';for(const [z,k,q] of[[-4.1,.62,1.3],[-2.55,.2,1.3],[-.3,.85,1.3],[.75,.18,1.3],[2.4,.5,1.3],[4.0,.24,1.3]]){c.beginPath();c.moveTo(0,Z(z+q));c.lineTo(w,Z(z-q));c.lineTo(w,Z(z-q+k));c.lineTo(0,Z(z+q+k));c.fill()}
    /* แสงตะเกียงสะท้อนเป็นทาง */
    for(const [x,z] of LAN){const k=z<0?1:-1,px=X(clamp(x*.97,-RX+.62,RX-.62)),pz=Z(clamp(z,-RZ+.35,RZ-.35));g=c.createLinearGradient(0,pz,0,pz+k*150);g.addColorStop(0,'rgba(255,206,130,.58)');g.addColorStop(.5,'rgba(255,190,130,.3)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.beginPath();c.ellipse(px,pz+k*62,24,84,0,0,7);c.fill()}
    /* เส้นสนาม */
    c.strokeStyle='#ff5c78';c.lineWidth=13;c.strokeRect(X(-RX)-30,Z(-3.35),w+60,Z(3.35)-Z(-3.35));c.strokeStyle='#f4fbff';c.lineWidth=11;c.beginPath();c.arc(w/2,h/2,1.95*PX,0,7);c.stroke();
        /* รอยใบมีดกับรอยร้าว */
    c.lineCap='round';for(let i=0;i<26;i++){const s=i%2?1:-1,x=X(s*(1.1+r()*2.1)),y=Z((r()*2-1)*4.6),q=50+r()*150,a=r()*6;c.strokeStyle='rgba(255,255,255,'+(.35+r()*.3)+')';c.lineWidth=2+r()*2.5;c.beginPath();c.ellipse(x,y,q,q*.55,a,0,.9+r());c.stroke()}
    c.strokeStyle='#4f8fdc';c.lineWidth=4;for(const [x,z,a] of[[-2.5,-2.2,.4],[2.6,-3.9,2.2],[2.5,2.2,3.5],[-2.6,3.9,5.3]])for(let j=0;j<3;j++){let px=X(x),pz=Z(z),b=a+(j-1)*1.3;c.beginPath();c.moveTo(px,pz);for(let k=0;k<4;k++){b+=(r()-.5)*1.1;px+=Math.cos(b)*32;pz+=Math.sin(b)*32;c.lineTo(px,pz)}c.stroke()}});
  const g=new THREE.ShapeGeometry(rr(),14),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+RX)/RX/2,(p.getY(i)+RZ)/RZ/2);add(root,g.rotateX(-PI/2),toon(0xffffff,{map:t}),{recv:true})}
/* แสงเหนือส่ายอยู่ในน้ำแข็ง */
{const g=new THREE.ShapeGeometry(rr(-.04),10).rotateX(-PI/2),m=add(root,g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{T:uT},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform float T;float b(float x,float c,float w){return smoothstep(w,w*.35,abs(x-c));}
void main(){float z=p.z,x=p.x*(p.z<0.?1.:-1.);z=abs(z);float s=.28*sin(z*2.2+T*.5)+.12*sin(z*5.3-T*.8);float g=b(x,-2.5+s,.42)+b(x,1.7+s*1.2,.3),k=b(x,-1.95+s,.24)+b(x,2.35+s,.36);float f=smoothstep(.2,2.2,z)*smoothstep(5.3,3.6,z);
 vec3 c=mix(vec3(.42,1.,.74),vec3(1.,.55,.86),step(g,k));gl_FragColor=vec4(c,max(g,k)*f*.33);}`}),{at:[0,.0035,0]});m.renderOrder=-2;m.raycast=()=>{}}
/* สันหิมะรอบลาน */
{const pts=rr(.2).getSpacedPoints(92),n=pts.length-1,m=5,p=[],ix=[],u=[];for(let i=0;i<=n;i++){const a=pts[i%n],b=pts[(i+1)%n],q=pts[(i-1+n)%n];let nx=b.y-q.y,ny=-(b.x-q.x);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const j=i%n%(n/2),k=.2+.07*Math.sin(j*.9)+.05*Math.sin(j*2.3+1),w=.3+.05*Math.sin(j*1.7);
    for(let e=0;e<=m;e++){const f=e/m*PI;p.push(a.x+nx*Math.cos(f)*w,Math.sin(f)*k-.02,a.y+ny*Math.cos(f)*w);u.push(0,0)}}
  for(let i=0;i<n;i++)for(let e=0;e<m;e++){const a=i*(m+1)+e,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(2)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals()}add(root,g,toon(0xf1f5ff),{ink:INKF,recv:true})}

/* ---------- บ้านไม้ อิกลู ป้าย เลื่อน ของนิ่งทั้งหมดรวมเป็นชิ้นเดียว ---------- */
const SN='#f3f7ff',SN2='#cfdcff',solid=[],glow=[],shade=[];
const SHD=(x,z,a,b,ry=0)=>shade.push(new THREE.CircleGeometry(1,20).rotateX(-PI/2).scale(a,1,b).rotateY(ry).translate(x,0,z));
{const l=[],f=[],A=(g,k)=>l.push([g,k]);const Lw=2.5,Dp=1.8,Wh=1.3;
  A(at(new THREE.BoxGeometry(Lw-.1,Wh,Dp-.1),0,Wh/2,0),'#8a4a3a');
  for(let i=0;i<5;i++){const y=.14+i*.265,k=i%2?'#b5673f':'#c8784a';for(const z of[-Dp/2,Dp/2]){A(at(cyl(.145,.145,Lw+.34,8).rotateZ(PI/2),0,y,z),k);for(const x of[-1,1])A(at(new THREE.CircleGeometry(.1,8).rotateY(x*PI/2),x*(Lw/2+.176),y,z),'#ffd49a')}
    for(const x of[-Lw/2,Lw/2])A(at(cyl(.145,.145,Dp+.3,8,true).rotateX(PI/2),x,y+.05,0),k)}
  const s=new THREE.Shape();s.moveTo(-Lw/2-.05,0);s.lineTo(Lw/2+.05,0);s.lineTo(0,.98);A(at(new THREE.ExtrudeGeometry(s,{depth:Dp+.12,bevelEnabled:false}),0,Wh,-Dp/2-.06),'#d98a55');
  const an=Math.atan2(.98,Lw/2);for(const q of[-1,1]){const o=(g,u,v)=>g.translate(u,v,0).rotateZ(-q*an).translate(0,Wh+1.02,0);A(o(rbox(1.92,.1,Dp+.62,.04,2),q*.9,0),'#7a3b57');const n=rbox(1.98,.27,Dp+.8,.13,3),p=n.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(1+.18*Math.sin(p.getX(i)*4+q)+.12*Math.sin(p.getZ(i)*5)));A(o(n,q*.9,.17),SN);
    for(let i=0;i<7;i++){const z=-Dp/2-.2+i*(Dp+.4)/6,e=o(new THREE.SphereGeometry(.01,4,3),q*1.84,0);e.computeBoundingBox();const b=e.boundingBox.min;A(at(cone(.045,.16+.12*(i*5%3)/2,4).rotateX(PI),b.x,b.y-.08,z),'#c9efff')}}
  A(at(rbox(.36,.95,.36,.03,1),-.72,2.25,-.25),'#d8566a');A(at(rbox(.46,.1,.46,.03,1),-.72,2.7,-.25),'#8a3350');A(at(rbox(.5,.14,.5,.07,2),-.72,2.8,-.25),SN);
  const z=Dp/2+.13;A(at(rbox(.66,1.06,.1,.03,1),-.62,.54,z),'#7a3b57');A(at(rbox(.52,.95,.12,.03,1),-.62,.5,z+.01),'#2fb39d');A(at(ball(.04,0,0,0),-.45,.5,z+.09),'#ffd23f');
  A(at(rbox(.98,.82,.1,.03,1),.55,.82,z),'#fff0d8');f.push([at(new THREE.PlaneGeometry(.8,.64),.55,.82,z+.056),'#ffd866']);f.push([at(new THREE.PlaneGeometry(.8,.24),.55,.62,z+.058),'#ffb23e']);A(at(new THREE.BoxGeometry(.055,.66,.03),.55,.82,z+.07),'#fff0d8');A(at(new THREE.BoxGeometry(.8,.055,.03),.55,.86,z+.07),'#fff0d8');A(at(rbox(1.08,.13,.2,.06,2),.55,.38,z+.05),SN);
  f.push([at(new THREE.CircleGeometry(.2,16),0,Wh+.42,Dp/2+.075),'#ffd866']);A(at(new THREE.TorusGeometry(.21,.045,5,12),0,Wh+.42,Dp/2+.08),'#fff0d8');
  for(const [x,q,a] of[[-1.45,1.05,.5],[1.4,1.1,.42],[.5,1.3,.26],[1.6,-.6,.5]])A(ball(a,x,.02,q,1.4,.55,1,8),SN);
  const hx=-5.35,hz=-6.95,ry=.52;place(l,hx,.08,hz,ry,1.02);place(f,hx,.08,hz,ry,1.02);solid.push(...l);glow.push(...f);SHD(hx+.5,hz+.15,2.2,1.55,ry)}
const CH=new V(-.72,2.95,-.25).multiplyScalar(1.02).applyAxisAngle(new V(0,1,0),.52).add(new V(-5.35,.08,-6.95));
{ /* อิกลู */
  const R=1.28,x0=5.25,z0=-6.85,ry=-.62,l=[],f=[],A=(g,k)=>l.push([g,k]);const t=cvs(512,256,(c,w,h)=>{c.fillStyle='#eef5ff';c.fillRect(0,0,w,h);for(let y=0;y<6;y++)for(let x=0;x<14;x++){c.fillStyle=['#f7fbff','#e2edff','#d5e4ff','#eef5ff'][(x*5+y*3)%4];c.fillRect((x+(y%2)/2)*w/14+2,y*h/6+2,w/14-5,h/6-5)}c.strokeStyle='#8fb2f2';c.lineWidth=6;for(let y=0;y<=6;y++){c.beginPath();c.moveTo(0,y*h/6);c.lineTo(w,y*h/6);c.stroke();for(let x=0;x<=14;x++){const q=(x+(y%2)/2)*w/14;c.beginPath();c.moveTo(q,y*h/6);c.lineTo(q,(y+1)*h/6);c.stroke()}}});
  const g=new THREE.SphereGeometry(R,24,8,0,PI*2,0,PI/2).scale(1,.98,1).rotateY(ry).translate(x0,.06,z0);add(root,merge([g,g.clone().rotateY(PI)]),toon(0xffffff,{map:t}),{ink:true});
  const arch=(q,d,z,k)=>A(cyl(q,q,d,20,false).rotateX(PI/2).scale(1,1.08,1).translate(0,.06,z),k);arch(.62,.7,1.35,'#dfeaff');arch(.7,.16,1.72,'#ffffff');for(let i=0;i<7;i++){const a=i/6*PI;A(rbox(.2,.24,.2,.05,1).rotateZ(a-PI/2).translate(Math.cos(a)*.63,.06+Math.sin(a)*.68,1.74),i%2?'#cfe0ff':'#f7fbff')}
  f.push([new THREE.CircleGeometry(.5,20).scale(1,1.08,1).translate(0,.06,1.812),'#5a3a8a'],[new THREE.CircleGeometry(.4,20).scale(1,1.08,1).translate(0,.02,1.816),'#ff9a3e'],[new THREE.CircleGeometry(.27,18).scale(1,1.1,1).translate(0,0,1.82),'#ffd866']);
  A(at(cyl(.022,.022,.75,6),0,1.62,0),'#8a4a3a');{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(.56,-.16);s.lineTo(0,-.34);A(new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:false}).rotateY(.62).translate(.02,1.98,0),'#ff4a63')}A(ball(.045,0,2.02,0),'#ffd23f');
  A(ball(.4,-1.2,0,.75,1.5,.5,1,8),SN);A(ball(.45,1.3,0,.5,1.3,.5,1,8),SN);place(l,x0,.06,z0,ry);place(f,x0,.06,z0,ry);solid.push(...l);glow.push(...f);SHD(x0+.45,z0+.2,1.75,1.45)}
{ /* เลื่อนไม้บรรทุกลังปลา */
  const l=[],A=(g,k)=>l.push([g,k]);for(const s of[-1,1]){A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(-.62,.05,s*.26),new V(0,.04,s*.26),new V(.5,.05,s*.26),new V(.74,.2,s*.26),new V(.66,.36,s*.26)]),9,.034,5),'#ff4a63');for(const x of[-.4,.3])A(at(cyl(.025,.025,.2,6),x,.14,s*.26),'#ff4a63')}
  for(let i=0;i<4;i++)A(at(rbox(1.15,.045,.13,.02,1),-.05,.25,-.24+i*.16),i%2?'#d98a55':'#e8a064');A(at(rbox(.62,.34,.46,.03,2),-.18,.45,0),'#2fb39d');A(at(rbox(.68,.07,.52,.03,1),-.18,.6,0),'#fff0d8');A(ball(.2,-.18,.62,0,1.45,.45,1.05),SN);
  for(const [x,z,q] of[[-.3,.04,.3],[-.05,-.05,-.35],[-.18,.1,.05]]){A(cone(.075,.16,4).scale(1.2,1,.35).rotateX(PI).rotateZ(q).translate(x,.78,z),'#ff5d8f')}
  place(l,4.35,.13,-3.35,-.95,1.1);solid.push(...l);SHD(4.45,-3.3,.8,.5,-.95)}
/* ป้ายระวังลื่น */
{const l=[],x=-4.25,z=-3.1;for(const s of[-1,1])l.push([at(cyl(.035,.04,1.2,7),s*.3,.55,0),'#8a4a3a']);l.push([at(rbox(1.12,.62,.06,.04,2),0,1.05,.03),'#ffd23f'],[at(rbox(1.2,.13,.16,.06,2),0,1.38,.02),SN]);place(l,x,.05,z,.42);solid.push(...l);
  const t=text(512,280,(c,w,h)=>{c.fillStyle='#ffd23f';c.fillRect(0,0,w,h);c.strokeStyle='#1b2233';c.lineWidth=14;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#1b2233';font(c,122);c.fillText('ระวังลื่น',w/2,h*.44);c.lineWidth=11;c.lineCap='round';c.beginPath();for(let i=0;i<=60;i++){const q=90+i*5.5;c.lineTo(q,h*.8+Math.sin(i*.42)*10)}c.stroke()});
  const g=new THREE.PlaneGeometry(1.06,.56).translate(0,1.05,.066).rotateY(.42).translate(x,.05,z);add(root,merge([g,g.clone().rotateY(PI)]),toon(0xffffff,{map:t}));SHD(x+.1,z,.6,.22,.42)}
/* ตะเกียงน้ำแข็งรอบลาน */
for(const [x,z] of LAN.filter((e,i)=>i%2===0)){const y=.2;solid.push([at(new THREE.BoxGeometry(.34,.08,.34),x,y,z),'#9adcff'],[at(rbox(.36,.11,.36,.05,2),x,y+.36,z),'#ffffff']);for(const a of[-1,1])for(const b of[-1,1])solid.push([at(new THREE.BoxGeometry(.055,.3,.055),x+a*.13,y+.17,z+b*.13),'#9adcff']);glow.push([at(new THREE.BoxGeometry(.25,.28,.25),x,y+.17,z),'#ffc04a'],[at(new THREE.BoxGeometry(.262,.13,.262),x,y+.12,z),'#ffe48a'])}
add(root,paint(solid,true),vc(),{ink:INKF,recv:true});const lit=add(root,paint(glow,true),flat(0xffffff,{vertexColors:true,fog:false}));
/* ---------- ต้นสนหมวกหิมะ ---------- */
const TREES=[[-7.7,-5.3,1.45],[-8.4,-7.9,1.7],[-6.9,-8.9,1.35],[-3.5,-8.5,1.2],[-2.7,-9.2,.95],[-5.6,-3.6,1.2],[-6.7,-2.2,1.35],[-7.3,-.4,1.2],[7.6,-5.1,1.5],[8.2,-7.7,1.65],[6.8,-9,1.3],[3.55,-8.4,1.15],[2.75,-9.1,.9],[5.9,-4.35,1.05],[6.6,-2.5,1.4],[7.4,-.8,1.15]];
{const l=[[at(cyl(.09,.12,.4,7),0,.18,0),'#7a4440']];for(const [q,h,y,k] of[[.66,.74,.62,'#1c7f78'],[.53,.66,1.0,'#239384'],[.38,.6,1.36,'#2ba58d']]){l.push([at(cone(q,h,9),0,y,0),k]);const g=cone(q*.78,h*.72,9,true),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<0){const a=Math.atan2(p.getX(i),p.getZ(i)),f=Math.round(a/(PI*2/9));p.setY(i,p.getY(i)+(f%2?.06:-.06));}l.push([at(g,0,y+h*.17,0),f2(SN,SN2,y)])}
  function f2(a,b,y){return y<.9?b:a}
  const m=inst(paint(l),vc(),TREES.length*2,{ink:true});TREES.forEach(([x,z,s],i)=>{const q=r()*6;put(m,i*2,x,gy(x,z)-.03,z,0,q,0,s);put(m,i*2+1,-x,gy(x,z)-.03,-z,0,q+PI,0,s);SHD(x+.18*s,z+.05,.62*s,.46*s)})}
{const g=merge([...shade,...shade.map(e=>e.clone().rotateY(PI))]),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gy(p.getX(i),p.getZ(i))+.03);add(root,g,flat(0x7d92e6,{transparent:true,opacity:.62,depthWrite:false})).renderOrder=-1}

/* ---------- ตุ๊กตาหิมะกองเชียร์ หันหัวตามลูก ---------- */
const MEN=[];{const DK='#1b2233',WD='#7a4440';
  const D=[{x:-3.0,z:-6.0,c:'#ff4a63',hat(A){A(at(cyl(.19,.19,.035,11),0,.33,0),'#26327a');A(at(cyl(.125,.135,.24,11),0,.46,0),'#26327a');A(at(cyl(.139,.141,.06,11,true),0,.38,0),'#ff4a63')}},
    {x:-2.0,z:-6.35,c:'#ffd23f',s:.86,hat(A){A(new THREE.SphereGeometry(.185,12,5,0,PI*2,0,PI/2).translate(0,.235,0),'#ff4a63');A(at(new THREE.TorusGeometry(.17,.045,5,11).rotateX(PI/2),0,.25,0),'#fff0d8');A(ball(.07,0,.45,0,1,1,1,8),'#fff0d8')}},
    {x:2.1,z:-6.3,c:'#5be08a',s:.9,hat(A){A(at(cyl(.13,.17,.24,11),0,.39,0),'#ffb23e');A(at(new THREE.TorusGeometry(.17,.024,5,13).rotateX(PI/2),0,.28,0),'#ff8b3d')}},
    {x:3.1,z:-5.95,c:'#ff8b3d',hat(A){A(new THREE.TorusGeometry(.2,.03,5,11,PI).translate(0,.16,0),'#7b52dc');for(const s of[-1,1])A(ball(.09,s*.2,.16,0,.6,1,1,8),'#b9a6ff')}}];
  D.forEach((d,i)=>{const b=[],h=[],A=(g,k)=>b.push([g,k]),B=(g,k)=>h.push([g,k]);A(ball(.36,0,.3,0,1,.9,1,13),'#ffffff');A(ball(.265,0,.73,0,1,.95,1,11),'#ffffff');for(const y of[.66,.8])A(ball(.032,0,y,.255-(y-.73)**2*2,1,1,1,5),DK);
    for(const s of[-1,1]){const up=(i+(s>0))%2?.75:.35;A(cyl(.018,.026,.44,5,true).translate(0,.22,0).rotateZ(-s*(PI/2-up)).translate(s*.22,.76,0),WD);A(cyl(.012,.016,.13,4,true).translate(0,.06,0).rotateZ(-s*(PI/2-up-.7)).translate(s*(.22+Math.cos(up)*.3),.76+Math.sin(up)*.3,0),WD)}
    if(i===1){A(at(cyl(.1,.1,.03,12).rotateX(PI/2),.58,1.13,.02),'#ff4a63');A(at(rbox(.035,.13,.03,.01,1).rotateZ(-.8),.5,1.04,.02),'#ffd49a')}
    A(at(new THREE.TorusGeometry(.175,.062,5,13).rotateX(PI/2),0,.94,0),d.c);A(rbox(.11,.27,.06,.025,1).rotateZ(.18).translate(.13,.8,.22),d.c);
    B(ball(.205,0,.17,0,1,.97,1,12),'#ffffff');for(const s of[-1,1]){B(ball(.032,s*.075,.21,.182,1,1.25,.7,6),DK);B(new THREE.CircleGeometry(.034,7).rotateY(s*.6).translate(s*.118,.12,.176),'#ffa3c0')}B(cone(.036,.2,8).rotateX(PI/2).translate(0,.155,.29),'#ff8b3d');for(let k=-2;k<=2;k++)B(at(new THREE.BoxGeometry(.024,.024,.02),k*.036,.085+k*k*.006,.19-Math.abs(k)*.006),DK);d.hat(B);
    const s=d.s||1,y=gy(d.x,d.z)-.05;MEN.push({x:d.x,z:d.z,y,s,b:inst(paint(b),vc(),2,{ink:true}),h:inst(paint(h),vc(),2,{ink:true}),a:0,i})})}

/* ---------- ฐานโต๊ะเป็นก้อนน้ำแข็ง น้ำแข็งย้อยใต้ขอบ ถังใส่ปลา ---------- */
const BUK=[[1.16,.36],[-1.16,-.36]],TEAM=['#ff4a63','#3b8df2'];
{const l=[],A=(g,k)=>l.push([g,k]);for(const z of[-.92,.92]){let i=0;for(const [x,y,w,h] of[[-.27,.16,.52,.3],[.27,.16,.52,.3],[0,.46,.62,.29],[-.44,.46,.24,.29],[.44,.46,.24,.29]])A(at(rbox(w,h,.46,.045,2),x,y,z),['#9adcff','#b9ebff','#c9f1ff','#a5e2ff','#8fd4ff'][i++%5]);A(at(rbox(1.2,.1,.56,.05,2),0,.655,z),SN)}
  for(const s of[-1,1])for(let i=0;i<19;i++){const z=-1.3+i*2.6/18,q=.05+.1*Math.abs(Math.sin(i*2.4+s));A(cone(.02,q,5,true).rotateX(PI).translate(s*(W/2-.012),H-.045-q/2,z),i%3?'#d9f5ff':'#a8e2ff')}
  BUK.forEach(([x,z],i)=>{A(lathe([[0,.015],[.17,.015],[.19,.03],[.235,.36],[.26,.37],[.26,.4],[.225,.4],[.2,.3]],16).translate(x,0,z),TEAM[i]);A(at(cyl(.225,.225,.02,16),x,.3,z),'#8fe0ff');A(at(cyl(.224,.21,.09,16,true),x,.18,z),'#fff0d8');A(new THREE.TorusGeometry(.245,.016,6,18,PI).rotateX(1.9).translate(x,.385,z),'#e6f3ff')});
  add(root,paint(l),vc(),{ink:INKF,cast:true,recv:true}).userData.play=true}

/* ---------- ปลา: แข็งในเน็ต ลอยออก ลงถัง ---------- */
const PK='#ff5d8f',FN=12,fish=inst((()=>{const l=[[ball(.1,.01,0,0,1.35,.58,.46,11),PK],[ball(.07,.055,-.016,0,1.1,.5,.6,7),'#ffd9e4'],[cone(.075,.12,4).scale(1,1,.3).rotateZ(-PI/2).translate(-.165,0,0),'#ffd23f'],[cone(.05,.08,4).scale(1.2,1,.3).translate(-.01,.068,0),'#ffd23f']];for(const s of[-1,1])l.push([ball(.027,.082,.018,s*.036,1,1,.6,6),'#ffffff'],[ball(.015,.088,.018,s*.05,1,1,.5,5),'#1b2233'],[cone(.028,.06,4).scale(1,1,.4).rotateZ(2.2).translate(.0,-.035,s*.05),'#ffd23f']);return paint(l)})(),vc(),FN,{ink:true,cast:true,play:true});
const plusT=text(256,160,(c,w,h)=>{font(c,132);c.lineWidth=30;c.strokeStyle='#1b2233';c.strokeText('+1',w/2-6,h/2+8);c.fillStyle='#ffd23f';c.fillText('+1',w/2-6,h/2+8)}),plus=[0,1].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:plusT,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=4;s.raycast=()=>{};root.add(s);return s});

/* ---------- น้ำแข็งบนเน็ต สูงเท่ากับที่ลูกชนจริง ---------- */
const TAPE=H+NETH,TOP=NETH*STEP*MAX,wall=new THREE.Group();wall.position.y=TAPE-.012;root.add(wall);wall.userData.play=true;
const wallM=flat(0xffffff,{vertexColors:true,transparent:true,fog:false});{const l=[],n=27;for(let i=0;i<n;i++){const w=.034+.02*((i*7)%5)/4,h=1.02+.1*Math.sin(i*2.7),x=-.895+i*1.79/(n-1),s=h*(.71+.09*Math.sin(i*4.1));const g=new THREE.CylinderGeometry(w*.94,w,s,6,1,true).translate(0,s/2,0),t=new THREE.ConeGeometry(w*.94,h-s,6,1,true).translate(0,s+(h-s)/2,0),z=.014*((i%3)-1);
    for(const [e,k] of[[g,0],[t,1]])l.push([e.rotateY(i*.7).scale(1,1,.7).rotateZ(.07*Math.sin(i*1.9)).translate(x,0,z),k])}
  /* สีแต่ละเหลี่ยมอบไว้เลย: ซ้ายสว่าง ขวาเข้ม ปลายขาวทึบ ตัวใส */
  const g=merge(l.map(a=>a[0])),p=g.attributes.position,c=[],q=new THREE.Color(),A=new V(),B=new V(),D=new V();let e=0;for(const [h,tip] of l){const m=h.index.count;for(let i=0;i<m;i+=3,e+=3){A.fromBufferAttribute(p,e);B.fromBufferAttribute(p,e+1).sub(A);D.fromBufferAttribute(p,e+2).sub(A);B.cross(D).normalize();const u=-B.x*(B.z<0?-1:1);q.set(tip?(u>.3?'#ffffff':u>-.35?'#e9fbff':'#b5e6ff'):u>.3?'#d3f7ff':u>-.35?'#93e4ff':'#4fbdf6');for(let j=0;j<3;j++)c.push(q.r,q.g,q.b,tip?.94:.66)}}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,4));for(let i=0;i<p.count;i++)p.setX(i,clamp(p.getX(i),-.925,.925));
  const d=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,transparent:true})),k=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,uniforms:{t:{value:.003}},vertexShader:'uniform float t;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*t*clamp(-p.z,1.,9.);gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.075,.09,.16,1.);}'})),b=new THREE.Mesh(g,wallM);[d,k,b].forEach((m,i)=>{m.renderOrder=2+i*.1;m.raycast=()=>{};wall.add(m)})}
/* ฝ้าขาวเกาะเทปกับเสาเน็ต */
{const l=[];for(let i=0;i<15;i++)l.push([ball(.03,-.87+i*.124,TAPE+.002,0,1.5+.5*Math.sin(i*3),.55,.8,6),'#ffffff']);for(const s of[-1,1])l.push([ball(.05,s*.915,TAPE+.03,0,1,.8,1,8),'#ffffff']);const m=add(root,paint(l),vc(),{ink:INKF});m.userData.play=true}
/* เศษน้ำแข็งกระเด็น หิมะโปรย คำนวณบนการ์ดจอ */
const quad=(n,f,vs,fs,u={},o={})=>{const p=[],a=[],b=[],c=[];for(let i=0;i<n;i++){const q=f(i);for(const [x,y] of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){p.push(x,y,0);a.push(...q.a);b.push(...q.b);c.push(...q.c)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('a',new THREE.Float32BufferAttribute(a,3));g.setAttribute('b',new THREE.Float32BufferAttribute(b,3));g.setAttribute('c',new THREE.Float32BufferAttribute(c,4));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{T:uT,...u},vertexShader:'uniform float T;attribute vec3 a,b;attribute vec4 c;varying vec2 q;varying float h;'+vs,fragmentShader:'varying vec2 q;varying float h;'+fs,...o}));m.frustumCulled=false;m.raycast=()=>{};m.userData.play=true;root.add(m);return m};
const uB={T0:{value:-99},O:{value:new V()},Z:{value:1},F:{value:.4}};
quad(70,i=>{const x=(r()*2-1),s=i<22;return{a:[x*(s?.2:.9),(r()*.13),0],b:[(s?(r()-.5)*2.4:x*.9+(r()-.5)*1.2),.7+r()*(s?2.9:2),(s?.6:.2)+r()*(s?2.6:1.6)],c:[r()*6.28,(r()-.5)*22,.026+r()*.042,r()]}},
  `uniform float T0,Z,F;uniform vec3 O;void main(){float u=T-T0,l=.7+c.w*.55;float s=step(0.,u)*step(u,l)*Z*c.z*(1.-smoothstep(l*.65,l,u));vec3 w=a+vec3(abs(a.x)<.21?O.x:0.,O.y,0.)+vec3(b.x,b.y,b.z*O.z)*u*(1.-.22*u);w.y-=4.4*u*u;w.y=max(w.y,.03);vec4 m=modelViewMatrix*vec4(w,1.);float r=c.x+c.y*u;vec2 p=position.xy*vec2(.62,1.);m.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*p*s;gl_Position=projectionMatrix*m;q=position.xy;h=c.w;}`,
  'void main(){float d=abs(q.x)+abs(q.y);if(d>1.)discard;vec3 k=q.x+q.y*.4>0.?vec3(.55,.88,1.):vec3(.93,.99,1.);if(h<.25)k=mix(k,vec3(1.,.72,.86),.5);if(d>.74)k=vec3(.075,.09,.16);gl_FragColor=vec4(k,1.);}',uB).renderOrder=4;
quad(calm?110:300,i=>({a:[(r()*2-1)*8.5,r()*7,(r()*2-1)*9],b:[.25+r()*.35,.5+r()*.45,r()*6.28],c:[.013+r()*.02,0,0,r()]}),
  'void main(){vec3 w=a;w.y=mod(a.y-T*b.y,7.)-.05;w.x+=.28*sin(T*.7+b.z)+mod(T*.18,17.);w.x=mod(w.x+8.5,17.)-8.5;w.z+=.2*cos(T*.5+b.z*2.);vec4 m=modelViewMatrix*vec4(w,1.);float f=max(smoothstep(1.7,2.5,abs(w.x)),smoothstep(3.1,3.9,abs(w.z)));m.xy+=position.xy*c.x*f*smoothstep(2.2,5.,-m.z)*(.75+smoothstep(4.,14.,-m.z)*.95);gl_Position=projectionMatrix*m;q=position.xy;h=1.;}',
  'void main(){if(dot(q,q)>1.)discard;gl_FragColor=vec4(1.);}').renderOrder=1;
/* วงแสงอุ่น */
{const l=[...LAN.map(([x,z])=>[x,.37,z,.62]),[-4.72,.95,-5.75,1.5],[4.72,.95,5.75,1.5],[4.2,.5,-5.35,1.05],[-4.2,.5,5.35,1.05]];const m=quad(l.length,i=>({a:l[i].slice(0,3),b:[r()*6,0,0],c:[l[i][3],0,0,0]}),'void main(){vec4 m=modelViewMatrix*vec4(a,1.);m.xyz*=1.-.25/length(m.xyz);m.xy+=position.xy*c.x*(1.+.05*sin(T*5.+b.x)+.03*sin(T*11.+b.x*3.));gl_Position=projectionMatrix*m;q=position.xy;h=0.;}','void main(){float d=length(q);if(d>1.)discard;gl_FragColor=vec4(1.,.72,.34,.5*pow(1.-d,1.4));}',{},{transparent:true,depthWrite:false});m.renderOrder=1}
/* ควันปล่องไฟ กับรอยไถลบนน้ำแข็ง */
const SMK=5,smoke=inst(ball(1,0,0,0,1,.9,1,8),toon(0xe9e4ff,{fog:false}),SMK*2,{ink:true});
const SKN=56,skate=inst(merge([-1,1].map(s=>new THREE.PlaneGeometry(1,.016).rotateX(-PI/2).translate(0,0,s*.055))),flat(0xffffff,{transparent:true,opacity:.85,depthWrite:false}),SKN,{play:true});skate.renderOrder=-1;const sk=[...Array(SKN)].map(()=>({x:0,z:0,a:0,l:0,t:-99}));let ski=0;const last=[{x:0,z:0,t:0},{x:0,z:0,t:0}];for(let i=0;i<SKN;i++)put(skate,i,0,-1,0,0,0,0,.0001);

/* ---------- ทุกเฟรม ---------- */
let T=0,ref=null,ck=null,ct=null,cT=-99,tT=-99,wh=0,wv=0,hop=0,lv0=0,fla=0;let cf=null,rp=0;const fl=[0,1].map(()=>({on:false,x:0,by:0,t:0})),pop=u=>u<=0?0:u>=1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*2.09)*-1;
const C0=new THREE.Color(0xffffff),C1=new THREE.Color(0xffb8dc),C2=new THREE.Color().setRGB(2.9,1.02,.3);
const api={update(_,dt,G){T+=dt;uT.value=T;const S=G.s||{},on=G.mode!=='menu';
  if(S!==ref){ref=S;ck=S.crack;ct=S.catch;cf=S.flee;fl[0].on=fl[1].on=false;wh=wv=0}
  /* น้ำแข็งงอกแบบเด้งดึ๋ง */
  const lv=S.lv||0,tg=lv/MAX;wv+=((tg-wh)*420-wv*22)*dt;wh=Math.max(0,wh+wv*dt);if(!lv)wh=Math.max(0,wh-dt*(ck&&T-cT<.3?99:3)),wv=0;wall.visible=wh>.01;wall.scale.y=TOP*Math.max(.01,wh)+.012;{const u=G.t-(S.clink??-9);wall.rotation.x=u>=0&&u<.7?Math.sin(u*46)*.16*(1-u/.7)*(S.dir||1):0}if(lv>lv0)fla=1;lv0=lv;fla=Math.max(0,fla-dt*3.2);wallM.color.copy(C0).lerp(C1,lv===MAX?.45+.35*Math.sin(T*7):0).multiplyScalar(1+fla*.8);rp=lerp(rp,on&&S.ripe>=0?1:0,Math.min(1,dt*(S.ripe>=0?14:7)));if(rp>.01)wallM.color.lerp(C2,rp*(.72+.28*Math.sin(T*20)));
  if(S.crack&&S.crack!==ck){ck=S.crack;cT=T;wh=0;uB.T0.value=T;uB.O.value.set(ck.x,TAPE,ck.dir);uB.Z.value=.75+ck.lv*.1;hop=1;for(let i=0;i<2;i++){fl[i].on=i<ck.fish;fl[i].x=i?.44:-.44;fl[i].by=ck.by;fl[i].t=T}}
  /* จบแต้มแล้วไม่มีใครตบ ปลาดิ้นหลุดหนีไป */
  if(S.flee!==cf){cf=S.flee;if(cf)for(let i=0;i<cf.n;i++)Object.assign(fl[i],{on:true,x:i?.44:-.44,by:-1,t:T})}
  if(S.catch!==ct){ct=S.catch;if(ct)tT=T}
  hop=Math.max(0,hop-dt*.7);auro.material.uniforms.B.value=1+hop*.35;lit.material.color.setScalar(1+.04*Math.sin(T*6)+hop*.2);
  /* ปลาในเน็ต ปลากระเด็น ปลาในถัง */
  let n=0;const nf=FISH[lv]||0;for(let i=0;i<2;i++){const s=plus[i],x=i?.44:-.44;s.visible=i<nf&&on;if(i<nf){const u=clamp((T-(fl[i].b??=T))/.4,0,1),q=pop(u);put(fish,n++,x,TAPE+.06+(TOP*wh-.1)*.42+rp*.02*Math.abs(Math.sin(T*17+i)),0,0,i?PI:0,(.12*Math.sin(T*2.3+i*2)+rp*.34*Math.sin(T*26+i*2))*(calm?.3:1),Math.max(.01,q)*(1.24+rp*.16));const z=q*(1+rp*(.5+.12*Math.sin(T*20)));s.position.set(x,TAPE+TOP*wh+.15+rp*.05+.012*Math.sin(T*4+i),0);s.scale.set(.27*z+.001,.169*z+.001,1)}else fl[i].b=undefined}
  for(let i=0;i<2;i++){const f=fl[i];if(!f.on)continue;const u=(T-f.t)/(1.05+i*.16);if(u>=1){f.on=false;continue}const ok=ct&&tT>=cT&&ct.by===f.by,B=BUK[f.by],k=clamp((u-.22)/.78,0,1),e=k*k*(3-2*k),tx=ok?B[0]:f.x*7.5,tz=ok?B[1]:f.by<0?(i?-.5:.5):(ck?.dir||1)*1.2,y0=TAPE+.06,y1=ok?.34:.05;put(fish,n++,lerp(f.x,tx,e),lerp(y0,y1,u*u)+4*u*(1-u)*.95,lerp(0,tz,e),0,0,T*13*(i?-1:1),1.35*(ok?1:clamp((1-u)*7,.01,1)))}
  if(S.got)for(let s=0;s<2;s++){const fly=ct&&ct.by===s&&T-tT<.9&&T-cT<1.2?ct.n:0,c=Math.min(4,S.got[s]-fly),x=BUK[s][0],z=BUK[s][1];for(let i=0;i<c&&n<FN;i++){const a=i*2.4+s,q=i?.1:0;put(fish,n++,x+Math.cos(a)*q,.4+.03*Math.sin(T*(hop>0?14:3)+i*2)*(calm?.3:1)+(i%2)*.03,z+Math.sin(a)*q,.25*Math.sin(a),a,-PI/2+.28*Math.cos(a*2),1.12)}}
  fish.count=fish.children[0].count=n;fish.instanceMatrix.needsUpdate=true;
  /* ตุ๊กตาหิมะ */
  const b=G.ball?.p,bx=b?b.x:0,bz=b?b.z:0,fun=(on&&G.phase==='point'?.45:0)+hop;for(const m of MEN){m.a=lerp(m.a,Math.atan2(bx*2.6-m.x,bz+6),Math.min(1,dt*7));const j=calm?0:Math.abs(Math.sin(T*9+m.i*1.3))*fun*.26,w=.04*Math.sin(T*1.6+m.i*2)+fun*.12*Math.sin(T*9+m.i*1.3);
    for(let q=0;q<2;q++){const g=q?-1:1,a2=q?Math.atan2(-bx*2.6-m.x,-bz+6):m.a,yw=Math.atan2(-m.x*.6,6)+(q?PI:0);put(m.b,q,m.x*g,m.y+j,m.z*g,0,yw,w,m.s);put(m.h,q,m.x*g-Math.sin(w)*.95*m.s*g,m.y+j*1.25+.95*m.s,m.z*g,-.05-fun*.12,a2+(q?PI:0),w*1.4+.08*Math.sin(T*2.1+m.i),m.s)}m.b.instanceMatrix.needsUpdate=m.h.instanceMatrix.needsUpdate=true}
  for(let i=0;i<SMK;i++){const u=(T*.16+i/SMK)%1,s=Math.max(.001,(.1+.26*u)*Math.min(1,u*8)*Math.min(1,(1-u)*4)),x=CH.x+u*.9+.08*Math.sin(u*9+i),y=CH.y+u*1.25;put(smoke,i*2,x,y,CH.z,0,0,0,s);put(smoke,i*2+1,-x,y,-CH.z,0,0,0,s)}smoke.instanceMatrix.needsUpdate=true;
  /* รอยไถล */
  for(let i=0;i<2;i++){const m=G.men?.[i],q=last[i];if(!m)continue;const dx=m.x-q.x,dz=m.z-q.z,d=Math.hypot(dx,dz);if(d>.6||T-q.t>.4&&d<.1){q.x=m.x;q.z=m.z;q.t=T;continue}if(d>.11){const e=sk[ski=(ski+1)%SKN];e.x=q.x+dx/2;e.z=q.z+dz/2;e.a=Math.atan2(-dz,dx);e.l=d*1.04;e.t=d/Math.max(.01,T-q.t)>.85?T:-99;q.x=m.x;q.z=m.z;q.t=T}}
  for(let i=0;i<SKN;i++){const e=sk[i],k=clamp(1-(T-e.t)/2.6,0,1);put(skate,i,e.x,k>0?.006:-1,e.z,0,e.a,0,e.l||.001,1,Math.max(.001,k))}skate.instanceMatrix.needsUpdate=true;
}};api.update(0,0,{s:{},mode:'menu',phase:'serve'});return api}
};
