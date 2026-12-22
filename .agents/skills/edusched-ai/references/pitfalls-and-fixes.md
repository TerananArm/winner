# Pitfalls & Lessons Learned (ข้อผิดพลาดที่เคยเจอและวิธีแก้)

บันทึกปัญหาจริงที่เคยเกิดขึ้นระหว่างพัฒนา เพื่อไม่ให้เกิดซ้ำในอนาคต:

---

## 1. Supabase `HTTP 526` + Browser `blocked by CORS policy`
- **อาการ**: หน้าเว็บโหลดข้อมูลไม่ได้ ขึ้น `net::ERR_FAILED 526` พร้อม `No 'Access-Control-Allow-Origin' header is present`.
- **สาเหตุจริง**: ไม่ใช่บั๊กโค้ดหรือการตั้งค่า CORS ใน Vercel แต่เกิดจาก **โปรเจกต์ Supabase Free-tier ถูก Pause อัตโนมัติ** (ไม่ได้ใช้งานเกิน 7 วัน) ทำให้ Cloudflare ส่งหน้า Error `526` กลับมาแทน REST API (ซึ่งไม่มี CORS headers ติดมาด้วย)
- **วิธีตรวจ**: รัน `curl -s -D - -o /dev/null "https://abbasgbtgyyxvpztnrfe.supabase.co/rest/v1/rooms?select=*&limit=1" -H "apikey: <ANON_KEY>"` ถ้าได้ `HTTP/1.1 526` แปลว่าฝั่ง Supabase ถูก Pause/SSL มีปัญหา
- **วิธีแก้**: เข้า Supabase Dashboard → กด **Restore project** (หรือ Settings > General > Restart project) แล้วรอ 1–2 นาทีจนกลับมาเป็น `HTTP 200`

---

## 2. Safari `<select>` ตัวอักษรซ้อนทับไอคอนด้านซ้าย
- **อาการ**: ใน `login.html` ช่องเลือกกลุ่มเรียน (`<select id="regGroupId">`) บน Safari ข้อความ `-- เลือกกลุ่มเรียน --` ทับไอคอน `fa-users` แม้จะใส่ `padding-left: 40px` แล้ว
- **สาเหตุ**: Safari บน macOS ใช้ `-webkit-appearance: menulist` ซึ่งเมินค่า `padding-left` บน `<select>`
- **วิธีแก้**:
  ```css
  select.form-input-auth {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    padding: 10px 36px 10px 40px !important;
    cursor: pointer;
  }
  ```
  และใส่ `<i class="fas fa-chevron-down select-chevron-right"></i>` พร้อม `pointer-events: none;` ด้านขวาแทนลูกศร native

---

## 3. การ์ดสถิติ "นักเรียนทั้งหมด" โปร่งใสไม่เหมือนการ์ดอื่น (`index.html`)
- **อาการ**: การ์ด 6 ใบแรกเป็น Gradient สีทึบสดใส แต่การ์ดนักเรียนใช้ `background:linear-gradient(135deg,rgba(99,102,241,0.18),...)` ทำให้จางโปร่งใส และอ่านยากใน Light Mode
- **วิธีแก้**: ใช้ตัวแปร `--card-purple` แบบทึบ 3-stop gradient ใน `css/main.css` เช่นเดียวกับ `--card-teal`, `--card-green`, `--card-gold`, `--card-orange`, `--card-blue`, `--card-emerald`

---

## 4. ชื่อห้องและชื่อครูในตารางสอนถูกตัดเป็น `...`
- **อาการ**: ชื่อห้องยาว (เช่น `ห้องปฏิบัติการช่างยนต์ 1`) และชื่อครูถูกตัดเป็นจุดไข่ปลา `...`
- **สาเหตุ**: CSS เดิมใส่ `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;` และมีคาบ 11–12 + เสาร์–อาทิตย์ ทำให้ช่องแคบเกินไป
- **วิธีแก้**:
  - ตัดวันเสาร์–อาทิตย์ออก (เหลือจันทร์–ศุกร์) และจำกัดเวลาถึง 19:00 น. (คาบ 1–10) เพื่อเพิ่มความกว้างต่อคาบ
  - เปลี่ยน `.osc-room`, `.osc-person`, `.official-subj-table td.cell-left`, `.slot-room-code`, `.slot-teacher-code` เป็น `white-space: normal; word-break: break-word; overflow-wrap: break-word;` พร้อมเพิ่ม `title="..."`

---

## 5. หน้าพิมพ์ PDF (`#officialPrintDoc`) เหลือพื้นที่ว่างด้านล่างเกือบครึ่งหน้า
- **อาการ**: เมื่อกดสั่งพิมพ์ A4 แนวนอน เนื้อหาตารางกินพื้นที่แค่ครึ่งบนของกระดาษ
- **วิธีแก้**: ใน `@media print` (`css/schedule.css`):
  - กำหนด `#officialPrintDoc { width: 100% !important; height: 194mm !important; }`
  - ใช้ `display: flex; flex-direction: column;` บน `.official-print-wrapper`
  - กำหนดความสูงแถว `tbody tr { height: 20mm !important; }` และขยายขนาดฟอนต์ใน `@media print` ให้พอดี 1 หน้า A4 แนวนอน

---

## 6. ปัญหา Login แบบ Mockup vs ใช้งานจริง
- **ข้อผิดพลาดเดิม**:
  - มีแท็บเลือกบทบาทในหน้า Login (ผู้ใช้ต้องการช่องกรอกเดียวที่ตรวจบทบาทอัตโนมัติ)
  - มี Quick-fill demo chips และตารางเฉลยรหัสผ่านบนหน้า Login
  - มีปุ่มสลับ Login/Register ซ้ำกัน 2 จุด (ทั้งด้านบนและด้านล่าง)
  - Fallback mock teachers/students ทำงานแม้ขณะต่อ Supabase อยู่
- **แนวทางที่ถูกต้อง**:
  - ฟอร์ม Login มีช่องเดียวรวมทุกตำแหน่ง (`AUTH.login` ตรวจจาก `users` → `admin` → `teachers` → `students`/`student_groups`)
  - ปุ่มสลับ Login / Register มีจุดเดียวที่ `.auth-mode-tabs` ด้านบน
  - `fallbackTeachers` / `fallbackStudents` / `fallbackGroups` ใช้เฉพาะ `if (!client)` (โหมดออฟไลน์) เท่านั้น

---

## 7. Light Mode ตัวอักษรอ่านยาก & คอนทราสต์ต่ำ
- **ข้อผิดพลาดเดิม**: พื้นหลัง Light Mode ใช้สีใกล้เคียงการ์ด (`#f8fafc` กับ `#ffffff`) และสีตัวอักษรบางจุดจางเกินไป รวมถึงแสง Orb สว่างเกินไป
- **วิธีแก้**: ใช้พื้นหลัง `#f1f5f9` เพื่อตัดกับการ์ด `#ffffff` ชัดเจน, ใช้สีตัวอักษรหลัก `#0f172a` / รอง `#334155`, ลดความเข้มของ `.orb` ใน Light Mode, และใช้ฟอนต์ `'Inter', 'Noto Sans Thai'` เพื่อความคมชัดของภาษาไทย

---

## 8. Git Push บนเครื่องติด Authentication Failed
- **อาการ**: `git push origin main` ล้มเหลวด้วย `Invalid username or token` หรือค้างรอ prompt `Username for 'https://github.com'` เมื่อ Token ใน macOS Keychain หมดอายุ
- **ข้อควรระวัง**: ห้ามเก็บหรือ commit GitHub Personal Access Token ลงในโค้ดหรือ `.git/config` เด็ดขาด หากต้องใช้ชั่วคราวให้ส่งผ่าน command-line เฉพาะครั้งแล้วแจ้งผู้ใช้ให้ Revoke Token ทันที
