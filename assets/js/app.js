/* ============================================================
   الخريطة في حياتنا — منطق الدرس التفاعلي
   ============================================================ */

const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const AR = "٠١٢٣٤٥٦٧٨٩";
const toAr = n => String(n).replace(/\d/g, d => AR[+d]);

const TOTAL = 9;
const state = {
  current: 1,
  soundOn: true,
  visited: new Set([1]),
  audio: null,
  quizDone: false,
};

/* ---------- Audio narration ---------- */
const narration = {
  1: "assets/audio/s1.mp3",
  2: "assets/audio/s2.mp3",
  3: "assets/audio/s3.mp3",
  4: "assets/audio/s4.mp3",
  5: "assets/audio/s5.mp3",
  6: "assets/audio/s6.mp3",
  7: "assets/audio/s7.mp3",
  8: "assets/audio/s8.mp3",
  9: "assets/audio/s9.mp3",
};

function stopAudio() {
  if (state.audio) {
    state.audio.pause();
    state.audio.currentTime = 0;
    state.audio = null;
  }
}

function playNarration(screen) {
  stopAudio();
  if (!state.soundOn) return;
  const src = narration[screen];
  if (!src) return;
  const a = new Audio(src);
  a.volume = 0.95;
  a.play().catch(() => { /* المتصفح منع التشغيل التلقائي */ });
  state.audio = a;
}

/* ---------- Navigation ---------- */
function goTo(n, opts = {}) {
  n = Math.max(1, Math.min(TOTAL, n));
  if (n === state.current && !opts.force) return;

  if (state.current === 3) {
    const v = $("#lessonVideo");
    if (v) v.pause();
  }

  $$(".screen").forEach(s => s.classList.toggle("active", +s.dataset.screen === n));
  state.current = n;
  state.visited.add(n);

  $("#progressFill").style.width = `${(n / TOTAL) * 100}%`;
  $("#progressLabel").textContent = `${toAr(n)} من ${toAr(TOTAL)}`;

  $$(".dot").forEach(d => d.classList.toggle("active", +d.dataset.dot === n));

  $("#prevBtn").disabled = n === 1;
  const next = $("#nextBtn");
  next.textContent = n === TOTAL ? "تم ✓" : "التالي ←";
  next.disabled = (n === TOTAL) || (n === 8 && !state.quizDone);

  window.scrollTo({ top: 0, behavior: "smooth" });
  playNarration(n);
}

/* ---------- Tabs / flip cards ---------- */
function initCompare() {
  const body = $("#compareBody");
  const data = {
    map: "<p><strong>الخريطة:</strong> تمثّل مساحات كبيرة من سطح الأرض، وتستخدم الرموز والألوان ومقياس الرسم.</p>",
    plan: "<p><strong>المخطط:</strong> رسم بسيط لمكان صغير مثل المنزل أو الفصل، ويُعدّ شكلًا مبسّطًا لفكرة الخريطة.</p>",
  };
  $$(".compare-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".compare-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      body.innerHTML = data[btn.dataset.compare];
    });
  });
}

function initFlipCards() {
  $$(".flip-card").forEach(card => {
    card.addEventListener("click", () => card.classList.toggle("flipped"));
  });
}

/* ---------- Scale calculator ---------- */
function initScale() {
  const input = $("#cmInput");
  const cmVal = $("#cmVal");
  const kmVal = $("#kmVal");
  const fill = $("#rulerFill");
  const num = $("#rulerNum");

  const update = () => {
    const v = +input.value;
    cmVal.textContent = `${toAr(v)} سم`;
    kmVal.textContent = `${toAr(v * 100)} كم`;
    fill.style.width = `${(v / 10) * 100}%`;
    num.textContent = toAr(v);
  };
  input.addEventListener("input", update);
  update();
}

/* ---------- Colors activity ---------- */
function initColors() {
  const chips = $$("#colorChips .chip");
  const zones = $$("#colorZones .zone");
  const fb = $("#colorFeedback");
  const names = { brown: "البني", green: "الأخضر", blue: "الأزرق" };
  let selected = null;
  let solved = 0;

  chips.forEach(chip => {
    chip.addEventListener("click", () => {
      if (chip.classList.contains("done")) return;
      chips.forEach(c => c.classList.remove("selected"));
      chip.classList.add("selected");
      selected = chip.dataset.color;
      fb.className = "feedback-line";
      fb.textContent = `اخترت اللون ${names[selected]} — اضغط على الوصف المناسب له.`;
    });
  });

  zones.forEach(zone => {
    zone.addEventListener("click", () => {
      if (!selected) {
        fb.className = "feedback-line no";
        fb.textContent = "اختر لونًا أولًا من القائمة 👈";
        return;
      }
      if (zone.classList.contains("correct")) return;

      if (zone.dataset.answer === selected) {
        zone.classList.add("correct");
        zone.style.setProperty("--tag", `var(--${selected})`);
        zone.dataset.colorTag = selected;
        zone.style.borderRight = `8px solid var(--${selected})`;
        const chip = chips.find(c => c.dataset.color === selected);
        chip.classList.remove("selected");
        chip.classList.add("done");
        selected = null;
        solved++;
        fb.className = "feedback-line ok";
        fb.textContent = solved === 3
          ? "ممتاز! 🌟 عرفت مدلول الألوان الثلاثة كلها."
          : `إجابة صحيحة ✓ — باقي ${toAr(3 - solved)} ألوان.`;
      } else {
        zone.classList.add("wrong");
        setTimeout(() => zone.classList.remove("wrong"), 450);
        fb.className = "feedback-line no";
        fb.textContent = "ليست الإجابة الصحيحة، جرّب وصفًا آخر.";
      }
    });
  });
}

/* ---------- Quiz ---------- */
const QUESTIONS = [
  {
    q: "تحديد الأماكن والاتجاهات على الخريطة يحتاج إلى وردة البوصلة.",
    options: ["صح", "خطأ"],
    correct: 0,
    ok: "إجابة صحيحة ✓ — وردة البوصلة هي التي تحدد الاتجاهات: شمال وجنوب وشرق وغرب.",
    no: "الإجابة الصحيحة: صح. وردة البوصلة هي أداة تحديد الاتجاهات على الخريطة.",
  },
  {
    q: "يمكننا من خلال مفتاح الخريطة حساب المسافات بين الأماكن في الواقع.",
    options: ["صح", "خطأ"],
    correct: 1,
    ok: "أحسنت ✓ — حساب المسافات يتم باستخدام مقياس الرسم، وليس المفتاح.",
    no: "الإجابة الصحيحة: خطأ. الذي يحسب المسافات هو مقياس الرسم، أما المفتاح فيشرح الألوان والرموز.",
  },
  {
    q: "أي العناصر التالية يعبّر عن موضوع الخريطة؟",
    options: ["وردة البوصلة", "مفتاح الخريطة", "عنوان الخريطة", "مقياس الرسم"],
    correct: 2,
    ok: "صحيح ✓ — عنوان الخريطة يوضح موضوعها.",
    no: "الإجابة الصحيحة: عنوان الخريطة؛ فهو الذي يوضح موضوعها.",
  },
  {
    q: "تظهر المرتفعات على الخريطة باللون ...",
    options: ["الأخضر", "البني", "الأزرق", "الأصفر"],
    correct: 1,
    ok: "ممتاز ✓ — اللون البني يدل على المناطق المرتفعة مثل الجبال والهضاب.",
    no: "الإجابة الصحيحة: البني. البني للمرتفعات، والأخضر للسهول، والأزرق للمياه.",
  },
  {
    q: "يُعبّر اللون الأزرق على الخريطة عن ...",
    options: ["الجبال والهضاب", "السهول", "الطرق", "البحار والبحيرات"],
    correct: 3,
    ok: "أحسنت ✓ — الأزرق يدل على المسطحات المائية.",
    no: "الإجابة الصحيحة: البحار والبحيرات؛ فهي المسطحات المائية.",
  },
  {
    q: "من هؤلاء يستخدم الخريطة في تحديد المواقع العسكرية؟",
    options: ["المزارع", "السائح", "الجندي", "المعلم"],
    correct: 2,
    ok: "صحيح ✓ — الجندي يستخدم الخريطة لتحديد المواقع العسكرية.",
    no: "الإجابة الصحيحة: الجندي.",
  },
  {
    q: "الشكل المبسّط لفكرة الخريطة هو ...",
    options: ["المفتاح", "المخطط", "المقياس", "البوصلة"],
    correct: 1,
    ok: "ممتاز ✓ — المخطط هو الشكل المبسّط لفكرة الخريطة.",
    no: "الإجابة الصحيحة: المخطط.",
  },
  {
    q: "إذا كانت المسافة بين مدينتين ٣ سم على الخريطة، ومقياس الرسم ١ سم = ١٠ كم، فالمسافة في الواقع ...",
    options: ["٣٠ كم", "١٣ كم", "٣٠٠ كم", "١٠ كم"],
    correct: 0,
    ok: "عبقري ✓ — ٣ × ١٠ = ٣٠ كم.",
    no: "الإجابة الصحيحة: ٣٠ كم. اضرب ٣ سم × ١٠ كم = ٣٠ كم.",
  },
];

const quiz = { index: 0, score: 0, answered: false };

function renderQuestion() {
  const item = QUESTIONS[quiz.index];
  quiz.answered = false;

  $("#quizCounter").textContent = `السؤال ${toAr(quiz.index + 1)} من ${toAr(QUESTIONS.length)}`;
  $("#qText").textContent = item.q;

  const box = $("#qOptions");
  box.innerHTML = "";
  item.options.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className = "option";
    b.innerHTML = `<span class="letter">${toAr(i + 1)}</span><span>${opt}</span>`;
    b.addEventListener("click", () => answer(i, b));
    box.appendChild(b);
  });

  const fb = $("#qFeedback");
  fb.hidden = true;
  fb.className = "q-feedback";
  fb.textContent = "";
  $("#qNext").hidden = true;
  $("#qNext").textContent = quiz.index === QUESTIONS.length - 1 ? "اعرض النتيجة ←" : "التالي ←";
}

function answer(i, btn) {
  if (quiz.answered) return;
  quiz.answered = true;

  const item = QUESTIONS[quiz.index];
  const opts = $$("#qOptions .option");
  opts.forEach(o => o.classList.add("locked"));

  const correct = i === item.correct;
  btn.classList.add(correct ? "correct" : "wrong");
  if (!correct) opts[item.correct].classList.add("correct");
  if (correct) quiz.score++;

  const fb = $("#qFeedback");
  fb.hidden = false;
  fb.className = "q-feedback" + (correct ? "" : " bad");
  fb.textContent = correct ? item.ok : item.no;

  $("#qNext").hidden = false;
}

function nextQuestion() {
  if (quiz.index < QUESTIONS.length - 1) {
    quiz.index++;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  state.quizDone = true;
  showResult();
  goTo(9);
}

function showResult() {
  const total = QUESTIONS.length;
  const score = quiz.score;
  const pct = Math.round((score / total) * 100);

  $("#scoreNum").textContent = toAr(score);
  $(".result-circle").style.setProperty("--p", `${pct}%`);

  let title = "أحسنت! 🎉";
  let msg = "لقد أتممت الدرس بنجاح. راجع الملخص ثم جرّب مرة أخرى لتثبيت المعلومة.";
  if (pct === 100) { title = "ممتاز جدًا! 🌟"; msg = "إجاباتك كلها صحيحة! أنت الآن خبير في قراءة الخريطة."; }
  else if (pct >= 75) { title = "عمل رائع! 👏"; msg = "نتيجة ممتازة. راجع الأسئلة التي أخطأت فيها ثم أعد المحاولة."; }
  else if (pct >= 50) { title = "خطوة جيدة! 💪"; msg = "أنت على الطريق الصحيح. أعد مشاهدة الفيديو وراجع عناصر الخريطة."; }
  else { title = "لا بأس، حاول مرة أخرى! 🙂"; msg = "راجع الدرس والفيديو ثم أعد المحاولة — ستتحسن نتيجتك بالتأكيد."; }

  $("#resultTitle").textContent = title;
  $("#resultMsg").textContent = msg;
}

/* ---------- Init ---------- */
function init() {
  // dots
  const dots = $("#dots");
  for (let i = 1; i <= TOTAL; i++) {
    const d = document.createElement("button");
    d.className = "dot" + (i === 1 ? " active" : "");
    d.dataset.dot = i;
    d.title = `الشاشة ${toAr(i)}`;
    d.addEventListener("click", () => goTo(i));
    dots.appendChild(d);
  }

  // nav
  $("#nextBtn").addEventListener("click", () => goTo(state.current + 1));
  $("#prevBtn").addEventListener("click", () => goTo(state.current - 1));
  $("#nextBtn").disabled = false;
  $("#prevBtn").disabled = true;

  // sound
  $("#soundBtn").addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    $("#soundBtn").classList.toggle("off", !state.soundOn);
    $("#soundBtn").textContent = state.soundOn ? "🔊" : "🔇";
    if (!state.soundOn) stopAudio();
    else playNarration(state.current);
  });

  // cover start
  $$("[data-go]").forEach(b => b.addEventListener("click", () => goTo(+b.dataset.go)));

  // video
  const video = $("#lessonVideo");
  if (video) {
    video.addEventListener("play", stopAudio);
    video.addEventListener("ended", () => {});
  }

  // quiz
  $("#qNext").addEventListener("click", nextQuestion);
  renderQuestion();

  // restart
  $("#restartBtn").addEventListener("click", () => {
    quiz.index = 0; quiz.score = 0; state.quizDone = false;
    renderQuestion();
    goTo(1);
  });

  initCompare();
  initFlipCards();
  initScale();
  initColors();

  // keyboard
  document.addEventListener("keydown", e => {
    if (e.target.matches("input, video, textarea")) return;
    if (e.key === "ArrowLeft") goTo(state.current + 1);
    if (e.key === "ArrowRight") goTo(state.current - 1);
  });

  // initial audio only after first interaction (browser policy)
  document.addEventListener("pointerdown", () => {
    if (state.current === 1 && !state.audio && state.soundOn) playNarration(1);
  }, { once: true });
}

document.addEventListener("DOMContentLoaded", init);
