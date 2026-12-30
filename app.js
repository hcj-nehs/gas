const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

// 建立元素的小工具：文字一律當純文字處理，不會執行使用者輸入的內容
function make(tag, attrs = {}, ...kids) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => (k === 'onclick' ? node.addEventListener('click', v) : node.setAttribute(k, v)));
  node.append(...kids);
  return node;
}

// 嵌在 Notion 時，瀏覽器可能不讓網頁存資料；存不了也要能正常使用
const store = {
  load() { try { return JSON.parse(localStorage.getItem('gas-course-2')) || {}; } catch { return {}; } },
  save(data) { try { localStorage.setItem('gas-course-2', JSON.stringify(data)); } catch { /* 略過 */ } }
};

const COLORS = [['森林綠', '#1B7F5C'], ['海洋藍', '#1F5FBF'], ['磚瓦紅', '#B5402A'], ['葡萄紫', '#6B3FA0'], ['焦糖橘', '#A84E08']];
const saved = store.load();
const state = { values: saved.values || {}, tasks: saved.tasks || {}, idea: IDEAS[saved.idea] ? saved.idea : 0 };
if (!COLORS.some(c => c[1] === state.values.color)) state.values.color = COLORS[0][1];

const idea = () => IDEAS[state.idea];
const defaults = key => ({
  title: idea().custom ? '我的作品' : idea().name,
  extra: '無', nick: '神秘玩家', intro: idea().custom ? '這是我用程式做的作品' : idea().goal,
  url: '（請先在上面填入你的作品網址）',
  myGoal: '記錄班上同學推薦的書', myColumns: '暱稱、書名、推薦原因',
  myPage: '有暱稱、書名、推薦原因三個輸入框和送出按鈕，下方用卡片列出所有推薦'
}[key] || '');
const BLANK = ['extra', 'url']; // 這些欄位預設留空，不預先填字
const val = key => (state.values[key] || '').trim() || defaults(key);
const html = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function lookup(key) {
  if (key === 'titleJs') return val('title').replace(/[\\']/g, '\\$&');
  if (key.endsWith('Html')) return html(val(key.slice(0, -4)));
  return val(key);
}
const fill = text => text.replace(/\{\{(\w+)\}\}/g, (_, key) => lookup(key));
const clean = code => fill(code).replace(/^»/gm, '');

async function copy(text, button) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const box = make('textarea', { style: 'position:fixed;opacity:0' });
    box.value = text;
    document.body.append(box);
    box.select();
    ok = document.execCommand('copy');
    box.remove();
  }
  const old = button.dataset.label || (button.dataset.label = button.textContent);
  button.textContent = ok ? '已複製' : '無法複製，請手動選取';
  setTimeout(() => (button.textContent = old), 2000);
}

/* ---------- 程式碼區塊 ---------- */
const DYNAMIC = { github: ['index.html', () => GITHUB_ANSWER], guessCode: ['程式碼.gs', () => GUESS_CODE], guessIndex: ['Index.html', () => GUESS_INDEX] };
// 找出一行裡的註解（//、/* */、<!-- -->），換成另一個顏色
const colorComments = line => line.split(/(\/\*.*?\*\/|<!--.*?-->|(?<=^|\s)\/\/.*$)/).filter(Boolean)
  .map(part => (/^(\/\*|<!--|\/\/)/.test(part) ? make('span', { class: 'comment' }, part) : part));
function codeBlock(box, file, source) {
  box.className = 'prompt code';
  box.textContent = '';
  const button = make('button', { class: 'btn', onclick: () => copy(clean(source()), button) }, '複製程式碼');
  const pre = make('pre', { tabindex: '0' });
  const lines = fill(source()).split('\n');
  lines.forEach((line, i) => {
    const end = i < lines.length - 1 ? '\n' : '';
    const parts = colorComments(line.replace(/^»/, ''));
    pre.append(...(line.startsWith('»') ? [make('mark', {}, ...parts)] : parts), end);
  });
  const head = make('span', {}, make('b', {}, file));
  if ($('mark', pre)) head.append('　', make('mark', {}, '黃色'), ' 是這次新增或修改的地方');
  box.append(make('div', { class: 'bar' }, head, button), pre);
}
function drawCode(box) {
  const key = box.dataset.code;
  if (DYNAMIC[key]) codeBlock(box, ...DYNAMIC[key]);
  else codeBlock(box, key.startsWith('index') ? 'Index.html' : '程式碼.gs', () => CODE[key]);
}
$$('[data-code]').forEach(drawCode);

/* ---------- 提示詞 ---------- */
const promptText = key => (key === 'idea' ? ideaPrompt(idea()) : PROMPTS[key]);
$$('[data-prompt]').forEach(box => {
  const key = box.dataset.prompt;
  box.className = 'prompt';
  const button = make('button', { class: 'btn', onclick: () => copy(fill(promptText(key)), button) }, '複製提示詞');
  box.append(make('div', { class: 'bar' }, make('b', {}, '提示詞'), button), make('pre', { tabindex: '0' }));
});

/* ---------- 任務清單 ---------- */
const TASKS = {
  env: ['A1 或 B3 出現程式寫的文字', '我知道在哪裡選函式、按執行', '我會看執行記錄'],
  data: ['有「留言」工作表和標題', 'testAdd 可以新增一列', 'testRead 可以在執行記錄看到資料'],
  front: ['手機可以打開我的網頁', '沒填資料就按送出，會出現提醒', '我能說出為什麼重新整理後留言會消失'],
  connect: ['網頁送出的留言會出現在試算表', '重新整理後留言還在', '同學成功在我的網頁留言', '我能指出前端的哪一行在呼叫後端'],
  change: ['標題和顏色改好了', '網頁只顯示最新 5 則', '挑戰：留言可以加上心情'],
  ideas: ['setup 執行成功，工作表有建立', '網頁可以讀到試算表的資料', '重新整理後資料還在', '我能說出作品的前端、後端、資料庫各做什麼'],
  github: ['作品介紹頁可以打開', '按「打開作品」會到我的作品', '頁面上沒有個人資料']
};
$$('[data-tasks]').forEach(box => {
  const key = box.dataset.tasks;
  box.className = 'tasks';
  box.append(make('h3', {}, '過關條件'));
  TASKS[key].forEach((text, i) => {
    const input = make('input', { type: 'checkbox' });
    input.checked = Boolean(state.tasks[key + i]);
    input.addEventListener('change', () => { state.tasks[key + i] = input.checked; store.save(state); });
    box.append(make('label', {}, input, make('span', {}, text)));
  });
});

/* ---------- 點子 ---------- */
IDEAS.forEach((item, i) => {
  $('#ideaCards').append(make('button', { type: 'button', role: 'radio', onclick: () => { state.idea = i; drawIdea(); update(); } },
    make('b', {}, item.name), make('small', {}, item.level + '｜' + item.learn), make('span', {}, item.why)));
});

function runCheck(rules, code) {
  return rules.map(([label, pattern]) => ({ label, ok: pattern.test(code) }));
}

function drawIdea() {
  const it = idea();
  $$('#ideaCards button').forEach((b, i) => b.setAttribute('aria-checked', i === state.idea));
  $('#customFields').hidden = !it.custom;

  const check = $('#ideaCheck');
  check.textContent = '';
  check.append(make('p', {}, '把 Gemini 給你的程式碼貼進來，檢查名稱有沒有照規格。程式碼不會傳出去，也不會被執行。'));
  Object.entries(ideaChecks(it)).forEach(([file, rules], i) => {
    const area = make('textarea', { id: 'check' + i, rows: '4', spellcheck: 'false' });
    const out = make('div', { 'aria-live': 'polite' });
    const go = () => {
      out.textContent = '';
      if (!area.value.trim()) { out.append(make('p', { class: 'bad' }, '還沒有貼上程式碼。')); return; }
      const results = runCheck(rules, area.value);
      out.append(make('ul', {}, ...results.map(r => make('li', { class: r.ok ? 'ok' : 'bad' }, (r.ok ? '✓ ' : '✗ 未通過：') + r.label))));
      out.append(make('p', {}, results.every(r => r.ok)
        ? '名稱都符合規格。能不能正常執行，要發布後測試才知道。'
        : '有項目未通過。確認有沒有複製完整、有沒有貼錯檔案；都沒問題的話，開新對話重貼一次提示詞。'));
    };
    check.append(make('div', { class: 'pair' }, make('label', { for: 'check' + i }, file), area, make('button', { class: 'btn plain', onclick: go }, '檢查 ' + file), out));
  });

  const answer = $('#ideaAnswer');
  answer.textContent = '';
  if (it.answer) {
    const details = make('details', {}, make('summary', {}, '一直失敗？使用完成版程式碼'), make('div', { 'data-code': 'guessCode' }), make('div', { 'data-code': 'guessIndex' }));
    answer.append(details);
  }
}

function drawBlueprint() {
  const it = idea();
  const columns = it.custom ? ['時間', ...val('myColumns').split(/[、,，]/).map(s => s.trim()).filter(Boolean)] : it.columns;
  const box = $('#blueprint');
  box.textContent = '';
  box.append(
    make('h3', {}, '資料庫'),
    make('div', { class: 'sheet' }, make('div', { class: 'sheet-bar' }, '工作表「' + it.sheet + '」'),
      make('table', {}, make('thead', {}, make('tr', {}, ...columns.map(c => make('th', {}, c)))))),
    make('h3', {}, '後端函式'),
    make('dl', { class: 'functions' }, ...it.functions.flatMap(f => [make('dt', {}, make('code', {}, f[0])), make('dd', {}, f[1])])));
  if (!it.custom) box.append(make('h3', {}, '前端畫面'), make('ul', {}, ...it.page.map(p => make('li', {}, p))));
}

/* ---------- 輸入 ---------- */
COLORS.forEach(([name, value]) => $('#colors').append(make('button', { type: 'button', role: 'radio', 'data-value': value,
  onclick: () => { state.values.color = value; update(); } }, make('i', { style: 'background:' + value }), name)));
$$('[data-key]').forEach(input => input.addEventListener('input', () => { state.values[input.dataset.key] = input.value; update(); }));

function update() {
  store.save(state);
  $$('[data-key]').forEach(input => {
    const key = input.dataset.key;
    const text = state.values[key] ?? (BLANK.includes(key) ? '' : defaults(key));
    if (input.value !== text) input.value = text;
  });
  $$('#colors button').forEach(b => b.setAttribute('aria-checked', b.dataset.value === val('color')));
  drawBlueprint();
  $$('[data-prompt]').forEach(box => {
    const pre = $('pre', box);
    pre.textContent = '';
    promptText(box.dataset.prompt).split(/(\{\{\w+\}\})/).forEach(part =>
      pre.append(part.startsWith('{{') ? make('mark', {}, fill(part)) : part));
  });
  $$('[data-code]').filter(box => DYNAMIC[box.dataset.code]).forEach(drawCode);

  const url = (state.values.url || '').trim();
  $('#urlHint').textContent = !url ? '' : /^https:\/\/script\.google\.com\/.+\/exec$/.test(url)
    ? '網址格式正確。' : '網址應該以 https://script.google.com/ 開頭，以 /exec 結尾。請重新複製。';
}

/* ---------- 示範：真的執行第 4 課的程式，只把 Google 服務換成模擬的 ---------- */
function mockGoogle(code) {
  return `
    const now = () => new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    const rows = [['時間', '暱稱', '留言'], [now(), '小明', '這是第一則留言']];
    const tell = log => parent.postMessage({ demo: true, log, rows: rows.slice(1) }, '*');
    const SpreadsheetApp = { getActiveSpreadsheet: () => ({ getSheetByName: () => ({
      appendRow(r) { rows.push(r.map(x => x instanceof Date ? now() : String(x))); tell('後端在試算表新增一列'); },
      getDataRange: () => ({ getDisplayValues: () => rows.map(r => [...r]) }) }) }) };
    ${code}
    const runner = (good, bad) => ({
      withSuccessHandler: f => runner(f, bad), withFailureHandler: f => runner(good, f),
      addMessage: (...a) => call('addMessage', addMessage, a, good, bad), getMessages: () => call('getMessages', getMessages, [], good, bad) });
    const call = (name, f, a, good, bad) => {
      tell('前端呼叫 ' + name + '(' + a.join(', ') + ')');
      setTimeout(() => { let r; try { r = f(...a); } catch (e) { tell('後端拒絕：' + e.message); return bad(e); }
        tell('後端回傳 ' + r.length + ' 則留言，前端更新畫面'); good(r); }, 500);
    };
    const google = { script: { run: runner() } };`;
}
function demoPage(index, code) {
  return clean(index).replace('<script>', () => '<script>' + mockGoogle(clean(code)) + '<\/script>\n<script>');
}
addEventListener('message', event => {
  if (event.source !== $('#demo').contentWindow || !event.data?.demo) return;
  const log = $('#demoLog');
  if (event.data.log.startsWith('前端呼叫')) log.textContent = '';
  log.append(make('li', {}, event.data.log));
  const body = $('#demoSheet tbody');
  body.textContent = '';
  event.data.rows.forEach((row, i) => body.append(make('tr', i && i === event.data.rows.length - 1 ? { class: 'new' } : {}, ...row.map(x => make('td', {}, x)))));
});

/* ---------- 分頁 ---------- */
function route() {
  const id = $$('.page').some(p => '#' + p.id === location.hash) ? location.hash.slice(1) : 'start';
  $$('.page').forEach(p => p.classList.toggle('on', p.id === id));
  $$('.tabs a').forEach(a => {
    const on = a.hash === '#' + id;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    if (on) a.parentElement.scrollLeft = a.offsetLeft - 40;
  });
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
drawIdea();
update();
route();
$('#demo').srcdoc = demoPage(CODE.index4, CODE.code4);
