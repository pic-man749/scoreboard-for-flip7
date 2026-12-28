/* スコアボード for フリップ7  */
'use strict';
(() => {
  // ================= 定数 =================
  const KEY = {
    current: 'flip7.current.v1',
    history: 'flip7.history.v1',
    prefs: 'flip7.prefs.v1',
    lastPlayers: 'flip7.lastPlayers.v1',
  };
  const MIN_PLAYERS = 2;
  const MAX_PLAYERS = 20;
  const DEFAULT_TARGET = 200;
  const FLIP7_BONUS = 15;
  const MODS = [2, 4, 6, 8, 10];
  // 数字カード 0〜12 の色（実物のカードの数字の色に合わせる）
  const NUM_COLORS = ['#e32a86', '#c4b09e', '#d9e030', '#e5506f', '#55c4c6', '#3fae55', '#b44fae',
    '#de8480', '#b5de82', '#f0962e', '#e62a33', '#7fa9ea', '#8f8078'];
  const SEAT_COLORS = ['#e5533f', '#f28c38', '#d99a0b', '#5cb87a', '#2a9d8f', '#3f8fd6', '#5b3fa8', '#d2569a'];

  const ICON = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19" cy="12" r="2.4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
    undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/></svg>',
    flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9 9 0 00-7 3.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    trophy: '<svg viewBox="0 0 64 64"><path d="M18 8h28v14a14 14 0 01-28 0z" fill="#f8c846" stroke="#4a2a78" stroke-width="4" stroke-linejoin="round"/><path d="M18 13H9v4a10 10 0 0010 10M46 13h9v4a10 10 0 01-10 10" fill="none" stroke="#4a2a78" stroke-width="4" stroke-linecap="round"/><path d="M32 36v10M22 56h20l-3-10H25z" fill="#f28c38" stroke="#4a2a78" stroke-width="4" stroke-linejoin="round"/><path d="M27 15l2 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V9M7 14l5-5 5 5M5 4h14"/></svg>',
  };

  // ================= 保存 =================
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try {
        if (value === null || value === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(value));
      } catch { toast('ブラウザへの保存に失敗しました'); }
    },
  };

  let current = store.get(KEY.current, null);
  let history = store.get(KEY.history, []);
  if (!Array.isArray(history)) history = [];
  const prefs = Object.assign({ sort: 'rank', tab: 'board', inputMode: 'cards', roundMode: 'player' }, store.get(KEY.prefs, {}));

  const ui = {
    view: current ? 'game' : 'home',
    setup: null,
    sheet: null, // { pid, entry }
    histId: null,
  };

  const saveCurrent = () => { if (current) current.updatedAt = Date.now(); store.set(KEY.current, current); };
  const saveHistory = () => store.set(KEY.history, history);
  const savePrefs = () => store.set(KEY.prefs, prefs);

  // ================= ユーティリティ =================
  const $ = (sel, root = document) => root.querySelector(sel);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clampInt = (v, min, max, def) => {
    const n = parseInt(v, 10);
    if (Number.isNaN(n)) return def;
    return Math.min(max, Math.max(min, n));
  };
  const fmtDate = (t) => {
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const vibrate = (ms = 10) => { try { navigator.vibrate?.(ms); } catch { /* noop */ } };

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ================= 得点計算 =================
  const newEntry = () => ({ mode: prefs.inputMode, nums: [], mods: [], x2: false, bust: false, direct: null });

  /** 数字カード合計 →(×2)→ +修正 → フリップ7ボーナス(+15) */
  function scoreOf(e) {
    if (!e || e.bust) return 0;
    if (e.mode === 'direct') return Math.max(0, Math.round(Number(e.direct) || 0));
    const base = e.nums.reduce((a, b) => a + b, 0);
    const add = e.mods.reduce((a, b) => a + b, 0);
    return base * (e.x2 ? 2 : 1) + add + (isFlip7(e) ? FLIP7_BONUS : 0);
  }
  const isFlip7 = (e) => !!e && !e.bust && e.mode === 'cards' && e.nums.length >= 7;

  function formulaOf(e) {
    if (e.bust) return 'バースト（同じ数字が2枚）';
    if (e.mode === 'direct') return '直接入力';
    if (!e.nums.length && !e.mods.length) return 'カードをタップして選択';
    const nums = [...e.nums].sort((a, b) => a - b);
    let s = nums.length ? nums.join('+') : '0';
    if (e.x2) s = `(${s})×2`;
    const mods = [...e.mods].sort((a, b) => a - b);
    if (mods.length) s += ' +' + mods.join(' +');
    if (isFlip7(e)) s += ' +15(F7)';
    return s;
  }

  function totals(g, uptoRounds = g.rounds.length) {
    const t = {};
    g.players.forEach((p) => { t[p.id] = 0; });
    g.rounds.slice(0, uptoRounds).forEach((r) => g.players.forEach((p) => { t[p.id] += scoreOf(r.scores[p.id]); }));
    return t;
  }

  function ranking(g) {
    const t = totals(g);
    const sorted = g.players.map((p, seat) => ({ ...p, seat, total: t[p.id] })).sort((a, b) => b.total - a.total || a.seat - b.seat);
    let rank = 0; let prev = null;
    sorted.forEach((r, i) => { if (r.total !== prev) { rank = i + 1; prev = r.total; } r.rank = rank; });
    return sorted;
  }

  function playerStats(g, pid) {
    let f7 = 0; let bust = 0; let best = 0;
    g.rounds.forEach((r) => {
      const e = r.scores[pid];
      if (!e) return;
      if (e.bust) bust++;
      if (isFlip7(e)) f7++;
      best = Math.max(best, scoreOf(e));
    });
    return { f7, bust, best };
  }

  const dealerIndex = (g, roundIdx) => ((g.firstDealer || 0) + roundIdx) % g.players.length;
  function turnOrder(g, roundIdx) {
    const n = g.players.length;
    const d = dealerIndex(g, roundIdx);
    return Array.from({ length: n }, (_, i) => g.players[(d + 1 + i) % n]); // ディーラーの左隣から、ディーラーが最後
  }
  const leaderTotal = (g) => Math.max(0, ...Object.values(totals(g)));
  const leaders = (g) => ranking(g).filter((p) => p.rank === 1);
  const seatColor = (i) => SEAT_COLORS[i % SEAT_COLORS.length];

  // ================= ダイアログ =================
  /**
   * buttons: [{ label, value, cls }]
   * 戻り値: { value, form } (form は dialog 内 input[name] の値)
   */
  function dialog({ title = '', body = '', html = '', buttons = [{ label: 'OK', value: true, cls: 'primary' }] }) {
    return new Promise((resolve) => {
      const root = $('#dialog');
      root.innerHTML = `
        <div class="backdrop center" data-dismiss>
          <div class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}">
            ${title ? `<h3>${esc(title)}</h3>` : ''}
            ${body ? `<div class="body">${esc(body).replace(/\n/g, '<br>')}</div>` : ''}
            ${html}
            <div class="btns">
              ${buttons.map((b, i) => `<button class="btn block ${b.cls || ''}" data-dlg="${i}">${b.label}</button>`).join('')}
            </div>
          </div>
        </div>`;
      const close = (value) => {
        const form = {};
        root.querySelectorAll('[name]').forEach((el) => { form[el.name] = el.value; });
        root.innerHTML = '';
        document.removeEventListener('keydown', onKey);
        resolve({ value, form });
      };
      const onKey = (e) => { if (e.key === 'Escape') close(null); };
      document.addEventListener('keydown', onKey);
      root.querySelector('.backdrop').addEventListener('click', (e) => {
        const b = e.target.closest('[data-dlg]');
        if (b) close(buttons[+b.dataset.dlg].value);
        else if (e.target.hasAttribute('data-dismiss')) close(null);
      });
      const first = root.querySelector('input');
      if (first) setTimeout(() => first.focus(), 50);
    });
  }
  const confirmDlg = async (title, body, okLabel = 'OK', okCls = 'primary') =>
    (await dialog({ title, body, buttons: [{ label: okLabel, value: true, cls: okCls }, { label: 'キャンセル', value: false, cls: 'ghost' }] })).value === true;

  // ================= ビュー: ホーム =================
  function viewHome() {
    const g = current;
    let resume = '';
    if (g) {
      const rk = ranking(g);
      resume = `
        <div class="section-label">進行中のゲーム</div>
        <button class="resume" data-act="go-game">
          <div class="row1">
            <span class="pill">ラウンド ${g.rounds.length + 1}</span>
            <span class="muted">${fmtDate(g.updatedAt || g.createdAt)}</span>
          </div>
          <div class="leader">首位: ${esc(rk[0].name)}　<span style="font-family:var(--font-display);font-weight:400">${rk[0].total}</span> / ${g.target}点</div>
          <div class="mini-scores">${rk.slice(0, 8).map((p) => `<span>${esc(p.name)} ${p.total}</span>`).join('')}${rk.length > 8 ? `<span>…他${rk.length - 8}人</span>` : ''}</div>
        </button>`;
    }
    return `
      <section class="hero">
        <div class="tiles" aria-hidden="true"><span>2</span><span>0</span><span>0</span></div>
        <div class="title-band"><h1 class="app-title">スコアボード</h1></div>
        <div><span class="for-tag">for フリップ7</span></div>
      </section>
      ${resume}
      <div class="section-label">${g ? 'ほかの操作' : 'はじめる'}</div>
      <div class="stack">
        ${g ? `<button class="btn block primary" data-act="go-game">${ICON.play}続きから再開</button>` : ''}
        <button class="btn block ${g ? '' : 'primary'}" data-act="new-game">${ICON.plus}新しいゲーム</button>
        <button class="btn block" data-act="go-history">${ICON.history}過去のゲーム（${history.length}）</button>
      </div>
      <p class="footer-note">本アプリは非公式のファンメイドツールです。<br>「FLIP 7」は USAOPOLY, LLC の米国における登録商標です。<br>本アプリは USAOPOLY, LLC（The Op Games）および<br>エンゲームズとは関係ありません。</p>`;
  }

  // ================= ビュー: セットアップ =================
  function initSetup(players) {
    const last = players || store.get(KEY.lastPlayers, []);
    const names = Array.from({ length: MAX_PLAYERS }, (_, i) => (last[i] ? last[i] : ''));
    ui.setup = {
      count: clampInt(last.length || 4, MIN_PLAYERS, MAX_PLAYERS, 4),
      names,
      target: current?.target || DEFAULT_TARGET,
      sel: null, // タップで入れ替え中の席
    };
  }

  /** 空欄の名前を既定名で埋める（並べ替えても誰が誰か分かるように） */
  function fillDefaultNames(s) {
    for (let i = 0; i < s.count; i++) if (!(s.names[i] || '').trim()) s.names[i] = `プレイヤー${i + 1}`;
  }

  function moveSeat(from, to) {
    const s = ui.setup;
    if (from === to) return;
    fillDefaultNames(s);
    const [n] = s.names.splice(from, 1);
    s.names.splice(to, 0, n);
    s.sel = null;
    $('#names').innerHTML = namesHtml(s);
    vibrate(15);
  }

  function tapSeat(i) {
    const s = ui.setup;
    if (s.sel == null) {
      s.sel = i;
      toast(`入れ替える相手の番号をタップしてください`);
    } else if (s.sel === i) {
      s.sel = null;
    } else {
      fillDefaultNames(s);
      [s.names[s.sel], s.names[i]] = [s.names[i], s.names[s.sel]];
      toast(`${s.sel + 1}番と${i + 1}番を入れ替えました`);
      s.sel = null;
      vibrate(15);
    }
    $('#names').innerHTML = namesHtml(s);
  }

  // ---- 席のドラッグ並べ替え（マウス・タッチ共通の Pointer Events） ----
  let drag = null;
  let suppressSeatClick = 0;

  function dragApply() {
    const d = drag;
    const dy = d.lastY + window.scrollY - d.startY;
    const t = Math.min(d.rows.length - 1, Math.max(0, Math.round(d.idx + dy / d.step)));
    d.target = t;
    d.rows.forEach((r, i) => {
      let y = 0;
      if (i === d.idx) y = dy;
      else if (d.idx < t && i > d.idx && i <= t) y = -d.step;
      else if (d.idx > t && i < d.idx && i >= t) y = d.step;
      r.style.transform = y ? `translateY(${y}px)` : '';
    });
  }

  function dragLoop() {
    if (!drag || !drag.moved) return;
    const edge = 70;
    const bottomEdge = window.innerHeight - 110; // 下部の「ゲーム開始」バーの分
    let v = 0;
    if (drag.lastY < edge) v = -Math.ceil((edge - drag.lastY) / 6);
    else if (drag.lastY > bottomEdge) v = Math.ceil((drag.lastY - bottomEdge) / 6);
    if (v) { window.scrollBy(0, v); dragApply(); }
    drag.raf = requestAnimationFrame(dragLoop);
  }

  function dragEnd(commit) {
    const d = drag;
    drag = null;
    if (!d) return;
    cancelAnimationFrame(d.raf);
    document.body.classList.remove('sorting');
    d.rows.forEach((r) => { r.style.transform = ''; r.classList.remove('dragging'); });
    if (d.moved) {
      suppressSeatClick = Date.now();
      if (commit) moveSeat(d.idx, d.target);
    }
  }

  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest('[data-seat]');
    if (!h || (e.pointerType === 'mouse' && e.button !== 0) || !ui.setup) return;
    const rows = [...$('#names').children];
    if (rows.length < 2) return;
    drag = {
      idx: Number(h.dataset.seat), rows, pid: e.pointerId, moved: false,
      startY: e.clientY + window.scrollY, lastY: e.clientY, target: Number(h.dataset.seat),
      step: rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top,
    };
    try { h.setPointerCapture(e.pointerId); } catch { /* noop */ }
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.lastY = e.clientY;
    if (!drag.moved) {
      if (Math.abs(e.clientY + window.scrollY - drag.startY) < 6) return;
      drag.moved = true;
      ui.setup.sel = null;
      drag.rows.forEach((r) => r.querySelector('.seat')?.classList.remove('sel'));
      drag.rows[drag.idx].classList.add('dragging');
      document.body.classList.add('sorting');
      drag.raf = requestAnimationFrame(dragLoop);
    }
    e.preventDefault();
    dragApply();
  });
  document.addEventListener('pointerup', (e) => { if (drag && e.pointerId === drag.pid) dragEnd(true); });
  document.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.pid) dragEnd(false); });

  function knownNames() {
    const set = new Set();
    store.get(KEY.lastPlayers, []).forEach((n) => n && set.add(n));
    history.forEach((g) => g.players.forEach((p) => set.add(p.name)));
    return [...set].slice(0, 60);
  }

  function namesHtml(s) {
    return Array.from({ length: s.count }, (_, i) => `
      <div class="name-row">
        <button type="button" class="seat seat-handle ${s.sel === i ? 'sel' : ''}" data-act="seat" data-seat="${i}" style="background:${seatColor(i)}"
          aria-label="${i + 1}番目の席。ドラッグで移動、タップで入れ替え" aria-pressed="${s.sel === i}"><span class="grip" aria-hidden="true"></span>${i + 1}</button>
        <input class="text-input" name="pname" data-idx="${i}" value="${esc(s.names[i])}"
          placeholder="プレイヤー${i + 1}" maxlength="16" list="known-names" autocomplete="off" enterkeyhint="next">
      </div>`).join('');
  }

  function viewSetup() {
    const s = ui.setup;
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-home" aria-label="戻る">${ICON.back}</button>
        <h1>新しいゲーム</h1>
        <span class="icon-spacer"></span>
      </header>

      <section class="panel">
        <h2>プレイヤー数</h2>
        <div class="stepper">
          <button class="icon-btn" data-act="count" data-d="-1" aria-label="減らす">${ICON.minus}</button>
          <span class="count" id="count">${s.count}</span><span class="unit">人</span>
          <button class="icon-btn" data-act="count" data-d="1" aria-label="増やす">${ICON.plus}</button>
        </div>
        <input type="range" class="range" min="${MIN_PLAYERS}" max="${MAX_PLAYERS}" value="${s.count}" data-input="count-range" aria-label="プレイヤー数">
      </section>

      <section class="panel">
        <h2>名前と席順 <span class="tag">1番目が最初のディーラー</span></h2>
        <p class="muted" style="margin:-4px 0 10px">番号をドラッグで移動／2つタップで入れ替え</p>
        <div class="names" id="names">${namesHtml(s)}</div>
        <datalist id="known-names">${knownNames().map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn small" data-act="shuffle">${ICON.shuffle}シャッフル</button>
          <button class="btn small ghost" data-act="clear-names">名前をクリア</button>
        </div>
      </section>

      <section class="panel">
        <h2>目標点</h2>
        <div class="target-row">
          <input class="text-input" type="number" inputmode="numeric" min="10" max="9999" value="${s.target}" data-input="target" aria-label="目標点">
          <span>点に到達で終了</span>
        </div>
        <div class="chips" style="margin-top:10px">
          ${[100, 150, 200, 300].map((v) => `<button class="chip ${s.target === v ? 'on' : ''}" data-act="target-preset" data-v="${v}">${v}${v === DEFAULT_TARGET ? '（公式）' : ''}</button>`).join('')}
        </div>
      </section>

      <div class="actionbar"><div class="actionbar-inner">
        <button class="btn primary grow" data-act="start">${ICON.play}ゲーム開始</button>
      </div></div>`;
  }

  function updateCount() {
    const s = ui.setup;
    $('#count').textContent = s.count;
    $('[data-input="count-range"]').value = s.count;
    s.sel = null;
    $('#names').innerHTML = namesHtml(s);
  }

  // ================= ビュー: ゲーム =================
  function viewGame() {
    const g = current;
    const r = g.rounds.length;
    const dealer = g.players[dealerIndex(g, r)];
    const draftCount = g.draft ? Object.keys(g.draft.scores).length : 0;
    const isEdit = g.draft && g.draft.editIndex != null;
    const tab = prefs.tab;
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-home" aria-label="ホーム">${ICON.back}</button>
        <h1>スコアボード</h1>
        <button class="icon-btn" data-act="game-menu" aria-label="メニュー">${ICON.menu}</button>
      </header>

      <section class="panel sky">
        <div class="summary">
          <div><div class="k">ラウンド</div><div class="v">${r + 1}</div></div>
          <div><div class="k">目標</div><div class="v">${g.target}</div></div>
          <div><div class="k">ディーラー</div><div class="v name">${esc(dealer.name)}</div></div>
        </div>
      </section>

      <div class="tabs" role="tablist">
        <button class="${tab === 'board' ? 'on' : ''}" data-act="tab" data-v="board">ランキング</button>
        <button class="${tab === 'table' ? 'on' : ''}" data-act="tab" data-v="table">スコア表</button>
      </div>

      ${tab === 'board' ? boardHtml(g, { live: true }) : tableHtml(g, { editable: true })}

      <div class="actionbar"><div class="actionbar-inner">
        <button class="btn primary grow" data-act="go-round">
          ${ICON.edit}${g.draft ? (isEdit ? `ラウンド${g.draft.editIndex + 1}の修正を続ける` : (g.draft.live ? '1枚ずつ入力を続ける' : `入力を続ける（${draftCount}/${g.players.length}）`)) : `ラウンド${r + 1}の得点を入力`}
        </button>
      </div></div>`;
  }

  function boardHtml(g, { live = false } = {}) {
    const rk = ranking(g);
    const list = prefs.sort === 'seat' && live ? [...rk].sort((a, b) => a.seat - b.seat) : rk;
    const last = g.rounds[g.rounds.length - 1];
    const dealerId = live ? g.players[dealerIndex(g, g.rounds.length)].id : null;
    const top = rk[0]?.total ?? 0;
    const sortBar = live ? `
      <div class="chips" style="justify-content:flex-end;margin:-4px 0 10px">
        <button class="chip ${prefs.sort === 'rank' ? 'on' : ''}" data-act="sort" data-v="rank">順位順</button>
        <button class="chip ${prefs.sort === 'seat' ? 'on' : ''}" data-act="sort" data-v="seat">席順</button>
      </div>` : '';
    return `${sortBar}<div class="board ${g.players.length > 8 ? 'two' : ''}">
      ${list.map((p) => {
        const st = playerStats(g, p.id);
        const le = last ? last.scores[p.id] : null;
        const delta = last ? (le && le.bust ? '<span class="delta bust">前回 バースト</span>'
          : `<span class="delta plus">前回 +${scoreOf(le)}${isFlip7(le) ? ' ★F7' : ''}</span>`) : '';
        const pct = Math.min(100, (p.total / g.target) * 100);
        return `
          <div class="prow ${p.rank === 1 && top > 0 ? 'leader' : ''}">
            <div class="rank r${p.rank}">${p.rank}</div>
            <div class="who">
              <div class="nm"><b>${esc(p.name)}</b>${p.id === dealerId ? '<span class="badge-dealer">親</span>' : ''}</div>
              <div class="bar"><i style="width:${pct}%"></i></div>
              <div class="meta">
                ${st.f7 ? `<span>★フリップ7×${st.f7}</span>` : ''}
                ${st.bust ? `<span>バースト×${st.bust}</span>` : ''}
                ${g.rounds.length ? `<span>最高 ${st.best}</span>` : '<span>まだ得点はありません</span>'}
              </div>
            </div>
            <div class="pts"><div class="total">${p.total}</div>${delta}</div>
          </div>`;
      }).join('')}
    </div>`;
  }

  function tableHtml(g, { editable = false } = {}) {
    if (!g.rounds.length) return '<div class="empty">まだラウンドの記録がありません</div>';
    const t = totals(g);
    const head = g.rounds.map((_, i) => editable
      ? `<th><button class="rbtn" data-act="edit-round" data-i="${i}" aria-label="ラウンド${i + 1}を修正">R${i + 1}</button></th>`
      : `<th>R${i + 1}</th>`).join('');
    const body = g.players.map((p) => `
      <tr>
        <th class="sticky" scope="row">${esc(p.name)}</th>
        ${g.rounds.map((r) => {
          const e = r.scores[p.id];
          if (e && e.bust) return '<td class="bust">✕<span class="cell-note">バースト</span></td>';
          if (isFlip7(e)) return `<td class="f7">${scoreOf(e)}<span class="cell-note">★F7</span></td>`;
          return `<td>${scoreOf(e)}</td>`;
        }).join('')}
        <td class="tot">${t[p.id]}</td>
      </tr>`).join('');
    return `
      <div class="table-wrap"><table class="matrix">
        <thead><tr><th class="sticky">プレイヤー</th>${head}<th class="tot">合計</th></tr></thead>
        <tbody>${body}</tbody>
      </table></div>
      ${editable ? '<p class="progress-text">R番号をタップするとそのラウンドを修正できます</p>' : ''}`;
  }

  // ================= ビュー: ラウンド入力 =================
  function ensureDraft(editIndex = null) {
    const g = current;
    if (g.draft && editIndex == null) return;
    g.draft = { editIndex, scores: editIndex == null ? {} : clone(g.rounds[editIndex].scores) };
    saveCurrent();
  }

  const cardChips = (e) => [...e.nums].sort((a, b) => a - b).map((n) => `<span class="mc" style="background:${NUM_COLORS[n]}">${n}</span>`).join('')
    + (e.x2 ? '<span class="mc x2">×2</span>' : '')
    + [...e.mods].sort((a, b) => a - b).map((m) => `<span class="mc mod">+${m}</span>`).join('')
    + (isFlip7(e) ? '<span class="pill" style="margin-left:4px">★フリップ7</span>' : '');

  const roundModeTabs = (mode) => `
      <div class="tabs" role="tablist">
        <button class="${mode === 'player' ? 'on' : ''}" data-act="round-mode" data-v="player">プレイヤーごとに入力</button>
        <button class="${mode === 'live' ? 'on' : ''}" data-act="round-mode" data-v="live">1枚ずつ入力</button>
      </div>`;

  function viewRound() {
    const g = current;
    const d = g.draft;
    const ri = d.editIndex ?? g.rounds.length;
    const order = turnOrder(g, ri);
    const done = order.filter((p) => d.scores[p.id]).length;
    const before = totals(g, ri);
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-game" aria-label="戻る">${ICON.back}</button>
        <h1>ラウンド${ri + 1}${d.editIndex != null ? 'を修正' : ''}</h1>
        <span class="icon-spacer"></span>
      </header>
      ${d.editIndex == null ? roundModeTabs('player') : ''}
      <p class="progress-text">プレイヤーをタップして得点を入力（${done}/${order.length}人 入力済み）</p>
      <div class="round-list">
        ${order.map((p, i) => {
          const e = d.scores[p.id];
          const seat = g.players.indexOf(p);
          let detail = '';
          let score = '<span class="score todo">未入力</span>';
          if (e) {
            if (e.bust) score = '<span class="score bust">バースト</span>';
            else score = `<span class="score">${scoreOf(e)}</span>`;
            if (e.mode === 'cards') {
              detail = cardChips(e);
            } else if (!e.bust) {
              detail = '<span class="muted">直接入力</span>';
            }
          }
          return `
            <button class="rentry ${e ? '' : 'todo'}" data-act="open-sheet" data-pid="${p.id}">
              <span class="order" style="background:${seatColor(seat)};color:#fff">${i + 1}</span>
              <span style="min-width:0">
                <span class="nm"><b>${esc(p.name)}</b>${i === order.length - 1 ? '<span class="badge-dealer">親</span>' : ''}<span class="muted">（${before[p.id]}点）</span></span>
                ${detail ? `<span class="detail">${detail}</span>` : ''}
              </span>
              ${score}
            </button>`;
        }).join('')}
      </div>
      <div class="actionbar"><div class="actionbar-inner">
        ${d.editIndex != null ? `<button class="btn danger" data-act="delete-round" aria-label="このラウンドを削除">${ICON.trash}</button>` : ''}
        <button class="btn ghost" data-act="discard-draft" style="background:var(--cream)">${d.editIndex != null ? '修正をやめる' : 'リセット'}</button>
        <button class="btn primary grow" data-act="commit-round">${d.editIndex != null ? '修正を保存' : 'ラウンド確定'}</button>
      </div></div>`;
  }

  // ================= 計算機シート =================
  function openSheet(pid) {
    const e = current.draft.scores[pid];
    ui.sheet = { pid, entry: e ? clone(e) : newEntry() };
    renderSheet();
  }
  function closeSheet() { ui.sheet = null; $('#sheet').innerHTML = ''; }

  function renderSheet() {
    const root = $('#sheet');
    if (!ui.sheet) { root.innerHTML = ''; return; }
    const g = current;
    const { pid, entry: e } = ui.sheet;
    const p = g.players.find((x) => x.id === pid);
    const ri = g.draft.editIndex ?? g.rounds.length;
    const order = turnOrder(g, ri);
    const pos = order.findIndex((x) => x.id === pid);
    const sc = scoreOf(e);
    const f7 = isFlip7(e);
    const full = e.nums.length >= 7;
    const cardsUi = `
      <div class="cards-label"><span>数字カード</span><span class="muted">${e.nums.length}/7枚</span></div>
      <div class="num-grid">
        ${Array.from({ length: 13 }, (_, n) => {
          const on = e.nums.includes(n);
          return `<button class="ncard ${on ? 'on' : ''}" style="--c:${NUM_COLORS[n]}" data-act="num" data-n="${n}" aria-pressed="${on}" ${!on && full ? 'aria-disabled="true"' : ''}>${n}</button>`;
        }).join('')}
      </div>
      <div class="cards-label"><span>得点修正カード</span></div>
      <div class="mod-grid">
        <button class="mcard x2 ${e.x2 ? 'on' : ''}" data-act="x2" aria-pressed="${e.x2}">×2</button>
        ${MODS.map((m) => `<button class="mcard ${e.mods.includes(m) ? 'on' : ''}" data-act="mod" data-m="${m}" aria-pressed="${e.mods.includes(m)}">+${m}</button>`).join('')}
      </div>`;
    const directUi = `
      <div class="direct">
        <input class="text-input" type="number" inputmode="numeric" min="0" max="999" placeholder="0" value="${e.direct ?? ''}" data-input="direct" aria-label="得点">
        <div class="quick">
          ${[-10, -1, 1, 10].map((v) => `<button class="btn small" data-act="direct-add" data-v="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join('')}
        </div>
      </div>`;
    const inner = `
          <div class="sheet-head">
            <div class="who"><small>ラウンド${ri + 1}・${pos + 1}番手</small><b>${esc(p.name)}</b></div>
            <button class="icon-btn" data-act="close-sheet" aria-label="閉じる">${ICON.close}</button>
          </div>
          <div class="scorebox ${e.bust ? 'bust' : f7 ? 'f7' : ''}">
            <div class="big" id="sheet-score">${sc}</div>
            <div class="formula" id="sheet-formula">${esc(formulaOf(e))}${f7 ? '<span class="f7-flag">FLIP 7!</span>' : ''}</div>
          </div>
          <div class="tabs mode-tabs">
            <button class="${e.mode === 'cards' ? 'on' : ''}" data-act="mode" data-v="cards">カードで計算</button>
            <button class="${e.mode === 'direct' ? 'on' : ''}" data-act="mode" data-v="direct">直接入力</button>
          </div>
          ${e.mode === 'cards' ? cardsUi : directUi}
          <div class="toggle-row">
            <button class="btn bust-btn ${e.bust ? 'on' : ''}" data-act="bust" aria-pressed="${e.bust}">バースト（0点）</button>
            <button class="btn ghost" data-act="clear-entry">クリア</button>
          </div>
          <button class="btn primary block" data-act="save-entry">${nextTodo(pid) ? '決定して次の人へ' : '決定'}</button>`;
    // 開いている間は中身だけ差し替える（開閉アニメーションを再生しない・スクロール位置を保つ）
    const sheet = root.querySelector('.sheet');
    if (sheet) {
      const keepScroll = sheet.dataset.pid === pid;
      const top = sheet.scrollTop;
      sheet.dataset.pid = pid;
      sheet.setAttribute('aria-label', `${p.name}の得点`);
      sheet.innerHTML = inner;
      sheet.scrollTop = keepScroll ? top : 0;
      return;
    }
    root.innerHTML = `
      <div class="backdrop" data-act="sheet-backdrop">
        <div class="sheet" role="dialog" aria-modal="true" data-pid="${esc(pid)}" aria-label="${esc(p.name)}の得点">${inner}</div>
      </div>`;
  }

  function nextTodo(pid) {
    const g = current;
    const ri = g.draft.editIndex ?? g.rounds.length;
    const order = turnOrder(g, ri);
    const start = order.findIndex((x) => x.id === pid);
    for (let k = 1; k < order.length; k++) {
      const p = order[(start + k) % order.length];
      if (!g.draft.scores[p.id]) return p;
    }
    return null;
  }

  // ================= 1枚ずつ入力（ラウンドをカード1枚ごとに進める） =================
  const ACTIONS = { freeze: 'フリーズ', flip3: 'フリップスリー', sc: 'セカンドチャンス' };

  function newLive(g, ri) {
    const order = turnOrder(g, ri).map((p) => p.id);
    const players = {};
    order.forEach((id) => { players[id] = { nums: [], mods: [], x2: false, sc: false, status: 'active' }; });
    // tasks: 未解決の処理のスタック。{type:'choose', card, chooser} = 対象選び / {type:'flip3', target, left, queue} = 3枚引き
    return { order, turn: 0, players, tasks: [], advance: false, done: false, undo: [] };
  }

  const liveEntry = (p) => ({ mode: 'cards', nums: p.nums, mods: p.mods, x2: p.x2, bust: p.status === 'bust', direct: null });
  const liveActive = (lv) => lv.order.filter((id) => lv.players[id].status === 'active');
  const liveTop = (lv) => lv.tasks[lv.tasks.length - 1];
  const liveRecipient = (lv) => (liveTop(lv)?.type === 'flip3' ? liveTop(lv).target : lv.order[lv.turn]);
  const liveTargets = (lv, t) => liveActive(lv).filter((id) => t.card !== 'sc' || (id !== t.chooser && !lv.players[id].sc));

  const pname = (id) => current.players.find((p) => p.id === id).name;

  /** カード1枚を受け取る人に適用し、起きたことを1文で返す。card: {kind:'num'|'mod'|'x2'|'act', v} */
  function liveDraw(lv, card) {
    const top = liveTop(lv);
    const inF3 = top?.type === 'flip3';
    const id = inF3 ? top.target : lv.order[lv.turn];
    const p = lv.players[id];
    let msg;
    if (!inF3) lv.advance = true;
    if (card.kind === 'num') {
      if (!p.nums.includes(card.v)) { p.nums.push(card.v); msg = `${card.v} を獲得`; }
      else if (p.sc) { p.sc = false; msg = `${card.v} がかぶったが、セカンドチャンスで回避`; } // 重複カードと一緒に捨てる
      else { p.status = 'bust'; msg = `${card.v} がかぶってバースト！`; }
      if (p.nums.length >= 7) { p.status = 'flip7'; msg = `${card.v} でフリップ7！`; }
    } else if (card.kind === 'mod') { p.mods.push(card.v); msg = `+${card.v} を獲得`; }
    else if (card.kind === 'x2') { p.x2 = true; msg = '×2 を獲得'; }
    else if (card.v === 'sc' && !p.sc) { p.sc = true; msg = 'セカンドチャンスを獲得'; }
    else if (inF3 && card.v !== 'sc') { top.queue.push(card.v); msg = `${ACTIONS[card.v]}（3枚引き終えてから処理）`; } // 3枚引きの途中のアクションは引き終えてから解決
    else { lv.tasks.push({ type: 'choose', card: card.v, chooser: id }); msg = ACTIONS[card.v]; }
    if (inF3) top.left--;
    return `${pname(id)}：${msg}`;
  }

  function liveChoose(lv, target) {
    const t = lv.tasks.pop();
    if (t.card === 'freeze') lv.players[target].status = 'stay';
    else if (t.card === 'flip3') lv.tasks.push({ type: 'flip3', target, left: 3, queue: [] });
    else lv.players[target].sc = true;
    return `${ACTIONS[t.card]} → ${pname(target)}${{ freeze: 'はステイ', flip3: 'が3枚引く', sc: 'に渡した' }[t.card]}`;
  }

  /** 処理のあと、次に何をするかを示す */
  function liveNext(lv) {
    const top = liveTop(lv);
    if (lv.done) return 'ラウンド終了';
    if (top?.type === 'choose') return `${ACTIONS[top.card]}の相手を選択`;
    if (top?.type === 'flip3') return `${pname(top.target)}の3枚引き（残り${top.left}枚）`;
    return `${pname(lv.order[lv.turn])}の番`;
  }

  /** 自動で決まる処理（3枚引きの終了、渡せないセカンドチャンス、手番の移動、ラウンド終了）を進める */
  function liveSettle(lv) {
    for (;;) {
      if (lv.order.some((id) => lv.players[id].status === 'flip7') || !liveActive(lv).length) {
        lv.order.forEach((id) => { if (lv.players[id].status === 'active') lv.players[id].status = 'stay'; });
        lv.tasks = [];
        lv.done = true;
        return;
      }
      const top = liveTop(lv);
      if (!top) break;
      if (top.type === 'flip3') {
        if (lv.players[top.target].status !== 'active') { lv.tasks.pop(); continue; }
        if (top.left > 0) break;
        lv.tasks.pop();
        [...top.queue].reverse().forEach((c) => lv.tasks.push({ type: 'choose', card: c, chooser: top.target }));
        continue;
      }
      if (!liveTargets(lv, top).length) { lv.tasks.pop(); continue; } // 渡す相手がいないセカンドチャンスは捨てる
      break;
    }
    if (lv.tasks.length || !lv.advance) return;
    lv.advance = false;
    const n = lv.order.length;
    for (let k = 1; k <= n; k++) {
      const i = (lv.turn + k) % n;
      if (lv.players[lv.order[i]].status === 'active') { lv.turn = i; return; }
    }
  }

  function liveDo(fn) {
    const lv = current.draft.live;
    const { undo, ...snapshot } = lv;
    undo.push(clone(snapshot));
    if (undo.length > 300) undo.shift();
    const msg = fn(lv);
    liveSettle(lv);
    saveCurrent();
    render();
    toast(`${msg} → ${liveNext(lv)}`);
  }

  /** 1枚ずつ入力の結果をプレイヤーごとの得点データに移す。all=false なら何か持っている人だけ */
  function liveToScores(all) {
    const d = current.draft;
    d.live.order.forEach((id) => {
      const p = d.live.players[id];
      if (all || p.nums.length || p.mods.length || p.x2 || p.status === 'bust') d.scores[id] = liveEntry(p);
    });
    delete d.live;
  }

  function viewLive() {
    const g = current;
    const lv = g.draft.live;
    const ri = g.rounds.length;
    const nameOf = (id) => esc(pname(id));
    const top = liveTop(lv);
    const rid = liveRecipient(lv);
    const rp = lv.players[rid];
    let panel;
    if (lv.done) {
      panel = `
        <div class="live-prompt"><b>ラウンド終了</b><span class="muted">内容を確認して確定してください</span></div>
        <button class="btn primary block" data-act="live-finish">得点を確認する</button>`;
    } else if (top?.type === 'choose') {
      panel = `
        <div class="live-prompt"><b>${ACTIONS[top.card]}を誰に？</b><span class="muted">選ぶ人：${nameOf(top.chooser)}</span></div>
        <div class="pick-grid">${liveTargets(lv, top).map((id) => `<button class="btn small" data-act="live-target" data-pid="${id}">${nameOf(id)}</button>`).join('')}</div>`;
    } else {
      const inF3 = top?.type === 'flip3';
      const hasCard = rp.nums.length || rp.mods.length || rp.x2 || rp.sc;
      panel = `
        <div class="live-prompt"><b>${nameOf(rid)}${inF3 ? `：フリップスリー 残り${top.left}枚` : 'の番'}</b>
          <span class="muted">${inF3 && top.queue.length ? `保留中：${top.queue.map((c) => ACTIONS[c]).join('、')}` : '引いたカードをタップ'}</span></div>
        <div class="num-grid">
          ${Array.from({ length: 13 }, (_, n) => `<button class="ncard ${rp.nums.includes(n) ? 'on' : ''}" style="--c:${NUM_COLORS[n]}" data-act="live-num" data-n="${n}">${n}</button>`).join('')}
        </div>
        <div class="mod-grid">
          <button class="mcard x2" data-act="live-x2" ${rp.x2 ? 'aria-disabled="true"' : ''}>×2</button>
          ${MODS.map((m) => `<button class="mcard" data-act="live-mod" data-m="${m}" ${rp.mods.includes(m) ? 'aria-disabled="true"' : ''}>+${m}</button>`).join('')}
        </div>
        <div class="act-grid">
          <button class="acard freeze" data-act="live-act" data-v="freeze">フリーズ</button>
          <button class="acard flip3" data-act="live-act" data-v="flip3">フリップ<br>スリー</button>
          <button class="acard sc" data-act="live-act" data-v="sc">セカンド<br>チャンス</button>
        </div>
        ${inF3 ? '' : `<button class="btn block" data-act="live-stay" ${hasCard ? '' : 'disabled'}>ステイ（ここで止める）</button>`}`;
    }
    const STATUS = { stay: 'ステイ', bust: 'バースト' }; // フリップ7 はカード欄に表示される
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-game" aria-label="戻る">${ICON.back}</button>
        <h1>ラウンド${ri + 1}</h1>
        <button class="icon-btn" data-act="live-undo" aria-label="1つ戻す" ${lv.undo.length ? '' : 'disabled'}>${ICON.undo}</button>
      </header>
      ${roundModeTabs('live')}
      <section class="panel live-pad">${panel}</section>
      <div class="round-list">
        ${lv.order.map((id, i) => {
          const p = lv.players[id];
          const e = liveEntry(p);
          const seat = g.players.findIndex((x) => x.id === id);
          return `
            <div class="rentry ${!lv.done && id === rid ? 'now' : ''} ${p.status === 'active' ? '' : 'out'}">
              <span class="order" style="background:${seatColor(seat)};color:#fff">${i + 1}</span>
              <span style="min-width:0">
                <span class="nm"><b>${nameOf(id)}</b>${i === lv.order.length - 1 ? '<span class="badge-dealer">親</span>' : ''}${p.sc ? '<span class="pill red">2nd</span>' : ''}${STATUS[p.status] ? `<span class="pill ${p.status === 'bust' ? 'red' : 'cream'}">${STATUS[p.status]}</span>` : ''}</span>
                <span class="detail">${cardChips(e) || '<span class="muted">カードなし</span>'}</span>
              </span>
              <span class="score ${p.status === 'bust' ? 'bust' : ''}">${p.status === 'bust' ? '0' : scoreOf(e)}</span>
            </div>`;
        }).join('')}
      </div>`;
  }

  function updateSheetScore() {
    const e = ui.sheet.entry;
    const s = $('#sheet-score');
    if (s) s.textContent = scoreOf(e);
  }

  // ================= ビュー: 履歴 =================
  function viewHistory() {
    const items = [...history].sort((a, b) => (b.finishedAt || 0) - (a.finishedAt || 0));
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-home" aria-label="戻る">${ICON.back}</button>
        <h1>過去のゲーム</h1>
        <span class="icon-spacer"></span>
      </header>
      ${items.length ? items.map((g) => {
        const rk = ranking(g);
        const winners = rk.filter((p) => p.rank === 1);
        return `
          <button class="hist-item" data-act="open-hist" data-id="${g.id}">
            <div class="top"><span>${fmtDate(g.finishedAt || g.createdAt)}</span>
              <span>${g.players.length}人・${g.rounds.length}ラウンド${g.completed === false ? '・<b style="color:var(--red)">途中終了</b>' : ''}</span></div>
            <div class="win"><span class="win-ico">${ICON.trophy}</span>${winners.map((w) => esc(w.name)).join('、')}　<span style="font-family:var(--font-display);font-weight:400">${winners[0].total}</span>点</div>
            <div class="mini-scores">${rk.slice(1, 8).map((p) => `<span>${p.rank}位 ${esc(p.name)} ${p.total}</span>`).join('')}${rk.length > 8 ? `<span>…他${rk.length - 8}人</span>` : ''}</div>
          </button>`;
      }).join('') : '<div class="empty">まだ記録はありません。<br>ゲームを終えるとここに保存されます。</div>'}
      <div class="section-label">バックアップ</div>
      <div class="btn-row">
        <button class="btn small" data-act="export">${ICON.download}書き出し</button>
        <button class="btn small" data-act="import">${ICON.upload}読み込み</button>
      </div>
      <input type="file" id="import-file" accept="application/json,.json" class="hidden">
      <p class="footer-note">書き出したJSONファイルを別の端末で読み込むと、記録を移せます。</p>`;
  }

  function viewHistDetail() {
    const g = history.find((x) => x.id === ui.histId);
    if (!g) { ui.view = 'history'; return viewHistory(); }
    return `
      <header class="topbar">
        <button class="icon-btn" data-act="go-history" aria-label="戻る">${ICON.back}</button>
        <h1>${fmtDate(g.finishedAt || g.createdAt)}</h1>
        <span class="icon-spacer"></span>
      </header>
      <section class="panel sky">
        <div class="summary">
          <div><div class="k">人数</div><div class="v">${g.players.length}</div></div>
          <div><div class="k">ラウンド</div><div class="v">${g.rounds.length}</div></div>
          <div><div class="k">目標</div><div class="v">${g.target}</div></div>
        </div>
      </section>
      <div class="section-label">最終順位</div>
      ${boardHtml(g)}
      <div class="section-label">スコア表</div>
      ${tableHtml(g)}
      <div class="stack" style="margin-top:18px">
        <button class="btn block primary" data-act="rematch" data-id="${g.id}">${ICON.play}同じメンバーで新しいゲーム</button>
        <button class="btn block danger" data-act="delete-hist" data-id="${g.id}">${ICON.trash}この記録を削除</button>
      </div>`;
  }

  // ================= 描画 =================
  function render() {
    const app = $('#app');
    if ((ui.view === 'game' || ui.view === 'round') && !current) ui.view = 'home';
    if (ui.view === 'round' && !current.draft) ui.view = 'game';
    if (ui.view === 'live' && !current.draft?.live) ui.view = current.draft ? 'round' : 'game';
    if (ui.view === 'setup' && !ui.setup) initSetup();
    const views = { home: viewHome, setup: viewSetup, game: viewGame, round: viewRound, live: viewLive, history: viewHistory, histDetail: viewHistDetail };
    app.innerHTML = (views[ui.view] || viewHome)();
    renderSheet();
  }
  function go(view) {
    ui.view = view;
    render();
    window.scrollTo({ top: 0 });
  }

  // ================= ゲーム操作 =================
  async function startNewGameFlow(players) {
    if (current && (current.rounds.length || current.draft)) {
      const { value } = await dialog({
        title: '進行中のゲームがあります',
        body: '新しいゲームを始める前に、今のゲームをどうしますか？',
        buttons: [
          { label: '履歴に保存して新しく始める', value: 'save', cls: 'primary' },
          { label: '保存せずに破棄する', value: 'discard', cls: 'danger' },
          { label: 'キャンセル', value: null, cls: 'ghost' },
        ],
      });
      if (!value) return;
      if (value === 'save') archiveCurrent(false);
      else { current = null; saveCurrent(); }
    }
    initSetup(players);
    go('setup');
  }

  function startGame() {
    const s = ui.setup;
    const players = Array.from({ length: s.count }, (_, i) => ({
      id: uid() + i,
      name: (s.names[i] || '').trim() || `プレイヤー${i + 1}`,
    }));
    const target = clampInt(s.target, 10, 9999, DEFAULT_TARGET);
    current = { id: uid(), createdAt: Date.now(), updatedAt: Date.now(), target, firstDealer: 0, players, rounds: [], draft: null };
    store.set(KEY.lastPlayers, players.map((p) => p.name));
    saveCurrent();
    ui.setup = null;
    prefs.tab = 'board';
    savePrefs();
    go('game');
    toast('ゲームを開始しました');
  }

  /** 現在のゲームを履歴に移す。completed=false は目標点未達で終了 */
  function archiveCurrent(completed) {
    const g = current;
    if (!g) return null;
    delete g.draft;
    g.finishedAt = Date.now();
    g.completed = completed;
    if (g.rounds.length) {
      history.unshift(g);
      saveHistory();
    }
    current = null;
    saveCurrent();
    return g.rounds.length ? g : null;
  }

  async function commitRound() {
    const g = current;
    const d = g.draft;
    const missing = g.players.filter((p) => !d.scores[p.id]);
    if (missing.length === g.players.length) { toast('まだ誰の得点も入力されていません'); return; }
    if (missing.length) {
      const ok = await confirmDlg('未入力のプレイヤーがいます',
        `${missing.map((p) => p.name).join('、')} の得点が未入力です。\n0点として記録しますか？`, '0点で確定する');
      if (!ok) return;
    }
    const scores = {};
    g.players.forEach((p) => { scores[p.id] = d.scores[p.id] || { ...newEntry(), mode: 'direct', direct: 0 }; });
    const wasEdit = d.editIndex != null;
    if (wasEdit) g.rounds[d.editIndex] = { ...g.rounds[d.editIndex], scores };
    else g.rounds.push({ id: uid(), at: Date.now(), scores });
    g.draft = null;
    saveCurrent();
    go('game');
    vibrate(20);
    if (leaderTotal(g) >= g.target) { if (leaders(g).length > 1) showTie(); else showResult(); }
    else toast(wasEdit ? '修正を保存しました' : `ラウンド${g.rounds.length}を記録しました`);
  }

  /** 次のラウンド（または入力途中のラウンド）の入力画面を開く */
  function enterRound() {
    const g = current;
    ensureDraft();
    const d = g.draft;
    if (prefs.roundMode === 'live' && d.editIndex == null && !d.live && !Object.keys(d.scores).length) { d.live = newLive(g, g.rounds.length); saveCurrent(); }
    go(d.live ? 'live' : 'round');
  }

  /** 目標点に到達したが首位が同点: 勝者は必ず1人なので、決まるまで全員で追加ラウンドを行う */
  async function showTie() {
    const g = current;
    const top = leaders(g);
    const { value } = await dialog({
      title: '同点のため追加ラウンド！',
      body: `${top.map((p) => p.name).join('、')} が${top[0].total}点で並びました。\n勝者が1人に決まるまで、全員で追加のラウンドを行います。`,
      buttons: [
        { label: '追加ラウンドへ', value: 'next', cls: 'primary' },
        { label: '閉じる（スコアを修正する）', value: null, cls: 'ghost' },
      ],
    });
    if (value === 'next') enterRound();
  }

  /** 単独首位で決着したときの結果表示 */
  async function showResult() {
    const g = current;
    const rk = ranking(g);
    const winner = rk[0];
    confetti();
    const html = `
      <div class="result">
        <div class="trophy">${ICON.trophy}</div>
        <div class="muted">${g.target}点到達！ 優勝は</div>
        <div class="winner">${esc(winner.name)}</div>
        <div><span class="pill">${winner.total}点</span> <span class="pill sky">${g.rounds.length}ラウンド</span></div>
        <ol>${rk.map((p) => `<li><span class="rank r${p.rank}">${p.rank}</span><b>${esc(p.name)}</b><span class="pts">${p.total}</span></li>`).join('')}</ol>
      </div>
      <div style="height:16px"></div>`;
    const { value } = await dialog({
      html,
      buttons: [
        { label: 'ゲーム終了（履歴に保存）', value: 'finish', cls: 'primary' },
        { label: '同じメンバーで再戦', value: 'rematch', cls: 'purple' },
        { label: '閉じる（スコアを修正する）', value: null, cls: 'ghost' },
      ],
    });
    if (value === 'finish') {
      const saved = archiveCurrent(true);
      if (saved) { ui.histId = saved.id; go('histDetail'); } else go('home');
      toast('履歴に保存しました');
    } else if (value === 'rematch') {
      const names = g.players.map((p) => p.name);
      const target = g.target;
      archiveCurrent(true);
      initSetup(names);
      ui.setup.target = target;
      startGame();
    }
  }

  function confetti() {
    const wrap = document.createElement('div');
    wrap.className = 'confetti';
    const colors = ['#e5533f', '#f28c38', '#f8c846', '#5cb87a', '#3f8fd6', '#4a2a78', '#ef7aa1'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + '%';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      c.style.animationDelay = Math.random() * 0.6 + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      wrap.appendChild(c);
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 4200);
  }

  async function gameMenu() {
    const g = current;
    const html = `
      <div class="menu">
        <button data-dlg-act="rename">${ICON.edit}プレイヤー名を変更</button>
        <button data-dlg-act="target">${ICON.target}目標点を変更（現在 ${g.target}点）</button>
        <button data-dlg-act="undo" ${g.rounds.length ? '' : 'disabled'}>${ICON.undo}最後のラウンドを取り消す</button>
        <button data-dlg-act="end">${ICON.flag}ゲームを終了する</button>
        <button data-dlg-act="discard" class="danger">${ICON.trash}このゲームを破棄</button>
      </div><div style="height:12px"></div>`;
    // メニュー項目はボタン扱い: クリックでダイアログを閉じて値を返す
    let menuChoice = null;
    const p = dialog({ title: 'メニュー', html, buttons: [{ label: '閉じる', value: null, cls: 'ghost' }] });
    $('#dialog').querySelectorAll('[data-dlg-act]').forEach((b) => {
      b.addEventListener('click', () => {
        menuChoice = b.dataset.dlgAct;
        $('#dialog [data-dlg="0"]').click();
      });
    });
    await p;
    if (menuChoice) handleMenu(menuChoice);
  }

  async function handleMenu(choice) {
    const g = current;
    if (choice === 'rename') {
      const html = `<div class="names" style="margin-bottom:16px">${g.players.map((p, i) => `
        <div class="name-row"><span class="seat" style="background:${seatColor(i)}">${i + 1}</span>
        <input class="text-input" name="${p.id}" value="${esc(p.name)}" maxlength="16"></div>`).join('')}</div>`;
      const { value, form } = await dialog({ title: 'プレイヤー名を変更', html, buttons: [{ label: '保存', value: true, cls: 'primary' }, { label: 'キャンセル', value: false, cls: 'ghost' }] });
      if (!value) return;
      g.players.forEach((p, i) => { p.name = (form[p.id] || '').trim() || `プレイヤー${i + 1}`; });
      saveCurrent(); render(); toast('名前を変更しました');
    } else if (choice === 'target') {
      const html = `<div class="target-row" style="margin-bottom:16px"><input class="text-input" type="number" inputmode="numeric" name="target" value="${g.target}" min="10" max="9999"><span>点</span></div>`;
      const { value, form } = await dialog({ title: '目標点を変更', html, buttons: [{ label: '保存', value: true, cls: 'primary' }, { label: 'キャンセル', value: false, cls: 'ghost' }] });
      if (!value) return;
      g.target = clampInt(form.target, 10, 9999, g.target);
      saveCurrent(); render(); toast(`目標点を${g.target}点にしました`);
    } else if (choice === 'undo') {
      if (!g.rounds.length) return;
      const nextDraft = g.draft && g.draft.editIndex == null ? g.draft : null; // 次のラウンドの入力途中データ
      const started = nextDraft && (nextDraft.live?.undo.length > 0 || Object.keys(nextDraft.scores).length > 0);
      if (!(await confirmDlg('最後のラウンドを取り消しますか？',
        `ラウンド${g.rounds.length}の記録を削除します。${started ? `\n入力中のラウンド${g.rounds.length + 1}の内容も消えます。` : ''}`, '取り消す', 'danger'))) return;
      g.rounds.pop();
      // 次のラウンド用の入力は、戻ったラウンドとはディーラーも手番も違うので破棄する。取り消したラウンドの修正中データも同様
      if (nextDraft || g.draft?.editIndex >= g.rounds.length) g.draft = null;
      saveCurrent(); render(); toast('取り消しました');
    } else if (choice === 'end') {
      const reached = leaderTotal(g) >= g.target;
      const tied = reached && leaders(g).length > 1;
      if (reached && !tied) { showResult(); return; }
      const { value } = await dialog({
        title: 'ゲームを終了しますか？',
        body: `${tied ? '首位が同点で、まだ勝者が決まっていません。' : `まだ誰も${g.target}点に達していません。`}現在の順位で履歴に保存します。`,
        buttons: [{ label: '履歴に保存して終了', value: true, cls: 'primary' }, { label: 'キャンセル', value: false, cls: 'ghost' }],
      });
      if (!value) return;
      const saved = archiveCurrent(false);
      if (saved) { ui.histId = saved.id; go('histDetail'); toast('履歴に保存しました'); } else go('home');
    } else if (choice === 'discard') {
      if (!(await confirmDlg('このゲームを破棄しますか？', '記録は履歴にも残りません。この操作は元に戻せません。', '破棄する', 'danger'))) return;
      current = null; saveCurrent(); go('home'); toast('ゲームを破棄しました');
    }
  }

  // ================= バックアップ =================
  function exportData() {
    const data = { app: 'flip7-score', version: 1, exportedAt: new Date().toISOString(), history, current };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    const d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `flip7-backup-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function validGame(g) {
    return g && typeof g === 'object' && typeof g.id === 'string' && Array.isArray(g.players) && Array.isArray(g.rounds)
      && g.players.every((p) => p && typeof p.id === 'string' && typeof p.name === 'string');
  }

  async function importData(file) {
    try {
      const data = JSON.parse(await file.text());
      const list = (Array.isArray(data.history) ? data.history : []).filter(validGame);
      const ids = new Set(history.map((g) => g.id));
      const added = list.filter((g) => !ids.has(g.id));
      history = [...added, ...history];
      saveHistory();
      render();
      toast(`${added.length}件の記録を読み込みました`);
    } catch {
      toast('ファイルを読み込めませんでした');
    }
  }

  // ================= イベント =================
  document.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el || el.closest('#dialog')) return;
    const act = el.dataset.act;
    const g = current;
    switch (act) {
      // 画面遷移
      case 'go-home': go('home'); break;
      case 'go-game': go('game'); break;
      case 'go-history': go('history'); break;
      case 'new-game': startNewGameFlow(); break;
      case 'open-hist': ui.histId = el.dataset.id; go('histDetail'); break;

      // セットアップ
      case 'count': {
        const s = ui.setup;
        s.count = clampInt(s.count + Number(el.dataset.d), MIN_PLAYERS, MAX_PLAYERS, s.count);
        updateCount();
        break;
      }
      case 'shuffle': {
        const s = ui.setup;
        fillDefaultNames(s);
        for (let i = s.count - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [s.names[i], s.names[j]] = [s.names[j], s.names[i]]; }
        render();
        toast('席順をシャッフルしました');
        break;
      }
      case 'clear-names': ui.setup.names = ui.setup.names.map(() => ''); ui.setup.sel = null; render(); break;
      case 'seat': if (Date.now() - suppressSeatClick > 250) tapSeat(Number(el.dataset.seat)); break;
      case 'target-preset': ui.setup.target = Number(el.dataset.v); render(); break;
      case 'start': startGame(); break;

      // ゲーム
      case 'tab': prefs.tab = el.dataset.v; savePrefs(); render(); break;
      case 'sort': prefs.sort = el.dataset.v; savePrefs(); render(); break;
      case 'game-menu': gameMenu(); break;
      case 'go-round': enterRound(); break;
      case 'round-mode': {
        const d = g.draft;
        if (el.dataset.v === 'live' && !d.live) {
          if (Object.keys(d.scores).length && !(await confirmDlg('入力済みの得点をリセットしますか？', '1枚ずつ入力はラウンドの最初から始めます。', 'リセットして始める', 'danger'))) return;
          d.scores = {};
          d.live = newLive(g, g.rounds.length);
        } else if (el.dataset.v === 'player' && d.live) {
          liveToScores(d.live.done);
        }
        prefs.roundMode = el.dataset.v;
        savePrefs(); saveCurrent();
        go(d.live ? 'live' : 'round');
        break;
      }
      case 'live-num': liveDo((lv) => liveDraw(lv, { kind: 'num', v: Number(el.dataset.n) })); vibrate(); break;
      case 'live-mod': if (!el.hasAttribute('aria-disabled')) { liveDo((lv) => liveDraw(lv, { kind: 'mod', v: Number(el.dataset.m) })); vibrate(); } break;
      case 'live-x2': if (!el.hasAttribute('aria-disabled')) { liveDo((lv) => liveDraw(lv, { kind: 'x2' })); vibrate(); } break;
      case 'live-act': liveDo((lv) => liveDraw(lv, { kind: 'act', v: el.dataset.v })); vibrate(); break;
      case 'live-target': liveDo((lv) => liveChoose(lv, el.dataset.pid)); vibrate(); break;
      case 'live-stay': liveDo((lv) => { lv.players[lv.order[lv.turn]].status = 'stay'; lv.advance = true; return `${pname(lv.order[lv.turn])}：ステイ`; }); vibrate(); break;
      case 'live-undo': {
        const lv = g.draft.live;
        const prev = lv.undo.pop();
        if (prev) { g.draft.live = { ...prev, undo: lv.undo }; saveCurrent(); render(); toast(`1つ戻しました → ${liveNext(g.draft.live)}`); }
        break;
      }
      case 'live-finish': liveToScores(true); saveCurrent(); go('round'); break;
      case 'edit-round': {
        const i = Number(el.dataset.i);
        if (g.draft && (g.draft.editIndex !== i) && Object.keys(g.draft.scores).length) {
          const ok = await confirmDlg('入力中のデータがあります', '入力中のラウンドを破棄して、ラウンド' + (i + 1) + 'を修正しますか？', '破棄して修正', 'danger');
          if (!ok) return;
        }
        if (!g.draft || g.draft.editIndex !== i) { g.draft = null; ensureDraft(i); }
        go('round');
        break;
      }

      // ラウンド入力
      case 'open-sheet': openSheet(el.dataset.pid); break;
      case 'commit-round': commitRound(); break;
      case 'discard-draft': {
        const isEdit = g.draft.editIndex != null;
        if (Object.keys(g.draft.scores).length && !isEdit) {
          if (!(await confirmDlg('入力をリセットしますか？', 'このラウンドで入力した得点がすべて消えます。', 'リセット', 'danger'))) return;
          g.draft.scores = {}; saveCurrent(); render();
        } else {
          g.draft = null; saveCurrent(); go('game');
        }
        break;
      }
      case 'delete-round': {
        const i = g.draft.editIndex;
        if (!(await confirmDlg(`ラウンド${i + 1}を削除しますか？`, 'このラウンドの得点がすべて削除されます。', '削除する', 'danger'))) return;
        g.rounds.splice(i, 1);
        g.draft = null; saveCurrent(); go('game'); toast('ラウンドを削除しました');
        break;
      }

      // 計算機シート
      case 'sheet-backdrop': if (ev.target === el) closeSheet(); break;
      case 'close-sheet': closeSheet(); break;
      case 'mode': ui.sheet.entry.mode = prefs.inputMode = el.dataset.v; savePrefs(); renderSheet(); break;
      case 'num': {
        const e = ui.sheet.entry;
        const n = Number(el.dataset.n);
        if (e.nums.includes(n)) e.nums = e.nums.filter((x) => x !== n);
        else if (e.nums.length >= 7) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); toast('数字カードは7種類まで（フリップ7）'); return; }
        else e.nums.push(n);
        e.bust = false;
        vibrate();
        renderSheet();
        if (isFlip7(e)) vibrate([30, 40, 30]);
        break;
      }
      case 'mod': {
        const e = ui.sheet.entry;
        const m = Number(el.dataset.m);
        e.mods = e.mods.includes(m) ? e.mods.filter((x) => x !== m) : [...e.mods, m];
        e.bust = false; vibrate(); renderSheet();
        break;
      }
      case 'x2': ui.sheet.entry.x2 = !ui.sheet.entry.x2; ui.sheet.entry.bust = false; vibrate(); renderSheet(); break;
      case 'bust': ui.sheet.entry.bust = !ui.sheet.entry.bust; vibrate(20); renderSheet(); break;
      case 'clear-entry': { const mode = ui.sheet.entry.mode; ui.sheet.entry = { ...newEntry(), mode }; renderSheet(); break; }
      case 'direct-add': {
        const e = ui.sheet.entry;
        e.direct = Math.max(0, (Number(e.direct) || 0) + Number(el.dataset.v));
        e.bust = false;
        renderSheet();
        break;
      }
      case 'save-entry': {
        const { pid, entry } = ui.sheet;
        // フリップ7が出た時点でラウンドは終わるので、達成者は1ラウンドに1人だけ
        const f7Other = isFlip7(entry) && g.players.find((p) => p.id !== pid && isFlip7(g.draft.scores[p.id]));
        if (f7Other) {
          const ok = await confirmDlg('フリップ7が2人目です',
            `${f7Other.name} がすでにフリップ7になっています。\nフリップ7を達成できるのは1ラウンドに1人だけです。入力に間違いがないか確認してください。`, 'このまま記録する', 'danger');
          if (!ok || ui.sheet?.entry !== entry) return;
        }
        if (entry.mode === 'direct') entry.direct = Math.max(0, Math.round(Number(entry.direct) || 0));
        g.draft.scores[pid] = entry;
        saveCurrent();
        const nx = nextTodo(pid);
        render();
        if (nx) openSheet(nx.id); else closeSheet();
        break;
      }

      // 履歴
      case 'rematch': {
        const h = history.find((x) => x.id === el.dataset.id);
        if (!h) return;
        await startNewGameFlow(h.players.map((p) => p.name));
        if (ui.setup) { ui.setup.target = h.target; render(); }
        break;
      }
      case 'delete-hist': {
        if (!(await confirmDlg('この記録を削除しますか？', 'この操作は元に戻せません。', '削除する', 'danger'))) return;
        history = history.filter((x) => x.id !== el.dataset.id);
        saveHistory(); go('history'); toast('削除しました');
        break;
      }
      case 'export': exportData(); break;
      case 'import': $('#import-file').click(); break;
      default: break;
    }
  });

  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.name === 'pname' && ui.setup) { ui.setup.names[Number(el.dataset.idx)] = el.value; return; }
    switch (el.dataset.input) {
      case 'count-range':
        ui.setup.count = clampInt(el.value, MIN_PLAYERS, MAX_PLAYERS, ui.setup.count);
        updateCount();
        break;
      case 'target':
        ui.setup.target = clampInt(el.value, 10, 9999, DEFAULT_TARGET);
        document.querySelectorAll('[data-act="target-preset"]').forEach((c) => c.classList.toggle('on', Number(c.dataset.v) === Number(el.value)));
        break;
      case 'direct':
        ui.sheet.entry.direct = el.value === '' ? null : Number(el.value);
        ui.sheet.entry.bust = false;
        updateSheetScore();
        break;
      default: break;
    }
  });

  document.addEventListener('change', (ev) => {
    if (ev.target.id === 'import-file' && ev.target.files[0]) importData(ev.target.files[0]);
  });

  document.addEventListener('keydown', (ev) => {
    const el = ev.target;
    if (ev.key === 'Enter' && el.name === 'pname') {
      ev.preventDefault();
      const next = $(`[name="pname"][data-idx="${Number(el.dataset.idx) + 1}"]`);
      if (next) next.focus(); else el.blur();
    } else if (ev.key === 'Enter' && el.dataset.input === 'direct') {
      ev.preventDefault();
      $('[data-act="save-entry"]').click();
    } else if (ev.key === 'Escape' && ui.sheet && !$('#dialog').innerHTML) {
      closeSheet();
    }
  });

  // 別タブでの変更を反映
  window.addEventListener('storage', (ev) => {
    if (ev.key === KEY.current) current = store.get(KEY.current, null);
    else if (ev.key === KEY.history) history = store.get(KEY.history, []);
    else return;
    ui.sheet = null;
    render();
  });

  render();
})();
