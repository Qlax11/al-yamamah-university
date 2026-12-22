// Student portal: class calendar, absence tracker and contact-professor tool.
// Everything is stored in localStorage, on this device only.
(() => {
  const KEY = "yu-portal-v1";
  const DAYS = ["sun", "mon", "tue", "wed", "thu"];
  const COLORS = ["#0f7c8c", "#c9a227", "#13315c", "#8c3b5e", "#3b7d3a", "#b3541e"];
  const START_H = 8, END_H = 20, STEP = 15; // calendar shows 08:00–20:00 in 15-minute rows
  const TEMPLATES = ["excuse", "meeting", "question", "extension", "custom"];

  const T = {
    en: {
      day_sun: "Sun", day_mon: "Mon", day_tue: "Tue", day_wed: "Wed", day_thu: "Thu",
      todayList: "Today: {list}",
      todayNone: "No classes today.",
      todayWeekend: "It's the weekend — no classes today.",
      dlgAdd: "Add class",
      dlgEdit: "Edit class",
      errDays: "Pick at least one day.",
      errTime: "The end time must be after the start time.",
      confirmDelete: "Delete {code}? Its absences will be deleted too.",
      confirmReset: "Replace your classes with the demo schedule?",
      confirmClear: "Delete all classes and absences?",
      noCourses: "No classes yet. Add one in the Class calendar tab.",
      absSummary: "{n} absences in total this semester.",
      stOk: "{left} absences left before the limit",
      stWarn: "Careful: only {left} left before the limit",
      stLimit: "Limit reached: you may be barred from the final exam",
      addAbs: "+ Add",
      maxLabel: "Maximum absences",
      dateLabel: "Absence date",
      remove: "Remove",
      noEmail: "No email saved",
      office: "Office hours: {x}",
      writeTo: "Write a message",
      tpl_excuse: "Absence excuse",
      tpl_meeting: "Meeting request",
      tpl_question: "Question about the course",
      tpl_extension: "Deadline extension",
      tpl_custom: "Blank message",
      yourName: "[Your name]",
      yourId: "[Student ID]",
      officeTBD: "your office hours",
      tpl_excuse_s: "Absence excuse – {code}",
      tpl_excuse_b: "Dear {prof},\n\nI hope you are well. I was unable to attend {code} – {course} on {date} because [reason]. I would be grateful if you could consider my absence excused, and I am happy to provide any supporting documents.\n\nKind regards,\n{student}\n{sid}",
      tpl_meeting_s: "Meeting request – {code}",
      tpl_meeting_b: "Dear {prof},\n\nI would like to request a short meeting to discuss [topic] in {code} – {course}. I am available during {office}, or at another time that suits you.\n\nThank you,\n{student}\n{sid}",
      tpl_question_s: "Question about {code}",
      tpl_question_b: "Dear {prof},\n\nI have a question about [assignment / lecture] in {code} – {course}:\n\n[Your question]\n\nThank you for your time,\n{student}\n{sid}",
      tpl_extension_s: "Deadline extension request – {code}",
      tpl_extension_b: "Dear {prof},\n\nI would like to request an extension for [assignment name] in {code} – {course} because [reason]. If possible, I can submit it by [proposed date].\n\nMany thanks,\n{student}\n{sid}",
      stNoEmail: "This professor has no email saved. Open the class in the Class calendar tab and add it.",
      stOpened: "Opening your email app…",
      stCopied: "Message copied.",
      stCopyFail: "Couldn't copy. Select the text and copy it yourself.",
    },
    ar: {
      day_sun: "الأحد", day_mon: "الاثنين", day_tue: "الثلاثاء", day_wed: "الأربعاء", day_thu: "الخميس",
      todayList: "اليوم: {list}",
      todayNone: "لا توجد محاضرات اليوم.",
      todayWeekend: "عطلة نهاية الأسبوع — لا توجد محاضرات اليوم.",
      dlgAdd: "إضافة مقرر",
      dlgEdit: "تعديل المقرر",
      errDays: "اختر يوماً واحداً على الأقل.",
      errTime: "يجب أن يكون وقت الانتهاء بعد وقت البداية.",
      confirmDelete: "حذف {code}؟ سيتم حذف غياباته أيضاً.",
      confirmReset: "استبدال مقرراتك بالجدول التجريبي؟",
      confirmClear: "حذف جميع المقررات والغيابات؟",
      noCourses: "لا توجد مقررات بعد. أضف مقرراً من تبويب جدول المحاضرات.",
      absSummary: "مجموع الغياب هذا الفصل: {n}.",
      stOk: "متبقٍ {left} قبل الوصول للحد",
      stWarn: "انتبه: متبقٍ {left} فقط قبل الوصول للحد",
      stLimit: "تم بلوغ الحد: خطر الحرمان من الاختبار النهائي",
      addAbs: "+ إضافة",
      maxLabel: "الحد الأقصى للغياب",
      dateLabel: "تاريخ الغياب",
      remove: "إزالة",
      noEmail: "لا يوجد بريد محفوظ",
      office: "الساعات المكتبية: {x}",
      writeTo: "كتابة رسالة",
      tpl_excuse: "عذر غياب",
      tpl_meeting: "طلب موعد",
      tpl_question: "استفسار عن المقرر",
      tpl_extension: "تمديد موعد التسليم",
      tpl_custom: "رسالة فارغة",
      yourName: "[اسمك]",
      yourId: "[الرقم الجامعي]",
      officeTBD: "ساعاتكم المكتبية",
      tpl_excuse_s: "عذر غياب – {code}",
      tpl_excuse_b: "السلام عليكم {prof}،\n\nأرجو أن تكونوا بخير. لم أتمكن من حضور محاضرة {code} – {course} بتاريخ {date} بسبب [السبب]. أرجو التكرم باعتبار غيابي بعذر، ويسعدني تقديم أي مستندات داعمة.\n\nمع خالص التحية،\n{student}\n{sid}",
      tpl_meeting_s: "طلب موعد – {code}",
      tpl_meeting_b: "السلام عليكم {prof}،\n\nأود طلب موعد قصير لمناقشة [الموضوع] في مقرر {code} – {course}. أنا متاح خلال {office} أو في أي وقت يناسبكم.\n\nشكراً لكم،\n{student}\n{sid}",
      tpl_question_s: "استفسار عن {code}",
      tpl_question_b: "السلام عليكم {prof}،\n\nلدي استفسار بخصوص [الواجب / المحاضرة] في مقرر {code} – {course}:\n\n[سؤالك]\n\nشكراً لوقتكم،\n{student}\n{sid}",
      tpl_extension_s: "طلب تمديد موعد التسليم – {code}",
      tpl_extension_b: "السلام عليكم {prof}،\n\nأود أن أطلب تمديد موعد تسليم [اسم الواجب] في مقرر {code} – {course} بسبب [السبب]. يمكنني التسليم بتاريخ [التاريخ المقترح] إن أمكن.\n\nمع خالص الشكر،\n{student}\n{sid}",
      stNoEmail: "لا يوجد بريد محفوظ لهذا الأستاذ. افتح المقرر من تبويب جدول المحاضرات وأضفه.",
      stOpened: "جارٍ فتح تطبيق البريد…",
      stCopied: "تم نسخ الرسالة.",
      stCopyFail: "تعذّر النسخ. حدّد النص وانسخه يدوياً.",
    },
  };

  // ---------- helpers ----------
  const $ = (s) => document.querySelector(s);
  const lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");
  const t = (key, vars = {}) =>
    (T[lang()][key] ?? T.en[key] ?? key).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toMin = (hhmm) => {
    const [h, m] = String(hhmm).split(":").map(Number);
    return h * 60 + (m || 0);
  };
  const uid = () => Math.random().toString(36).slice(2, 10);
  const isoOf = (d) => {
    const x = new Date(d);
    x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
    return x.toISOString().slice(0, 10);
  };
  const todayISO = () => isoOf(new Date());
  const daysAgo = (n) => isoOf(Date.now() - n * 86400000);
  const fmtDate = (iso) =>
    new Date(iso + "T00:00:00").toLocaleDateString(lang() === "ar" ? "ar-SA-u-ca-gregory" : "en-GB", {
      weekday: "short", day: "numeric", month: "short",
    });

  // ---------- data ----------
  const demo = () => ({
    student: { name: "", id: "" },
    courses: [
      { id: uid(), code: "CS 210", title: "Data Structures", prof: "Dr. Ahmed Saleh", email: "ahmed.saleh@example.com", office: "Sun & Tue 10:00–11:00", room: "B-204", color: COLORS[0], days: ["sun", "tue"], start: "08:00", end: "09:15", absences: [daysAgo(9)], maxAbs: null },
      { id: uid(), code: "MIS 301", title: "Database Systems", prof: "Dr. Sara Alqahtani", email: "sara.alqahtani@example.com", office: "Mon 12:00–13:00", room: "C-110", color: COLORS[2], days: ["mon", "wed"], start: "10:00", end: "11:15", absences: [], maxAbs: null },
      { id: uid(), code: "ENG 201", title: "Technical Writing", prof: "Dr. Omar Haddad", email: "omar.haddad@example.com", office: "Tue 13:00–14:00", room: "A-012", color: COLORS[1], days: ["sun", "tue"], start: "11:30", end: "12:45", absences: [daysAgo(16), daysAgo(2), daysAgo(23)], maxAbs: null },
      { id: uid(), code: "STAT 202", title: "Statistics", prof: "Dr. Lina Farouk", email: "lina.farouk@example.com", office: "Wed 09:00–10:00", room: "B-118", color: COLORS[3], days: ["mon", "wed"], start: "13:00", end: "14:15", absences: [], maxAbs: null },
      { id: uid(), code: "ENT 220", title: "Entrepreneurship", prof: "Dr. Khalid Nasser", email: "khalid.nasser@example.com", office: "Thu 12:00–13:00", room: "Innovation Lab", color: COLORS[4], days: ["thu"], start: "09:00", end: "11:45", absences: [daysAgo(7)], maxAbs: null },
    ],
  });

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.courses)) return { student: { name: "", id: "" }, ...s };
    } catch {}
    return demo();
  }
  let state = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const byId = (id) => state.courses.find((c) => c.id === id);
  const defaultMax = (c) => Math.max(1, Math.floor(c.days.length * 15 * 0.25));
  const maxOf = (c) => c.maxAbs || defaultMax(c);

  // ---------- tabs ----------
  const tabs = document.querySelectorAll(".tab");
  tabs.forEach((b) =>
    b.addEventListener("click", () => {
      tabs.forEach((x) => {
        const on = x === b;
        x.classList.toggle("active", on);
        x.setAttribute("aria-selected", on);
      });
      document.querySelectorAll(".tab-panel").forEach((p) => (p.hidden = p.id !== "panel-" + b.dataset.tab));
    })
  );

  // ---------- calendar ----------
  function renderToday() {
    const el = $("#today-summary");
    const idx = new Date().getDay(); // 0 = Sunday … 6 = Saturday
    if (idx > 4) return (el.textContent = t("todayWeekend"));
    const list = state.courses
      .filter((c) => c.days.includes(DAYS[idx]))
      .sort((a, b) => toMin(a.start) - toMin(b.start))
      .map((c) => `${c.code} ${c.start}`);
    el.textContent = list.length ? t("todayList", { list: list.join(" · ") }) : t("todayNone");
  }

  function renderCalendar() {
    const el = $("#calendar");
    const rows = ((END_H - START_H) * 60) / STEP;
    const perHour = 60 / STEP;
    const today = new Date().getDay();
    el.style.setProperty("--rows", rows);

    let html = `<div class="cal-corner"></div>`;
    DAYS.forEach((d, i) => {
      html += `<div class="cal-day${i === today ? " today" : ""}" style="grid-column:${i + 2}">${t("day_" + d)}</div>`;
      html += `<div class="cal-col${i === today ? " today" : ""}" style="grid-column:${i + 2};grid-row:2 / span ${rows}"></div>`;
    });
    for (let h = START_H; h < END_H; h++) {
      const r = (h - START_H) * perHour + 2;
      html += `<div class="cal-time" style="grid-row:${r} / span ${perHour}">${String(h).padStart(2, "0")}:00</div>`;
    }
    let n = 0;
    state.courses.forEach((c) =>
      c.days.forEach((d) => {
        const i = DAYS.indexOf(d);
        const s = Math.max(toMin(c.start), START_H * 60);
        const e = Math.min(toMin(c.end), END_H * 60);
        if (i < 0 || e <= s) return;
        const r = Math.round((s - START_H * 60) / STEP) + 2;
        const span = Math.max(1, Math.round((e - s) / STEP));
        html += `<button type="button" class="cal-block" data-id="${c.id}" style="grid-column:${i + 2};grid-row:${r} / span ${span};--c:${esc(c.color)};--i:${n++}">
          <strong>${esc(c.code)}</strong><span>${esc(c.start)}–${esc(c.end)}</span><span>${esc(c.room)}</span></button>`;
      })
    );
    // Red "now" line in today's column, like a phone calendar
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (today <= 4 && nowMin >= START_H * 60 && nowMin < END_H * 60) {
      const off = nowMin - START_H * 60;
      html += `<div class="cal-now" aria-hidden="true" style="grid-column:${today + 2};grid-row:${Math.floor(off / STEP) + 2};--f:${(off % STEP) / STEP}"></div>`;
    }
    el.innerHTML = html;
  }
  setInterval(() => {
    renderToday();
    renderCalendar();
  }, 60000);

  $("#calendar").addEventListener("click", (e) => {
    const b = e.target.closest(".cal-block");
    if (b) openDialog(b.dataset.id);
  });

  // ---------- add / edit dialog ----------
  const dlg = $("#class-dialog");
  const cform = $("#class-form");
  const FIELDS = ["code", "title", "prof", "email", "office", "room", "start", "end"];
  let editingId = null;

  function openDialog(id) {
    editingId = id || null;
    const c = byId(id) || {
      code: "", title: "", prof: "", email: "", office: "", room: "",
      start: "08:00", end: "09:15", days: [], color: COLORS[state.courses.length % COLORS.length],
    };
    $("#dialog-title").textContent = t(editingId ? "dlgEdit" : "dlgAdd");
    FIELDS.forEach((k) => (cform.elements[k].value = c[k] || ""));
    $("#day-picks").innerHTML = DAYS.map(
      (d) => `<label class="chip-check"><input type="checkbox" name="days" value="${d}"${c.days.includes(d) ? " checked" : ""} /><span>${t("day_" + d)}</span></label>`
    ).join("");
    $("#color-picks").innerHTML = COLORS.map(
      (col) => `<label class="swatch" style="--c:${col}"><input type="radio" name="color" value="${col}"${col === c.color ? " checked" : ""} aria-label="${col}" /><span></span></label>`
    ).join("");
    $("#delete-class").hidden = !editingId;
    $("#class-error").textContent = "";
    dlg.showModal();
  }

  cform.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = cform.elements;
    const days = [...cform.querySelectorAll('input[name="days"]:checked')].map((i) => i.value);
    if (!days.length) return ($("#class-error").textContent = t("errDays"));
    if (toMin(f.end.value) <= toMin(f.start.value)) return ($("#class-error").textContent = t("errTime"));
    const data = { days, color: (cform.querySelector('input[name="color"]:checked') || {}).value || COLORS[0] };
    FIELDS.forEach((k) => (data[k] = f[k].value.trim()));
    if (editingId) Object.assign(byId(editingId), data);
    else state.courses.push({ id: uid(), absences: [], maxAbs: null, ...data });
    save();
    dlg.close();
    renderAll();
  });

  $("#cancel-class").addEventListener("click", () => dlg.close());
  $("#delete-class").addEventListener("click", () => {
    const c = byId(editingId);
    if (!c || !confirm(t("confirmDelete", { code: c.code }))) return;
    state.courses = state.courses.filter((x) => x.id !== editingId);
    save();
    dlg.close();
    renderAll();
  });

  $("#add-class").addEventListener("click", () => openDialog());
  $("#reset-demo").addEventListener("click", () => {
    if (!confirm(t("confirmReset"))) return;
    state = { ...demo(), student: state.student };
    save();
    renderAll();
  });
  $("#clear-all").addEventListener("click", () => {
    if (!confirm(t("confirmClear"))) return;
    state.courses = [];
    save();
    renderAll();
  });

  // ---------- absences ----------
  function renderAbsences() {
    const list = $("#absence-list");
    const total = state.courses.reduce((n, c) => n + c.absences.length, 0);
    $("#absence-summary").textContent = t("absSummary", { n: total });
    if (!state.courses.length) return (list.innerHTML = `<p class="empty">${t("noCourses")}</p>`);

    list.innerHTML = state.courses
      .map((c, idx) => {
        const n = c.absences.length;
        const max = maxOf(c);
        const ratio = n / max;
        const left = Math.max(0, max - n);
        const status = ratio >= 1 ? "danger" : ratio >= 0.6 ? "warn" : "ok";
        const label = ratio >= 1 ? t("stLimit") : t(ratio >= 0.6 ? "stWarn" : "stOk", { left });
        const dates = c.absences
          .slice()
          .sort()
          .map((d) => `<li>${fmtDate(d)}<button type="button" class="chip-x" data-date="${esc(d)}" aria-label="${t("remove")}">×</button></li>`)
          .join("");
        return `<article class="abs-card ${status}" data-id="${c.id}" style="--c:${esc(c.color)};--i:${idx}">
          <header>
            <div><strong>${esc(c.code)}</strong><span>${esc(c.title)}</span></div>
            <div class="abs-count"><b>${n}</b>/<input type="number" class="abs-max" min="1" max="99" value="${max}" aria-label="${t("maxLabel")}" /></div>
          </header>
          <div class="bar"><span style="width:${Math.min(100, ratio * 100)}%"></span></div>
          <p class="abs-status">${label}</p>
          <div class="abs-add">
            <input type="date" class="abs-date" value="${todayISO()}" aria-label="${t("dateLabel")}" />
            <button type="button" class="btn btn-small btn-primary abs-plus">${t("addAbs")}</button>
          </div>
          ${dates ? `<ul class="abs-dates">${dates}</ul>` : ""}
        </article>`;
      })
      .join("");
  }

  // Re-render, then animate the changed card: the count pops and the bar slides
  // from its previous width to the new one.
  function rerenderWithFeedback(c, fromPct) {
    renderAbsences();
    const card = $(`.abs-card[data-id="${c.id}"]`);
    if (!card) return;
    card.classList.add("bump");
    const bar = card.querySelector(".bar span");
    const target = bar.style.width;
    bar.style.transition = "none";
    bar.style.width = fromPct + "%";
    void bar.offsetWidth;
    bar.style.transition = "";
    bar.style.width = target;
  }
  const pctOf = (c) => Math.min(100, (c.absences.length / maxOf(c)) * 100);

  $("#absence-list").addEventListener("click", (e) => {
    const card = e.target.closest(".abs-card");
    const c = card && byId(card.dataset.id);
    if (!c) return;
    const before = pctOf(c);
    const x = e.target.closest(".chip-x");
    if (e.target.closest(".abs-plus")) {
      c.absences.push(card.querySelector(".abs-date").value || todayISO());
    } else if (x) {
      const i = c.absences.indexOf(x.dataset.date);
      if (i > -1) c.absences.splice(i, 1);
    } else return;
    save();
    rerenderWithFeedback(c, before);
  });

  $("#absence-list").addEventListener("change", (e) => {
    if (!e.target.matches(".abs-max")) return;
    const c = byId(e.target.closest(".abs-card").dataset.id);
    const before = pctOf(c);
    const v = parseInt(e.target.value, 10);
    c.maxAbs = v > 0 ? v : null;
    save();
    rerenderWithFeedback(c, before);
  });

  // ---------- contact professor ----------
  const pf = $("#prof-form");
  const status = $("#prof-status");
  let lastFill = null;

  function renderContact() {
    const sel = pf.elements.course;
    const tpl = pf.elements.tpl;
    const cur = sel.value;
    const curTpl = tpl.value || TEMPLATES[0];

    $("#prof-list").innerHTML = state.courses.length
      ? state.courses
          .map(
            (c, idx) => `<article class="prof-card" data-id="${c.id}" style="--c:${esc(c.color)};--i:${idx}">
              <h3>${esc(c.prof)}</h3>
              <p>${esc(c.code)} · ${esc(c.title)}</p>
              <p>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : t("noEmail")}</p>
              ${c.office ? `<p>${t("office", { x: esc(c.office) })}</p>` : ""}
              <button type="button" class="btn btn-small btn-ghost-dark write-to" data-id="${c.id}">${t("writeTo")}</button>
            </article>`
          )
          .join("")
      : `<p class="empty">${t("noCourses")}</p>`;

    sel.innerHTML = state.courses.map((c) => `<option value="${c.id}">${esc(c.prof)} — ${esc(c.code)}</option>`).join("");
    if (byId(cur)) sel.value = cur;
    tpl.innerHTML = TEMPLATES.map((k) => `<option value="${k}">${t("tpl_" + k)}</option>`).join("");
    tpl.value = curTpl;
    pf.elements.sname.value = state.student.name;
    pf.elements.sid.value = state.student.id;
    fillTemplate(false);
    markSelected();
  }

  function markSelected() {
    document.querySelectorAll(".prof-card").forEach((card) =>
      card.classList.toggle("selected", card.dataset.id === pf.elements.course.value)
    );
  }

  // Fill subject/body from the chosen template. Without `force`, only refill
  // when the user hasn't edited the text since the last automatic fill.
  function fillTemplate(force) {
    const subj = pf.elements.subject;
    const body = pf.elements.body;
    const untouched =
      !lastFill || (subj.value === lastFill.subject && body.value === lastFill.body) || (!subj.value && !body.value);
    if (!force && !untouched) return;
    const k = pf.elements.tpl.value;
    const c = byId(pf.elements.course.value);
    if (k === "custom" || !c) {
      if (force) subj.value = body.value = "";
    } else {
      const vars = {
        prof: c.prof,
        code: c.code,
        course: c.title,
        office: c.office || t("officeTBD"),
        date: fmtDate(c.absences.slice().sort().pop() || todayISO()),
        student: state.student.name || t("yourName"),
        sid: state.student.id || t("yourId"),
      };
      subj.value = t(`tpl_${k}_s`, vars);
      body.value = t(`tpl_${k}_b`, vars);
    }
    lastFill = { subject: subj.value, body: body.value };
  }

  pf.elements.tpl.addEventListener("change", () => fillTemplate(true));
  pf.elements.course.addEventListener("change", () => {
    fillTemplate(false);
    markSelected();
  });
  ["sname", "sid"].forEach((n) =>
    pf.elements[n].addEventListener("input", (e) => {
      state.student[n === "sname" ? "name" : "id"] = e.target.value.trim();
      save();
      fillTemplate(false);
    })
  );

  $("#prof-list").addEventListener("click", (e) => {
    const b = e.target.closest(".write-to");
    if (!b) return;
    pf.elements.course.value = b.dataset.id;
    fillTemplate(false);
    markSelected();
    status.textContent = "";
    pf.scrollIntoView({ behavior: "smooth", block: "nearest" });
    pf.elements.subject.focus({ preventScroll: true });
  });

  pf.addEventListener("submit", (e) => {
    e.preventDefault();
    const c = byId(pf.elements.course.value);
    if (!c) return;
    if (!c.email) return (status.textContent = t("stNoEmail"));
    const q = `subject=${encodeURIComponent(pf.elements.subject.value)}&body=${encodeURIComponent(pf.elements.body.value)}`;
    status.textContent = t("stOpened");
    window.location.href = `mailto:${c.email.trim()}?${q}`;
  });

  $("#copy-msg").addEventListener("click", () => {
    const text = `${pf.elements.subject.value}\n\n${pf.elements.body.value}`;
    navigator.clipboard
      .writeText(text)
      .then(() => (status.textContent = t("stCopied")))
      .catch(() => (status.textContent = t("stCopyFail")));
  });

  // ---------- render ----------
  function renderAll() {
    renderToday();
    renderCalendar();
    renderAbsences();
    renderContact();
  }

  document.addEventListener("yu:lang", () => {
    renderAll();
    if (dlg.open) $("#dialog-title").textContent = t(editingId ? "dlgEdit" : "dlgAdd");
  });
  renderAll();
})();
