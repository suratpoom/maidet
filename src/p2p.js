/* ห้องแบบต่อเครื่องถึงเครื่อง (WebRTC) ใช้บนเว็บของเกมเอง ไม่ต้องมีบัญชี
   ทำหน้าตาเหมือนห้องของ claude.ai (presence, peers, leave) net.js จึงใช้ได้ทั้งสองแบบ
   PeerJS เป็นตัวกลางแค่ตอนจับคู่ จากนั้นข้อมูลวิ่งตรงระหว่างเครื่อง
   ทุกคนกดลิงก์เลขเดียวกัน: ใครถึงตัวกลางก่อนได้ชื่อห้องไป เป็นเจ้าของห้อง ที่เหลือต่อเข้าหาคนนั้น */
const PJS='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',PRE='maidet1-',KEYS=['a','e','k','p','m','z'],MAXC=6;
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}],sdpSemantics:'unified-plan'};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:null,now=()=>performance.now();
/* จดเวลาแต่ละขั้น ดูได้จาก performance.getEntriesByType('mark') */
const mark=n=>{try{performance.mark('p2p-'+n)}catch{}};
export const can=()=>typeof RTCPeerConnection!=='undefined'&&typeof document!=='undefined';
let lib=null;export const load=()=>lib||(lib=globalThis.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=PJS;s.onload=()=>ok();s.onerror=()=>{lib=null;no(Object.assign(new Error('โหลดตัวเชื่อมต่อไม่ได้'),{type:'network'}))};document.head.append(s)}));
const mk=id=>new globalThis.Peer(id,{debug:0,config:ICE}),kill=p=>{try{p?.destroy()}catch{}};
const opened=(p,ms=9000)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(Object.assign(new Error('ตัวกลางไม่ตอบ'),{type:'network'})),ms);p.on('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{clearTimeout(t);no(e)})});
const rand=()=>Array.from({length:12},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join('');

/* จองชื่อห้อง กับเปิดสายสำรองไว้พร้อมกัน ถ้าชื่อห้องมีคนถือแล้วก็ใช้สายสำรองต่อเข้าไปได้ทันที */
export async function claim(code){mark('claim');await load();mark('lib');const a=mk(PRE+code),b=mk(PRE+'g'+rand()),wb=opened(b);wb.catch(()=>{});
  try{await opened(a);mark('host');kill(b);return new Room(code,true,a)}catch(e){kill(a);if(e?.type!=='unavailable-id'){kill(b);throw e}await wb;mark('guest');return new Room(code,false,b)}}

export class Room{
  constructor(code,host,peer){Object.assign(this,{code,host,peer,p2p:true,id:peer.id,s:{},cs:new Map(),ot:new Map(),gone:false,list:null,dialing:null,tries:0});
    peer.on('connection',c=>{if(!this.host||this.gone||this.cs.size>=MAXC){try{c.close()}catch{}return}this.wire(c)});
    peer.on('disconnected',()=>this.back(700));peer.on('close',()=>{this.gone=true});
    peer.on('error',e=>{if(this.gone)return;const k=e?.type;if(k==='unavailable-id'||k==='invalid-id'||k==='browser-incompatible')this.end();else if(k==='peer-unavailable'&&!this.host)this.redial(700)});
    this.seenVis=()=>{if(document.hidden)return;for(const c of this.cs.values())c.seen=now();this.back(0)};this.bye=()=>this.end();
    document.addEventListener('visibilitychange',this.seenVis);addEventListener('pagehide',this.bye);
    this.iv=setInterval(()=>this.watch(),1000);if(!host)this.dial()}
  /* สายกับตัวกลางหลุดบ่อยเมื่อมือถือพักหน้าจอ ต่อกลับด้วยชื่อเดิม */
  back(ms){if(this.gone||this.bt)return;this.bt=setTimeout(()=>{this.bt=0;const p=this.peer;if(this.gone||p.destroyed||!p.disconnected)return;try{p.reconnect()}catch{}setTimeout(()=>{if(!this.gone&&p.disconnected)this.back(1500)},2500)},ms)}
  /* บอกว่ายังอยู่ทุกวินาที แม้หน้านี้ถูกสลับไปอยู่ข้างหลัง */
  watch(){if(this.gone)return;for(const c of this.cs.values())this.tx(c,{i:this.id,s:{}});if(document.hidden)return;const t=now();for(const c of[...this.cs.values()])if(t-c.seen>7000)this.drop(c)}
  redial(ms){clearTimeout(this.rt);this.rt=setTimeout(()=>{this.dialing=null;this.dial()},ms)}
  dial(){if(this.gone||this.host||this.cs.size||this.dialing)return;if(this.peer.disconnected){this.back(0);this.redial(900);return}this.tries++;let c;try{c=this.peer.connect(PRE+this.code,{reliable:true,serialization:'json'})}catch{this.redial(900);return}if(!c){this.redial(900);return}this.dialing=c;this.wire(c);clearTimeout(this.rt);this.rt=setTimeout(()=>{if(this.dialing===c&&!c.open){this.dialing=null;try{c.close()}catch{}this.dial()}},5500)}
  wire(c){c.on('open',()=>{if(this.gone){c.close();return}mark('link');clearTimeout(this.rt);this.dialing=null;c.seen=now();/* คนใหม่มา สายเก่าที่เงียบไปแล้วคือหน้าเดิมของคนที่รีโหลด */for(const o of[...this.cs.values()])if(this.host&&o!==c&&now()-o.seen>1300)this.drop(o);this.cs.set(c.peer,c);this.tx(c,{i:this.id,s:this.s,f:1});if(this.host)for(const [i,s] of this.ot)if(i!==c.peer)this.tx(c,{i,s,f:1});
      const pc=c.peerConnection;pc?.addEventListener?.('iceconnectionstatechange',()=>{if(pc.iceConnectionState==='failed')this.drop(c)})});
    c.on('data',d=>{c.seen=now();this.rx(c,d)});c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c))}
  tx(c,m){try{if(c.open)c.send(m)}catch{}}
  rx(c,d){d=obj(d);if(!d)return;const i=this.host?c.peer:d.i;if(typeof i!=='string'||i.length>60||i===this.id||!this.ot.has(i)&&this.ot.size>=MAXC)return;
    if(d.x===1){if(!this.host)this.ot.delete(i);this.list=null;return}const q=obj(d.s);if(!q)return;const s=d.f===1?{}:{...(this.ot.get(i)||{})};for(const k of KEYS)if(k in q){if(q[k]===null)delete s[k];else s[k]=q[k]}this.ot.set(i,s);this.list=null;
    if(this.host)for(const o of this.cs.values())if(o!==c)this.tx(o,{i,s:q,...(d.f===1?{f:1}:{})})}
  drop(c){if(this.dialing===c){this.dialing=null;try{c.close()}catch{}this.redial(900);return}if(this.cs.get(c.peer)!==c)return;this.cs.delete(c.peer);this.list=null;try{c.close()}catch{}if(this.gone)return;
    if(this.host){this.ot.delete(c.peer);for(const o of this.cs.values())this.tx(o,{i:c.peer,x:1})}else{this.ot.clear();this.redial(300)}}
  /* หน้าตาเดียวกับ room ของ claude.ai */
  presence(patch){for(const k in patch){if(patch[k]===null)delete this.s[k];else this.s[k]=patch[k]}this.list=null;for(const c of this.cs.values())this.tx(c,{i:this.id,s:patch});return Promise.resolve()}
  peers(){return this.list||(this.list=[{peer:this.id,sameTab:true,isMe:true,presence:this.s},...[...this.ot].map(([peer,presence])=>({peer,sameTab:false,isMe:false,presence}))])}
  connected(){return !this.gone&&(this.host?!this.peer.disconnected:this.cs.size>0)}
  end(){if(this.gone)return;this.gone=true;clearInterval(this.iv);clearTimeout(this.rt);clearTimeout(this.bt);document.removeEventListener('visibilitychange',this.seenVis);removeEventListener('pagehide',this.bye);kill(this.peer);this.cs.clear();this.ot.clear();this.list=null}
  leave(){this.end()}
}
/* ห้องรวมปลอม: แบบนี้ไม่มีรายชื่อห้องให้ดู เข้าด้วยลิงก์หรือเลขห้องเท่านั้น */
export const lobby=()=>({p2p:true,next:null,presence(){return Promise.resolve()},peers:()=>[],async join(){const r=this.next;this.next=null;return r}});
