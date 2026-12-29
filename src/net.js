/* ห้องออนไลน์ 2 หรือ 4 เครื่อง
   ส่งทุกอย่างผ่าน presence ของห้องสด เพราะคนที่เปิดดูได้อย่างเดียวก็ใช้ได้ ไม่ต้องมีสิทธิ์แก้ไข
   ห้องรวมมีไว้บอกว่าห้องไหนรออยู่ ตอนเล่นคุยกันในห้องย่อยตามเลขห้อง
   เจ้าของห้องถือผังที่นั่ง (l) กับเลขแมตช์ (m) ทุกเครื่องทำตามใบเดียวกัน จึงไม่มีทางเห็นทีมไม่ตรงกัน
   presence เก็บแค่ค่าล่าสุด เหตุการณ์จึงมีเลขลำดับ และส่งซ้ำจนกว่าทุกคนในห้องจะบอกว่าได้รับแล้ว
   ของที่รับมาเชื่อไม่ได้ ต้องตรวจชนิดก่อนใช้ทุกครั้ง */
const TAG='pp28',CODE=/^\d{4}$/,ID=/^[a-z0-9]{8,14}$/,GRACE=9000,LOST=2500,obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:null,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,id=v=>typeof v==='string'&&ID.test(v);
const uid=()=>Array.from({length:10},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join('');
/* ผังที่นั่ง: 2 หรือ 4 ช่อง ช่องว่างเป็น '' เจ้าของห้องอยู่ช่องแรก ห้ามมีคนซ้ำ ห้อง 4 เครื่อง ช่อง 1-2 ทีมเดียวกัน 3-4 อีกทีม */
const seats=(l,u)=>Array.isArray(l)&&(l.length===2||l.length===4)&&l[0]===u&&l.every(v=>v===''||id(v))&&new Set(l.filter(Boolean)).size===l.filter(Boolean).length?l:null;
/* ป้ายของคนในห้อง: v สนามที่เจ้าของห้องเลือก (0-10), r เลขห้อง, u รหัสรอบนี้, h เจ้าของห้อง, w อยู่กับเจ้าของห้องคนไหน, c ตัวละคร, d มือที่ถนัด, rd พร้อมแมตช์ที่เท่าไร, s กำลังทำอะไร */
const card=p=>{const a=obj(obj(p?.presence)?.a);if(!a||a.g!==TAG||typeof a.r!=='string'||!CODE.test(a.r)||!id(a.u))return null;const l=a.h===1?seats(a.l,a.u):null;
  return{r:a.r,u:a.u,h:!!l,l,m:int(a.m,0,999)?a.m:0,v:int(a.v,0,10)?a.v:0,w:id(a.w)?a.w:'',c:typeof a.c==='string'&&/^[a-z]{2,12}$/.test(a.c)?a.c:'kid',d:a.d===-1?-1:1,rd:int(a.rd,0,999)?a.rd:0,s:a.s==='cam'?'cam':'',x:a.x===1}};
const peer=u=>({u,a:null,id:'',got:0,ack:0,pin:0,pinAt:0,last:0,heard:0,away:0,rt:[],rtt:120,mv:null,mvAt:-1e9,mr:'',z:false,b:.85});

export class Net{
  /* st: off | load | none | lobby | wait (เจ้าของอยู่คนเดียว) | look (กำลังหาห้อง) | room (มีเพื่อนแล้ว) */
  constructor(){this.st='off';this.note='';this.lob=this.ch=null;this.reset()}
  reset(){this.u=uid();this.code='';this.h=false;this.boss='';this.found=0;this.l=[];this.m=this.v=0;this.P=new Map();this.info=null;this.q=[];this.out=[];this.seq=this.pid=0;this.sent=new Map();this.ks='';this.tk=0}
  get size(){return this.l.length||2}
  get count(){return this.l.filter(Boolean).length}
  get full(){return this.l.length>0&&this.l.every(Boolean)}
  get all(){return[...this.P.values()]}
  get rtt(){return Math.max(0,...this.all.map(p=>p.rtt))||120}
  get z(){return this.all.some(p=>p.z)}
  async connect(get,now){if(this.st==='load'||this.lob)return;this.st='load';this.note='';this.t0=now;let r=null;try{r=await get()}catch(e){console.warn(e)}if(this.st!=='load')return;if(!r?.presence||!r.peers){this.st='none';return}this.lob=r;this.st='lobby'}
  /* isMe นับทุกเครื่องที่ใช้บัญชีเดียวกัน จึงต้องดู sameTab ไม่งั้นบัญชีเดียวเล่นหลายเครื่องจะมองไม่เห็นกัน */
  peers(ch){try{return[...(ch?.peers?.()||[])].filter(p=>p&&!p.sameTab)}catch{return[]}}
  put(ch,patch){try{const r=ch?.presence?.(patch);r?.catch?.(e=>console.warn('room',e?.message||e))}catch(e){console.warn('room',e?.message||e)}}
  /* ห้องที่ยังรับเพื่อนอยู่: r เลขห้อง, k กี่เครื่อง, n เข้ามาแล้วกี่คน */
  rooms(){const s=new Map();for(const p of this.peers(this.lob)){const l=obj(obj(p.presence)?.l);if(l&&l.g===TAG&&l.o===1&&typeof l.r==='string'&&CODE.test(l.r))s.set(l.r,{r:l.r,k:l.k===4?4:2,n:int(l.n,1,3)?l.n:1})}return[...s.values()].slice(0,6)}
  list(){this.put(this.lob,{l:this.h&&!this.full?{g:TAG,r:this.code,o:1,k:this.size,n:this.count}:null})}
  async enter(code,size,v=0){this.reset();this.v=v;this.h=!!size;this.code=code;if(size){this.l=Array(size).fill('');this.l[0]=this.boss=this.u}this.st=size?'wait':'look';this.note='';this.t0=0;const u=this.u;let ch=null;try{ch=await this.lob.join?.('pp-'+code)}catch(e){console.warn('join',e?.message||e)}
    if(this.u!==u){try{ch?.leave?.()}catch{}return}this.ch=ch&&ch.presence?ch:this.lob;this.me({});if(size)this.list()}
  host(size=2,v=0){const used=new Set(this.rooms().map(r=>r.r));let c;do c=String(1000+Math.random()*9000|0);while(used.has(c));return this.enter(c,size===4?4:2,v)}
  join(code){return CODE.test(code)?this.enter(code,0):null}
  /* ป้ายของเรา ส่งทั้งใบทุกครั้ง */
  me(o){this.info={...(this.info||{}),...o};if(!this.ch)return;const i=this.info;this.put(this.ch,{a:{g:TAG,r:this.code,u:this.u,h:this.h?1:0,w:this.boss,c:i.c||'kid',d:i.d===-1?-1:1,rd:i.rd||0,s:i.s||'',...(this.h?{l:this.l,m:this.m,v:this.v}:{})}})}
  leave(note=''){const ch=this.ch,own=this.h;if(ch)this.put(ch,{a:{g:TAG,r:this.code,u:this.u,x:1},e:null,k:null,p:null,m:null,z:null});if(own&&this.lob)this.put(this.lob,{l:null});if(ch&&ch!==this.lob)setTimeout(()=>{try{ch.leave?.()}catch{}},400);this.ch=null;this.reset();if(this.lob)this.st='lobby';this.note=note}
  /* เจ้าของห้อง: เปลี่ยนคู่ (วนให้ครบทั้งสามแบบ) และสั่งเริ่มแมตช์ */
  swap(){if(!this.h||this.size!==4)return;const [h,a,b,c]=this.l;this.l=[h,b,c,a];this.me({})}
  stage(v){if(this.h){this.v=v;this.me({})}}
  start(m){if(this.h){this.m=m;this.me({})}}
  /* เหตุการณ์ในเกม key เดียวกันที่ยังไม่ถึงมือเพื่อน ใช้ใบใหม่แทนใบเก่า */
  send(ev,key=''){if(this.st!=='room')return;if(key)this.out=this.out.filter(e=>e.key!==key);this.out.push({key,ev:{...ev,s:++this.seq}});if(this.out.length>16)this.out.shift();this.put(this.ch,{e:{l:this.out.map(o=>o.ev)}})}
  pause(on){if(this.st==='room')this.put(this.ch,{z:on?1:0})}
  /* หายไปนานแค่ไหนถึงนับว่าออก: ยังต่ออยู่แต่ไม่มีป้าย = ออกไปทำอย่างอื่นแล้ว, หายทั้งเครื่อง = เน็ตหลุด รอนานกว่า */
  dead(p,now){return!!p?.away&&now-p.away>(this.peers(this.ch).some(q=>q.peer===p.id)?LOST:GRACE)}
  step(now,motion){if(!this.lob||!this.ch||!['wait','look','room'].includes(this.st))return;this.t0=this.t0||now;
    /* เครื่องหนึ่งเข้าห้องย่อยไม่ได้ ก็ย้ายมาคุยกันในห้องรวมทั้งหมด เจ้าของย้ายตามคนที่มาใหม่ คนอื่นย้ายตามเจ้าของ */
    if(this.ch!==this.lob&&this.peers(this.lob).some(p=>{const a=card(p);return a&&a.r===this.code&&a.u!==this.u&&!a.x&&(this.h?!a.h&&!this.full:a.h&&(!this.boss||a.u===this.boss))})){const o=this.ch;this.ch=this.lob;this.me({});try{o.leave?.()}catch{}}
    const all=new Map(),gone=new Set();for(const p of this.peers(this.ch)){const a=card(p);if(!a||a.r!==this.code||a.u===this.u)continue;if(a.x)gone.add(a.u);else all.set(a.u,{p,a})}
    if(this.h){let ch=false;const L=[...this.l];
      const nu=!!this.lob.p2p&&!L.includes('')&&[...all].some(([u,x])=>!x.a.h&&(!x.a.w||x.a.w===this.u)&&!L.includes(u));
      L.forEach((u,i)=>{if(!u||u===this.u)return;const x=all.get(u);if(gone.has(u)||x&&x.a.w&&x.a.w!==this.u||!x&&(nu||this.dead(this.P.get(u),now))){L[i]='';ch=true;this.note='เพื่อนออกจากห้องแล้ว'}});
      for(const [u,x] of all)if(!x.a.h&&(!x.a.w||x.a.w===this.u)&&!L.includes(u)){const i=L.indexOf('');if(i<0)break;L[i]=u;ch=true;this.note=''}
      if(ch){this.l=L;this.me({});this.list()}this.st=this.count>1?'room':'wait'}
    else{let H=this.boss?all.get(this.boss):[...all.values()].find(x=>x.a.h);const bye=this.size===2?'เพื่อนออกจากห้องแล้ว':'เจ้าของห้องออกแล้ว ห้องนี้ปิดแล้ว';
      if(this.st==='look'){if(!H||!H.a.h){if(this.boss){this.boss='';this.found=0;this.t0=now}else if(now-this.t0>(this.lob.p2p?this.ch.cs?.size?25000:7500:9000))this.leave('ไม่พบห้อง '+this.code+' ลองดูเลขอีกครั้ง');return}if(!this.boss){this.boss=H.a.u;this.found=now;this.me({})}}
      if(gone.has(this.boss)||!H&&this.dead(this.P.get(this.boss),now)){this.leave(bye);return}
      if(H?.a.h){if(!H.a.l.includes(this.u)){if(this.st==='room')this.leave('หลุดจากห้อง ลองเข้าใหม่อีกครั้ง');else if(H.a.l.every(Boolean)&&now-this.found>2500)this.leave('ห้อง '+this.code+' เต็มแล้ว');return}
        this.l=H.a.l;this.m=H.a.m;this.v=H.a.v;if(this.st==='look'){this.st='room';this.note='';this.fresh=true}}}
    for(const u of[...this.P.keys()])if(!this.l.includes(u))this.P.delete(u);
    for(const u of this.l)if(u&&u!==this.u){let p=this.P.get(u);if(!p)this.P.set(u,p=peer(u));const x=all.get(u);if(x){p.a=x.a;p.id=x.p.peer;p.away=0;this.read(p,obj(x.p.presence),now)}else p.away=p.away||now}
    this.out=this.out.filter(o=>this.all.some(p=>p.ack<o.ev.s));if(this.st!=='room')return;
    if(now-this.tk>(motion?this.lob.p2p?55:120:450)){this.tk=now;this.sent.set(++this.pid,now);if(this.sent.size>40)this.sent.delete(this.sent.keys().next().value);const r={},k={};for(const p of this.all){r[p.u]=[p.pin,Math.round(now-p.pinAt)];k[p.u]=p.got}const b={p:{i:this.pid,r}},ks=JSON.stringify(k);if(ks!==this.ks){this.ks=ks;b.k=k}if(motion)b.m=motion;this.put(this.ch,b)}}
  /* อ่านของจากเพื่อนหนึ่งคน */
  read(p,d,now){if(!d)return;const n=obj(d.k)?.[this.u];if(int(n,p.ack+1,1e6))p.ack=n;
    const g=obj(d.p);if(g&&int(g.i,1,1e7)&&g.i!==p.pin){p.pin=g.i;p.pinAt=p.heard=now;const e=obj(g.r)?.[this.u];if(Array.isArray(e)&&int(e[0],p.last+1,1e7)&&e[1]>=0&&e[1]<5000){const t=this.sent.get(e[0]);p.last=e[0];const r=now-t-e[1];if(t&&r>=0&&r<4000){p.rt.push(r);if(p.rt.length>9)p.rt.shift();p.rtt=[...p.rt].sort((a,b)=>a-b)[p.rt.length>>1]}}}
    const l=obj(d.e)?.l;if(Array.isArray(l)){let n=0;for(const v of l.slice(0,20)){if(!obj(v)||!int(v.s,p.got+1,1e6))continue;p.got=v.s;this.q.push({e:v,u:p.u,t:now});n++}if(n){p.heard=now;this.tk=0;if(this.q.length>80)this.q.splice(0,this.q.length-80)}}
    if(Array.isArray(d.m)){const j=d.m.slice(0,6).join();if(j!==p.mr){p.mr=j;if(d.m.length>=6&&d.m.slice(0,6).every(v=>typeof v==='number'&&Math.abs(v)<9.5)){p.mv=d.m;p.mvAt=now}}}p.z=d.z===1}
  /* คนที่เงียบนานสุดเงียบมาแค่ไหน (มิลลิวินาที) ใช้ตัดสินว่าควรหยุดรอ */
  quiet(now){return this.st==='room'?Math.max(0,...this.all.map(p=>Math.max(p.away?now-p.away:0,p.heard?now-p.heard:0))):0}
}
