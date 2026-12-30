// 點子「猜數字排行榜」的完成版程式碼（setup 和 doGet 在 content.js 的 GUESS_CODE）
const GUESS_BACKEND = String.raw`// saveScore：儲存一筆成績，再回傳最新排行榜
function saveScore(name, count) {
  // 整理暱稱：轉成文字、去掉前後空白、刪掉開頭的公式符號、最多留 10 個字
  name = String(name || '').trim().replace(/^[=+\-@\s]+/, '').slice(0, 10);
  // 把次數轉成數字
  count = Number(count);

  // ! 表示「不是」，|| 表示「或」：暱稱是空的、次數不是整數，或次數小於 1，都不行
  if (!name || !Number.isInteger(count) || count < 1) {
    // 丟出錯誤並停止函式，不會存檔
    throw new Error('資料格式不正確');
  }

  // 拿一把鎖，同一時間只讓一個人存檔
  const lock = LockService.getScriptLock();
  // 如果別人正在存，最多等 10000 毫秒，也就是 10 秒
  lock.waitLock(10000);
  // try 裡面放可能會出錯的程式
  try {
    // 找到目前的試算表
    SpreadsheetApp.getActiveSpreadsheet()
      // 找到「成績」工作表
      .getSheetByName('成績')
      // 在最下面加一列：現在時間、暱稱、次數
      .appendRow([new Date(), name, count]);
    // 要求試算表立刻完成寫入
    SpreadsheetApp.flush();
  // finally 裡的程式，不管有沒有出錯都會執行
  } finally {
    // 把鎖還回去，下一個人才能存檔
    lock.releaseLock();
  }
  // 把最新排行榜交回給前端
  return getTopScores();
}

// getTopScores：讀取前 10 名
function getTopScores() {
  // 找到目前的試算表
  const rows = SpreadsheetApp.getActiveSpreadsheet()
    // 找到「成績」工作表
    .getSheetByName('成績')
    // 選取所有有資料的格子
    .getDataRange()
    // 變成二維陣列，每一列是 [時間, 暱稱, 次數]
    .getValues();

  // 從 rows 開始，一步一步整理，最後把結果交出去
  return rows
    // 跳過第 0 列的標題
    .slice(1)
    // 只留下暱稱和次數都不是空白的列
    .filter(row => row[1] !== '' && row[2] !== '')
    // 排序：次數少的在前面；次數相同時，時間早的在前面
    .sort((a, b) => a[2] - b[2] || a[0] - b[0])
    // 只留下前 10 筆
    .slice(0, 10)
    // 每一列只交出暱稱 name 和次數 count，不交出時間
    .map(row => ({ name: String(row[1]), count: Number(row[2]) }));
}
`;

const GUESS_INDEX = String.raw`<!DOCTYPE html> <!-- 告訴瀏覽器：這是一份 HTML 網頁 -->
<html lang="zh-Hant"> <!-- 網頁從這裡開始，語言是繁體中文 -->
<head> <!-- head 放設定，不會直接顯示在畫面上 -->
  <meta charset="UTF-8"> <!-- 使用 UTF-8 編碼，中文才不會變亂碼 -->
  <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- 配合手機螢幕寬度 -->
  <title>{{titleHtml}}</title> <!-- 瀏覽器分頁上的標題 -->
  <style> /* style 裡面是 CSS，負責外觀 */
    /* 所有元件：計算寬度時把內距和邊框算進去，比較不會超出畫面 */
    * { box-sizing: border-box; }
    /* 整個頁面：內距、字型、文字置中、深灰色字、淺灰色底 */
    body { margin: 0; padding: 20px; font-family: "Microsoft JhengHei", sans-serif; text-align: center; color: #222; background: #f4f5f4; }
    /* 中間的白色區塊：最寬 420px、左右置中、圓角 */
    main { max-width: 420px; margin: auto; padding: 24px; background: #fff; border-radius: 12px; }
    /* 大標題的字大小和顏色 */
    h1 { margin: 0 0 16px; font-size: 26px; color: {{color}}; }
    /* 輸入框：寬度填滿、文字置中、灰色邊框 */
    input { width: 100%; padding: 12px; margin-bottom: 12px; font-size: 18px; text-align: center; border: 1px solid #8a938e; border-radius: 8px; }
    /* 按鈕：寬度填滿、主色底、白色字，滑鼠移上去變成手指 */
    button { width: 100%; padding: 14px; font-size: 18px; color: #fff; background: {{color}}; border: 0; border-radius: 8px; cursor: pointer; }
    /* 不能按的按鈕：變成半透明 */
    button:disabled { opacity: 0.45; cursor: default; }
    /* 提示訊息：粗體，並保留高度，畫面才不會跳動 */
    #message { min-height: 28px; font-size: 18px; font-weight: bold; }
    /* 有 hidden 的元件不顯示 */
    [hidden] { display: none; }
    /* 排行榜表格：寬度填滿，格線合併 */
    table { width: 100%; border-collapse: collapse; }
    /* 表格的每一格：留內距，下方畫一條線 */
    th, td { padding: 8px; border-bottom: 1px solid #ddd; }
  </style>
</head>
<body> <!-- body 裡的內容會顯示在畫面上 -->
  <main> <!-- 主要內容 -->
    <h1>{{titleHtml}}</h1> <!-- 大標題 -->
    <!-- 暱稱輸入框，最多 10 個字；aria-label 是給螢幕閱讀器念的名稱 -->
    <input id="nameInput" maxlength="10" placeholder="你的暱稱" aria-label="暱稱">
    <!-- 數字輸入框，範圍是 1 到 100 -->
    <input id="guessInput" type="number" min="1" max="100" placeholder="1 到 100 的整數" aria-label="猜的數字">
    <button id="guessButton">猜！</button> <!-- 送出猜測的按鈕 -->
    <p id="message" aria-live="polite">猜一個 1 到 100 的整數</p> <!-- 顯示提示訊息 -->
    <p>已猜次數：<span id="count">0</span></p> <!-- span 裡的數字會被程式更新 -->
    <button id="restartButton" hidden>再玩一次</button> <!-- 一開始隱藏，猜中才出現 -->
    <h2>排行榜</h2> <!-- 小標題 -->
    <table id="rankTable"> <!-- 排行榜表格 -->
      <!-- thead 是標題列，tr 是一列，th 是標題格 -->
      <thead><tr><th>名次</th><th>暱稱</th><th>次數</th></tr></thead>
      <!-- tbody 放資料，td 是一般格子，colspan="3" 表示一格佔三欄 -->
      <tbody><tr><td colspan="3">讀取中…</td></tr></tbody>
    </table>
  </main>

  <script>
    // 從這裡開始是 JavaScript，負責遊戲規則

    // el：用 id 找到網頁上的元件；這是函式的簡短寫法，箭頭左邊是輸入，右邊是結果
    const el = id => document.getElementById(id);
    // let 用來宣告之後會改變的變數：answer 是答案，count 是已猜次數
    let answer, count;

    // startGame：開始新的一局
    function startGame() {
      // random 產生 0 到 1 之間的小數，乘 100 再用 floor 去掉小數，加 1 後就是 1 到 100
      answer = Math.floor(Math.random() * 100) + 1;
      // 次數歸零
      count = 0;
      // 把次數顯示在畫面上
      el('count').textContent = count;
      // 顯示開始的提示
      el('message').textContent = '猜一個 1 到 100 的整數';
      // 清空數字輸入框
      el('guessInput').value = '';
      // 讓輸入框可以使用
      el('guessInput').disabled = false;
      // 讓「猜！」可以按
      el('guessButton').disabled = false;
      // 藏起「再玩一次」
      el('restartButton').hidden = true;
    }

    // guess：判斷玩家猜的數字
    function guess() {
      // 如果按鈕已經停用，表示這局結束了，直接離開
      if (el('guessButton').disabled) return;
      // 拿到暱稱，並去掉前後空白
      const name = el('nameInput').value.trim();
      // 如果暱稱是空的
      if (!name) {
        // 顯示提醒
        el('message').textContent = '請先輸入暱稱';
        // 離開函式，不算次數
        return;
      }
      // 拿到輸入框裡的內容，這時候還是文字
      const text = el('guessInput').value;
      // 把文字轉成數字，才能比大小
      const number = Number(text);
      // 如果是空白、不是整數、小於 1，或大於 100
      if (text === '' || !Number.isInteger(number) || number < 1 || number > 100) {
        // 顯示提醒
        el('message').textContent = '請輸入 1 到 100 的整數';
        // 離開函式，不算次數
        return;
      }

      // 次數加 1，和 C++ 的寫法一樣
      count++;
      // 更新畫面上的次數
      el('count').textContent = count;

      // 如果猜的數字比答案大
      if (number > answer) {
        el('message').textContent = '太大了，再小一點'; // 提示玩家猜小一點
      // 否則，如果比答案小
      } else if (number < answer) {
        el('message').textContent = '太小了，再大一點'; // 提示玩家猜大一點
      // 都不是，就是猜中了
      } else {
        // 用 + 把文字和次數接起來
        el('message').textContent = '答對了！你總共猜了 ' + count + ' 次';
        // 停用輸入框
        el('guessInput').disabled = true;
        // 停用「猜！」，成績才不會重複儲存
        el('guessButton').disabled = true;
        // 顯示「再玩一次」
        el('restartButton').hidden = false;
        // google.script.run 是前端通往後端的橋
        google.script.run
          // 成功時，用 showRank 更新排行榜
          .withSuccessHandler(showRank)
          // 失敗時，執行 showError
          .withFailureHandler(showError)
          // 請後端的 saveScore 儲存暱稱和次數
          .saveScore(name, count);
      }
      // 選取輸入框的內容，下次可以直接輸入新數字
      el('guessInput').select();
    }

    // showRank：把排行榜放進表格，list 是後端回傳的前 10 名
    function showRank(list) {
      // 找到表格裡放資料的 tbody
      const body = el('rankTable').querySelector('tbody');
      // 清空舊資料，不然會重複出現
      body.textContent = '';
      // length 是資料筆數，0 表示沒有資料
      if (list.length === 0) {
        // 新增一列，再新增一格
        const cell = body.insertRow().insertCell();
        // 讓這一格佔滿三欄
        cell.colSpan = 3;
        // 顯示說明文字
        cell.textContent = '還沒有人上榜';
      }
      // forEach 會一筆一筆處理：item 是這筆資料，index 是編號，從 0 開始
      list.forEach((item, index) => {
        // 新增一列
        const row = body.insertRow();
        // 第一格是名次，因為編號從 0 開始，所以要加 1
        row.insertCell().textContent = index + 1;
        // 第二格是暱稱
        row.insertCell().textContent = item.name;
        // 第三格是次數
        row.insertCell().textContent = item.count;
      });
    }

    // showError：連不到後端時執行
    function showError() {
      // 顯示錯誤提醒
      el('message').textContent = '連線失敗，請再試一次';
    }

    // addEventListener 表示「發生某件事時，執行某個函式」：按下按鈕就執行 guess
    el('guessButton').addEventListener('click', guess);
    // 在輸入框按下任何按鍵時，檢查是哪一個鍵
    el('guessInput').addEventListener('keydown', event => {
      // 如果是 Enter，也執行 guess
      if (event.key === 'Enter') guess();
    });
    // 按下「再玩一次」，就開始新的一局
    el('restartButton').addEventListener('click', startGame);
    // 網頁一打開，先開始第一局
    startGame();
    // 同時請後端把排行榜送過來
    google.script.run
      // 成功時，用 showRank 顯示排行榜
      .withSuccessHandler(showRank)
      // 失敗時，執行 showError
      .withFailureHandler(showError)
      // 要執行的是後端的 getTopScores
      .getTopScores();
  </script>
</body>
</html>
`;
