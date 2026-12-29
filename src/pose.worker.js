/* จับท่าเบื้องหลัง หน้าเกมจึงไม่ค้างตอนเตรียมโมเดลหรืออ่านภาพ
   รับ {init} ตอบ {ready, ms เวลาอ่านต่อภาพ} · รับ {np, cf} จำนวนคนกับเกณฑ์ความมั่นใจตอนหาคน · รับ {f: ImageBitmap, id} ตอบ {lm, id} */
let lm = null, np = 1, cf = .5;
/* ทำทีละคำสั่งตามลำดับ ภาพที่ส่งมาระหว่างเปลี่ยนจำนวนคนต้องรอ ไม่งั้นตัวจับท่าจะพัง */
let line = Promise.resolve();
self.onmessage = e => { line = line.then(() => work(e.data)); };
async function work(d) {
  try {
    if (d.init) {
      const o = d.init, real = self.fetch;
      /* ไฟล์ wasm หน้าเกมโหลดมาให้แล้ว ไม่ต้องโหลดซ้ำ */
      self.fetch = (u, ...a) => String(u?.url || u) === o.wasm ? Promise.resolve(new Response(o.bin, { headers: { 'Content-Type': 'application/wasm' } })) : real.call(self, u, ...a);
      const { PoseLandmarker } = await import(o.bundle);
      np = o.np;
      lm = await PoseLandmarker.createFromOptions({ wasmLoaderPath: o.loader, wasmBinaryPath: o.wasm }, {
        baseOptions: { modelAssetBuffer: o.model, delegate: o.dev },
        runningMode: 'VIDEO', numPoses: np, minPoseDetectionConfidence: .5, minTrackingConfidence: .5,
        ...(o.dev === 'GPU' ? { canvas: new OffscreenCanvas(8, 8) } : {})
      });
      o.bin = o.model = null;
      /* อุ่นเครื่องด้วยภาพตัวละคร ภาพแรกของคนจริงจะได้ไม่สะดุด */
      let ms = 0, hit = 0;
      for (let i = 0; i < 4; i++) { const t = performance.now(); hit += lm.detectForVideo(o.warm, t).landmarks.length; ms = performance.now() - t; }
      o.warm.close();
      self.postMessage({ ready: true, ms, hit });
    } else if (d.np) {
      if (d.np !== np || (d.cf || .5) !== cf) { np = d.np; cf = d.cf || .5; await lm.setOptions({ numPoses: np, minPoseDetectionConfidence: cf }); }
    } else if (d.f) {
      let r;
      try { r = lm.detectForVideo(d.f, performance.now()).landmarks; } finally { d.f.close(); }
      self.postMessage({ lm: r, id: d.id });
    }
  } catch (e) { self.postMessage({ err: String(e?.message || e), id: d.id }); }
}
