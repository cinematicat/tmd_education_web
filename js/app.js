/**
 * 顳顎關節障礙（TMD）民眾衛教網 - 前端互動邏輯
 * 包含：
 * 1. 無障礙字級切換（標準 / 放大）
 * 2. 手機版抽屜導覽與滾動區段高亮
 * 3. 30 秒互動式自我檢測分級表
 * 4. 黃金 6×6 舒緩運動隨身計時器與計數器
 * 5. 右下角懸浮式衛教護理師機器人（串接 GAS + Gemini API，含本機預覽備援模式）
 */

const CONFIG = {
  // ★ 請在部署 Google Apps Script 網頁應用程式後，將取得的網址貼在此處：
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

  let mode = "isometric"; // 'isometric' (5s) | 'breathing' (4s inhale + 4s exhale)
  let timerId = null;
  let isRunning = false;
  let remaining = 5;
  let breathPhase = "inhale"; // 'inhale' | 'exhale'

  // 載入今日回合紀錄
  const todayKey = `tmd_sets_${new Date().toISOString().slice(0, 10)}`;
  let completedSets = JSON.parse(localStorage.getItem(todayKey) || "[]");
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
      startBtn.textContent = "▶ 繼續計時";
      circle.classList.remove("running", "inhale", "exhale");
      return;
    }

    isRunning = true;
    startBtn.textContent = "⏸ 暫停";
    playSoftBeep(540, 0.12);

    if (mode === "isometric") {
      phaseEl.textContent = "穩定撐住！";
      circle.classList.add("running");
      timerId = setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          secondsEl.textContent = String(remaining);
        } else {
          playSoftBeep(760, 0.25);
          markNextRepDone();
          resetDisplay();
          phaseEl.textContent = "完成 1 次！";
        }
      }, 1000);
    } else {
      breathPhase = "inhale";
      remaining = 4;
      phaseEl.textContent = "鼻子慢吸氣";
      secondsEl.textContent = "4";
      circle.classList.add("inhale");

      timerId = setInterval(() => {
        remaining -= 1;
        if (remaining > 0) {
          secondsEl.textContent = String(remaining);
        } else if (breathPhase === "inhale") {
          breathPhase = "exhale";
          remaining = 4;
          phaseEl.textContent = "嘴巴慢吐氣";
          secondsEl.textContent = "4";
          circle.classList.remove("inhale");
          circle.classList.add("exhale");
          playSoftBeep(440, 0.15);
        } else {
          playSoftBeep(660, 0.25);
          markNextRepDone();
          resetDisplay();
          phaseEl.textContent = "完成 1 循環！";
        }
      }, 1000);
    }
  });

  resetBtn.addEventListener("click", () => {
    resetDisplay();
    repDots.forEach((b) => b.classList.remove("done"));
  });
}

/* ==========================================================================
   5. 右下角懸浮式衛教護理師機器人
   ========================================================================== */
function initChatbot() {
  const fab = document.getElementById("chatbot-fab");
  const heroOpenBtn = document.getElementById("hero-open-chat");
  const win = document.getElementById("chatbot-window");
  const closeBtn = document.getElementById("chat-close-btn");
  const clearBtn = document.getElementById("chat-clear-btn");
  const tooltip = document.getElementById("chatbot-tooltip");
  const closeTooltipBtn = document.getElementById("close-tooltip-btn");
  const messagesEl = document.getElementById("chat-messages");
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send-btn");
  const chips = document.querySelectorAll(".chip-btn");

  if (!fab || !win || !form) return;

  let history = [];
  let isBusy = false;

  const WELCOME_MSG =
    "您好！我是牙科衛教護理師小晴 👩‍⚕️
有任何關於「下巴痠痛、關節喀喀聲、舒緩運動或咬合板保養」的疑問，都可以直接問我喔！如果聽到網路上不確定的說法，我也會幫您把關指正～";

  function openChat() {
    win.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    if (tooltip) tooltip.hidden = true;
    input.focus();
  }

  function closeChat() {
    win.hidden = true;
    fab.setAttribute("aria-expanded", "false");
  }

  fab.addEventListener("click", () => {
    if (win.hidden) openChat();
    else closeChat();
  });

  if (heroOpenBtn) {
    heroOpenBtn.addEventListener("click", openChat);
  }

  closeBtn.addEventListener("click", closeChat);

  if (closeTooltipBtn && tooltip) {
    closeTooltipBtn.addEventListener("click", () => {
      tooltip.hidden = true;
    });
  }

  function appendMessage(role, text, redFlag = false) {
    const row = document.createElement("div");
    row.className = `msg-row ${role}`;

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.innerHTML = escapeHtml(text).replace(/
/g, "<br />");
    row.appendChild(bubble);

    if (role === "bot" && redFlag) {
      const alertCard = document.createElement("div");
      alertCard.className = "chat-alert-card";
      alertCard.innerHTML = `
        <strong>🚨 護理師提醒：符合就醫紅字警訊</strong>
        <div>建議盡快由口腔顎面外科專科醫師進行詳細檢查與評估。</div>
        <a href="${CONFIG.CLINIC_BOOKING_URL}" target="_blank" rel="noopener noreferrer">
          📅 立即預約輔大醫院口腔顎面外科門診
        </a>
      `;
      row.appendChild(alertCard);
    }

    messagesEl.appendChild(row);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return row;
  }

  function renderInitialWelcome() {
    messagesEl.innerHTML = "";
    history = [];
    appendMessage("bot", WELCOME_MSG, false);
  }

  renderInitialWelcome();

  clearBtn.addEventListener("click", () => {
    renderInitialWelcome();
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.dataset.q;
      if (q) handleSend(q);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || isBusy) return;
    input.value = "";
    handleSend(text);
  });

  async function handleSend(userText) {
    if (isBusy) return;
    isBusy = true;
    sendBtn.disabled = true;

    appendMessage("user", userText);
    const loadingRow = appendMessage("bot", "小晴護理師正在查閱衛教指引中…");

    try {
      let result;
      if (!CONFIG.GAS_WEBAPP_URL || CONFIG.GAS_WEBAPP_URL === "YOUR_GAS_WEBAPP_URL_HERE") {
        // 本機尚未填入 GAS 網址時的智慧預覽模式
        result = await simulateLocalNurseResponse(userText);
      } else {
        const response = await fetch(CONFIG.GAS_WEBAPP_URL, {
          method: "POST",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify({
            message: userText,
            history: history.slice(-CONFIG.MAX_HISTORY_TURNS * 2)
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        result = await response.json();
      }

      loadingRow.remove();
      const replyText = result.reply || "不好意思，剛才系統有點忙碌，請您再說一次您的問題喔！";
      const isRedFlag = Boolean(result.redFlag);

      appendMessage("bot", replyText, isRedFlag);

      history.push({ role: "user", text: userText });
      history.push({ role: "model", text: replyText });
    } catch (err) {
      loadingRow.remove();
      appendMessage(
        "bot",
        "哎呀，目前網路連線似乎有點不穩定，暫時無法連上雲端諮詢服務。如果您的下巴有劇烈疼痛、卡死或超過 2 週未好轉，請直接點選下方按鈕預約門診檢查喔！",
        true
      );
      console.error("Chatbot error:", err);
    } finally {
      isBusy = false;
      sendBtn.disabled = false;
      input.focus();
    }
  }
}

/**
 * 當尚未設定 GAS_WEBAPP_URL 時的本機預覽回覆邏輯（展示護理師溫柔指正迷思與紅字警訊偵測）
 */
function simulateLocalNurseResponse(msg) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const m = msg.toLowerCase();
      if (m.includes("卡死") || m.includes("張不開") || m.includes("合不起來") || m.includes("超過2週") || m.includes("超過兩週") || m.includes("正顎")) {
        resolve({
          reply:
            "聽到您說嘴巴卡住或持續不適這麼久，一定很不舒服！
不過小晴護理師要認真提醒您：這已經符合「就醫紅字警訊」了，千萬不要自己硬掰或再繼續觀察喔！請盡快掛號口腔顎面外科，讓專科醫師為您檢查關節盤位置與肌肉狀況。",
          redFlag: true
        });
      } else if (m.includes("牙膏") || m.includes("熱水") || m.includes("咬合板")) {
        resolve({
          reply:
            "您有定期清潔咬合板很棒，但小晴護理師要趕快指正您兩個超常見的錯誤做法喔！❌
1. 千萬不能用「熱水」燙：高溫會讓咬合板變形，戴起來就不合了。
2. 也別用「一般牙膏」刷：牙膏裡的研磨微粒會刮傷表面，反而容易藏污納垢與滋生細菌。

✅ 正確做法：每天起床用軟毛牙刷沾「冷水＋中性液態肥皂」輕輕刷洗，擦乾後放進透氣專用盒就可以囉！",
          redFlag: false
        });
      } else if (m.includes("喀喀") || m.includes("骨頭壞掉") || m.includes("開刀")) {
        resolve({
          reply:
            "很多人聽到關節喀喀響都會嚇一跳，以為骨頭磨損壞掉了，但小晴護理師要溫柔地幫您導正這個觀念喔！💡
如果只有「喀喀聲」但完全不會痛、嘴巴也張得開，多半只是關節中間的避震軟骨（關節盤）在滑動，並不代表骨頭壞掉，而且超過 80%～90% 的患者透過保守治療就會改善，絕大多數都不需要開刀！平常少吃硬物、別嚼口香糖並持續觀察即可。",
          redFlag: false
        });
      } else if (m.includes("熱敷") || m.includes("冰敷")) {
        resolve({
          reply:
            "這題很容易搞混，小晴護理師幫您記一個口訣：
🔥 「平常肌肉痠痛用熱敷，剛扭傷紅腫熱痛才冰敷！」
大多數人的下巴緊繃屬於肌肉疲勞，建議用溫熱毛巾敷在臉頰與耳前 10～20 分鐘（每天 3～4 次）；只有剛撞到、扭傷或急性劇烈發炎紅腫時，才需要用毛巾包冰袋冰敷（每次不超過 5～20 分鐘）喔！",
          redFlag: false
        });
      } else {
        resolve({
          reply:
            "謝謝您的提問！目前前端正處於「本機預覽模式」（尚未填入您的 GAS Web App 網址）。只要在 js/app.js 貼上部署好的 Google Apps Script 網址，小晴護理師就能完整串接 Gemini AI 與《顳顎關節臨床指南》為您進行多輪自然語言衛教諮詢囉！",
          redFlag: false
        });
      }
    }, 550);
  });
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
