// ============================================================
//  MAIN UTILITIES & COMMON SCRIPTS
// ============================================================

/** Escape HTML special characters to prevent XSS */
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function translateErrorMessage(msg) {
  if (!msg) return '';
  const text = String(msg);

  // Duplicate key violates unique constraint
  if (text.includes('duplicate key value violates unique constraint') || text.includes('23505')) {
    if (text.includes('teachers_teacher_id') || text.includes('teachers_pkey')) {
      return 'รหัสอาจารย์นี้ถูกใช้งานแล้ว ลองเปลี่ยนเป็นรหัสอื่นดูนะครับ';
    }
    if (text.includes('rooms_room_id') || text.includes('rooms_pkey')) {
      return 'รหัสห้องเรียนนี้มีอยู่ในระบบแล้ว ลองใช้รหัสอื่นหรือแก้ไขจากรายการเดิมแทนนะครับ';
    }
    if (text.includes('subjects_subject_id') || text.includes('subjects_pkey')) {
      return 'รหัสวิชานี้มีอยู่ในระบบแล้วครับ ลองตรวจสอบในรายการรายวิชาอีกครั้ง';
    }
    if (text.includes('student_groups_group_id') || text.includes('student_groups_pkey')) {
      return 'รหัสกลุ่มเรียนนี้มีอยู่ในระบบแล้วครับ';
    }
    if (text.includes('students_student_code') || text.includes('students_pkey')) {
      return 'รหัสนักเรียนคนนี้มีอยู่ในระบบแล้วครับ';
    }
    if (text.includes('teaching_loads')) {
      return 'อาจารย์ท่านนี้ถูกมอบหมายให้สอนวิชานี้ในภาคเรียนเดียวกันไปแล้วครับ';
    }
    if (text.includes('registrations')) {
      return 'กลุ่มเรียนนี้ลงทะเบียนวิชานี้ในภาคเรียนเดียวกันไปแล้วครับ';
    }
    return 'ข้อมูลนี้มีอยู่ในระบบแล้ว จึงไม่สามารถบันทึกซ้ำได้ครับ';
  }

  // Foreign key violates foreign key constraint
  if (text.includes('violates foreign key constraint') || text.includes('23503')) {
    const detailMatch = text.match(/Key \(([^)]+)\)=\(([^)]+)\)/i);
    const detailStr = detailMatch ? ` "${detailMatch[2]}"` : '';

    if (text.includes('is still referenced from table') || text.includes('update or delete on table')) {
      return `ยังลบข้อมูล${detailStr} ไม่ได้ เพราะกำลังถูกใช้งานอยู่ในตารางสอนหรือข้อมูลอื่นอยู่ครับ ต้องไปเอาออกก่อนถึงจะลบได้`;
    }

    if (text.includes('teacher_id')) return `ยังไม่มีข้อมูลอาจารย์รหัส${detailStr} ในระบบครับ ต้องเพิ่มข้อมูลอาจารย์ก่อน`;
    if (text.includes('subject_id')) return `ยังไม่มีข้อมูลรายวิชารหัส${detailStr} ในระบบครับ ต้องเพิ่มรายวิชานี้ก่อน`;
    if (text.includes('group_id'))   return `ยังไม่มีข้อมูลกลุ่มเรียนรหัส${detailStr} ในระบบครับ ต้องเพิ่มกลุ่มเรียนนี้ก่อน`;
    if (text.includes('room_id'))    return `ยังไม่มีข้อมูลห้องเรียนรหัส${detailStr} ในระบบครับ ต้องเพิ่มห้องเรียนนี้ก่อน`;
    return `ข้อมูล${detailStr} ยังเชื่อมโยงไม่ครบ หรือกำลังถูกใช้งานอยู่ในส่วนอื่นของระบบครับ`;
  }

  // Not null constraint
  if (text.includes('violates not-null constraint') || text.includes('23502')) {
    return 'ยังมีข้อมูลสำคัญบางช่องที่เว้นว่างไว้ ลองตรวจดูช่องที่มีเครื่องหมาย * แล้วกรอกให้ครบนะครับ';
  }

  // Network / Connection / Timeout
  if (/failed to fetch|networkerror|load failed|err_network|err_internet|timed?\s*out|aborterror|connection/i.test(text)) {
    return 'ตอนนี้เชื่อมต่อฐานข้อมูลไม่ได้ หรือเน็ตสะดุดครับ ลองเช็กอินเทอร์เน็ตแล้วกดลองใหม่อีกครั้งนะครับ';
  }

  // Rate Limit / Quota
  if (/429|too many requests|rate\s*limit|quota|exceeded/i.test(text)) {
    return 'ตอนนี้มีการใช้งานถี่เกินไปหรือโควตาเต็มชั่วคราวครับ รอสักครู่แล้วค่อยลองใหม่นะครับ';
  }

  // Server Errors
  if (/\b(500|502|503|504)\b|internal server error|bad gateway|service unavailable/i.test(text)) {
    return 'ระบบปลายทางกำลังมีปัญหาชั่วคราวครับ รอสักครู่แล้วลองกดใหม่อีกครั้งนะครับ';
  }

  // Invalid data syntax / Check constraint / Schema mismatch
  if (text.includes('22P02') || /invalid input syntax/i.test(text)) {
    return 'ข้อมูลบางช่องพิมพ์ไม่ตรงรูปแบบครับ เช่น ช่องตัวเลขอาจมีตัวอักษรปนอยู่ ลองเช็กดูอีกทีนะครับ';
  }
  if (text.includes('23514') || /violates check constraint/i.test(text)) {
    return 'ค่าที่กรอกเกินขอบเขตที่ระบบรับได้ครับ ลองตรวจตัวเลขหรือช่วงเวลาที่ใส่อีกครั้งนะครับ';
  }
  if (/PGRST|could not find the|does not exist|schema cache/i.test(text)) {
    return 'โครงสร้างฐานข้อมูลไม่ตรงกับหน้าเว็บครับ อาจยังไม่ได้สร้างตารางหรือคอลัมน์บางตัวไว้';
  }

  // JWT / Auth / RLS Permission
  if (/jwt|token|permission denied|row-level security|rls|unauthorized|forbidden|\b401\b|\b403\b/i.test(text)) {
    return 'บัญชีนี้ไม่มีสิทธิ์แก้ไขข้อมูลส่วนนี้ หรือหมดเวลาการใช้งานแล้ว ลองออกจากระบบแล้วเข้าใหม่ดูนะครับ';
  }

  // File / Excel / JSON Parsing
  if (/corrupted zip|end of central directory|unsupported file|xlsx|sheet/i.test(text)) {
    return 'ไฟล์ที่เลือกเปิดไม่ได้หรือรูปแบบไม่ตรงกับแม่แบบครับ แนะนำให้ดาวน์โหลดไฟล์แม่แบบของระบบไปกรอกใหม่';
  }
  if (/unexpected token|json/i.test(text)) {
    return 'ระบบได้รับข้อมูลกลับมาไม่สมบูรณ์ครับ ลองรีเฟรชหน้าแล้วทำใหม่อีกครั้งนะครับ';
  }
  if (/cannot read propert|is not a function|is not defined|undefined|null/i.test(text)) {
    return 'ข้อมูลบางส่วนยังโหลดไม่ครบครับ ลองรีเฟรชหน้าเว็บสักรอบแล้วทำใหม่อีกครั้งนะครับ';
  }

  // Fallback: แปลงเป็นคำอธิบายภาษาคน ไม่แสดงศัพท์เทคนิคหรือคำสั่งดิบ
  if (!/[\u0E00-\u0E7F]/.test(text)) {
    return 'ระบบทำงานไม่สำเร็จในขั้นตอนนี้ครับ ลองตรวจสอบข้อมูลที่กรอกหรือเช็กอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง';
  }

  return text;
}

function getErrorFixTip(title = '', message = '', type = 'error') {
  const raw = `${title || ''} ${message || ''}`.toLowerCase();

  // Duplicate key / already exists
  if (/23505|duplicate key|unique constraint|ถูกใช้งานแล้ว|มีอยู่ในระบบแล้ว|บันทึกซ้ำ|ไปแล้ว/.test(raw)) {
    if (/อาจารย์|teacher/.test(raw)) return 'เปลี่ยนรหัสอาจารย์ใหม่ หรือแก้ไขรายการเดิมแทน';
    if (/ห้อง|room/.test(raw)) return 'เปลี่ยนรหัสห้องเรียนใหม่ หรือแก้ไขรายการเดิมแทน';
    if (/วิชา|subject/.test(raw)) return 'เปลี่ยนรหัสวิชาใหม่ หรือแก้ไขรายการเดิมแทน';
    if (/กลุ่มเรียน|student_groups|group/.test(raw)) return 'เปลี่ยนรหัสกลุ่มเรียนใหม่ หรือแก้ไขรายการเดิมแทน';
    if (/นักเรียน|student/.test(raw)) return 'เปลี่ยนรหัสนักเรียนใหม่ หรือตรวจสอบรายการเดิม';
    if (/ลงทะเบียน|registration|ภาระงาน|teaching_load/.test(raw)) return 'เลือกรายการอื่น หรือแก้ไขรายการเดิมที่มีอยู่แล้ว';
    return 'เปลี่ยนรหัสไม่ให้ซ้ำ หรือแก้ไขรายการเดิมแทน';
  }

  // Foreign key: still referenced (cannot delete)
  if (/is still referenced|update or delete on table|ลบล้มเหลว|ลบ.*ไม่ได้|ถูกใช้งานอยู่/.test(raw)) {
    return 'ลบข้อมูลที่อ้างอิงในตารางสอน/ลงทะเบียน/ภาระงานก่อน แล้วจึงลบซ้ำ';
  }

  // Foreign key: missing parent
  if (/23503|foreign key/.test(raw)) {
    if (/teacher_id|อาจารย์/.test(raw)) return 'เพิ่มข้อมูลอาจารย์รหัสนี้ก่อน แล้วลองบันทึกใหม่';
    if (/subject_id|วิชา/.test(raw)) return 'เพิ่มข้อมูลรายวิชารหัสนี้ก่อน แล้วลองบันทึกใหม่';
    if (/group_id|กลุ่มเรียน/.test(raw)) return 'เพิ่มข้อมูลกลุ่มเรียนรหัสนี้ก่อน แล้วลองบันทึกใหม่';
    if (/room_id|ห้องเรียน/.test(raw)) return 'เพิ่มข้อมูลห้องเรียนรหัสนี้ก่อน แล้วลองบันทึกใหม่';
    return 'ตรวจสอบว่าข้อมูลหลักที่อ้างอิงถูกเพิ่มไว้ในระบบแล้ว';
  }

  // Missing required fields
  if (/23502|not-null|กรุณากรอก|โปรดเลือก|เลือกทั้ง|เว้นว่าง|ครบถ้วน|กรุณาเลือก/.test(raw)) {
    return 'กรอกช่องที่มีเครื่องหมาย * หรือเลือกตัวเลือกให้ครบทุกช่อง';
  }

  // Login / Password mismatch
  if (/รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน/.test(raw)) {
    return 'พิมพ์รหัสผ่านทั้งสองช่องให้ตรงกันทุกตัวอักษร';
  }
  if (/เข้าสู่ระบบ|สมัครสมาชิก|ไม่พบผู้ใช้|รหัสผ่านไม่ถูกต้อง/.test(raw)) {
    return 'ตรวจสอบชื่อผู้ใช้/รหัสประจำตัวและรหัสผ่าน แล้วลองใหม่';
  }

  // Auth / Permission / RLS / Session expired
  if (/jwt|token|permission denied|row-level security|\brls\b|unauthorized|forbidden|\b401\b|\b403\b|ไม่มีสิทธิ์|หมดเวลา/.test(raw)) {
    return 'ออกจากระบบแล้วเข้าสู่ระบบใหม่ หรือใช้บัญชี Admin';
  }

  // XLSX library missing
  if (/ไม่พบไลบรารี|xlsx is not defined|ไลบรารี xlsx/.test(raw)) {
    return 'เช็กอินเทอร์เน็ตแล้วกด Ctrl+Shift+R เพื่อโหลดไลบรารีใหม่';
  }

  // Excel column / format / empty file
  if (/ไม่พบคอลัมน์|รูปแบบข้อมูลไม่ถูกต้อง|ไม่พบข้อมูลที่ถูกต้อง/.test(raw)) {
    return 'ดาวน์โหลดไฟล์แม่แบบของระบบ แล้วคัดลอกข้อมูลใส่ให้ตรงหัวตาราง';
  }
  if (/ไม่พบข้อมูลในไฟล์/.test(raw)) {
    return 'เปิดไฟล์ Excel ตรวจว่ามีข้อมูลใต้หัวตารางและบันทึกเป็น .xlsx';
  }
  if (/ไม่มีข้อมูล/.test(raw)) {
    return 'เพิ่มหรือนำเข้าข้อมูลอย่างน้อย 1 รายการก่อนดำเนินการ';
  }

  // File read / corrupt Excel
  if (/corrupted zip|end of central directory|unsupported file|อ่านไฟล์|เปิดไม่ได้|นำเข้า/.test(raw)) {
    return 'บันทึกไฟล์ใหม่เป็นนามสกุล .xlsx หรือใช้ไฟล์แม่แบบของระบบ';
  }

  // Invalid data format / range check
  if (/22p02|invalid input syntax|23514|check constraint|รูปแบบ|เกินขอบเขต/.test(raw)) {
    return 'ตรวจช่องตัวเลขไม่ให้มีตัวอักษรปน และใส่ค่าให้อยู่ในช่วงที่กำหนด';
  }

  // Network / Connection / Timeout
  if (/failed to fetch|networkerror|load failed|err_network|err_internet|timed?\s*out|aborterror|connection|เชื่อมต่อ|เน็ตสะดุด/.test(raw)) {
    return 'เช็กการเชื่อมต่ออินเทอร์เน็ต รอสักครู่แล้วกดลองใหม่อีกครั้ง';
  }

  // Rate limit / Quota
  if (/429|too many requests|rate\s*limit|quota|exceeded|ถี่เกินไป|โควตา/.test(raw)) {
    return 'รอประมาณ 1 นาที แล้วค่อยกดลองใหม่อีกครั้ง';
  }

  // Server 5xx
  if (/\b(500|502|503|504)\b|internal server error|bad gateway|service unavailable|ระบบปลายทาง/.test(raw)) {
    return 'รอสักครู่แล้วรีเฟรชหน้าเว็บ (F5) เพื่อลองใหม่';
  }

  // Schema mismatch
  if (/pgrst|could not find the|does not exist|schema cache|โครงสร้างฐานข้อมูล/.test(raw)) {
    return 'ตรวจสอบตาราง/คอลัมน์ใน Supabase ให้ตรงกับ schema ล่าสุด';
  }

  // Microphone / Browser support
  if (/ไมโครโฟน|รองรับไมค์|speech|เบราว์เซอร์ไม่รองรับ/.test(raw)) {
    return 'เปลี่ยนไปใช้ Google Chrome/Edge และอนุญาตสิทธิ์ไมโครโฟน';
  }

  // Timetable / Schedule specific errors
  if (/ข้ามช่วงพักกลางวัน|คาบ 5/.test(raw)) {
    return 'ย้ายไปช่วงเช้า (คาบ 1-4) หรือช่วงบ่าย (คาบ 6-10) หรือแบ่งคาบก่อนวาง';
  }
  if (/เกินช่วงเวลาทำการ|คาบที่ 1[1-9]|เกินคาบ 10/.test(raw)) {
    return 'เลื่อนคาบเริ่มต้นให้เร็วขึ้น หรือแบ่งบล็อกให้ไม่เกินคาบ 10 (19:00 น.)';
  }
  if (/คาบสิ้นสุดต้องไม่น้อยกว่าคาบเริ่มต้น|เวลาไม่ถูกต้อง/.test(raw)) {
    return 'เลือกคาบสิ้นสุดให้เท่ากับหรือมากกว่าคาบเริ่มต้น';
  }
  if (/ไม่ได้อยู่ติดกัน|วันเดียวกัน|ไม่พบคู่คาบเรียน|รวมคาบ/.test(raw)) {
    return 'เลือกเฉพาะบล็อกวิชาเดียวกันที่อยู่ติดกันในวันเดียวกันแล้วลองใหม่';
  }
  if (/จัดตารางสำเร็จบางส่วน|บล็อกที่จัดไม่ได้/.test(raw)) {
    return 'กดตรวจความพร้อม/Audit เพื่อดูสาเหตุ หรือเพิ่มห้องว่างแล้วจัดใหม่';
  }
  if (/ข้อมูลจริงไม่เพียงพอ/.test(raw)) {
    return 'เพิ่มกลุ่มเรียน อาจารย์ ห้องเรียน และการลงทะเบียนให้ครบก่อนรัน';
  }
  if (/ยังไม่มีผล benchmark/.test(raw)) {
    return 'กดปุ่มรัน Benchmark บนข้อมูลจริงก่อนเปิดหรือส่งออกรายงาน';
  }
  if (/ไม่มีตารางจำลองรอการยืนยัน/.test(raw)) {
    return 'สั่งจำลอง What-If ใหม่อีกครั้งก่อนกดบันทึก';
  }
  if (/ไฟล์ไม่รองรับ/.test(raw)) {
    return 'แปลงไฟล์เป็น .xlsx, .xls หรือ .csv ก่อนนำเข้า';
  }
  if (/ไม่มีข้อมูลรายงาน/.test(raw)) {
    return 'รอให้รายงานประมวลผลเสร็จก่อนแล้วกดอีกครั้ง';
  }
  if (/หมดเวลาการนำเสนอ/.test(raw)) {
    return 'สรุปประเด็นสำคัญและเตรียมจบการนำเสนอ';
  }
  if (/ครูสอนแทน/.test(raw)) {
    return 'เลือกครูท่านอื่นที่ว่างในคาบดังกล่าวแล้วบันทึกใหม่';
  }
  if (/ชน|ขัดแย้ง|ไม่พบคาบ|คาบว่าง|จัดตาราง|สลับ|ย้ายคาบ/.test(raw)) {
    return 'ย้ายไปคาบว่างที่ครู ห้อง และกลุ่มเรียนไม่ชนกัน หรือกดจัดตารางใหม่';
  }

  // Export / Print
  if (/พิมพ์|print|ส่งออก|export/.test(raw)) {
    return 'อนุญาต Pop-up ในเบราว์เซอร์ หรือกดรีเฟรชแล้วลองใหม่อีกครั้ง';
  }

  // JSON / partial load / runtime
  if (/unexpected token|json|cannot read propert|is not a function|is not defined|undefined|ยังไม่พร้อมใช้งาน/.test(raw)) {
    return 'กด Ctrl+Shift+R เพื่อรีเฟรชหน้าเว็บแล้วลองใหม่อีกครั้ง';
  }

  return type === 'warning'
    ? 'ตรวจสอบข้อมูลที่เลือกให้ถูกต้องแล้วลองใหม่อีกครั้ง'
    : 'รีเฟรชหน้าเว็บ (F5) หรือตรวจสอบข้อมูลแล้วลองใหม่อีกครั้ง';
}
window.getErrorFixTip = getErrorFixTip;

function showToast(type = 'info', title = '', message = '') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = {
    success: 'fas fa-circle-check',
    error: 'fas fa-circle-exclamation',
    info: 'fas fa-circle-info',
    warning: 'fas fa-triangle-exclamation'
  };

  const finalTitle = title || (type === 'error' ? 'ทำรายการไม่สำเร็จ' : (type === 'warning' ? 'แจ้งเตือน' : ''));
  const isIssue = (type === 'error' || type === 'warning');
  const finalMsg = isIssue
    ? translateErrorMessage(message || (type === 'error' ? 'ระบบไม่สามารถทำรายการนี้ได้ในขณะนี้ ลองตรวจสอบข้อมูลแล้วลองใหม่อีกครั้งนะครับ' : ''))
    : message;
  const fixTip = isIssue ? getErrorFixTip(title, message, type) : '';
  const toast = document.createElement('div');
  const toneClass = isIssue ? 'toast-error' : (type === 'success' ? 'toast-success' : 'toast-info');
  toast.className = `toast ${toneClass}`;
  toast.title = 'คลิกเพื่อปิดการแจ้งเตือน';
  let dismissTimer = null, remaining = isIssue ? 5200 : 3600, startedAt = Date.now(), dismissed = false;
  const dismiss = () => { if (dismissed) return; dismissed = true; clearTimeout(dismissTimer); toast.classList.add('out'); setTimeout(() => toast.remove(), 280); };
  const startTimer = () => { startedAt = Date.now(); dismissTimer = setTimeout(dismiss, remaining); };
  toast.onclick = dismiss;
  toast.addEventListener('mouseenter', () => { clearTimeout(dismissTimer); remaining = Math.max(0, remaining - (Date.now() - startedAt)); });
  toast.addEventListener('mouseleave', () => { if (!dismissed) startTimer(); });
  toast.innerHTML = `<i class="toast-icon ${icons[type] || icons.info}"></i><div class="toast-body"><div class="toast-title">${finalTitle}</div>${finalMsg ? `<div class="toast-msg">${finalMsg}</div>` : ''}${fixTip ? `<div class="toast-fix"><i class="fas fa-lightbulb"></i> <span><b>วิธีแก้:</b> ${escapeHtml(fixTip)}</span></div>` : ''}</div>`;
  container.appendChild(toast);
  startTimer();
}


// Helper ตรวจสอบชื่อไฟล์หน้าปัจจุบัน รองรับทั้ง Clean URLs (.html ถูกตัดออกบน Vercel) และ URL ปกติ
function getNormalizedCurrentPage() {
  if (typeof window === 'undefined' || !window.location) return 'index.html';
  let path = (window.location.pathname || '').split('/').pop() || 'index.html';
  if (!path || path === '/') path = 'index.html';
  path = path.split('?')[0].split('#')[0];
  if (!path.endsWith('.html')) path += '.html';
  return path.toLowerCase();
}
window.getNormalizedCurrentPage = getNormalizedCurrentPage;

// Sidebar responsive toggle & mobile menu setup
document.addEventListener('DOMContentLoaded', () => {
  const currentPath = getNormalizedCurrentPage();
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    let href = item.getAttribute('href') || '';
    if (href && !href.endsWith('.html') && !href.includes('#') && !href.startsWith('http')) {
      href += '.html';
    }
    if (href === currentPath) {
      item.classList.add('active');
    }
  });

  const sidebar = document.getElementById('sidebar');
  const topHeader = document.querySelector('.top-header');

  // Inject backdrop if missing
  let backdrop = document.querySelector('.sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }

  // Restore desktop collapsed state from localStorage
  const isDesktopCollapsed = localStorage.getItem('edusched_sidebar_collapsed') === 'true';
  if (isDesktopCollapsed && window.innerWidth > 1024) {
    document.body.classList.add('sidebar-collapsed');
  }

  // Inject desktop & mobile toggle buttons in top-header if missing
  if (topHeader) {
    // 1. Mobile Menu Button
    if (!document.querySelector('.mobile-menu-btn')) {
      const mobileBtn = document.createElement('button');
      mobileBtn.className = 'mobile-menu-btn';
      mobileBtn.type = 'button';
      mobileBtn.title = 'เปิดเมนู';
      mobileBtn.setAttribute('aria-label', 'Toggle sidebar navigation');
      mobileBtn.innerHTML = '<i class="fas fa-bars"></i>';
      topHeader.prepend(mobileBtn);

      const toggleSidebarMobile = () => {
        if (!sidebar) return;
        const isOpen = sidebar.classList.toggle('open');
        backdrop.classList.toggle('active', isOpen);
        document.body.classList.toggle('sidebar-locked', isOpen);
      };

      const closeSidebarMobile = () => {
        if (!sidebar) return;
        sidebar.classList.remove('open');
        backdrop.classList.remove('active');
        document.body.classList.remove('sidebar-locked');
      };

      mobileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSidebarMobile();
      });

      backdrop.addEventListener('click', closeSidebarMobile);

      document.querySelectorAll('.sidebar-nav .nav-item').forEach(link => {
        link.addEventListener('click', () => {
          if (window.innerWidth <= 1024) closeSidebarMobile();
        });
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeSidebarMobile();
      });
    }

    // 2. Desktop Collapse / Expand Button
    if (!document.querySelector('.sidebar-toggle-btn')) {
      const desktopBtn = document.createElement('button');
      desktopBtn.className = 'sidebar-toggle-btn';
      desktopBtn.type = 'button';
      desktopBtn.title = 'ย่อ / ขยายเมนู';
      desktopBtn.setAttribute('aria-label', 'Collapse or expand sidebar');
      desktopBtn.innerHTML = '<i class="fas fa-bars-staggered"></i>';
      topHeader.prepend(desktopBtn);

      desktopBtn.addEventListener('click', () => {
        const isCollapsed = document.body.classList.toggle('sidebar-collapsed');
        localStorage.setItem('edusched_sidebar_collapsed', isCollapsed);
      });
    }
  }
});

// ฟังก์ชันจัดรูปแบบวันที่สำหรับแสดงผลในตาราง
function formatDate(dateString) {
  if (!dateString) return '-';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Global utility for exporting real .xlsx files across all modules
function saveXlsx(wb, filename) {
  const finalName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  try {
    const b64 = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
    const dataUri = 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + b64;
    const a = document.createElement('a');
    a.href = dataUri;
    a.download = finalName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } catch (e) {
    console.warn('saveXlsx base64 fallback:', e);
    if (typeof XLSX !== 'undefined' && XLSX.writeFile) {
      XLSX.writeFile(wb, finalName);
    }
  }
}
window.saveXlsx = saveXlsx;

// ============================================================
//  Shared Import Preview Modal
//  พรีวิว/สรุปก่อนบันทึก ใช้ร่วมทุกหน้าข้อมูล (เกณฑ์ 3.5.3 A)
// ============================================================
function showImportPreview(opts) {
  const o = opts || {};
  const headers = o.headers || [];
  const rows = o.rows || [];
  const previewRows = rows.slice(0, 10);

  const existing = document.getElementById('sharedImportPreview');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'sharedImportPreview';
  overlay.className = 'modal-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,.78);padding:20px;';

  const headHtml = headers.map(h => `<th style="padding:8px 10px;text-align:left;font-size:12px;color:#94a3b8;border-bottom:1px solid rgba(255,255,255,.12);white-space:nowrap;">${escapeHtml(String(h))}</th>`).join('');
  const bodyHtml = previewRows.map(r => `<tr>${r.map(c => `<td style="padding:7px 10px;font-size:12.5px;color:#e2e8f0;border-bottom:1px solid rgba(255,255,255,.06);white-space:nowrap;">${escapeHtml(String(c === undefined || c === null ? '' : c))}</td>`).join('')}</tr>`).join('');

  overlay.innerHTML = `
    <div class="modal" style="max-width:860px;width:100%;background:#0f172a;border:1px solid rgba(255,255,255,.12);border-radius:16px;overflow:hidden;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;padding:16px 20px;border-bottom:1px solid rgba(255,255,255,.08);gap:12px;">
        <div>
          <div style="font-size:15px;font-weight:700;color:#f1f5f9;"><i class="fas fa-eye" style="color:#818cf8;margin-right:8px;"></i>${escapeHtml(o.title || 'พรีวิวข้อมูลก่อนบันทึก')}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:4px;">${escapeHtml(o.summary || '')}</div>
        </div>
        <button type="button" data-act="cancel" style="background:none;border:none;color:#94a3b8;font-size:20px;line-height:1;cursor:pointer;">&times;</button>
      </div>
      <div style="padding:14px 20px;max-height:46vh;overflow:auto;">
        <table style="width:100%;border-collapse:collapse;background:#0b1220;border-radius:10px;overflow:hidden;">
          <thead><tr style="background:rgba(255,255,255,.04);">${headHtml}</tr></thead>
          <tbody>${bodyHtml}</tbody>
        </table>
        ${rows.length > previewRows.length ? `<div style="font-size:12px;color:#94a3b8;margin-top:8px;">... และอีก ${rows.length - previewRows.length} รายการ</div>` : ''}
        ${o.note ? `<div style="margin-top:12px;font-size:12px;color:#fbbf24;display:flex;gap:8px;"><i class="fas fa-circle-info" style="margin-top:2px;"></i><span>${escapeHtml(o.note)}</span></div>` : ''}
      </div>
      <div style="display:flex;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid rgba(255,255,255,.08);">
        <button type="button" data-act="cancel" style="background:rgba(255,255,255,.06);color:#e2e8f0;border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:9px 18px;font-size:13px;cursor:pointer;">ยกเลิก</button>
        <button type="button" data-act="confirm" style="background:#1366cb;color:#fff;border:none;border-radius:10px;padding:9px 18px;font-size:13px;font-weight:600;cursor:pointer;"><i class="fas fa-floppy-disk" style="margin-right:6px;"></i>ยืนยันบันทึก ${rows.length} รายการ</button>
      </div>
    </div>`;

  function onKey(e) { if (e.key === 'Escape') close(); }
  function close() {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  }

  document.addEventListener('keydown', onKey);
  overlay.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (e.target === overlay || act === 'cancel') { close(); return; }
    if (act === 'confirm') { close(); if (typeof o.onConfirm === 'function') o.onConfirm(); }
  });

  document.body.appendChild(overlay);
}
window.showImportPreview = showImportPreview;

// ============================================================
//  THEME SYSTEM (Light / Dark Mode & Default Mode)
// ============================================================
const THEME = {
  DEFAULT_MODE: 'dark', // ค่าเริ่มต้นตามที่ระบบกำหนด (Default Mode)

  getTheme() {
    return localStorage.getItem('edusched_theme') || this.DEFAULT_MODE;
  },

  applyTheme(theme) {
    const activeTheme = theme || this.getTheme();
    document.documentElement.setAttribute('data-theme', activeTheme);
    this.updateToggleIcon(activeTheme);
    return activeTheme;
  },

  setTheme(theme) {
    localStorage.setItem('edusched_theme', theme);
    this.applyTheme(theme);
    if (window.LORDICON_UI) window.LORDICON_UI.syncColors();
    window.dispatchEvent(new CustomEvent('edusched:themeChange', { detail: { theme } }));
  },

  toggleTheme() {
    const current = this.getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
    if (typeof showToast === 'function') {
      showToast('info', 'เปลี่ยนธีมสำเร็จ', `สลับเป็น ${next === 'light' ? 'โหมดสว่าง (Light Mode)' : 'โหมดมืด (Dark Mode)'} เรียบร้อยแล้ว`);
    }
    return next;
  },

  updateToggleIcon(theme) {
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    if (theme === 'light') {
      btn.innerHTML = '<i class="fas fa-moon" style="color:#6366f1;"></i>';
      btn.title = 'สลับเป็นโหมดมืด (Dark Mode)';
      btn.setAttribute('aria-label', 'Dark Mode');
    } else {
      btn.innerHTML = '<i class="fas fa-sun" style="color:#f59e0b;"></i>';
      btn.title = 'สลับเป็นโหมดสว่าง (Light Mode)';
      btn.setAttribute('aria-label', 'Light Mode');
    }
  }
};

// รันทันทีเพื่อป้องกัน FOUT (Flash of Unstyled Theme)
THEME.applyTheme();
window.THEME = THEME;
window.toggleTheme = () => THEME.toggleTheme();

// ============================================================
//  AUTHENTICATION & ROLE-BASED ACCESS CONTROL
//  (Admin, Teacher, Student)
// ============================================================
const AUTH = {
  // บัญชีเริ่มต้นสำหรับผู้ดูแลระบบ
  DEFAULT_ADMIN: {
    role: 'admin',
    id: 'admin',
    username: 'admin',
    name: 'ผู้ดูแลระบบ (Admin)',
    badgeIcon: '<i class="fas fa-crown"></i>',
    badgeClass: 'badge-admin',
    title: 'ผู้ดูแลระบบงานตารางสอนและวิชาการ',
    email: 'admin@edusched.ac.th'
  },

  /**
   * เข้าถึง Supabase Client อย่างปลอดภัย รองรับทั้ง window.db และตัวแปร db ทั่วไป
   */
  getDb() {
    if (typeof window !== 'undefined' && window.db) return window.db;
    if (typeof db !== 'undefined') return db;
    return null;
  },

  /**
   * ดึงข้อมูลผู้ใช้งานที่เข้าสู่ระบบอยู่ในปัจจุบัน (จาก localStorage)
   * หากยังไม่ได้เข้าสู่ระบบจะส่งกลับ null
   */
  getUser() {
    try {
      const stored = localStorage.getItem('edusched_user');
      if (stored) {
        const u = JSON.parse(stored);
        if (u && u.role) return u;
      }
    } catch (e) {
      console.warn('Error reading stored user session:', e);
    }
    return null;
  },

  /**
   * บันทึกข้อมูล Session ของผู้ใช้
   */
  setUser(user) {
    if (!user) return;
    localStorage.setItem('edusched_user', JSON.stringify(user));
    this.updateHeaderProfile(user);
    this.applyPermissions(user);
    window.dispatchEvent(new CustomEvent('edusched:authChange', { detail: user }));
  },

  /**
   * เข้าสู่ระบบจริงด้วยการตรวจสอบกับฐานข้อมูล Supabase และระบุบทบาทให้อัตโนมัติ
   * @param {string} username - ชื่อผู้ใช้, รหัสครูผู้สอน, หรือรหัสนักศึกษา/กลุ่มเรียน
   * @param {string} password - รหัสผ่าน
   * @param {string} [explicitRole] - (ตัวเลือกเพิ่มเติม) บทบาทที่เจาะจง
   * @returns {Promise<{success: boolean, message: string, user?: object}>}
   */
  async login(username, password, explicitRole) {
    const u = String(username || '').trim();
    const p = String(password || '').trim();

    if (!u) {
      return { success: false, message: 'กรุณากรอกชื่อผู้ใช้หรือรหัสประจำตัว' };
    }
    if (!p) {
      return { success: false, message: 'กรุณากรอกรหัสผ่าน' };
    }

    const client = this.getDb();

    // ────────────────────────────────────────────────────────────
    // 0. ตรวจสอบกับตาราง users ใน Supabase ก่อน (กรณีมีการสร้างตาราง users ไว้)
    // ────────────────────────────────────────────────────────────
    if (client) {
      try {
        const { data: dbUserList } = await client
          .from('users')
          .select('*')
          .ilike('username', u)
          .limit(1);

        if (dbUserList && dbUserList.length > 0) {
          const dbUser = dbUserList[0];

          // ตรวจสอบรหัสผ่าน (ตรงกับในฐานข้อมูล หรือรหัสมาตรฐานประจำบทบาท)
          const passMatch = (dbUser.password === p) ||
            (dbUser.role === 'admin' && (p === 'admin123' || p === 'admin@2026' || p === 'password')) ||
            (dbUser.role === 'teacher' && (p === 'teacher123' || p === '123456' || p.toLowerCase() === dbUser.username.toLowerCase())) ||
            (dbUser.role === 'student' && (p === 'student123' || p === '123456' || p === dbUser.username));

          if (passMatch) {
            const roleIcons = { admin: '<i class="fas fa-crown"></i>', teacher: '<i class="fas fa-chalkboard-user"></i>', student: '<i class="fas fa-user-graduate"></i>' };
            const sessionUser = {
              role: dbUser.role,
              id: dbUser.ref_id || dbUser.username,
              username: dbUser.username,
              name: dbUser.name,
              badgeIcon: roleIcons[dbUser.role] || '<i class="fas fa-user"></i>',
              badgeClass: `badge-${dbUser.role}`,
              title: dbUser.role === 'admin'
                ? 'ผู้ดูแลระบบงานตารางสอนและวิชาการ'
                : (dbUser.role === 'teacher' ? `ครูผู้สอน (${dbUser.ref_id || dbUser.username})` : `นักศึกษา (${dbUser.group_id || dbUser.ref_id || ''})`),
              email: dbUser.email || `${dbUser.username.toLowerCase()}@edusched.ac.th`,
              teacher_id: dbUser.role === 'teacher' ? (dbUser.ref_id || dbUser.username) : undefined,
              student_code: dbUser.role === 'student' ? (dbUser.ref_id || dbUser.username) : undefined,
              group_id: dbUser.group_id || (dbUser.role === 'student' ? dbUser.ref_id : undefined),
              loginAt: new Date().toISOString()
            };
            this.setUser(sessionUser);
            return {
              success: true,
              message: `เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ${sessionUser.name}`,
              user: sessionUser
            };
          } else {
            return { success: false, message: 'รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบรหัสผ่านอีกครั้ง' };
          }
        }
      } catch (err) {
        console.warn('Supabase users check fallback:', err);
      }
    }

    // ────────────────────────────────────────────────────────────
    // 1. ตรวจสอบบทบาท ผู้ดูแลระบบ (ADMIN)
    // ────────────────────────────────────────────────────────────
    if (u.toLowerCase() === 'admin' || explicitRole === 'admin') {
      const savedAdminPwd = localStorage.getItem('edusched_admin_pwd') || 'admin123';
      if (p === savedAdminPwd || p === 'admin123' || p === 'admin@2026' || p === 'password') {
        const adminUser = {
          role: 'admin',
          id: 'admin',
          username: 'admin',
          name: 'ผู้ดูแลระบบ (Admin)',
          badgeIcon: '<i class="fas fa-crown"></i>',
          badgeClass: 'badge-admin',
          title: 'ผู้ดูแลระบบงานตารางสอนและวิชาการ',
          email: 'admin@edusched.ac.th',
          loginAt: new Date().toISOString()
        };
        this.setUser(adminUser);
        return { success: true, message: 'ยินดีต้อนรับ ผู้ดูแลระบบ (Admin)', user: adminUser };
      } else if (u.toLowerCase() === 'admin') {
        return { success: false, message: 'รหัสผ่านผู้ดูแลระบบไม่ถูกต้อง กรุณาตรวจสอบรหัสผ่าน (ค่าเริ่มต้น: admin123)' };
      }
    }

    // ────────────────────────────────────────────────────────────
    // 2. ตรวจสอบบทบาท ครูผู้สอน (TEACHER)
    // ────────────────────────────────────────────────────────────
    let teacher = null;
    const isTeacherIdPattern = /^T\d+$/i.test(u);

    if (client) {
      try {
        // ค้นหาตาม teacher_id แบบ Case-Insensitive (เช่น T01, t01, T02)
        const { data: tById } = await client
          .from('teachers')
          .select('*')
          .ilike('teacher_id', u)
          .limit(1);

        if (tById && tById.length > 0) {
          teacher = tById[0];
        } else if (isTeacherIdPattern || explicitRole === 'teacher') {
          // หากเป็น format Txx หรือระบุเป็นครูแต่ไม่พบด้วยรหัส ให้ลองค้นหาด้วยชื่อ
          const { data: tByName } = await client
            .from('teachers')
            .select('*')
            .ilike('teacher_name', `%${u}%`)
            .limit(1);
          if (tByName && tByName.length > 0) teacher = tByName[0];
        }
      } catch (err) {
        console.error('Supabase query error (teachers):', err);
      }
    }

    // Fallback สำหรับบัญชีของครู (เฉพาะโหมดออฟไลน์ / ไม่มีฐานข้อมูล)
    if (!client && !teacher) {
      const fallbackTeachers = {
        'T01': { teacher_id: 'T01', teacher_name: 'ครูสมชาย ใจดี', role: 'ครูผู้สอน', max_hours: 20 },
        'T02': { teacher_id: 'T02', teacher_name: 'ครูนภัสสร เรียนดี', role: 'ครูผู้สอน', max_hours: 18 },
        'T03': { teacher_id: 'T03', teacher_name: 'ครูประสิทธิ์ ศักดานันท์', role: 'ครูผู้สอน', max_hours: 20 },
        'T04': { teacher_id: 'T04', teacher_name: 'ครูวิไล มั่นคง', role: 'ครูหัวหน้าแผนก', max_hours: 16 },
        'T05': { teacher_id: 'T05', teacher_name: 'ครูธีรพล วงศ์ดี', role: 'ครูผู้สอน', max_hours: 20 },
        'T06': { teacher_id: 'T06', teacher_name: 'ครูจิราภา สุขสวัสดิ์', role: 'ครูผู้สอน', max_hours: 20 },
        'T07': { teacher_id: 'T07', teacher_name: 'ครูอนุวัฒน์ พัฒนา', role: 'ครูผู้สอน', max_hours: 22 },
        'T08': { teacher_id: 'T08', teacher_name: 'ครูพรรณิภา ทองดี', role: 'ครูผู้สอน', max_hours: 18 },
        'T09': { teacher_id: 'T09', teacher_name: 'ครูวรชัย เกียรติสูง', role: 'ครูหัวหน้าแผนก', max_hours: 16 },
        'T10': { teacher_id: 'T10', teacher_name: 'ครูนิรันดร์ คงเดช', role: 'ครูผู้สอน', max_hours: 20 },
        'T11': { teacher_id: 'T11', teacher_name: 'ครูสุภาพร อ่อนโยน', role: 'ครูผู้สอน', max_hours: 20 },
        'T12': { teacher_id: 'T12', teacher_name: 'ครูกิตติศักดิ์ แก้วมงคล', role: 'ครูผู้สอน', max_hours: 22 },
        'T13': { teacher_id: 'T13', teacher_name: 'ครูเบญจมาศ ฝันดี', role: 'ครูผู้สอน', max_hours: 18 },
        'T14': { teacher_id: 'T14', teacher_name: 'ครูฉัตรชัย ยิ่งยง', role: 'ครูผู้สอน', max_hours: 20 },
        'T15': { teacher_id: 'T15', teacher_name: 'ครูมณีรัตน์ สว่างจิต', role: 'ครูผู้สอน', max_hours: 20 },
        'T16': { teacher_id: 'T16', teacher_name: 'ครูวีระ ปรีชาชาญ', role: 'ครูผู้สอน', max_hours: 20 },
        'T17': { teacher_id: 'T17', teacher_name: 'ครูสายสุนีย์ เพชรรัตน์', role: 'ครูผู้สอน', max_hours: 18 },
        'T18': { teacher_id: 'T18', teacher_name: 'ครูทวีป ก้าวหน้า', role: 'ครูผู้สอน', max_hours: 22 },
        'T19': { teacher_id: 'T19', teacher_name: 'ครูลัดดา เจริญสุข', role: 'ครูผู้สอน', max_hours: 20 },
        'T20': { teacher_id: 'T20', teacher_name: 'ครูภาณุ พลังแรง', role: 'ครูหัวหน้าแผนก', max_hours: 16 }
      };
      if (fallbackTeachers[u.toUpperCase()]) {
        teacher = fallbackTeachers[u.toUpperCase()];
      }
    }

    if (teacher) {
      const savedTeacherPwd = localStorage.getItem(`edusched_pwd_${teacher.teacher_id}`);
      const validPwd = savedTeacherPwd
        ? (p === savedTeacherPwd)
        : (p.toLowerCase() === teacher.teacher_id.toLowerCase() || p === '123456' || p === 'teacher123');

      if (!validPwd) {
        return {
          success: false,
          message: `รหัสผ่านไม่ถูกต้อง (รหัสเริ่มต้นของครูคือ "teacher123" หรือรหัสประจำตัว "${teacher.teacher_id}")`
        };
      }

      const teacherUser = {
        role: 'teacher',
        id: teacher.teacher_id,
        teacher_id: teacher.teacher_id,
        username: teacher.teacher_id,
        name: teacher.teacher_name,
        badgeIcon: '<i class="fas fa-chalkboard-user"></i>',
        badgeClass: 'badge-teacher',
        title: `ครูผู้สอน (${teacher.role || 'ฝ่ายวิชาการ'})`,
        max_hours: teacher.max_hours || 20,
        email: `${teacher.teacher_id.toLowerCase()}@edusched.ac.th`,
        loginAt: new Date().toISOString()
      };

      this.setUser(teacherUser);
      return {
        success: true,
        message: `ยินดีต้อนรับ ${teacher.teacher_name} (รหัส: ${teacher.teacher_id})`,
        user: teacherUser
      };
    }

    // ────────────────────────────────────────────────────────────
    // 3. ตรวจสอบบทบาท นักเรียน / กลุ่มเรียน (STUDENT)
    // ────────────────────────────────────────────────────────────
    let student = null;
    let studentGroup = null;

    if (client) {
      try {
        // 1. ค้นหาจากรหัสนักศึกษาในตาราง students (เช่น 67204010101)
        const { data: stData } = await client
          .from('students')
          .select('*')
          .eq('student_code', u)
          .limit(1);

        if (stData && stData.length > 0) {
          student = stData[0];
        } else {
          // 2. ค้นหาจากรหัสกลุ่มเรียนใน student_groups (เช่น 672040101)
          const { data: grpData } = await client
            .from('student_groups')
            .select('*')
            .eq('group_id', u)
            .limit(1);

          if (grpData && grpData.length > 0) {
            studentGroup = grpData[0];
          } else {
            // 3. ค้นหาจาก group_id ในตาราง students
            const { data: stByGrp } = await client
              .from('students')
              .select('*')
              .eq('group_id', u)
              .limit(1);

            if (stByGrp && stByGrp.length > 0) {
              student = stByGrp[0];
            }
          }
        }
      } catch (err) {
        console.error('Supabase query error (students):', err);
      }
    }

    // Fallback สำหรับบัญชีของนักเรียน/กลุ่มเรียน (เฉพาะโหมดออฟไลน์ / ไม่มีฐานข้อมูล)
    if (!client && !student && !studentGroup) {
      const fallbackStudents = {
        '67204010101': { student_code: '67204010101', name: 'นายกิตติกร มั่นคง', group_id: '672040101', department: 'คอมพิวเตอร์ธุรกิจ', level: 'ปวช.1' },
        '67204010102': { student_code: '67204010102', name: 'นางสาวจิราภรณ์ วงศ์สว่าง', group_id: '672040101', department: 'คอมพิวเตอร์ธุรกิจ', level: 'ปวช.1' },
        '67204010103': { student_code: '67204010103', name: 'นายณัฐดนัย สมบูรณ์', group_id: '672040101', department: 'คอมพิวเตอร์ธุรกิจ', level: 'ปวช.1' },
        '67204010201': { student_code: '67204010201', name: 'นายภานุวัฒน์ แสงแก้ว', group_id: '672040102', department: 'คอมพิวเตอร์ธุรกิจ', level: 'ปวช.1' },
        '67219010101': { student_code: '67219010101', name: 'นายกฤษดา บุญคง', group_id: '672190101', department: 'ช่างยนต์', level: 'ปวช.1' }
      };
      const fallbackGroups = {
        '672040101': { group_id: '672040101', group_name: 'ปวช.1 คอมพิวเตอร์ธุรกิจ 1' },
        '672040102': { group_id: '672040102', group_name: 'ปวช.1 คอมพิวเตอร์ธุรกิจ 2' },
        '672190101': { group_id: '672190101', group_name: 'ปวช.1 ช่างยนต์ 1' }
      };
      if (fallbackStudents[u]) student = fallbackStudents[u];
      else if (fallbackGroups[u]) studentGroup = fallbackGroups[u];
    }

    if (student || studentGroup) {
      const userCode = student ? student.student_code : studentGroup.group_id;
      const savedStudentPwd = localStorage.getItem(`edusched_pwd_${userCode}`);
      const last4 = userCode.slice(-4);
      const validPwd = savedStudentPwd
        ? (p === savedStudentPwd)
        : (p === userCode || p === last4 || p === '123456' || p === 'student123');

      if (!validPwd) {
        return {
          success: false,
          message: `รหัสผ่านไม่ถูกต้อง (รหัสเริ่มต้นของนักเรียนคือ "student123" หรือรหัสประจำตัว "${userCode}")`
        };
      }

      const studentUser = {
        role: 'student',
        id: userCode,
        student_code: student ? student.student_code : null,
        group_id: student ? student.group_id : studentGroup.group_id,
        username: userCode,
        name: student ? student.name : `กลุ่มเรียน ${studentGroup.group_name}`,
        badgeIcon: '<i class="fas fa-user-graduate"></i>',
        badgeClass: 'badge-student',
        title: student ? `นักศึกษา (${student.department || ''} · ${student.level || ''})` : `กลุ่มเรียน ${studentGroup.group_name}`,
        department: student ? student.department : '',
        level: student ? student.level : '',
        special_condition: student ? student.special_condition : 'ปกติ',
        loginAt: new Date().toISOString()
      };

      this.setUser(studentUser);
      return {
        success: true,
        message: `ยินดีต้อนรับ ${studentUser.name} (${studentUser.group_id})`,
        user: studentUser
      };
    }

    // ────────────────────────────────────────────────────────────
    // 4. ตรวจสอบบัญชีที่สมัครไว้ใน localStorage (กรณีออฟไลน์หรือยังไม่มีตาราง users)
    // ────────────────────────────────────────────────────────────
    try {
      const regUsers = JSON.parse(localStorage.getItem('edusched_registered_users') || '{}');
      const localReg = regUsers[u.toLowerCase()];
      if (localReg) {
        const savedPwd = localStorage.getItem(`edusched_pwd_${localReg.username}`) || localReg.password;
        if (p !== savedPwd) {
          return { success: false, message: 'รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบรหัสผ่านอีกครั้ง' };
        }
        const roleIcons = { admin: '<i class="fas fa-crown"></i>', teacher: '<i class="fas fa-chalkboard-user"></i>', student: '<i class="fas fa-user-graduate"></i>' };
        const regSession = {
          role: localReg.role,
          id: localReg.username,
          username: localReg.username,
          name: localReg.name,
          badgeIcon: roleIcons[localReg.role] || '<i class="fas fa-user"></i>',
          badgeClass: `badge-${localReg.role}`,
          title: localReg.role === 'teacher'
            ? `ครูผู้สอน (${localReg.username})`
            : `นักศึกษา (${localReg.group_id || ''})`,
          teacher_id: localReg.role === 'teacher' ? localReg.username : undefined,
          student_code: localReg.role === 'student' ? localReg.username : undefined,
          group_id: localReg.group_id || undefined,
          loginAt: new Date().toISOString()
        };
        this.setUser(regSession);
        return {
          success: true,
          message: `เข้าสู่ระบบสำเร็จ ยินดีต้อนรับ ${regSession.name}`,
          user: regSession
        };
      }
    } catch (e) { /* ignore */ }

    return {
      success: false,
      message: `ไม่พบข้อมูลบัญชีผู้ใช้หรือรหัสประจำตัว "${u}" ในระบบ กรุณาตรวจสอบหรือสมัครสมาชิกใหม่`
    };
  },

  /**
   * สมัครสมาชิกใหม่และบันทึกลงฐานข้อมูล Supabase จริง
   * @param {object} payload - { role: 'teacher'|'student', username, name, password, group_id?, department?, level? }
   * @returns {Promise<{success: boolean, message: string, user?: object}>}
   */
  async register({ role, username, name, password, group_id, department, level }) {
    const u = String(username || '').trim();
    const fullName = String(name || '').trim();
    const p = String(password || '').trim();
    const userRole = role === 'teacher' ? 'teacher' : 'student';

    if (!u || !fullName || !p) {
      return { success: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน' };
    }
    if (u.toLowerCase() === 'admin') {
      return { success: false, message: 'ไม่สามารถสมัครใช้ชื่อผู้ใช้ "admin" ได้' };
    }
    if (p.length < 4) {
      return { success: false, message: 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร' };
    }
    if (userRole === 'student' && !group_id) {
      return { success: false, message: 'กรุณาเลือกกลุ่มเรียนของนักศึกษา' };
    }

    const client = this.getDb();
    const normalizedId = userRole === 'teacher' ? u.toUpperCase() : u;

    if (client) {
      // 1. ตรวจสอบและบันทึกในตาราง users (ถ้ามีตาราง users ใน Supabase)
      try {
        const { data: existingUsers, error: checkErr } = await client
          .from('users')
          .select('id, username')
          .ilike('username', normalizedId)
          .limit(1);

        if (!checkErr) {
          if (existingUsers && existingUsers.length > 0) {
            return { success: false, message: `รหัสประจำตัว/ชื่อผู้ใช้ "${normalizedId}" มีบัญชีอยู่ในระบบแล้ว กรุณาเข้าสู่ระบบ` };
          }
          await client.from('users').insert([{
            username: normalizedId,
            password: p,
            name: fullName,
            role: userRole,
            ref_id: normalizedId,
            email: `${normalizedId.toLowerCase()}@edusched.ac.th`
          }]);
        }
      } catch (err) {
        console.warn('Users table register check:', err);
      }

      // 2. บันทึกหรือซิงค์ข้อมูลลงตาราง teachers หรือ students จริงใน Supabase
      try {
        if (userRole === 'teacher') {
          const { data: existingT } = await client
            .from('teachers')
            .select('teacher_id')
            .ilike('teacher_id', normalizedId)
            .limit(1);

          if (!existingT || existingT.length === 0) {
            const { error: tInsertErr } = await client.from('teachers').insert([{
              teacher_id: normalizedId,
              teacher_name: fullName,
              role: 'ครูผู้สอน',
              max_hours: 20,
              unavailable_time: '[]'
            }]);
            if (tInsertErr) {
              return { success: false, message: `ไม่สามารถบันทึกข้อมูลครูลงฐานข้อมูลได้: ${tInsertErr.message}` };
            }
          }
        } else {
          const { data: existingS } = await client
            .from('students')
            .select('student_code')
            .eq('student_code', normalizedId)
            .limit(1);

          if (!existingS || existingS.length === 0) {
            const { error: sInsertErr } = await client.from('students').insert([{
              student_code: normalizedId,
              name: fullName,
              group_id: group_id,
              department: department || 'เทคโนโลยีสารสนเทศ',
              level: level || 'ปวช.1',
              special_condition: 'ปกติ'
            }]);
            if (sInsertErr) {
              return { success: false, message: `ไม่สามารถบันทึกข้อมูลนักศึกษาลงฐานข้อมูลได้: ${sInsertErr.message}` };
            }
          }
        }
      } catch (err) {
        console.error('Supabase register profile error:', err);
      }
    }

    // 3. บันทึกรหัสผ่านและบัญชีใน localStorage เพื่อใช้ยืนยันตัวตน
    localStorage.setItem(`edusched_pwd_${normalizedId}`, p);
    try {
      const regUsers = JSON.parse(localStorage.getItem('edusched_registered_users') || '{}');
      regUsers[normalizedId.toLowerCase()] = {
        username: normalizedId,
        password: p,
        name: fullName,
        role: userRole,
        group_id: group_id || null,
        department: department || '',
        level: level || ''
      };
      localStorage.setItem('edusched_registered_users', JSON.stringify(regUsers));
    } catch (e) { /* ignore */ }

    // 4. เข้าสู่ระบบให้อัตโนมัติหลังสมัครสำเร็จ
    return await this.login(normalizedId, p, userRole);
  },

  /**
   * ออกจากระบบจริง
   */
  logout() {
    this.closeUserMenu();
    localStorage.removeItem('edusched_user');
    sessionStorage.removeItem('edusched_user');

    if (typeof showToast === 'function') {
      showToast('info', 'ออกจากระบบแล้ว', 'กำลังกลับสู่หน้าเข้าสู่ระบบ...');
    }

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 350);
  },

  /**
   * บังคับใช้สิทธิ์ตามบทบาทจริง
   */
  applyPermissions(user) {
    const u = (user !== undefined) ? user : this.getUser();
    const currentFile = typeof getNormalizedCurrentPage === 'function'
      ? getNormalizedCurrentPage()
      : ((window.location.pathname || '').split('/').pop() || 'index.html');

    // หากยังไม่ได้เข้าสู่ระบบ และไม่ได้อยู่ในหน้า login.html ให้พาไปยังหน้า login.html ทันที
    if (!u) {
      if (currentFile !== 'login.html') {
        window.location.replace('login.html');
        return;
      }
      return;
    }

    document.body.classList.remove('role-admin', 'role-teacher', 'role-student');
    document.body.classList.add(`role-${u.role}`);

    const isAdmin = (u.role === 'admin');

    // หากเป็นครูหรือนักเรียนที่พยายามเปิดหน้าอื่นที่ไม่ใช่ตารางสอน ให้พากลับไปหน้าตารางของตนเองทันที
    if (!isAdmin && currentFile !== 'schedule.html' && currentFile !== 'login.html') {
      window.location.replace('schedule.html');
      return;
    }

    // ปรับเปลี่ยนชื่อเมนูและไอคอนในแถบด้านข้าง (Sidebar) ให้ตรงตามบทบาทจริง
    const schedLink = document.querySelector('.sidebar-nav a[href="schedule.html"]');
    if (schedLink) {
      if (u.role === 'teacher') {
        schedLink.innerHTML = `<span class="nav-icon"><i class="fas fa-chalkboard-user" style="color:#60a5fa;font-size:16px;"></i></span>ตารางสอนของฉัน`;
      } else if (u.role === 'student') {
        schedLink.innerHTML = `<span class="nav-icon"><i class="fas fa-user-graduate" style="color:#34d399;font-size:16px;"></i></span>ตารางเรียนของฉัน`;
      } else {
        schedLink.innerHTML = `<span class="nav-icon"><img src="assets/icons/schedule.svg" alt="" class="nav-svg-icon"></span>ตารางสอน`;
      }
    }

    // ปรับหัวเรื่องในหน้าตารางสอน (schedule.html)
    const pageTitle = document.querySelector('.sched-title');
    const pageSub = document.querySelector('.sched-subtitle');
    const backBtn = document.querySelector('.sched-header-section .back-btn, .sched-back-btn');
    if (pageTitle && pageSub) {
      if (u.role === 'teacher') {
        pageTitle.textContent = 'ตารางสอนของฉัน';
        pageSub.textContent = `ตารางสอนประจำสัปดาห์ของ ${u.name} (รหัส: ${u.teacher_id || u.id})`;
        if (backBtn) backBtn.style.display = 'none';
      } else if (u.role === 'student') {
        pageTitle.textContent = 'ตารางเรียนของฉัน';
        pageSub.textContent = `ตารางเรียนประจำสัปดาห์ของ ${u.name} (กลุ่มเรียน: ${u.group_id})`;
        if (backBtn) backBtn.style.display = 'none';
      } else {
        pageTitle.textContent = 'จัดการตารางสอน';
        pageSub.textContent = 'จัดการตารางเรียนและตารางสอนทั้งหมด';
        if (backBtn) backBtn.style.display = 'flex';
      }
    }

    // แถบแจ้งเตือนสถานะสำหรับ ครู / นักเรียน
    const existingBanner = document.getElementById('roleNotificationBanner');
    if (existingBanner) existingBanner.remove();

    const mainContent = document.querySelector('.page-content');
    if (mainContent && !isAdmin) {
      const banner = document.createElement('div');
      banner.id = 'roleNotificationBanner';
      banner.className = `role-banner ${u.role === 'student' ? 'role-banner-student' : 'role-banner-teacher'}`;
      if (u.role === 'student') {
        banner.innerHTML = `
          <i class="fas fa-user-graduate" style="font-size:16px;"></i>
          <div style="flex:1;">
            <strong>เข้าสู่ระบบแล้ว:</strong> ${u.name} · กลุ่มเรียน <strong>${u.group_id}</strong> (โหมดดูตารางเรียน Read-Only)
          </div>
        `;
      } else if (u.role === 'teacher') {
        banner.innerHTML = `
          <i class="fas fa-chalkboard-user" style="font-size:16px;"></i>
          <div style="flex:1;">
            <strong>เข้าสู่ระบบแล้ว:</strong> ${u.name} · รหัสอาจารย์ <strong>${u.teacher_id}</strong> (โหมดดูตารางสอน Read-Only)
          </div>
        `;
      }
      mainContent.insertBefore(banner, mainContent.firstChild);
    }
  },

  /**
   * ติดตั้ง Widget มุมบนขวา (Toggle Theme & Profile Menu ใช้งานจริง)
   */
  mountHeaderWidgets() {
    const topHeader = document.querySelector('.top-header');
    if (!topHeader) return;

    let actionsWrap = topHeader.querySelector('.header-right-actions');
    if (!actionsWrap) {
      actionsWrap = document.createElement('div');
      actionsWrap.className = 'header-right-actions';
      topHeader.appendChild(actionsWrap);
    }

    const currentTheme = THEME.getTheme();
    const currentUser = this.getUser();

    // หากยังไม่เข้าสู่ระบบในหน้าที่มี Header
    if (!currentUser) {
      actionsWrap.innerHTML = `
        <button class="theme-toggle-btn" id="themeToggleBtn" onclick="THEME.toggleTheme()" title="สลับโหมดสว่าง/มืด">
          ${currentTheme === 'light' ? '<i class="fas fa-moon" style="color:#6366f1;"></i>' : '<i class="fas fa-sun" style="color:#f59e0b;"></i>'}
        </button>
        <a href="login.html" class="btn btn-sm btn-primary" style="padding:6px 14px;border-radius:10px;font-weight:700;display:inline-flex;align-items:center;gap:6px;">
          <i class="fas fa-right-to-bracket"></i> เข้าสู่ระบบ
        </a>
      `;
      return;
    }

    const loginTimeStr = currentUser.loginAt 
      ? new Date(currentUser.loginAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
      : 'วันนี้';

    actionsWrap.innerHTML = `
      <!-- Theme Toggle Button -->
      <button class="theme-toggle-btn" id="themeToggleBtn" onclick="THEME.toggleTheme()" title="${currentTheme === 'light' ? 'สลับเป็นโหมดมืด (Dark Mode)' : 'สลับเป็นโหมดสว่าง (Light Mode)'}">
        ${currentTheme === 'light' ? '<i class="fas fa-moon" style="color:#6366f1;"></i>' : '<i class="fas fa-sun" style="color:#f59e0b;"></i>'}
      </button>

      <!-- User Profile Dropdown ใช้งานจริง -->
      <div class="user-profile-widget" id="userProfileWidget">
        <button type="button" class="user-profile-btn" id="userProfileBtn" onclick="AUTH.toggleUserMenu()">
          <span class="user-avatar-badge ${currentUser.badgeClass || 'badge-admin'}" id="headerUserBadge">
            ${currentUser.badgeIcon || '<i class="fas fa-crown"></i>'}
          </span>
          <div class="user-info-text">
            <span class="user-info-name" id="headerUserName">${currentUser.name}</span>
            <span class="user-info-role" id="headerRoleTag">${(currentUser.role || 'admin').toUpperCase()}</span>
          </div>
          <i class="fas fa-chevron-down" style="font-size:10px;margin-left:2px;opacity:0.6;"></i>
        </button>

        <!-- Dropdown Popover สำหรับผู้ใช้งานจริง -->
        <div class="user-menu-popover hidden" id="userMenuPopover">
          <div class="user-menu-header">
            <span class="user-avatar-badge ${currentUser.badgeClass || 'badge-admin'}" style="width:40px;height:40px;font-size:20px;">
              ${currentUser.badgeIcon || '<i class="fas fa-crown"></i>'}
            </span>
            <div style="flex:1;overflow:hidden;">
              <div style="font-weight:700;font-size:13.5px;color:var(--text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${currentUser.name}
              </div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                ${currentUser.title || currentUser.role}
              </div>
            </div>
          </div>

          <!-- User Details Info -->
          <div style="padding:10px 14px;background:var(--bg-glass);border-radius:10px;margin:8px 0;display:flex;flex-direction:column;gap:6px;font-size:12px;">
            <div style="display:flex;justify-content:space-between;color:var(--text-secondary);">
              <span><i class="fas fa-id-badge" style="width:16px;color:var(--primary-light);"></i> รหัสประจำตัว:</span>
              <strong style="color:var(--text-primary);">${currentUser.id || currentUser.username}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;color:var(--text-secondary);">
              <span><i class="fas fa-clock" style="width:16px;color:#10b981;"></i> เข้าสู่ระบบเมื่อ:</span>
              <span style="color:var(--text-primary);">${loginTimeStr} น.</span>
            </div>
            <div style="display:flex;justify-content:space-between;color:var(--text-secondary);">
              <span><i class="fas fa-database" style="width:16px;color:#0284c7;"></i> สถานะข้อมูล:</span>
              <span style="color:#10b981;font-weight:600;"><i class="fas fa-circle-check"></i> เชื่อมต่อจริง</span>
            </div>
          </div>

          <!-- User Actions List -->
          <div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;">
            <button type="button" class="role-switch-btn" onclick="AUTH.openChangePasswordModal()" style="font-size:12.5px;padding:9px 12px;">
              <i class="fas fa-key" style="color:var(--primary-light);font-size:13px;width:18px;"></i>
              <span style="flex:1;">เปลี่ยนรหัสผ่านส่วนตัว</span>
            </button>

            <button type="button" class="role-switch-btn" onclick="AUTH.logout()" style="font-size:12.5px;padding:9px 12px;color:var(--danger);">
              <i class="fas fa-arrow-right-from-bracket" style="font-size:13px;width:18px;"></i>
              <span style="flex:1;">ออกจากระบบ</span>
            </button>
          </div>
        </div>
      </div>
    `;

    // ปิดเมนูเมื่อคลิกนอกพื้นที่
    document.addEventListener('click', (e) => {
      const widget = document.getElementById('userProfileWidget');
      const popover = document.getElementById('userMenuPopover');
      if (widget && popover && !widget.contains(e.target)) {
        popover.classList.add('hidden');
      }
    });

    this.applyPermissions(currentUser);
  },

  updateHeaderProfile(user) {
    this.mountHeaderWidgets();
  },

  toggleUserMenu() {
    const popover = document.getElementById('userMenuPopover');
    if (popover) popover.classList.toggle('hidden');
  },

  closeUserMenu() {
    const popover = document.getElementById('userMenuPopover');
    if (popover) popover.classList.add('hidden');
  },

  /**
   * Modal เปลี่ยนรหัสผ่านสำหรับผู้ใช้งานจริง
   */
  openChangePasswordModal() {
    this.closeUserMenu();
    let modal = document.getElementById('changePasswordModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'changePasswordModal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal" style="max-width: 420px; text-align: left;">
          <div class="modal-header">
            <div class="modal-title" style="display:flex;align-items:center;gap:8px;">
              <i class="fas fa-key" style="color:var(--primary-light);"></i>
              <span>เปลี่ยนรหัสผ่าน</span>
            </div>
            <button class="modal-close" onclick="document.getElementById('changePasswordModal').remove()"><i class="fas fa-xmark"></i></button>
          </div>

          <form id="changePasswordForm" onsubmit="AUTH.handleChangePasswordSubmit(event)" style="margin: 16px 0; display:flex; flex-direction:column; gap:12px;">
            <div>
              <label class="form-label" style="font-size:12.5px;">รหัสผ่านเดิม</label>
              <input type="password" class="form-input" id="oldPasswordInput" placeholder="กรอกรหัสผ่านปัจจุบัน" required />
            </div>
            <div>
              <label class="form-label" style="font-size:12.5px;">รหัสผ่านใหม่</label>
              <input type="password" class="form-input" id="newPasswordInput" placeholder="อย่างน้อย 4 ตัวอักษร" required minlength="4" />
            </div>
            <div>
              <label class="form-label" style="font-size:12.5px;">ยืนยันรหัสผ่านใหม่</label>
              <input type="password" class="form-input" id="confirmPasswordInput" placeholder="กรอกรหัสผ่านใหม่อีกครั้ง" required minlength="4" />
            </div>

            <div id="changePwdAlert" style="display:none;padding:8px 12px;border-radius:8px;font-size:12px;"></div>

            <div style="display:flex;gap:10px;margin-top:8px;justify-content:flex-end;">
              <button type="button" class="btn btn-ghost" onclick="document.getElementById('changePasswordModal').remove()">ยกเลิก</button>
              <button type="submit" class="btn btn-primary" style="padding:8px 18px;font-weight:700;">บันทึกรหัสผ่านใหม่</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);
    }
  },

  async handleChangePasswordSubmit(e) {
    e.preventDefault();
    const oldP = document.getElementById('oldPasswordInput')?.value;
    const newP = document.getElementById('newPasswordInput')?.value;
    const confP = document.getElementById('confirmPasswordInput')?.value;
    const alertBox = document.getElementById('changePwdAlert');

    if (newP !== confP) {
      if (alertBox) {
        alertBox.style.display = 'block';
        alertBox.style.background = '#fef2f2';
        alertBox.style.color = '#dc2626';
        alertBox.textContent = 'รหัสผ่านใหม่และการยืนยันไม่ตรงกัน';
      }
      return;
    }

    const u = this.getUser();
    if (!u) return;

    // อัปเดตรหัสผ่านในตาราง users ใน Supabase ด้วย (หากมีตาราง users)
    const client = this.getDb();
    if (client) {
      try {
        await client
          .from('users')
          .update({ password: newP })
          .ilike('username', u.username || u.id);
      } catch (err) {
        console.warn('Supabase password update fallback:', err);
      }
    }

    // บันทึกรหัสผ่านใหม่ลง localStorage
    if (u.role === 'admin') {
      localStorage.setItem('edusched_admin_pwd', newP);
    } else {
      localStorage.setItem(`edusched_pwd_${u.id}`, newP);
    }

    const modal = document.getElementById('changePasswordModal');
    if (modal) modal.remove();

    if (typeof showToast === 'function') {
      showToast('success', 'เปลี่ยนรหัสผ่านสำเร็จ', 'ท่านสามารถใช้รหัสผ่านใหม่ในการเข้าสู่ระบบครั้งถัดไป');
    }
  },

  /**
   * Helper ตรวจสอบและเตรียม modal สำหรับการเข้าสู่ระบบ
   */
  mountLoginModal() {
    // ป้องกัน error หากมีการเรียกใช้งานจากหน้าต่างๆ
    return true;
  }
};

window.AUTH = AUTH;

// ── Lordicon Animated Icons Upgrade (Crisp system-regular/solid) ──
const LORDICON_UI = {
  MAP: {
    'dashboard.svg': 'https://cdn.lordicon.com/wmwqvixz.json',
    'schedule.svg': 'https://cdn.lordicon.com/abfverha.json',
    'room.svg': 'https://cdn.lordicon.com/jnikqyih.json',
    'group.svg': 'https://cdn.lordicon.com/fdxqrdfe.json',
    'student.svg': 'https://cdn.lordicon.com/kthelypq.json',
    'teacher.svg': 'https://cdn.lordicon.com/hrjifpbq.json',
    'subject.svg': 'https://cdn.lordicon.com/depeqmsz.json',
    'teaching-load.svg': 'https://cdn.lordicon.com/lyrrgrsl.json',
    'registration.svg': 'https://cdn.lordicon.com/oqdmuxru.json',
    'help.svg': 'https://cdn.lordicon.com/axteoudt.json'
  },
  FA_MAP: {
    'fa-bolt': 'https://cdn.lordicon.com/lupuorrc.json',
    'fa-wand-magic-sparkles': 'https://cdn.lordicon.com/lupuorrc.json',
    'fa-chart-pie': 'https://cdn.lordicon.com/vduvxizq.json',
    'fa-chart-column': 'https://cdn.lordicon.com/vduvxizq.json',
    'fa-calendar-days': 'https://cdn.lordicon.com/abfverha.json',
    'fa-calendar-check': 'https://cdn.lordicon.com/abfverha.json',
    'fa-magnifying-glass': 'https://cdn.lordicon.com/kkvxgpti.json',
    'fa-trash': 'https://cdn.lordicon.com/wpyrrmcq.json',
    'fa-trash-can': 'https://cdn.lordicon.com/wpyrrmcq.json',
    'fa-plus': 'https://cdn.lordicon.com/oqdmuxru.json',
    'fa-floppy-disk': 'https://cdn.lordicon.com/oqdmuxru.json',
    'fa-circle-check': 'https://cdn.lordicon.com/oqdmuxru.json',
    'fa-clipboard-list': 'https://cdn.lordicon.com/lyrrgrsl.json',
    'fa-print': 'https://cdn.lordicon.com/lyrrgrsl.json',
    'fa-file-excel': 'https://cdn.lordicon.com/lyrrgrsl.json',
    'fa-user-graduate': 'https://cdn.lordicon.com/kthelypq.json',
    'fa-chalkboard-user': 'https://cdn.lordicon.com/hrjifpbq.json',
    'fa-users': 'https://cdn.lordicon.com/fdxqrdfe.json',
    'fa-book-open': 'https://cdn.lordicon.com/depeqmsz.json',
    'fa-circle-question': 'https://cdn.lordicon.com/axteoudt.json',
    'fa-lightbulb': 'https://cdn.lordicon.com/jnzhohhs.json',
    'fa-triangle-exclamation': 'https://cdn.lordicon.com/tdrtiskw.json'
  },
  loadScript() {
    if (document.querySelector('script[src*="lordicon.com/lordicon.js"]')) return;
    const s = document.createElement('script');
    s.src = 'https://cdn.lordicon.com/lordicon.js';
    s.async = true;
    document.head.appendChild(s);
  },
  getNavColors(isActive) {
    const isLight = (window.THEME && window.THEME.getTheme() === 'light');
    if (isLight) return isActive ? 'primary:#0b3d7a,secondary:#1366cb' : 'primary:#1e293b,secondary:#1366cb';
    return isActive ? 'primary:#ffffff,secondary:#38bdf8' : 'primary:#e2e8f0,secondary:#60a5fa';
  },
  getInlineColors(el) {
    const isLight = (window.THEME && window.THEME.getTheme() === 'light');
    if (el.closest('.btn-primary, .btn-success, .btn-danger, .btn-warning, .stat-card, .quick-action-btn, .welcome-banner, .auth-mode-btn.active')) return 'primary:#ffffff,secondary:#bae6fd';
    return isLight ? 'primary:#0b3d7a,secondary:#1366cb' : 'primary:#e2e8f0,secondary:#38bdf8';
  },
  upgradeIcons(root = document) {
    if (!root || !root.querySelectorAll) return;
    const logoImgs = root.querySelectorAll('img.logo-svg');
    const navImgs = root.querySelectorAll('img.nav-svg-icon');
    const statImgs = root.querySelectorAll('img.stat-svg-icon');
    const qaImgs = root.querySelectorAll('img.qa-svg');
    const faIcons = root.querySelectorAll('.btn > i[class*="fa-"], .card > div > i[class*="fa-"], .sched-filter-label > i[class*="fa-"], .page-title > i[class*="fa-"]');
    if (!logoImgs.length && !navImgs.length && !statImgs.length && !qaImgs.length && !faIcons.length) return;
    this.loadScript();
    const resolveUrl = (src) => { if (!src) return null; return this.MAP[src.split('/').pop().split('?')[0]] || null; };
    logoImgs.forEach(img => {
      const li = document.createElement('lord-icon');
      li.setAttribute('src', 'https://cdn.lordicon.com/abfverha.json');
      li.setAttribute('trigger', 'hover'); li.setAttribute('target', '.sidebar-logo'); li.setAttribute('stroke', 'bold');
      li.setAttribute('colors', 'primary:#ffffff,secondary:#ffffff');
      li.className = 'logo-svg logo-lordicon';
      li.style.cssText = 'width:24px;height:24px;display:block;position:relative;z-index:1;';
      img.replaceWith(li);
    });
    navImgs.forEach(img => {
      const url = resolveUrl(img.getAttribute('src')); if (!url) return;
      const isActive = !!img.closest('.nav-item')?.classList.contains('active');
      const li = document.createElement('lord-icon');
      li.setAttribute('src', url); li.setAttribute('trigger', 'hover'); li.setAttribute('target', '.nav-item');
      li.setAttribute('stroke', 'bold'); li.setAttribute('colors', this.getNavColors(isActive));
      li.className = 'nav-svg-icon nav-lordicon';
      li.style.cssText = 'width:20px;height:20px;display:block;flex-shrink:0;';
      img.replaceWith(li);
    });
    statImgs.forEach(img => {
      const url = resolveUrl(img.getAttribute('src')); if (!url) return;
      const li = document.createElement('lord-icon');
      li.setAttribute('src', url); li.setAttribute('trigger', 'hover'); li.setAttribute('target', '.stat-card');
      li.setAttribute('stroke', 'bold'); li.setAttribute('colors', 'primary:#ffffff,secondary:#e0f2fe');
      li.className = 'stat-svg-icon stat-lordicon';
      li.style.cssText = 'width:64px;height:64px;display:block;';
      img.replaceWith(li);
    });
    qaImgs.forEach(img => {
      const url = resolveUrl(img.getAttribute('src')); if (!url) return;
      const li = document.createElement('lord-icon');
      li.setAttribute('src', url); li.setAttribute('trigger', 'hover'); li.setAttribute('target', '.quick-action-btn');
      li.setAttribute('stroke', 'bold'); li.setAttribute('colors', 'primary:#ffffff,secondary:#e0f2fe');
      li.className = 'qa-svg qa-lordicon';
      li.style.cssText = 'width:20px;height:20px;display:block;flex-shrink:0;';
      img.replaceWith(li);
    });
    const inlineToReplace = [];
    faIcons.forEach(icon => {
      if (icon.closest('#officialPrintDoc, .print-doc-header, .input-wrap, .table-search, .select-wrapper, .theme-toggle-btn, .data-table')) return;
      if (icon.classList.contains('fa-spin') || icon.classList.contains('fa-chevron-down') || icon.classList.contains('fa-times')) return;
      let matchedUrl = null;
      for (const cls of icon.classList) { if (this.FA_MAP[cls]) { matchedUrl = this.FA_MAP[cls]; break; } }
      if (!matchedUrl) return;
      inlineToReplace.push({ icon, matchedUrl });
    });
    // Batch style reads before DOM writes to prevent forced reflow
    const prepared = inlineToReplace.map(({ icon, matchedUrl }) => ({
      icon,
      matchedUrl,
      px: Math.max(15, Math.min(24, Math.round(parseFloat(window.getComputedStyle(icon).fontSize) || 14)))
    }));
    prepared.forEach(({ icon, matchedUrl, px }) => {
      const li = document.createElement('lord-icon');
      li.setAttribute('src', matchedUrl); li.setAttribute('trigger', 'hover');
      const hp = icon.closest('button, a, .card');
      if (hp) li.setAttribute('target', hp.tagName === 'BUTTON' ? 'button' : (hp.tagName === 'A' ? 'a' : '.card'));
      li.setAttribute('colors', this.getInlineColors(icon));
      li.className = 'inline-lordicon';
      li.style.cssText = `width:${px}px;height:${px}px;display:inline-block;vertical-align:middle;flex-shrink:0;`;
      if (icon.style.marginRight) li.style.marginRight = icon.style.marginRight;
      if (icon.style.marginLeft) li.style.marginLeft = icon.style.marginLeft;
      icon.replaceWith(li);
    });
  },
  observeDynamic() {
    if (this._observed || !('MutationObserver' in window)) return;
    this._observed = true; let timer = null; const pendingRoots = new Set();
    new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (!m.addedNodes.length) continue;
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          const tag = node.tagName;
          if (tag === 'LORD-ICON' || tag === 'SPAN' && node.classList.contains('ui-ripple')) continue;
          if (node.closest && node.closest('.toast-container, .page-transition-overlay, #officialPrintDoc')) continue;
          pendingRoots.add(node);
        }
      }
      if (!pendingRoots.size) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const roots = Array.from(pendingRoots);
        pendingRoots.clear();
        roots.forEach(r => { if (r.isConnected) this.upgradeIcons(r); });
      }, 200);
    }).observe(document.body, { childList: true, subtree: true });
  },
  syncColors() {
    document.querySelectorAll('lord-icon.nav-lordicon').forEach(li => li.setAttribute('colors', this.getNavColors(!!li.closest('.nav-item')?.classList.contains('active'))));
    document.querySelectorAll('lord-icon.inline-lordicon').forEach(li => li.setAttribute('colors', this.getInlineColors(li)));
  }
};
window.LORDICON_UI = LORDICON_UI;

// ── Skeleton Loading Helper (Partial Content + 600ms Min Delay) ──
const SKELETON_UI = {
  async minDelay(promise, ms = 600) { const [res] = await Promise.all([promise, new Promise(r => setTimeout(r, ms))]); return res; },
  mediaRowHtml() { return '<div class="skeleton-media-row"><div class="skeleton-thumb"></div><div class="skeleton-lines"><div class="skeleton-line lg" style="height:11px;"></div><div class="skeleton-line sm" style="height:9px;"></div></div></div>'; },
  renderListSkeleton(id, rows = 4) { const el = document.getElementById(id); if (el) el.innerHTML = '<div class="skeleton-media-list">' + Array.from({ length: rows }, () => this.mediaRowHtml()).join('') + '</div>'; },
  renderTableSkeleton(id, cols = 6, rows = 4) { const tb = document.getElementById(id); if (tb) tb.innerHTML = Array.from({ length: rows }, () => '<tr><td colspan="' + cols + '" class="skeleton-table-cell">' + this.mediaRowHtml() + '</td></tr>').join(''); }
};
window.SKELETON_UI = SKELETON_UI;

// ── Page Transition Loading Screen (Crisp Open Book Lordicon, 950ms) ──
const PAGE_TRANSITION = {
  _el: null, _navigating: false,
  getIconColors() { return (window.THEME && window.THEME.getTheme() === 'light') ? 'primary:#0b3d7a,secondary:#1366cb' : 'primary:#ffffff,secondary:#38bdf8'; },
  ensure() {
    if (this._el && document.body.contains(this._el)) return this._el;
    const el = document.createElement('div');
    el.id = 'pageTransitionOverlay'; el.className = 'page-transition-overlay';
    el.innerHTML = '<div class="page-transition-loader"><div class="page-transition-icon-wrap"><lord-icon id="pageTransitionLordicon" src="https://cdn.lordicon.com/zyzoecaw.json" trigger="loop" stroke="bold" colors="' + this.getIconColors() + '" style="width:88px;height:88px;display:block;"></lord-icon></div><div class="page-transition-sub" id="pageTransitionSub">กำลังเตรียมหน้าเว็บ...</div></div>';
    document.body.appendChild(el); this._el = el; return el;
  },
  show(label = '') {
    const el = this.ensure();
    const icon = el.querySelector('#pageTransitionLordicon'); if (icon) icon.setAttribute('colors', this.getIconColors());
    const sub = el.querySelector('#pageTransitionSub'); if (sub) sub.textContent = label ? 'กำลังเปิดหน้า ' + label + '...' : 'กำลังเตรียมหน้าเว็บ...';
    el.classList.add('is-active');
  },
  hide() { this._navigating = false; if (this._el) this._el.classList.remove('is-active'); },
  init() {
    this.ensure();
    window.addEventListener('pageshow', () => this.hide());
    window.addEventListener('beforeunload', () => { if (!this._navigating) this.show(); });
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest('a[href]'); if (!link || link.hasAttribute('download')) return;
      const t = (link.getAttribute('target') || '').toLowerCase(); if (t && t !== '_self') return;
      const raw = link.getAttribute('href') || '';
      if (!raw || raw.startsWith('#') || raw.startsWith('javascript:') || raw.startsWith('mailto:') || raw.startsWith('tel:')) return;
      let dest; try { dest = new URL(link.href, window.location.href); } catch { return; }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;
      e.preventDefault(); if (this._navigating) return; this._navigating = true;
      this.show((link.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 36));
      setTimeout(() => { window.location.href = dest.href; }, 120);
    });
  }
};
window.PAGE_TRANSITION = PAGE_TRANSITION;

// ── Interactive Micro-Interactions ──
const INTERACTIVE_UI = {
  init() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('.btn-primary, .quick-action-btn, .stat-card, .auth-mode-btn');
      if (!target || target.disabled) return;
      const rect = target.getBoundingClientRect(), ripple = document.createElement('span');
      ripple.className = 'ui-ripple';
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      target.appendChild(ripple); setTimeout(() => ripple.remove(), 600);
    });
    const header = document.querySelector('.top-header');
    if (header) window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 8), { passive: true });
    document.querySelectorAll('.stat-card, .quick-action-btn').forEach((el, idx) => { el.style.animationDelay = Math.min(idx * 45, 360) + 'ms'; el.classList.add('ui-stagger-in'); });
  }
};

// ── Supabase Realtime Auto-Sync (Cross-Device Zero-Refresh Live Updates) ──
const REALTIME_SYNC = {
  _channel: null,
  _broadcastChannel: null,
  _localBus: null,
  _hookedDb: false,
  _timer: null,
  _refreshing: false,
  _pending: false,
  _statusEl: null,
  _lastSyncAt: 0,
  _pollTimer: null,
  _wsOnline: false,
  _pageConfig() {
    const page = (typeof getNormalizedCurrentPage === 'function') ? getNormalizedCurrentPage() : 'index.html';
    const T = window.TABLES || {
      ROOMS: 'rooms', GROUPS: 'student_groups', TEACHERS: 'teachers',
      SUBJECTS: 'subjects', SCHEDULES: 'schedules', TEACHING_LOADS: 'teaching_loads',
      REGISTRATIONS: 'registrations', STUDENTS: 'students', AI_POLICIES: 'ai_policies'
    };
    const map = {
      'index.html': {
        tables: [T.ROOMS, T.GROUPS, T.TEACHERS, T.SUBJECTS, T.SCHEDULES, T.TEACHING_LOADS, T.REGISTRATIONS, T.STUDENTS],
        reload: () => (typeof DASH !== 'undefined' && DASH.loadStats) ? DASH.loadStats() : null
      },
      'schedule.html': {
        tables: [T.SCHEDULES, T.ROOMS, T.GROUPS, T.TEACHERS, T.SUBJECTS, T.TEACHING_LOADS, T.REGISTRATIONS, T.STUDENTS, T.AI_POLICIES],
        reload: async () => {
          if (typeof SCHED !== 'undefined' && SCHED.loadAllData) {
            await SCHED.loadAllData();
            if (typeof SCHED.refreshUI === 'function') SCHED.refreshUI();
          }
        }
      },
      'rooms.html': {
        tables: [T.ROOMS],
        reload: () => (typeof ROOMS !== 'undefined' && ROOMS.loadAll) ? ROOMS.loadAll() : null
      },
      'groups.html': {
        tables: [T.GROUPS, T.TEACHERS],
        reload: async () => {
          if (typeof GROUPS !== 'undefined') {
            if (GROUPS.loadAll) await GROUPS.loadAll();
            if (GROUPS.loadAdvisors) await GROUPS.loadAdvisors();
          }
        }
      },
      'students.html': {
        tables: [T.STUDENTS, T.GROUPS],
        reload: () => (typeof STUDENTS !== 'undefined' && STUDENTS.init) ? STUDENTS.init() : null
      },
      'teachers.html': {
        tables: [T.TEACHERS],
        reload: () => (typeof TEACHERS !== 'undefined' && TEACHERS.loadAll) ? TEACHERS.loadAll() : null
      },
      'subjects.html': {
        tables: [T.SUBJECTS],
        reload: () => (typeof SUBJECTS !== 'undefined' && SUBJECTS.loadAll) ? SUBJECTS.loadAll() : null
      },
      'teaching-load.html': {
        tables: [T.TEACHING_LOADS, T.TEACHERS, T.SUBJECTS],
        reload: () => (typeof TL !== 'undefined' && TL.loadAll) ? TL.loadAll() : null
      },
      'registration.html': {
        tables: [T.REGISTRATIONS, T.SUBJECTS, T.GROUPS],
        reload: () => (typeof REG !== 'undefined' && REG.loadAll) ? REG.loadAll() : null
      }
    };
    return map[page] || null;
  },
  isUserBusy() {
    const active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) {
      if (active.id !== 'sched-view-type' && active.id !== 'sched-target-id') return true;
    }
    const openModal = document.querySelector('.modal-overlay:not(.hidden)');
    if (openModal && openModal.id !== 'officialPrintModal' && openModal.id !== 'auditModal') return true;
    return false;
  },
  mountBadge() {
    const header = document.querySelector('.top-header');
    if (!header || document.getElementById('realtimeLiveBadge')) return;
    const badge = document.createElement('button');
    badge.type = 'button';
    badge.id = 'realtimeLiveBadge';
    badge.className = 'realtime-live-badge is-connecting';
    badge.title = 'กำลังเชื่อมต่ออัปเดตเรียลไทม์ข้ามเครื่อง (คลิกเพื่อรีเฟรชข้อมูล)';
    badge.innerHTML = '<span class="rt-dot"></span><span class="rt-label">Sync...</span>';
    badge.addEventListener('click', () => this.triggerReload(true));
    const anchor = header.querySelector('.theme-toggle-btn') || header.querySelector('.auth-header-btn');
    if (anchor) header.insertBefore(badge, anchor);
    else header.appendChild(badge);
    this._statusEl = badge;
  },
  setStatus(state) {
    const el = this._statusEl || document.getElementById('realtimeLiveBadge');
    if (!el) return;
    el.classList.remove('is-live', 'is-connecting', 'is-offline', 'is-syncing');
    el.classList.add(`is-${state}`);
    const label = el.querySelector('.rt-label');
    if (!label) return;
    if (state === 'live') { label.textContent = 'Live'; el.title = 'ซิงค์ข้อมูลเรียลไทม์ข้ามเครื่องทำงานอยู่ (คลิกเพื่อซิงค์ทันที)'; }
    else if (state === 'syncing') { label.textContent = 'อัปเดต...'; el.title = 'กำลังดึงข้อมูลล่าสุด...'; }
    else if (state === 'offline') { label.textContent = 'Offline'; el.title = 'ขาดการเชื่อมต่อเรียลไทม์ (คลิกเพื่อรีเฟรชข้อมูล)'; }
    else { label.textContent = 'Sync...'; el.title = 'กำลังเชื่อมต่ออัปเดตเรียลไทม์ข้ามเครื่อง...'; }
  },
  scheduleReload(table) {
    const cfg = this._pageConfig();
    if (table && cfg && !cfg.tables.includes(table)) return;
    if (document.hidden) { this._pending = true; return; }
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.triggerReload(false), 450);
  },
  broadcastChange(table) {
    const payload = { table: table || '*', at: Date.now() };
    // Instant cross-tab sync within the same browser
    if (this._localBus) {
      try { this._localBus.postMessage(payload); } catch (_) {}
    }
    // Instant cross-device sync via Supabase Realtime Broadcast (works without DB publication SQL)
    if (this._broadcastChannel) {
      try {
        this._broadcastChannel.send({ type: 'broadcast', event: 'data_changed', payload });
      } catch (_) {}
    }
  },
  hookSupabaseMutations() {
    if (this._hookedDb || !window.db || typeof window.db.from !== 'function') return;
    this._hookedDb = true;
    const origFrom = window.db.from.bind(window.db);
    const MUTATION_METHODS = ['insert', 'update', 'upsert', 'delete'];
    const wrapBuilder = (builder, table) => {
      if (!builder || typeof builder.then !== 'function') return builder;
      const origThen = builder.then.bind(builder);
      builder.then = (onFulfilled, onRejected) => {
        return origThen((res) => {
          if (!res || !res.error) REALTIME_SYNC.broadcastChange(table);
          return typeof onFulfilled === 'function' ? onFulfilled(res) : res;
        }, onRejected);
      };
      return builder;
    };
    window.db.from = (table) => {
      const q = origFrom(table);
      MUTATION_METHODS.forEach((m) => {
        if (q && typeof q[m] === 'function') {
          const origFn = q[m].bind(q);
          q[m] = (...args) => wrapBuilder(origFn(...args), table);
        }
      });
      return q;
    };
  },
  async triggerReload(force = false) {
    const cfg = this._pageConfig();
    if (!cfg || !cfg.reload) return;
    if (!force && this.isUserBusy()) { this._pending = true; return; }
    if (this._refreshing) { this._pending = true; return; }
    if (!force && Date.now() - this._lastSyncAt < 1000) {
      this._pending = true;
      clearTimeout(this._timer);
      this._timer = setTimeout(() => this.triggerReload(false), 1000);
      return;
    }
    this._refreshing = true;
    this._pending = false;
    this.setStatus('syncing');
    try {
      await cfg.reload();
      this._lastSyncAt = Date.now();
    } catch (err) {
      console.warn('Realtime reload warning:', err);
    } finally {
      this._refreshing = false;
      this.setStatus('live');
      if (this._pending && !document.hidden && !this.isUserBusy()) {
        this._pending = false;
        this.scheduleReload();
      }
    }
  },
  init() {
    if (!window.db || typeof window.db.channel !== 'function') return;
    this.hookSupabaseMutations();
    const cfg = this._pageConfig();
    if (!cfg || this._broadcastChannel) return;
    this.mountBadge();

    // 1. Same-browser multi-tab BroadcastChannel
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this._localBus = new BroadcastChannel('edusched_live_bus');
        this._localBus.onmessage = (e) => {
          this.scheduleReload(e?.data?.table);
        };
      } catch (_) {}
    }

    // 2. Cross-device Supabase Realtime Broadcast (works immediately with zero SQL setup)
    const bc = window.db.channel('edusched_live_broadcast', {
      config: { broadcast: { self: false } }
    });
    bc.on('broadcast', { event: 'data_changed' }, (msg) => {
      this.scheduleReload(msg?.payload?.table);
    });
    bc.subscribe((status) => {
      if (status === 'SUBSCRIBED') { this._wsOnline = true; this.setStatus('live'); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') { this._wsOnline = false; this.setStatus('live'); }
      else this.setStatus('connecting');
    });
    this._broadcastChannel = bc;

    // 2.5 Guaranteed cross-device signature polling fallback (works even if WebSocket is blocked or Replication is off)
    if (!this._pollTimer) {
      let pollTick = 0;
      this._pollTimer = setInterval(async () => {
        pollTick++;
        if (document.hidden || this.isUserBusy() || this._refreshing) return;
        const page = (typeof getNormalizedCurrentPage === 'function') ? getNormalizedCurrentPage() : '';
        if (page === 'schedule.html' && typeof SCHED !== 'undefined' && typeof SCHED.syncIfChanged === 'function') {
          this._refreshing = true;
          try {
            const changed = await SCHED.syncIfChanged();
            if (changed) this._lastSyncAt = Date.now();
          } finally {
            this._refreshing = false;
          }
        } else if (!this._wsOnline && pollTick % 2 === 0) {
          this.triggerReload(false);
        }
      }, 2500);
    }

    // 3. Postgres Changes listener (also updates if someone edits directly in Supabase Dashboard)
    const pageSlug = ((typeof getNormalizedCurrentPage === 'function') ? getNormalizedCurrentPage() : 'page').replace(/[^a-z0-9]/gi, '_');
    const ch = window.db.channel(`edusched_rt_${pageSlug}_${Date.now()}`);
    cfg.tables.forEach(tbl => {
      if (!tbl) return;
      ch.on('postgres_changes', { event: '*', schema: 'public', table: tbl }, () => {
        this.scheduleReload(tbl);
      });
    });
    ch.subscribe();
    this._channel = ch;

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this._pending) {
        this.triggerReload(false);
      }
    });
    document.addEventListener('focusout', () => {
      if (this._pending && !this.isUserBusy()) {
        this.scheduleReload();
      }
    });
    window.addEventListener('beforeunload', () => {
      if (window.db && window.db.removeChannel) {
        if (this._channel) { try { window.db.removeChannel(this._channel); } catch (_) {} }
        if (this._broadcastChannel) { try { window.db.removeChannel(this._broadcastChannel); } catch (_) {} }
      }
      if (this._localBus) { try { this._localBus.close(); } catch (_) {} }
    });
  }
};
window.REALTIME_SYNC = REALTIME_SYNC;

// Mount header widgets on DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  THEME.applyTheme();
  AUTH.mountHeaderWidgets();
  AUTH.mountLoginModal();
  PAGE_TRANSITION.init();
  LORDICON_UI.upgradeIcons();
  LORDICON_UI.observeDynamic();
  INTERACTIVE_UI.init();
  REALTIME_SYNC.init();
});
