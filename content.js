// 課程的程式碼、點子和提示詞都在這裡。
// 程式碼中以 » 開頭的行會標成黃色（這一課新增或修改的地方），複製時會自動去掉 »。

/* ==================== 第 1 週：留言板範例 ==================== */
const CODE = {};

CODE.code1 = String.raw`// function 是「函式」：把一段程式取名叫 hello，執行 hello 就會跑大括號裡的內容
function hello() {
  // const 用來替資料取名字，取好之後不能再指向別的資料
  // 由左往右讀：試算表服務 → 目前這份試算表 → 所有工作表 → 第 0 個，也就是最左邊那一個
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

  // getRange('A1') 找到 A1 格，setValue(...) 把括號裡的文字寫進去
  sheet.getRange('A1').setValue('你好，我是程式寫的！');

  // 在下方的「執行記錄」顯示文字，就像 C++ 的 cout
  console.log('執行完成');
}
`;

const SETUP = String.raw`// ===== 準備資料庫 =====

// setup：建立資料表，只需要執行一次
function setup() {
  // 取得目前這份試算表，取名叫 book
  const book = SpreadsheetApp.getActiveSpreadsheet();

  // 如果已經找得到名為「留言」的工作表
  if (book.getSheetByName('留言')) {
    // 就在執行記錄提醒一下
    console.log('「留言」工作表已經存在');
    // return 會立刻離開函式，下面的程式不會執行，舊資料才不會被動到
    return;
  }

  // 新增「留言」工作表，並用 appendRow 寫入第一列標題；中括號 [ ] 是陣列
  book.insertSheet('留言').appendRow(['時間', '暱稱', '留言']);

  // 顯示完成訊息
  console.log('資料表建立完成');
}

// getSheet：找到「留言」工作表，其他函式都會用到，所以獨立寫成一個
function getSheet() {
  // return 把找到的工作表交給呼叫它的人
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName('留言');
}
`;
const TESTS = String.raw`
// ===== 測試用：不用打開網頁，也能檢查後端 =====

// testAdd：手動新增一筆
function testAdd() {
  // 呼叫上面的 addMessage，括號裡依序是暱稱和留言
  addMessage('小明', '這是第一則留言');
  // 顯示完成訊息
  console.log('新增完成');
}

// testRead：手動讀取
function testRead() {
  // 先執行 getMessages 拿到資料，再顯示在執行記錄
  console.log(getMessages());
}
`;
const READ = String.raw`
// ===== 讀取資料 =====

// getMessages：拿到所有留言，新的排前面
function getMessages() {
  // getDataRange 選取所有有資料的格子，getDisplayValues 把它們變成二維陣列
  // rows[0] 是標題列，rows[1] 是第一則留言，rows[1][2] 是第一則留言的內容
  const rows = getSheet().getDataRange().getDisplayValues();

  // slice(1) 從第 1 列開始拿，跳過第 0 列的標題；reverse() 把順序顛倒，最新的就會在最前面
  return rows.slice(1).reverse();
}
`;
const WRITE = String.raw`
// ===== 寫入資料 =====

// addMessage：新增一則留言，name 是暱稱，text 是留言內容
function addMessage(name, text) {
  // appendRow 在最下面加一列；new Date() 是現在的時間
  getSheet().appendRow([new Date(), name, text]);
}
`;
const DOGET = String.raw`
// ===== 顯示網頁 =====

// doGet：有人打開網址時，Google 會自動執行它，所以名稱不能改
function doGet() {
  // 讀取 Index.html，把它變成網頁送給對方
  return HtmlService.createHtmlOutputFromFile('Index')
    // 設定瀏覽器分頁上顯示的標題
    .setTitle('班級留言板')
    // 讓網頁寬度配合手機螢幕，字才不會太小
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
`;
const SAFE_WRITE = String.raw`
// ===== 寫入資料 =====

// addMessage：先檢查，再新增一列，最後回傳最新留言
function addMessage(name, text) {
  // 用下面的 clean 整理暱稱，最多留 10 個字
  name = clean(name, 10);
  // 整理留言，最多留 50 個字
  text = clean(text, 50);

  // === '' 表示「是空的」，|| 表示「或」：只要有一個是空的就不行
  if (name === '' || text === '') {
    // throw 會丟出錯誤並停止函式，前端會收到這段文字
    throw new Error('暱稱和留言都要填');
  }

  // 檢查通過，在最下面加一列：現在時間、暱稱、留言
  getSheet().appendRow([new Date(), name, text]);

  // 把最新的所有留言交回給前端
  return getMessages();
}

// clean：整理文字，value 是原本的內容，max 是最多幾個字
function clean(value, max) {
  // String 轉成文字 → trim 去掉前後空白
  // → replace 刪掉開頭的 = + - @，避免被試算表當成公式
  // → slice(0, max) 只留下前 max 個字
  return String(value).trim().replace(/^[=+\-@\s]+/, '').slice(0, max);
}
`;
// 把整段程式標成「新增」
const added = text => text.split('\n').map(line => (line ? '»' + line : line)).join('\n');

CODE.code2 = SETUP + WRITE + READ + TESTS;
CODE.code3 = SETUP + WRITE + READ + TESTS + added(DOGET);
CODE.code4 = SETUP + added(SAFE_WRITE) + READ + TESTS + DOGET;

// 挑戰版：每一組是 [原本的程式, 換成的程式]
CODE.code5 = [
  ["  book.insertSheet('留言').appendRow(['時間', '暱稱', '留言']);",
    "»  // 標題多一個「心情」\n»  book.insertSheet('留言').appendRow(['時間', '暱稱', '留言', '心情']);"],
  ['function addMessage(name, text) {', '»// 多收一個 mood，代表心情\n»function addMessage(name, text, mood) {'],
  ['  text = clean(text, 50);\n', '  text = clean(text, 50);\n»  // 整理心情，表情符號很短，最多留 5 個字就夠\n»  mood = clean(mood, 5);\n'],
  ['  getSheet().appendRow([new Date(), name, text]);', '»  // 最後多寫一格心情\n»  getSheet().appendRow([new Date(), name, text, mood]);'],
  ["  addMessage('小明', '這是第一則留言');", "»  // 測試時也要多給一個心情\n»  addMessage('小明', '這是第一則留言', '😀');"]
].reduce((code, [from, to]) => code.replace(from, to), SETUP + SAFE_WRITE + READ + TESTS + DOGET);

function boardIndex(lesson) {
  const only = (n, text) => (lesson >= n ? text : '');
  const mark = n => (lesson === n ? '»' : '');
  const m5 = mark(5), m4 = mark(4);
  return String.raw`<!DOCTYPE html> <!-- 告訴瀏覽器：這是一份 HTML 網頁 -->
<html lang="zh-Hant"> <!-- 網頁從這裡開始，語言是繁體中文 -->
<head> <!-- head 放設定，不會直接顯示在畫面上 -->
  <meta charset="UTF-8"> <!-- 使用 UTF-8 編碼，中文才不會變亂碼 -->
  <style> /* style 裡面是 CSS，負責外觀 */
    /* 整個頁面：最寬 480px，左右置中，留一點邊距，使用沒有襯線的字型 */
    body { max-width: 480px; margin: 24px auto; padding: 0 16px; font-family: sans-serif; }
    /* 大標題的顏色，# 後面是色碼 */
    h1 { color: #1B7F5C; }
    /* 輸入框、選單、按鈕共用：寬度填滿、內距 12px、下方留空、字大小 16px */
    input, select, button { box-sizing: border-box; width: 100%; padding: 12px; margin-bottom: 10px; font-size: 16px; }
    /* 按鈕：白色字、綠色底、沒有邊框、圓角 6px */
    button { color: white; background: #1B7F5C; border: 0; border-radius: 6px; }
    /* 每一則留言：下方留空，太長的字會自動換行 */
    li { margin-bottom: 8px; overflow-wrap: anywhere; }
  </style>
</head>
<body> <!-- body 裡的內容會顯示在畫面上 -->
  <h1>班級留言板</h1> <!-- h1 是大標題 -->
  <!-- id 是元件的名字，讓程式找得到它；maxlength 限制字數；placeholder 是灰色提示字 -->
  <input id="nameInput" maxlength="10" placeholder="暱稱">
  <!-- 第二個輸入框，用來填留言 -->
  <input id="textInput" maxlength="50" placeholder="想說的話">
${only(5, `${m5}  <!-- select 是下拉選單，每個 option 是一個選項 -->
${m5}  <select id="moodInput">
${m5}    <option>😀</option> <!-- 開心 -->
${m5}    <option>😴</option> <!-- 想睡 -->
${m5}    <option>🔥</option> <!-- 充滿幹勁 -->
${m5}  </select>
`)}  <!-- onclick 表示按下按鈕時，執行下面的 send 函式 -->
  <button id="sendButton" onclick="send()">送出</button>
  <p id="status"></p> <!-- 空的段落，用來顯示提示訊息 -->
  <ul id="list"></ul> <!-- 空的清單，留言會放進這裡 -->

  <script>
    // 從這裡開始是 JavaScript，負責讓網頁動起來

    // find：用 id 找到網頁上的元件，因為常用到，所以寫成短短的函式
    function find(id) {
      // document 是整個網頁，getElementById 是「用 id 找元件」
      return document.getElementById(id);
    }

    // send：按下「送出」時執行
    function send() {
      // value 是輸入框裡的文字，trim() 去掉前後空白
      const name = find('nameInput').value.trim();
      // 用同樣的方法拿到留言
      const text = find('textInput').value.trim();
${only(5, `${m5}      // 拿到選單目前選的心情
${m5}      const mood = find('moodInput').value;
`)}
      // 如果暱稱或留言是空的
      if (name === '' || text === '') {
        // textContent 是元件顯示的文字，把它換成提醒
        find('status').textContent = '暱稱和留言都要填';
        // 離開函式，不送出
        return;
      }

${lesson === 3 ? `      // 把留言加到畫面上，注意：這裡沒有存進試算表
      addLine(name, text);
      // 清空留言輸入框，方便寫下一則
      find('textInput').value = '';
      // 清掉之前的提醒文字
      find('status').textContent = '';
` : `${m4}      // 告訴使用者正在處理
${m4}      find('status').textContent = '傳送中…';
${m4}      // disabled = true 讓按鈕暫時不能按，避免重複送出
${m4}      find('sendButton').disabled = true;
${m4}      // google.script.run 是前端通往後端的橋，請後端執行函式
${m4}      google.script.run
${m4}        // 如果成功，就執行 sent，並把後端回傳的資料交給它
${m4}        .withSuccessHandler(sent)
${m4}        // 如果失敗，就執行 showError
${m4}        .withFailureHandler(showError)
${lesson === 5 ? `»        // 呼叫後端的 addMessage，這次多送一個 mood
»        .addMessage(name, text, mood);` : `${m4}        // 要執行的是後端的 addMessage，名稱要和 程式碼.gs 一模一樣
${m4}        .addMessage(name, text);`}
`}    }

    // addLine：在清單加上一行留言
${lesson === 5 ? `»    // 多收一個 mood
»    function addLine(name, text, mood) {
      // 建立一個新的清單項目 li，這時候還沒放到畫面上
      const line = document.createElement('li');
»      // 用 + 把心情、暱稱、冒號和留言接成一句話
»      line.textContent = mood + ' ' + name + '：' + text;` : `    function addLine(name, text) {
      // 建立一個新的清單項目 li，這時候還沒放到畫面上
      const line = document.createElement('li');
      // 用 + 把暱稱、冒號和留言接成一句話，放進 li
      line.textContent = name + '：' + text;`}
      // append 把 li 放到清單的最後面，畫面上就看得到了
      find('list').append(line);
    }
${only(4, `
${m4}    // sent：留言存好之後執行，rows 是後端回傳的二維陣列
${m4}    function sent(rows) {
${m4}      // 清空留言輸入框
${m4}      find('textInput').value = '';
${m4}      // 用最新資料更新畫面
${m4}      showMessages(rows);
${m4}    }

${m4}    // showMessages：把所有留言顯示出來
${m4}    function showMessages(rows) {
${m4}      // 清掉「傳送中」或「讀取中」
${m4}      find('status').textContent = '';
${m4}      // 讓按鈕可以再按
${m4}      find('sendButton').disabled = false;
${m4}      // 先清空舊清單，不然留言會重複出現
${m4}      find('list').textContent = '';
${m4}      // 從 rows 一次拿出一列，取名叫 row，直到全部拿完
${m4}      for (const row of rows) {
${lesson === 5 ? `»        // row[1] 是暱稱，row[2] 是留言，row[3] 是心情
»        addLine(row[1], row[2], row[3]);` : `${m4}        // row[0] 是時間，row[1] 是暱稱，row[2] 是留言
${m4}        addLine(row[1], row[2]);`}
${m4}      }
${m4}    }

${m4}    // showError：後端出錯時執行，error 裡有錯誤的內容
${m4}    function showError(error) {
${m4}      // error.message 就是後端 throw 出來的那段文字
${m4}      find('status').textContent = '失敗：' + error.message;
${m4}      // 讓按鈕可以再按，使用者才能重試
${m4}      find('sendButton').disabled = false;
${m4}    }

${m4}    // 下面的程式不在函式裡，所以網頁一打開就會執行
${m4}    find('status').textContent = '讀取中…';
${m4}    // 請後端把目前的留言送過來
${m4}    google.script.run
${m4}      // 成功時，用 showMessages 顯示留言
${m4}      .withSuccessHandler(showMessages)
${m4}      // 失敗時，用 showError 顯示原因
${m4}      .withFailureHandler(showError)
${m4}      // 要執行的是後端的 getMessages
${m4}      .getMessages();
`)}  </script>
</body>
</html>
`;
}
CODE.index3 = boardIndex(3);
CODE.index4 = boardIndex(4);
CODE.index5 = boardIndex(5);

/* ==================== 第 2 週：點子庫 ==================== */
// functions：[寫法, 說明]
const IDEAS = [
  { name: '單字小測驗', level: '入門', goal: '從試算表讀取單字，讓玩家做選擇題',
    why: '換掉試算表裡的單字，網頁題目就跟著變。', learn: '讀取',
    sheet: '單字', columns: ['英文', '中文'], sample: '放 6 組高中程度的英文單字和中文意思',
    functions: [['getWords()', '回傳所有單字，格式是 [{ en: "apple", zh: "蘋果" }]']],
    page: ['按「開始測驗」後，把單字打亂順序，一次出一題，每個單字只考一次。', '每題顯示中文，提供 3 個不重複的英文選項，其中一個是正確答案。', '選擇後立刻顯示對或錯，並出現「下一題」按鈕。', '全部做完顯示「答對 N 題，共 M 題」和「再測一次」按鈕。'] },
  { name: '飲料團購單', level: '入門', goal: '讓大家填寫飲料訂單，並自動統計數量',
    why: '不用再一則一則數訊息，訂單自動加總。', learn: '寫入、讀取、加總',
    sheet: '訂單', columns: ['時間', '暱稱', '飲料', '甜度', '數量'], sample: '放 2 筆範例訂單',
    functions: [['addOrder(name, drink, sweet, amount)', '檢查 amount 是 1 到 10 的整數，新增一筆訂單，回傳 getOrders()'], ['getOrders()', '回傳所有訂單，格式是 [{ name, drink, sweet, amount }]']],
    page: ['表單有暱稱、飲料選單（紅茶、綠茶、奶茶、多多綠）、甜度選單（正常、半糖、無糖）和數量。', '表單下方用表格列出所有訂單。', '最下方顯示每種飲料各要幾杯，以及總共幾杯。'] },
  { name: '讀書打卡', level: '入門', goal: '記錄大家的讀書時間，並顯示累計排行',
    why: '考前和朋友一起累積時間。', learn: '寫入、分組加總',
    sheet: '打卡', columns: ['時間', '暱稱', '科目', '分鐘'], sample: '放 3 筆範例，其中兩筆是同一個暱稱',
    functions: [['addStudy(name, subject, minutes)', '檢查 minutes 是 1 到 300 的整數，新增一筆紀錄，回傳 getSummary()'], ['getSummary()', '把同一個暱稱的分鐘加總，由多到少排序，回傳 [{ name, minutes }]']],
    page: ['表單有暱稱、科目選單（國文、英文、數學、其他）和分鐘數。', '下方顯示累計排行榜，每個人有一條橫條，長度代表總分鐘數。'] },
  { name: '班級投票', level: '中等', goal: '讓大家投票，並用長條圖顯示結果',
    why: '決定園遊會賣什麼、班服選哪件。', learn: '修改既有資料',
    sheet: '投票', columns: ['選項', '票數'], sample: '放 4 個選項：披薩、炸雞、火鍋、壽司，票數都是 0',
    functions: [['vote(option)', '找到該選項，票數加 1，回傳 getVotes()；找不到選項就丟出錯誤'], ['getVotes()', '回傳所有選項，格式是 [{ option, count }]']],
    page: ['每個選項有一個投票按鈕、一條橫條和票數，橫條長度代表票數比例；總票數是 0 時長度為 0。', '投票後停用所有投票按鈕，顯示「謝謝你的投票」，直到重新整理網頁。'] },
  { name: '猜數字排行榜', level: '中等', goal: '玩猜數字遊戲，並把成績存成排行榜',
    why: '把 C++ 常見的練習題變成可以分享的遊戲。', learn: '寫入、排序', answer: true,
    sheet: '成績', columns: ['時間', '暱稱', '次數'], sample: '放 3 筆範例：小明 7 次、小華 5 次、小美 9 次',
    functions: [['saveScore(name, count)', '檢查 count 是 1 以上的整數，新增一筆成績，回傳 getTopScores()'], ['getTopScores()', '依次數由少到多，回傳前 10 名，格式是 [{ name, count }]']],
    page: ['遊戲隨機產生 1 到 100 的整數答案，不可以顯示在畫面上。', '玩家先填暱稱再輸入數字。暱稱空白，或數字不是 1 到 100 的整數時，顯示提醒，不算次數。', '猜錯顯示「太大了，再小一點」或「太小了，再大一點」，並顯示已猜次數。', '猜中後存一次成績，更新排行榜，並出現「再玩一次」按鈕。'] },
  { name: '匿名許願牆', level: '挑戰', goal: '讓大家許願，並可以替別人的願望按讚',
    why: '收集大家對班級活動的想法。', learn: '新增、尋找、修改',
    sheet: '許願', columns: ['編號', '內容', '讚數'], sample: '放 2 則範例願望，編號是 1 和 2，讚數是 0',
    functions: [['addWish(text)', '編號是目前最大編號加 1，讚數是 0，新增一列，回傳 getWishes()'], ['likeWish(id)', '找到編號相同的那一列，讚數加 1，回傳 getWishes()；找不到就丟出錯誤'], ['getWishes()', '依讚數由多到少排序，回傳 [{ id, text, likes }]']],
    page: ['上方有願望輸入框，最多 40 個字。', '願望用卡片排列，每張卡片有內容、讚數和按讚按鈕。', '同一則願望按過讚後，按鈕停用，直到重新整理網頁。'] },
  { name: '自己的點子', level: '自由', custom: true, learn: '自己設計',
    why: '先想清楚要存什麼資料，再請 AI 寫。', sheet: '資料',
    functions: [['addItem(item)', 'item 是一個物件，包含時間以外的每個欄位；新增一列，時間由後端填入，回傳 getItems()'], ['getItems()', '回傳所有資料的物件陣列，新的排前面']] }
];

function ideaPrompt(idea) {
  const names = idea.functions.map(f => f[0].split('(')[0]).join('、');
  const list = rows => rows.map(r => '- ' + r).join('\n');
  const columns = idea.custom ? '時間、{{myColumns}}' : idea.columns.join('、');
  return `你是 Google Apps Script 老師，請幫高一學生寫一個網頁小工具。

【目標】
做一個「{{title}}」：${idea.custom ? '{{myGoal}}' : idea.goal}。

【檔案】剛好兩個檔案，名稱請完全照寫。
- 程式碼.gs：後端，負責讀寫 Google 試算表。
- Index.html：前端，HTML、CSS、JavaScript 都寫在這一個檔案。

【資料庫】
- 工作表名稱是「${idea.sheet}」，第 1 列是標題，欄位依序是：${columns}。
- 用 SpreadsheetApp.getActiveSpreadsheet() 取得試算表。

【後端函式】名稱與參數請完全照寫。
- setup()：如果沒有「${idea.sheet}」工作表就建立，${idea.custom ? '只寫入標題列' : '寫入標題，並' + idea.sample}；已經有就不要更動資料。
- doGet()：用 HtmlService.createHtmlOutputFromFile('Index') 回傳網頁，並用 addMetaTag 加上 viewport。
${list(idea.functions.map(f => f[0] + '：' + f[1]))}

【前端畫面】
${idea.custom ? '- {{myPage}}' : list(idea.page)}
- 標題是「{{title}}」，主色是 {{color}}，按鈕用主色底、白色字。
- 繁體中文，手機寬度也不會超出畫面。
- 我的額外要求：{{extra}}

【前後端連接】
- 前端只用 google.script.run 呼叫 ${names}，不要使用 fetch。
- 網頁一打開就呼叫 ${idea.functions[idea.functions.length - 1][0]} 載入資料。
- 每次呼叫都要有 withSuccessHandler 和 withFailureHandler；失敗時在畫面顯示錯誤訊息。
- 等待後端時停用送出按鈕，避免重複送出。
- 後端不要回傳 Date 物件，日期要先轉成文字，否則前端會收不到資料。

【安全】
- 後端要再檢查一次資料：文字去掉前後空白和開頭的 = + - @ 符號，最多 50 個字，必填欄位不可以是空的。
- 會寫入資料的函式使用 LockService，並在 finally 裡釋放。
- 前端用 textContent 顯示使用者輸入的文字，不要用 innerHTML。

【限制】
- 不要使用外部套件、外部圖片或外部字型，不要加規格以外的功能。

【輸出】
- 給我兩個完整的程式碼區塊，前面分別標明 程式碼.gs 和 Index.html。
- 不要省略任何程式碼。
- 每一行程式的上方或後方都要有繁體中文註解，用剛學完 C++ 基礎的高一學生看得懂的話，說明那一行在做什麼；只有括號的行不用。`;
}

const GUESS_CODE = String.raw`// setup：建立資料表，只需要執行一次
function setup() {
  // 取得目前這份試算表
  const book = SpreadsheetApp.getActiveSpreadsheet();
  // 如果「成績」工作表已經存在，就直接離開，不動到舊資料
  if (book.getSheetByName('成績')) return;
  // 新增「成績」工作表
  const sheet = book.insertSheet('成績');
  // 寫入第一列標題
  sheet.appendRow(['時間', '暱稱', '次數']);
  // 寫入三筆範例，new Date() 是現在的時間
  sheet.appendRow([new Date(), '小明', 7]); // 範例 1
  sheet.appendRow([new Date(), '小華', 5]); // 範例 2
  sheet.appendRow([new Date(), '小美', 9]); // 範例 3
}

// doGet：有人打開網址時，Google 會自動執行它，所以名稱不能改
function doGet() {
  // 讀取 Index.html，把它變成網頁送給對方
  return HtmlService.createHtmlOutputFromFile('Index')
    // 設定瀏覽器分頁上顯示的標題
    .setTitle('{{titleJs}}')
    // 讓網頁寬度配合手機螢幕
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

` + GUESS_BACKEND;

/* ==================== 其他提示詞 ==================== */
const PROMPTS = {
  github: String.raw`你是網頁設計師，請幫高一學生做一頁作品介紹網頁，要放在 GitHub Pages。

【目標】
做一個檔案 index.html，介紹我的作品，並讓訪客點按鈕去使用。

【內容】請依照這個順序，文字照寫。
1. 大標題：「{{title}}」
2. 作者：「作者：{{nick}}」
3. 一句介紹：「{{intro}}」
4. 一個大按鈕，文字是「打開作品」，在新分頁開啟這個網址：
{{url}}
5. 小標題「我用了哪些技術」，下面三張卡片：
   - 「HTML」：前端，大家看到的畫面
   - 「Apps Script」：後端，負責處理資料
   - 「Google Sheet」：資料庫，保存每一筆資料

【畫面】
- 主色 {{color}}，按鈕用主色底、白色字；繁體中文；手機上卡片改成直向排列。

【限制】
- HTML 和 CSS 都寫在 index.html，不要使用 JavaScript、外部套件、外部圖片或外部字型。
- 不要用 iframe 嵌入作品，不要加規格以外的內容。

【輸出】
- 給我一個完整的 index.html 程式碼區塊，不要省略任何程式碼。
- 每一行程式的上方或後方都要有繁體中文註解，用剛學完 C++ 基礎的高一學生看得懂的話，說明那一行在做什麼；只有括號的行不用。`,

  rescue: String.raw`你是有耐心的 Google Apps Script 老師。我是高一學生，程式出了問題，請幫我修好。

【我正在做的事】
用 Apps Script 做網頁，資料存在 Google 試算表。後端是 程式碼.gs，前端是 Index.html，兩邊用 google.script.run 連接。

【我做了什麼動作】
（例如：按下執行、打開網頁、按送出）

【結果看到什麼】
（把錯誤訊息完整貼在這裡）

【請這樣回答】
1. 用一句話告訴我最可能的原因，並說明問題在前端、後端還是資料庫。
2. 如果要改程式，給我那個檔案的完整程式碼，並標明檔名。
3. 如果是操作問題，一步一步告訴我要按哪裡。
4. 不要改檔名、函式名稱和工作表名稱，不要加新功能。

【我的程式碼】
（把 程式碼.gs 和 Index.html 的內容貼在這行下面）
`
};

const GITHUB_ANSWER = String.raw`<!DOCTYPE html> <!-- 告訴瀏覽器：這是一份 HTML 網頁 -->
<html lang="zh-Hant"> <!-- 網頁從這裡開始，語言是繁體中文 -->
<head> <!-- head 放設定，不會直接顯示在畫面上 -->
  <meta charset="UTF-8"> <!-- 使用 UTF-8 編碼，中文才不會變亂碼 -->
  <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- 配合手機螢幕寬度 -->
  <title>{{titleHtml}}</title> <!-- 瀏覽器分頁上的標題 -->
  <style> /* style 裡面是 CSS，負責外觀 */
    /* 整個頁面：內距、字型、文字置中、深灰色字 */
    body { margin: 0; padding: 48px 20px; font-family: "Microsoft JhengHei", sans-serif; text-align: center; color: #222; }
    /* 大標題的字大小和顏色 */
    h1 { font-size: 36px; color: {{color}}; }
    /* 把連結做成按鈕的樣子：主色底、白色字、圓角、沒有底線 */
    .play { display: inline-block; margin: 20px 0 40px; padding: 16px 40px; font-size: 20px; color: #fff; background: {{color}}; border-radius: 8px; text-decoration: none; }
    /* 卡片區：分成三欄，每欄一樣寬，間隔 16px */
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; max-width: 800px; margin: auto; }
    /* 每張卡片：內距、灰色邊框、圓角 */
    .card { padding: 20px; border: 1px solid #ccc; border-radius: 8px; }
    /* 螢幕寬度在 600px 以下（例如手機）時，改成一欄 */
    @media (max-width: 600px) { .cards { grid-template-columns: 1fr; } }
  </style>
</head>
<body> <!-- body 裡的內容會顯示在畫面上 -->
  <h1>{{titleHtml}}</h1> <!-- 大標題 -->
  <p>作者：{{nickHtml}}</p> <!-- p 是一段文字 -->
  <p>{{introHtml}}</p> <!-- 作品介紹 -->
  <!-- a 是連結，href 是要前往的網址，target="_blank" 表示用新分頁打開 -->
  <!-- rel="noopener" 讓新分頁不能控制這個網頁，比較安全 -->
  <a class="play" href="{{urlHtml}}" target="_blank" rel="noopener">打開作品</a>
  <h2>我用了哪些技術</h2> <!-- 小標題 -->
  <!-- div 是一個區塊，class 用來套用上面 CSS 的樣式 -->
  <div class="cards">
    <div class="card"><h3>HTML</h3><p>前端，大家看到的畫面</p></div> <!-- 第一張卡片 -->
    <div class="card"><h3>Apps Script</h3><p>後端，負責處理資料</p></div> <!-- 第二張卡片 -->
    <div class="card"><h3>Google Sheet</h3><p>資料庫，保存每一筆資料</p></div> <!-- 第三張卡片 -->
  </div>
</body>
</html>
`;

/* ==================== 檢查規則 ==================== */
function ideaChecks(idea) {
  const names = idea.functions.map(f => f[0].split('(')[0]);
  const hasFunction = n => ['有 ' + n + ' 函式', new RegExp('function\\s+' + n + '\\s*\\(')];
  return {
    '程式碼.gs': [...['setup', 'doGet', ...names].map(hasFunction),
      ['使用「' + idea.sheet + '」工作表', new RegExp('[\'"`]' + idea.sheet + '[\'"`]')],
      ['會開啟 Index 檔案', /createHtmlOutputFromFile\(\s*['"`]Index['"`]\s*\)/]],
    'Index.html': [['有 google.script.run', /google\s*\.\s*script\s*\.\s*run/],
      ...names.filter(n => !(idea.optional || []).includes(n)).map(n => ['會呼叫 ' + n, new RegExp('\\.\\s*' + n + '\\s*\\(')]),
      ['有處理失敗的情況', /withFailureHandler/],
      ['程式碼有完整結尾 </html>', /<\/html>\s*$/i]]
  };
}
