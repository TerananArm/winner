# Build-From-Scratch Blueprint (สร้างใหม่ตั้งแต่โครงกระดาษเปล่า)

คู่มือสร้างระบบ **EduSched AI** ตั้งแต่โฟลเดอร์ว่างเปล่าให้ครบทุกฟีเจอร์และผ่านเกณฑ์การแข่งขัน 100% โดยไม่ซ้ำรอยข้อผิดพลาดเดิม:

---

## Phase 1: Modular Multi-File Scaffold & Supabase Database
> **กฎสำคัญ**: ต้องแยกไฟล์เป็นสัดส่วน (Modular Multi-Page / Multi-File) **ห้ามเขียนทุกหน้าหรือโค้ดทั้งหมดรวมไว้ใน `index.html` ไฟล์เดียว**
1. สร้างโครงสร้างโฟลเดอร์แยกหน้า HTML, CSS และ JS ตามหน้าที่ชัดเจน:
   ```text
   project/
   ├── index.html, login.html, schedule.html, help.html
   ├── rooms.html, groups.html, students.html, teachers.html, subjects.html
   ├── teaching-load.html, registration.html
   ├── css/ (main.css, dashboard.css, schedule.css, teaching-load.css, registration.css, ai-copilot.css)
   ├── js/  (supabase-config.js, main.js, dashboard.js, schedule.js, rooms.js, groups.js, students.js, teachers.js, subjects.js, teaching-load.js, registration.js, ai-copilot.js)
   └── assets/ (icons/, illustrations/)
   ```
2. รัน SQL สร้าง 9 ตารางใน Supabase (`users`, `rooms`, `student_groups`, `teachers`, `subjects`, `schedules`, `teaching_loads`, `registrations`, `students`) พร้อม `ENABLE ROW LEVEL SECURITY` และ `CREATE POLICY "Allow all" ... FOR ALL USING (true) WITH CHECK (true);` และเพิ่มวิชา `'HOMEROOM'` ใน `subjects`
3. สร้าง `js/supabase-config.js` เชื่อมต่อ `@supabase/supabase-js@2` และ export `window.db`, `window.TABLES`

---

## Phase 2: Global Design System (`css/main.css` & `js/main.js`)
1. **Typography**: นำเข้า Google Fonts `Inter` + `Noto Sans Thai` (`-webkit-font-smoothing: antialiased`)
2. **Dark & Light Mode**:
   - Dark Mode (`:root`): พื้นหลัง `#070b14` + แสง Aurora Orbs + Architectural Grid Overlay (`body::before`) + Glassmorphism (`backdrop-filter: blur(18px)`)
   - Light Mode (`[data-theme="light"]`): พื้นหลัง `#f1f5f9` (ให้การ์ด `#ffffff` ลอยเด่นชัดเจน), ตัวอักษร `#0f172a` / `#334155`, ลด `.orb` opacity ลง (`0.22`)
   - Gradient `.page-title` และปุ่ม `.btn-primary` มีขอบแสงบน + hover lift
3. **Stat Card Gradients**: กำหนดครบทั้ง 7 สีแบบทึบ 3-stop (`--card-teal`, `--card-green`, `--card-gold`, `--card-orange`, `--card-blue`, `--card-emerald`, `--card-purple`) — **ห้ามใช้สีโปร่งใส `rgba`**

---

## Phase 3: Real Unified Auth & Registration (`login.html` + `js/main.js`)
1. **UI โครงสร้างเดียวสะอาดตา**:
   - ไม่ใส่ปุ่ม Quick-fill demo, ไม่ใส่ตารางเฉลยรหัสผ่าน, ไม่ใส่ปุ่ม SQL Modal หรือ badge นับจำนวนคนในหน้า Login
   - มีแถบสลับโหมด `เข้าสู่ระบบ | สมัครสมาชิก` **เพียงจุดเดียว** ด้านบน (`.auth-mode-tabs`)
   - การ์ด `.login-card` มีขอบแสง Aurora (`::before` + `cardBorderGlow`)
2. **Sign In (เข้าสู่ระบบ)**:
   - ฟอร์มเดียวไม่ต้องเลือกบทบาท (`inputUsername` + `inputPassword`)
   - `AUTH.login()` ตรวจจาก Supabase จริงตามลำดับ: `users` → `admin` → `teachers` → `students`/`student_groups` → `localStorage` (`fallbackTeachers`/`fallbackStudents` ใช้เฉพาะ `if (!client)` เท่านั้น)
3. **Sign Up (สมัครสมาชิก)**:
   - เลือกประเภท `นักเรียน / นักศึกษา` (ดึง `student_groups` จาก Supabase มาแสดงใน `<select>`) หรือ `ครูผู้สอน`
   - **Safari Fix**: ใส่ `-webkit-appearance: none; appearance: none; padding-left: 40px !important;` บน `select.form-input-auth` พร้อมไอคอนลูกศรขวา เพื่อไม่ให้ข้อความทับไอคอนซ้าย
   - `AUTH.register()` บันทึกลงตาราง `users` และซิงค์ข้อมูลเข้า `teachers` หรือ `students` ทันที แล้ว auto-login
4. **Password Sync**: `AUTH.handleChangePasswordSubmit()` อัปเดตทั้ง Supabase `users` และ `localStorage`

---

## Phase 4: Dashboard & CRUD Modules
- `index.html` + `js/dashboard.js`: Welcome Banner (animated gradient), 7 Stat Cards (ทุกใบเป็นสีทึบ + shine sweep hover), Quick Actions (3D shadow + hover lift), System Status
- หน้าข้อมูลพื้นฐาน (`rooms`, `groups`, `students`, `teachers`, `subjects`, `teaching-load`, `registration`): รองรับ CRUD กับ Supabase จริง + ค้นหา/กรอง + นำเข้า `.xlsx/.xls/.csv` + ดาวน์โหลดแม่แบบ + พรีวิวก่อนบันทึก

---

## Phase 5: Timetable Engine, AI & Official Print (`schedule.html`, `js/schedule.js`, `css/schedule.css`)
1. **โครงสร้างตาราง**: จันทร์–ศุกร์ (5 วัน) | คาบ 0 (`07:45-08:00` เข้าแถว), คาบ 1–4 (`08:00-12:00`), พักกลางวัน (`12:00-13:00`), คาบ 5–10 (`13:00-19:00`) — **ไม่มีเสาร์-อาทิตย์ และไม่เกิน 19:00 น.**
2. **ข้อความในช่องตาราง**: ชื่อห้องและชื่อครูขึ้นบรรทัดใหม่อัตโนมัติ (`white-space: normal; word-break: break-word;`) ห้ามตัดเป็น `...`
3. **Engine & Hybrid AI (ต้องใช้ AGA — Adaptive Genetic Algorithm)**:
   - 5 มุมมอง (กลุ่มเรียน / นักเรียน / ครู / ห้อง / วิชา) + Drag & Drop ย้าย/แบ่งคาบ
   - Pre-validation 10 ข้อ + Priority Modal
   - **Hybrid AI Scheduling Engine**:
     - **Phase 1**: CSP + Heuristic (Most-Constrained-First) + Mulberry32 Seed PRNG (`1–99999`) + Hard Constraints (ครู/ห้อง/กลุ่มไม่ชน, ความจุห้อง, เวลาไม่สะดวกครู, เงื่อนไขพิเศษ คู่ขนาน/ทวิภาคี/นศท.)
     - **Phase 2**: **Adaptive Genetic Algorithm (AGA)** ปรับปรุงคุณภาพตารางอัตโนมัติ (Soft Constraints, การกระจายคาบ, Daytime preference, adaptive crossover/mutation rate)
   - Zero-Collision O(1) + FNV-1a Audit Hash
   - Live Benchmark (Random vs Greedy vs Agentic CSP + AGA) + Stress Test + LLM Explainability Agent + AI Copilot
4. **Export & Print**:
   - ส่งออก Excel (`.xlsx`), CSV, และ ICS Calendar
   - หน้าพิมพ์ทางการ (`#officialPrintDoc`): ขาว-ดำสะอาด ไม่มีโลโก้วิทยาลัย, ใช้ `@media print` กำหนด `width: 100%; height: 194mm;` + `tbody tr { height: 20mm; }` ให้เต็มหน้า A4 แนวนอน 1 หน้าพอดี

---

## Phase 6: Deploy & Verification
1. ตรวจ Syntax: `node -c js/*.js`
2. ทดสอบทั้ง Dark Mode, Light Mode, Safari `<select>`, และการสั่งพิมพ์ PDF (A4 แนวนอน)
3. Deploy บน Vercel เชื่อม GitHub `main` branch (ระวังอย่า commit GitHub Token ลงไฟล์/Git config และตรวจสอบ Supabase ว่าไม่ได้ถูก Pause / HTTP 526)
