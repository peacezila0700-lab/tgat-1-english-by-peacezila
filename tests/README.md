# Regression & Contract Tests — v48.40.0

## 1) Static Contract & CSS Hygiene Guard (ไม่ต้องลง Playwright — Node.js ล้วน)

```bash
node tests/000-static-contract.mjs
```

ตรวจ Syntax ทุกไฟล์ `.js`/`.mjs`, Version Parity (`sw.js`, `app.js`, `index.html`, `manifest.webmanifest`), Service Worker Cache Coverage, โครงสร้าง HTML, ความครบของข้อมูล (1,200 ข้อ / 4,017 คำ / 36 บท) และ CSS Hygiene + Cascade Layers (วงเล็บสมดุล, ไม่มี `:root` selector ผิด, ไม่มี empty ruleset, ไม่มีฟอนต์ซ้ำ, ประกาศ `@layer base, priority;`, และเพดาน `!important` จริง ≤ 12 จุด)

---

## 2) Ask-AI Resilience (ไม่ต้องลง Playwright — Node.js ล้วน · ไม่ใช้เน็ต)

```bash
node tests/480-askai-resilience.mjs
```

จำลอง Gemini API ด้วย fetch ปลอม + นาฬิกาปลอม เพื่อตรวจว่า: ทุกคำขอมี timeout (20 วิ/คำขอ · 60 วิ/คำถาม), 429/408/5xx/เครือข่าย ถูก retry แบบ backoff, โมเดลหลักคิวเต็ม (503) แล้วสลับไปโมเดลสำรองเอง, คีย์ผิดไม่ถูก retry, คำตอบแสดงแบบ streaming ทีละคำ (SSE) และถูกตัดเมื่อคำแรกไม่มาใน 12 วิ หรือข้อมูลหยุดไหล 15 วิ, คำทักทายตอบจากเครื่องทันที, คำตอบที่เคยถามแล้วดึงจาก cache ในเครื่อง, และปุ่ม "ทดสอบ" ในศูนย์ปรับแต่งกดซ้ำระหว่างรอไม่ได้

---

## 3) Playwright E2E & Visual Regression Tests (ต้องมี `playwright` ในเครื่อง)

```bash
# เสิร์ฟแอปที่พอร์ต 8099 ก่อน
python3 -m http.server 8099 --bind 0.0.0.0 &

node tests/330-mockguard.mjs         # บั๊ก 1: เริ่มชุดที่เคยทำแล้วต้องเข้าสอบได้
node tests/331-exam-e2e.mjs          # บั๊ก 2: ปุ่ม/แถบส่งข้อสอบ + บันทึกผลครบทั้งผู้ใช้ใหม่และเก่า
node tests/332-exit-label.mjs        # บั๊ก 3: ปุ่ม "✕ ออก" ต้องไม่ถูกบีบ
node tests/340-pending-six.mjs       # 6 ข้อค้างจาก audit (แถบเครื่องมือ, 🔊 บทอ่าน, หัวเรื่อง, โน้ตคะแนน, __VLT_RUN__, QA script)
node tests/350-offline-coldboot.mjs  # ออฟไลน์จริง: เปิดออนไลน์ 1 ครั้ง → ตัดเน็ตทันที → รีโหลด + เข้า Vocab 4,017 คำ + Exam 1,200 ข้อ
node tests/360-visual-audit.mjs      # 42 สถานะ: 3 ขนาดจอ (390/800/1280px) × 2 ธีม (light/dark) × 7 หน้าหลัก
```

### ค่าเริ่มต้นแบบพกพา
- ใช้ไฟล์ seed ใน `tests/fixtures/state-veteran.json` อัตโนมัติ (กำหนดเองได้ผ่าน `TGAT1_STATE`)
- บันทึกสกรีนช็อตลง `tests/shots/` อัตโนมัติ (กำหนดเองได้ผ่าน `TGAT1_SHOTS_DIR`)
- ตั้ง URL ของแอปได้ผ่าน `TGAT1_BASE` (ค่าเริ่มต้น `http://127.0.0.1:8099`)
- หากมีชุด QA ภายนอก ให้ตั้ง `TGAT1_QA_DIR` เพื่อให้ `340-pending-six.mjs` ตรวจ `qa/check.mjs` เพิ่มเติม

| ไฟล์ | เครื่องมือ | จำนวนเช็ค | จับอะไร |
|---|---|---|---|
| `000-static-contract.mjs` | Node.js ล้วน | 22 | Syntax, Version Parity, SW Cache Coverage, HTML Integrity, Data Sanity, CSS Hygiene & `!important` budget |
| `330-mockguard.mjs` | Playwright + `state-veteran.json` | 10 | `setNo` หายระหว่าง guard → ชุด 0 ข้อ → จบเงียบ |
| `331-exam-e2e.mjs` | Playwright (new + veteran) | 24 | ปุ่มส่งไม่เห็น/ไม่ถึง + กดซ้ำแล้วส่งซ้ำ + ผลไม่ถูกบันทึก |
| `332-exit-label.mjs` | Playwright (390px + 800px) | 16 | ปุ่มถูกบีบเหลือ <96px / ข้อความแตกเป็นตัวอักษร |
| `340-pending-six.mjs` | Playwright | 13–15 | 6 ข้อค้าง cosmetic/QA จาก audit v48.38.4 |
| `350-offline-coldboot.mjs` | Playwright (SW Offline) | 11 | แคชออฟไลน์ไม่ครบเมื่อเปิดออนไลน์ครั้งเดียวแล้วตัดเน็ต + การล้างแคชเก่า |
| `360-visual-audit.mjs` | Playwright (42 สถานะ) | 4 | Overflow, pageerror, การ์ดขาวจ้าใน Dark Mode, แถบ `.lh-home-more` ใน Dark Mode |
