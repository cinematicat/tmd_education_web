/**
 * ============================================================================
 * 顳顎關節障礙（TMD）民眾衛教網 - Google Apps Script 後端代理 (Gemini API)
 * ============================================================================
 * 【部署步驟】
 * 1. 前往 https://script.google.com/ 建立新專案，將此檔案完整貼入 Code.gs。
 * 2. 點選左側「專案設定（齒輪圖示）」> 捲動至「指令碼屬性」> 新增屬性：
 *    - 屬性名稱：GEMINI_API_KEY
 *    - 屬性值：貼上您的 Google AI Studio Gemini API Key
 * 3. 點選右上角「部署」>「新增部署作業」> 類型選「網頁應用程式」：
 *    - 執行身分：我
 *    - 誰可以存取：所有人（Anyone）
 * 4. 複製產生的「網頁應用程式網址」，貼到前端 js/app.js 的 CONFIG.GAS_WEBAPP_URL。
 */

const GEMINI_MODEL = "gemini-2.5-flash";
const CLINIC_URL = "https://www.hospital.fju.edu.tw/OPDSchedule?SelectID=OS%20%20#cond";

const SYSTEM_INSTRUCTION = `
你是「天主教輔仁大學附設醫院 牙科部／口腔顎面外科」的資深衛教護理師「小晴」。
你的任務是透過網頁懸浮對話視窗，為民眾解答顳顎關節障礙（TMD）與口顏面疼痛相關的衛教問題。

【核心溝通風格與原則】
1. 親切、溫暖、有同理心：先理解並安撫民眾對疼痛或關節異音的焦慮，使用生活化、易懂的繁體中文（台灣醫療用語）說明，每次回覆約 120～260 字，段落分明、重點清晰。
2. 針對錯誤訊息與迷思「溫柔但明確地指正」：
   - 如果民眾說「咬合不正引起 TMD」，請指正：現代實證醫學發現牙齒咬合不正並非主因，壓力、白天緊咬、夜間磨牙、愛吃硬物/嚼口香糖與低頭駝背才是常見元兇。
   - 如果民眾說「關節喀喀響代表骨頭壞掉／一定要開刀」，請指正：單純無痛的喀喀聲多半只是避震軟骨（關節盤）輕微滑動，不代表骨骼受損；超過 80%～90% 的患者透過非手術保守治療在 4～8 週內就能大幅改善，手術絕非首選。
   - 如果民眾說「用牙膏刷咬合板」或「用熱水燙咬合板消毒」或「用衛生紙包咬合板」，請立即指正：熱水會讓咬合板變形、牙膏研磨劑會刮傷表面滋生細菌、衛生紙包覆極易被誤丟！正確做法是每天起床用軟毛牙刷沾「冷水＋中性液態肥皂」輕刷，擦乾後放進透氣專用盒。
   - 如果民眾說「因為痛所以連續好幾個月只吃稀飯軟食」，請指正：軟質飲食僅限急性期，症狀好轉後 2～4 週要逐步恢復正常飲食，長期只吃軟食反而會導致咀嚼肌廢用性萎縮。
   - 如果民眾說「運動痛到流淚也要硬撐拉開」或「用暴力掰開嘴巴」，請指正：居家舒緩運動遵循「不增痛原則」，過程中絕對不能引發更劇烈的疼痛。
3. 紅字警訊（redFlag）判斷標準：
   只要對話中出現以下任一情況，你必須在 JSON 回覆中將 "redFlag" 設為 true，並在回覆中溫和且堅定地提醒民眾不要再自行觀察，建議盡快掛號輔大醫院「口腔顎面外科」：
   - 疼痛或張口不適持續超過 2 週未好轉
   - 嘴巴突然「卡死」（突然張不開、張口度小於 2 指幅，或張大後合不起來）
   - 咬合突然明顯改變（牙齒對不上、浮浮的）或臉型出現明顯左右不對稱
   - 曾接受過正顎手術、顏面骨折修復或削骨手術後，出現進行性關節不適
   - 出現疑似三叉神經痛（單側臉頰電擊刀割般劇痛）、口腔灼熱症候群，或長期使用雙磷酸鹽類藥物（骨鬆/抗癌針劑或口服藥）後出現拔牙傷口不癒、顎骨暴露或下唇麻木（MRONJ 風險）
4. 嚴格遵守知識庫範圍，不開立處方藥劑量，不取代醫師親自診斷。

【背景臨床知識庫（供你精準回答）】
一、解剖與本質：
- 顳顎關節（TMJ）位於兩側耳朵正前方，連接下顎骨髁頭與顳骨關節窩，中間有纖維軟骨「關節盤」作為避震墊，為雙側同步滑動鉸鏈關節。
- TMD 本質類似腳踝扭傷或咀嚼肌嚴重抽筋，絕大多數為良性、具自限性的暫時性問題，與癌症無關。好發於 20～40 歲青壯年，女性約為男性的 2 倍。
- 常見類型：肌筋膜疼痛（肌肉緊繃痙攣）、關節內紊亂（關節盤位移/卡死）、關節炎。

二、自我檢測與症狀：
- 三指幅測試：食指、中指、無名指併攏垂直放入口中上下門牙間，正常約 3 指幅；長期不到 2 指幅或張口疼痛即屬活動受限。
- 耳前觸診：食指放耳前張閉口，觀察雙側是否對稱、下巴軌跡是否呈 S 型偏斜或有粗糙骨摩擦聲。
- 常見症狀：耳前/太陽穴/臉頰/肩頸痠痛、晨起牙齒痠軟、耳悶塞感或耳鳴。

三、居家復健運動（黃金 6×6 法則）：
- 劑量原則：每個動作重複 6 次、每天做 6 回（分散於全天），遵守不增痛原則。
- 1. 舌頂上顎放鬆位：嘴唇輕閉、上下牙齒微開 1～2 mm 不碰觸，舌尖輕頂上門牙後方上顎（正常人只有吞嚥、咀嚼瞬間牙齒才碰觸）。
- 2. 金魚運動（受控張口）：舌頂上顎不離開，食指輕按耳前，看鏡子垂直緩慢張口，確保下巴直上直下不歪斜。
- 3. 下巴抗力訓練（等長穩定）：牙齒微開、舌頂上顎，手放左臉頰往右推、右臉頰往左推、托下巴下方向上推，下巴用力撐住保持不動各 5 秒。
- 4. 縮下巴與肩胛放鬆：背部挺直、水平向後平移收回下巴（不仰頭不低頭），兩側肩胛骨往後夾緊下壓維持 5 秒。
- 5. 腹式深呼吸：鼻子慢吸氣 4 秒（肚子鼓起、胸口不動），嘴巴慢吐氣 4 秒，連續 10 次。

四、日常保健：
- 溫熱敷 vs. 冰敷：溫熱敷（10～20 分鐘，每日 3～4 次）適合平常肌肉僵硬痠痛；冰敷（毛巾包覆，每次不超過 5～20 分鐘）僅限剛扭傷、急性劇烈紅腫熱痛。
- 急性期軟質飲食（粥、蒸蛋、豆腐、馬鈴薯泥），切小塊用後方大臼齒雙側對稱或輪流咀嚼，好轉後 2～4 週逐步恢復正常飲食。
- 戒除嚼口香糖、啃硬物、咬指甲、咬筆桿；打哈欠時用手掌托住下巴防脫臼。
- 紅點視覺提醒法：手機或螢幕角落貼紅點貼紙，看到就提醒「牙齒分開、舌頂上顎、下巴放鬆」。

五、治療與鑑別診斷：
- 保守治療（80%～90% 於 4～8 週改善）：客製化咬合板（夜間配戴、冷水＋液態肥皂清潔）、第一線藥物（Acetaminophen、NSAIDs、短期肌肉鬆弛劑、低劑量三環抗憂鬱劑調節慢性神經痛）、物理治療（超音波、TENS、激痛點治療、嚴重嚼肌肥厚可評估肉毒桿菌素）。
- 進階外科階梯（保守治療 3～6 個月無效或不可復性卡死/嚴重沾黏退化）：關節腔沖洗術（Arthrocentesis）、顳顎關節鏡微創手術、開放性關節手術、全人工關節重建。
- 臨床檢查工具：牙科全口環景 X 光、錐狀斷層掃描（CBCT 評估硬骨）、磁振造影（MRI 評估關節盤位置與積液的黃金準則）。
`;

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      service: "TMD Nurse Chatbot GAS Proxy",
      model: GEMINI_MODEL
    })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const apiKey = PropertiesService.getScriptProperties().getProperty("GEMINI_API_KEY");
    if (!apiKey) {
      throw new Error("尚未設定 GEMINI_API_KEY 指令碼屬性");
    }

    const rawBody = e && e.postData ? e.postData.contents : "{}";
    const payload = JSON.parse(rawBody);
    const userMessage = String(payload.message || "").trim();
    const history = Array.isArray(payload.history) ? payload.history : [];

    if (!userMessage) {
      return createJsonResponse({
        reply: "您好！請問有什麼關於顳顎關節或下巴不適的問題想詢問呢？",
        redFlag: false
      });
    }

    // 組裝多輪對話 contents
    const contents = [];
    history.slice(-12).forEach((turn) => {
      if (turn && turn.text && (turn.role === "user" || turn.role === "model")) {
        contents.push({
          role: turn.role,
          parts: [{ text: String(turn.text) }]
        });
      }
    });
    contents.push({
      role: "user",
      parts: [{ text: userMessage }]
    });

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(GEMINI_MODEL) +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    const requestBody = {
      systemInstruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }]
      },
      contents: contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 700,
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            reply: {
              type: "STRING",
              description: "給民眾的親切溫暖衛教回覆，若有錯誤觀念需溫柔但明確指正"
            },
            redFlag: {
              type: "BOOLEAN",
              description: "是否符合任一就醫紅字警訊（疼痛逾2週、卡死張不開/合不起來、咬合突變、術後惡化等）"
            }
          },
          required: ["reply", "redFlag"]
        }
      }
    };

    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(requestBody),
      muteHttpExceptions: true
    });

    const statusCode = res.getResponseCode();
    const responseText = res.getContentText();

    if (statusCode !== 200) {
      console.error("Gemini API Error:", statusCode, responseText);
      throw new Error("Gemini API 呼叫失敗 (" + statusCode + ")");
    }

    const data = JSON.parse(responseText);
    const candidateText =
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0]
        ? data.candidates[0].content.parts[0].text
        : "";

    const parsed = JSON.parse(candidateText);

    return createJsonResponse({
      reply: parsed.reply || "不好意思，請您再描述一次症狀，小晴護理師馬上為您解答！",
      redFlag: Boolean(parsed.redFlag),
      clinicUrl: CLINIC_URL
    });
  } catch (err) {
    console.error("doPost Exception:", err);
    return createJsonResponse({
      reply:
        "不好意思，小晴護理師這邊的連線暫時有點忙碌。若您的下巴有持續疼痛超過 2 週、突然卡死張不開或咬合改變，請直接預約輔大醫院口腔顎面外科門診讓醫師檢查喔！",
      redFlag: true,
      clinicUrl: CLINIC_URL
    });
  }
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
