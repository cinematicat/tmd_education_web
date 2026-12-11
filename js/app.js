/**
 * 顳顎關節障礙（TMD）民眾衛教網 - 前端互動邏輯
 * 天主教輔仁大學附設醫院 牙科部
 */

const CONFIG = {
  GAS_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbyHYxviU6T5W6tBvKJ8Rw0KDmq-QprNH1GD5Alpdal6c6imorkJIF4mfyvaIgQThLeu/exec",
  CLINIC_BOOKING_URL: "https://www.hospital.fju.edu.tw/OPDSchedule?SelectID=OS%20%20#cond",
  MAX_HISTORY_TURNS: 6
};

document.addEventListener("DOMContentLoaded", () => {
  initFontToggle();
  initMobileNav();
  initActiveNavObserver();
  initSelfCheckTriage();
  initExerciseTimer();
  initChatbot();
});

/* ==========================================================================
   1. 字級放大切換
   ========================================================================== */
function initFontToggle() {
  const btn = document.getElementById("font-toggle-btn");
  const label = document.getElementById("font-toggle-label");
  if (!btn) return;

  const saved = localStorage.getItem("tmd_font_large") === "1";
  if (saved) {
    document.body.classList.add("font-large");
    btn.setAttribute("aria-pressed", "true");
    label.textContent = "標準字級";
  }

  btn.addEventListener("click", () => {
    const isLarge = document.body.classList.toggle("font-large");
    btn.setAttribute("aria-pressed", String(isLarge));
    label.textContent = isLarge ? "標準字級" : "放大字級";
    localStorage.setItem("tmd_font_large", isLarge ? "1" : "0");
  });
}

/* ==========================================================================
   2. 手機版漢堡選單與滾動監聽
   ========================================================================== */
function initMobileNav() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  if (!menuBtn || !drawer) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

function initActiveNavObserver() {
  const navLinks = document.querySelectorAll(".desktop-nav .nav-link");
  const sections = document.querySelectorAll("main section[id]");
  if (!navLinks.length || !sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* ==========================================================================
   3. 30 秒互動式自我檢測分級表
   ========================================================================== */
function initSelfCheckTriage() {
  const form = document.getElementById("triage-form");
  const resultBox = document.getElementById("triage-result");
  if (!form || !resultBox) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const openVal = data.get("q_open");
    const painVal = data.get("q_pain");
    const durationVal = data.get("q_duration");
    const redflagVal = data.get("q_redflag");

    let level = "green";
    let title = "";
    let body = "";
    let showBooking = false;

    if (openVal === "locked" || durationVal === "yes" || redflagVal === "yes") {
      level = "red";
      title = "🚨 建議盡快就醫檢查（符合紅字警訊）";
      body =
        "您的勾選結果包含「張口嚴重受限／卡死」、「不適持續超過 2 週」或「咬合／術後異常變化」。請不要再自行觀察，建議盡快掛號天主教輔仁大學附設醫院「口腔顎面外科」由專科醫師詳細評估。";
      showBooking = true;
    } else if (openVal === "limited" || painVal === "ache") {
      level = "yellow";
      title = "🟡 建議啟動居家舒緩與生活調整（觀察 2 週）";
      body =
        "目前可能有咀嚼肌緊繃或輕度關節發炎。建議立即開始練習「黃金 6×6 舒緩運動」、保持「牙齒微開、舌頂上顎」，並搭配每日 3～4 次溫熱敷（每次 10～20 分鐘）與暫時軟質飲食。若 2 週後仍無改善，請預約門診檢查。";
    } else if (painVal === "click_only") {
      level = "green";
      title = "🟢 安心觀察即可（單純無痛關節彈響）";
      body =
        "您的張口度正常且完全不會痛，單純的「喀喀聲」通常只是避震軟骨（關節盤）在開合時輕微滑動，並不代表骨頭磨損壞掉，無需過度治療！平常避免嚼口香糖、硬物與大口打哈欠即可。";
    } else {
      level = "green";
      title = "🟢 恭喜！目前顳顎關節狀態良好";
      body =
        "您的張口活動度與關節感受都很健康！建議平時維持良好坐姿、避免長時間低頭滑手機與無意識緊咬牙關，就能繼續保護好下巴關節。";
    }

    resultBox.className = `triage-result res-${level}`;
    resultBox.innerHTML = `
      <h4>${title}</h4>
      <p>${body}</p>
      ${
        showBooking
          ? `<div style="margin-top:14px;">
               <a href="${CONFIG.CLINIC_BOOKING_URL}" target="_blank" rel="noopener noreferrer" class="btn btn-alert">
                 📅 立即預約輔大醫院口腔顎面外科門診
               </a>
             </div>`
          : `<div style="margin-top:12px;">
               <a href="#sec-exercise" class="btn btn-secondary">前往練習 6×6 舒緩運動 ↓</a>
             </div>`
      }
    `;
    resultBox.hidden = false;
    resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

/* ==========================================================================
   4. 黃金 6×6 舒緩運動隨身計時器
   ========================================================================== */
function initExerciseTimer() {
  const modeBtns = document.querySelectorAll(".mode-btn");
  const circle = document.getElementById("timer-circle");
  const phaseEl = document.getElementById("timer-phase");
  const secondsEl = document.getElementById("timer-seconds");
  const startBtn = document.getElementById("timer-start-btn");
  const resetBtn = document.getElementById("timer-reset-btn");
  const repDots = document.querySelectorAll("#rep-dots .dot-btn");
  const setDots = document.querySelectorAll("#set-dots .dot-btn");

  if (!circle || !startBtn) return;

  let mode = "isometric";
  let timerId = null;
  let isRunning = false;
  let remaining = 5;
  let breathPhase = "inhale";

  const todayKey = `tmd_sets_${new Date().toISOString().slice(0, 10)}`;
  const completedSets = JSON.parse(localStorage.getItem(todayKey) || "[]");
  setDots.forEach((btn) => {
    const idx = Number(btn.dataset.set);
    if (completedSets.includes(idx)) btn.classList.add("done");
    btn.addEventListener("click", () => {
      btn.classList.toggle("done");
      const current = Array.from(setDots)
        .filter((b) => b.classList.contains("done"))
        .map((b) => Number(b.dataset.set));
      localStorage.setItem(todayKey, JSON.stringify(current));
    });
  });

  repDots.forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("done");
    });
  });

  function playSoftBeep(freq = 520, duration = 0.16) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {
      // 忽略無音效權限情況
    }
  }

  function markNextRepDone() {
    for (const btn of repDots) {
      if (!btn.classList.contains("done")) {
        btn.classList.add("done");
        break;
      }
    }
  }

  function resetDisplay() {
    clearInterval(timerId);
    timerId = null;
    isRunning = false;
    startBtn.textContent = "▶ 開始計時";
    circle.classList.remove("running", "inhale", "exhale");
    if (mode === "isometric") {
      remaining = 5;
      phaseEl.textContent = "準備撐住";
      secondsEl.textContent = "5";
    } else {
      breathPhase = "inhale";
      remaining = 4;
      phaseEl.textContent = "準備吸氣";
      secondsEl.textContent = "4";
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      mode = btn.dataset.mode;
      resetDisplay();
    });
  });

  startBtn.addEventListener("click", () => {
    if (isRunning) {
      clearInterval(timerId);
      timerId = null;
      isRunning = false;
      startBtn.textContent = "▶
