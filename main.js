<meta charset="utf-8">
<!--
  Дорожная карта + Гантт (инструмент для Confluence HTML-макроса).
  Вставьте содержимое этого файла целиком в HTML-макрос страницы Confluence.
  Данные хранятся в localStorage браузера; кнопка "Данные" - экспорт/импорт JSON.
-->
<style>
/* ============ контейнер ============ */
#rm-tool{font-family:-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;font-size:14px;line-height:1.45;color:#1e293b;max-width:100%;box-sizing:border-box;}
#rm-tool *{box-sizing:border-box;}
#rm-tool a{color:#2563eb;}
#rm-tool table{border-collapse:collapse;}

/* ============ панель инструментов ============ */
.rm-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 16px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;}
.rm-btn{appearance:none;-webkit-appearance:none;display:inline-flex;align-items:center;gap:4px;padding:6px 12px;font:inherit;font-size:13px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;color:#334155;cursor:pointer;transition:background .15s,border-color .15s,color .15s;}
.rm-btn:hover{background:#f1f5f9;border-color:#94a3b8;}
.rm-btn:active{background:#e2e8f0;}
.rm-btn-p{background:#2563eb;border-color:#2563eb;color:#fff;}
.rm-btn-p:hover{background:#1d4ed8;border-color:#1d4ed8;color:#fff;}
.rm-btn-d{color:#b91c1c;border-color:#fecaca;background:#fff;}
.rm-btn-d:hover{background:#fef2f2;border-color:#f87171;}
.rm-hint{margin-left:auto;font-size:12px;color:#64748b;text-align:right;}

/* ============ заголовки разделов ============ */
.rm-sec{margin:22px 0 10px;font-size:16px;font-weight:700;color:#0f172a;}
.rm-sec-sub{font-weight:400;font-size:12px;color:#64748b;margin-left:8px;}

/* ============ легенда групп ============ */
.rm-legend{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px;min-height:26px;}
.rm-legend .none{font-size:12px;color:#94a3b8;}
.rm-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 7px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;font-size:12px;cursor:pointer;color:#334155;}
.rm-chip:hover{border-color:#94a3b8;background:#f8fafc;}
.rm-chip .dot{width:10px;height:10px;border-radius:50%;flex:none;}

/* ============ дорожная карта ============ */
.rm-road{position:relative;border:1px solid #e2e8f0;border-radius:10px;background:#fff;overflow-x:auto;overflow-y:hidden;}
.rm-road-inner{position:relative;min-width:100%;}
.rm-rmonths{position:absolute;left:0;top:0;right:0;height:30px;border-bottom:1px solid #e2e8f0;background:#f8fafc;z-index:2;}
.rm-rmonth{position:absolute;top:0;height:30px;padding:6px 4px;font-size:12px;font-weight:600;color:#475569;border-left:1px solid #e2e8f0;text-align:center;overflow:hidden;white-space:nowrap;}
.rm-rgrid{position:absolute;top:30px;bottom:0;left:0;right:0;pointer-events:none;}
.rm-rgline{position:absolute;top:0;bottom:0;width:1px;background:#eef2f7;}
.rm-today{position:absolute;top:0;bottom:0;width:2px;background:#ef4444;opacity:.7;z-index:1;}
.rm-today-lbl{position:absolute;top:4px;font-size:10px;color:#ef4444;font-weight:700;z-index:2;}
.rm-rbar{position:absolute;height:26px;border-radius:13px;color:#fff;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px;cursor:grab;white-space:nowrap;overflow:hidden;box-shadow:0 1px 3px rgba(15,23,42,.25);-webkit-user-select:none;user-select:none;z-index:3;}
.rm-rbar:hover{filter:brightness(1.08);box-shadow:0 2px 8px rgba(15,23,42,.35);}
.rm-rbar.rm-dragging{cursor:grabbing;opacity:.92;z-index:10;box-shadow:0 6px 16px rgba(15,23,42,.4);}
.rm-rname{font-weight:600;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;}
.rm-rdates{font-size:11px;opacity:.9;flex:none;}
.rm-rdot{position:absolute;top:50%;width:9px;height:9px;margin-top:-4.5px;border-radius:50%;background:rgba(255,255,255,.95);border:2px solid rgba(15,23,42,.35);cursor:grab;z-index:4;-webkit-user-select:none;user-select:none;}
.rm-rdot:hover{transform:scale(1.4);}
.rm-rdot.rm-dragging{cursor:grabbing;background:#fff;}
.rm-rempty{position:absolute;left:0;right:0;top:30px;bottom:0;display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;text-align:center;padding:0 16px;}
.rm-dragtip{position:fixed;z-index:99999;background:#0f172a;color:#fff;font-size:11px;padding:4px 8px;border-radius:6px;pointer-events:none;white-space:nowrap;display:none;}

/* ============ гантт: общая рамка ============ */
.rm-gwrap{position:relative;border:1px solid #e2e8f0;border-radius:10px;background:#fff;overflow-x:auto;overflow-y:hidden;}
.rm-ginner{display:flex;width:max-content;min-width:100%;align-items:flex-start;}
.rm-gtable{flex:none;width:618px;position:sticky;left:0;z-index:6;background:#fff;border-right:1px solid #e2e8f0;}
.rm-gtime{flex:none;position:relative;}
.rm-ghcols{display:flex;height:30px;background:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:11px;font-weight:600;color:#64748b;align-items:center;}
.rm-ghc{padding:0 6px;border-right:1px solid #e2e8f0;height:30px;display:flex;align-items:center;overflow:hidden;white-space:nowrap;}
.rm-row{display:flex;align-items:center;height:36px;border-bottom:1px solid #f1f5f9;font-size:12.5px;background:#fff;}
.rm-row:hover{background:#f8fafc;}
.rm-row.is-step .rm-gname{font-weight:400;color:#475569;padding-left:10px;}
.rm-row.rm-dragging{opacity:.35;}
.rm-row.rm-dropover{background:#eff6ff;}
.rm-row.rm-dropbefore{box-shadow:inset 0 2px 0 #2563eb;}
.rm-row.rm-dropafter{box-shadow:inset 0 -2px 0 #2563eb;}
.rm-cell{padding:0 6px;height:36px;display:flex;align-items:center;overflow:hidden;white-space:nowrap;border-right:1px solid #eef2f7;flex:none;}
.rm-drag{cursor:grab;color:#cbd5e1;justify-content:center;font-size:13px;}
.rm-drag:hover{color:#64748b;}
.rm-cdot{width:10px;height:10px;border-radius:3px;flex:none;margin-right:6px;}
.rm-gname{font-weight:600;color:#0f172a;cursor:pointer;overflow:hidden;text-overflow:ellipsis;}
.rm-gname:hover{text-decoration:underline;}
.rm-linkbtn{color:#2563eb;text-decoration:none;font-size:11px;flex:none;margin-left:4px;}
.rm-linkbtn:hover{text-decoration:underline;}
.rm-abtn{font-size:11px;padding:2px 6px;border:1px solid #e2e8f0;background:#fff;border-radius:5px;cursor:pointer;color:#334155;margin-right:3px;font-family:inherit;}
.rm-abtn:hover{background:#f1f5f9;}
.rm-abtn.danger{color:#dc2626;border-color:#fecaca;}
.rm-abtn.danger:hover{background:#fef2f2;}

/* ============ гантт: шкала времени ============ */
.rm-gthead{position:relative;height:30px;background:#f8fafc;border-bottom:1px solid #e2e8f0;}
.rm-gt-month{position:absolute;top:0;height:30px;padding:6px 4px;font-size:12px;font-weight:600;color:#475569;border-left:1px solid #e2e8f0;text-align:center;overflow:hidden;white-space:nowrap;}
.rm-ggrid{position:relative;}
.rm-gline{position:absolute;top:0;bottom:0;width:1px;background:#f1f5f9;}
.rm-gtoday{position:absolute;top:0;bottom:0;width:2px;background:#ef4444;opacity:.6;z-index:2;}
.rm-gbar{position:absolute;border-radius:8px;z-index:3;cursor:pointer;box-shadow:0 1px 2px rgba(15,23,42,.2);}
.rm-gbar:hover{filter:brightness(1.1);}
.rm-gbar.is-step{border-radius:5px;opacity:.85;}
.rm-gbar-lbl{position:absolute;font-size:11px;color:#475569;white-space:nowrap;top:0;pointer-events:none;z-index:3;}
.rm-gsvg{position:absolute;top:0;left:0;z-index:1;pointer-events:none;overflow:visible;}
.rm-svgbadge{font-size:9px;font-weight:700;fill:#64748b;}

/* ============ фильтр групп и сортировка ============ */
.rm-gtools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 8px;font-size:12.5px;}
.rm-fchips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.rm-fchip{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;font-size:12px;cursor:pointer;-webkit-user-select:none;user-select:none;color:#475569;}
.rm-fchip.on{border-color:#2563eb;background:#eff6ff;color:#1d4ed8;}
.rm-fchip.off{opacity:.45;}
.rm-fchip .dot{width:9px;height:9px;border-radius:50%;}
.rm-sel{padding:5px 8px;border:1px solid #cbd5e1;border-radius:7px;font:inherit;font-size:12.5px;background:#fff;color:#1e293b;}

/* ============ модальные окна ============ */
.rm-modal{position:fixed;inset:0;background:rgba(15,23,42,.45);display:none;align-items:flex-start;justify-content:center;z-index:9999;padding:24px 12px;overflow-y:auto;}
.rm-modal.open{display:flex;}
.rm-mbox{background:#fff;border-radius:12px;box-shadow:0 20px 50px rgba(15,23,42,.3);width:100%;max-width:540px;}
.rm-mhead{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #e2e8f0;}
.rm-mtitle{font-size:15px;font-weight:700;color:#0f172a;}
.rm-mclose{border:0;background:none;font-size:20px;line-height:1;cursor:pointer;color:#64748b;padding:2px 8px;border-radius:6px;font-family:inherit;}
.rm-mclose:hover{background:#f1f5f9;color:#0f172a;}
.rm-mbody{padding:16px 18px 0;max-height:calc(100vh - 110px);overflow-y:auto;}
.rm-f{display:flex;flex-direction:column;gap:4px;margin-bottom:12px;}
.rm-lbl{font-size:12px;font-weight:600;color:#475569;}
.rm-inp{padding:7px 9px;border:1px solid #cbd5e1;border-radius:7px;font:inherit;font-size:13px;width:100%;background:#fff;color:#1e293b;}
.rm-inp:focus{outline:2px solid #bfdbfe;border-color:#2563eb;}
.rm-frow{display:flex;gap:10px;}
.rm-frow .rm-f{flex:1;}
.rm-swatches{display:flex;flex-wrap:wrap;gap:6px;}
.rm-sw{width:26px;height:26px;border-radius:7px;cursor:pointer;border:2px solid transparent;padding:0;}
.rm-sw.sel{border-color:#0f172a;transform:scale(1.12);}
.rm-mfoot{display:flex;gap:8px;align-items:center;margin-top:16px;flex-wrap:wrap;position:sticky;bottom:0;background:#fff;padding:12px 0;border-top:1px solid #e2e8f0;}
.rm-err{display:none;background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;border-radius:7px;padding:6px 10px;font-size:12px;margin-top:8px;}
.rm-deprow{display:flex;gap:6px;margin-bottom:6px;align-items:center;}
.rm-deprow .rm-inp{min-width:0;}
.rm-deprem{flex:none;padding:6px 10px;}
.rm-depbadge{display:inline-block;padding:1px 7px;border-radius:5px;background:#eef2ff;color:#4338ca;font-size:11px;font-weight:700;}
.rm-sublbl{font-size:11.5px;font-weight:600;color:#64748b;margin:6px 0 4px;}
.rm-gbox{border:1px solid #e2e8f0;border-radius:8px;padding:10px;background:#f8fafc;margin-top:8px;}
.rm-table{width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:4px;}
.rm-table th{background:#f8fafc;text-align:left;padding:6px 8px;border:1px solid #e2e8f0;color:#475569;font-size:11.5px;}
.rm-table td{padding:6px 8px;border:1px solid #eef2f7;vertical-align:middle;}
textarea.rm-inp{min-height:150px;font-family:ui-monospace,Consolas,Menlo,monospace;font-size:12px;}

@media (max-width:640px){
  #rm-tool .rm-hint{display:none;}
  .rm-sec{margin-top:16px;}
}
</style>
<div id="rm-tool">
  <div class="rm-toolbar">
    <button type="button" class="rm-btn rm-btn-p" id="rm-add-stage">+ Этап</button>
    <button type="button" class="rm-btn" id="rm-data-btn">Данные</button>
    <button type="button" class="rm-btn rm-btn-d" id="rm-reset-btn">Сбросить</button>
    <span class="rm-hint">Клик по элементу - редактирование (группы и связи настраиваются в форме этапа/шага). На дорожной карте элементы перетаскиваются по шкале (даты) и по вертикали (порядок); связанные сдвигаются синхронно.</span>
  </div>

  <div class="rm-sec">Дорожная карта<span class="rm-sec-sub">перетаскивайте блоки; белые точки на блоках - это шаги</span></div>
  <div class="rm-legend" id="rm-legend"></div>
  <div class="rm-road" id="rm-road"><div class="rm-road-inner" id="rm-road-inner"></div></div>

  <div class="rm-sec">Гантт: этапы и шаги<span class="rm-sec-sub">перетаскивайте строки за значок слева: этапы меняются местами, шаги переносятся между этапами; клик по названию или полосе - редактирование</span></div>
  <div class="rm-gtools">
    <span style="font-weight:600;color:#475569">Группы:</span>
    <span class="rm-fchips" id="rm-gfilters"></span>
    <label style="margin-left:auto;display:flex;align-items:center;gap:6px">Сортировка:
      <select class="rm-sel" id="rm-sort">
        <option value="asis">по порядку</option>
        <option value="start">по дате начала</option>
        <option value="end">по дате окончания</option>
        <option value="name">по названию</option>
      </select>
    </label>
  </div>
  <div class="rm-gwrap" id="rm-gwrap"><div class="rm-ginner" id="rm-ginner"></div></div>
 
  <div class="rm-modal" id="rm-modal">
    <div class="rm-mbox">
      <div class="rm-mhead">
        <div class="rm-mtitle" id="rm-mtitle"></div>
        <button type="button" class="rm-mclose" id="rm-mclose">x</button>
      </div>
      <div class="rm-mbody" id="rm-mbody"></div>
    </div>
  </div>
</div>
<script>
'use strict';
(function () {
  var LS_KEY = 'rmToolData_v3';
  var PALETTE = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#16a34a', '#0891b2', '#ca8a04', '#dc2626', '#0d9488', '#9333ea', '#475569', '#b45309'];
  var MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  var DEP_TYPES = {
    FS: { name: 'Финиш - Старт (FS)' },
    SS: { name: 'Старт - Старт (SS)' },
    FF: { name: 'Финиш - Финиш (FF)' },
    SF: { name: 'Старт - Финиш (SF)' }
  };

  var state = { seq: 0, groups: [], stages: [], ui: { hidden: {}, sort: 'asis' } };

  // ---------- утилиты ----------
  function el(id) { return document.getElementById(id); }
  function qs(root, sel) { return root.querySelector(sel); }
  function qsa(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }
  function cl(node, sel) {
    while (node && node.nodeType === 1 && node !== document) {
      if (node.matches && node.matches(sel)) return node;
      node = node.parentNode;
    }
    return null;
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function newId() { state.seq += 1; return 'i' + state.seq; }
  function clampNum(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ---------- даты ----------
  function pd(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fd(d) {
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }
  function todayStr() { return fd(new Date()); }
  function addDays(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return fd(d); }
  function addMonths(s, n) { var d = pd(s); d.setMonth(d.getMonth() + n); return fd(d); }
  function diffDays(a, b) { return Math.round((pd(b) - pd(a)) / 86400000); }
  function ruDate(s) { var p = String(s).split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function ruShort(s) { var p = String(s).split('-'); return p[2] + '.' + p[1] + '.' + p[0].slice(2); }

  // ---------- модель ----------
  function findGroup(id) {
    if (!id) return null;
    for (var i = 0; i < state.groups.length; i++) { if (state.groups[i].id === id) return state.groups[i]; }
    return null;
  }
  function allItems() {
    var r = [], i, j;
    for (i = 0; i < state.stages.length; i++) {
      r.push(state.stages[i]);
      for (j = 0; j < state.stages[i].steps.length; j++) r.push(state.stages[i].steps[j]);
    }
    return r;
  }
  function findItem(id) {
    var a = allItems(), i;
    for (i = 0; i < a.length; i++) { if (a[i].id === id) return a[i]; }
    return null;
  }
  function stageIndexOf(id) {
    for (var i = 0; i < state.stages.length; i++) { if (state.stages[i].id === id) return i; }
    return -1;
  }
  function stageById(id) {
    var i = stageIndexOf(id);
    return i >= 0 ? state.stages[i] : null;
  }
  function stageOfStep(step) { return stageById(step.pid); }
  function findStepPos(id) {
    var i, j;
    for (i = 0; i < state.stages.length; i++) {
      for (j = 0; j < state.stages[i].steps.length; j++) {
        if (state.stages[i].steps[j].id === id) return { stage: state.stages[i], index: j };
      }
    }
    return null;
  }
  function kindOf(id) { var it = findItem(id); return (it && it.pid) ? 'step' : 'stage'; }
  function itemLabel(it) { return (it.pid ? 'шаг: ' : 'этап: ') + (it.name || 'Без названия'); }
  function stageColor(st) {
    if (st.groupId) { var g = findGroup(st.groupId); if (g) return g.color; }
    var ci = (typeof st.ci === 'number' && isFinite(st.ci)) ? st.ci : Math.max(stageIndexOf(st.id), 0);
    return PALETTE[ci % PALETTE.length];
  }
  function itemColor(it) {
    if (it.groupId) { var g = findGroup(it.groupId); if (g) return g.color; }
    var st = it.pid ? stageOfStep(it) : it;
    return st ? stageColor(st) : '#64748b';
  }

  // ---------- хранение ----------
  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {} }
  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.stages) {
          state = o;
          if (!state.ui) state.ui = { hidden: {}, sort: 'asis' };
          if (!state.ui.hidden) state.ui.hidden = {};
          if (!state.ui.sort) state.ui.sort = 'asis';
          return;
        }
      }
    } catch (e) {}
    state = { seq: 0, groups: [], stages: [], ui: { hidden: {}, sort: 'asis' } };
  }

  // ---------- связи ----------
  function removeDepsTo(id) {
    var a = allItems(), i, j;
    for (i = 0; i < a.length; i++) {
      if (!a[i].deps) continue;
      for (j = a[i].deps.length - 1; j >= 0; j--) { if (a[i].deps[j].to === id) a[i].deps.splice(j, 1); }
    }
  }
  // проверка циклов сразу на всем предлагаемом графе связей (форма редактирования этапа/шага)
  function graphWouldCycle(selfId, newDeps, newSuccs) {
    var adj = {}, items = allItems(), i, j;
    for (i = 0; i < items.length; i++) {
      var arr = [];
      for (j = 0; j < (items[i].deps || []).length; j++) arr.push(items[i].deps[j].to);
      adj[items[i].id] = arr;
    }
    adj[selfId] = [];
    for (i = 0; i < newDeps.length; i++) adj[selfId].push(newDeps[i].to);
    for (i = 0; i < newSuccs.length; i++) {
      var sid = newSuccs[i].id;
      if (!adj[sid]) adj[sid] = [];
      var filtered = [];
      for (j = 0; j < adj[sid].length; j++) { if (adj[sid][j] !== selfId) filtered.push(adj[sid][j]); }
      filtered.push(selfId);
      adj[sid] = filtered;
    }
    var marks = {};
    function dfs(nodeId) {
      marks[nodeId] = 1;
      var nb = adj[nodeId] || [], k;
      for (k = 0; k < nb.length; k++) {
        if (marks[nb[k]] === 1) return true;
        if (!marks[nb[k]] && dfs(nb[k])) return true;
      }
      marks[nodeId] = 2;
      return false;
    }
    return dfs(selfId);
  }
  function predAnchor(type) { return (type === 'FS' || type === 'FF') ? 'end' : 'start'; }
  function succAnchor(type) { return (type === 'FS' || type === 'SS') ? 'start' : 'end'; }
  // выравнивание элемента по его предшественникам согласно типам связей
  function alignToPreds(id) {
    var it = findItem(id);
    if (!it || !it.deps || !it.deps.length) return;
    for (var i = 0; i < it.deps.length; i++) {
      var dep = it.deps[i];
      var p = findItem(dep.to);
      if (!p) continue;
      var need = p[predAnchor(dep.type)];
      var have = it[succAnchor(dep.type)];
      var delta = diffDays(have, need);
      if (delta !== 0) { it.start = addDays(it.start, delta); it.end = addDays(it.end, delta); }
    }
  }
  // синхронный перенос: после сдвига rootId выравнивает все зависимые элементы по типу связи
  function propagateShifts(rootId) {
    var queue = [rootId], seen = {}, guard = 0;
    while (queue.length && guard < 1000) {
      guard++;
      var cur = findItem(queue.shift());
      if (!cur) continue;
      var items = allItems(), i, j;
      for (i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it.deps) continue;
        for (j = 0; j < it.deps.length; j++) {
          if (it.deps[j].to !== cur.id) continue;
          var t = it.deps[j].type;
          var need = cur[predAnchor(t)];
          var have = it[succAnchor(t)];
          var delta = diffDays(have, need);
          if (delta !== 0) { it.start = addDays(it.start, delta); it.end = addDays(it.end, delta); }
          if (!seen[it.id]) { seen[it.id] = 1; queue.push(it.id); }
        }
      }
    }
  }
  // сдвиги прямых зависимых для живого отображения при перетаскивании
  function directDepShifts(predId, hypStart, hypEnd) {
    var res = [], items = allItems(), i, j;
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it.deps) continue;
      for (j = 0; j < it.deps.length; j++) {
        if (it.deps[j].to !== predId) continue;
        var t = it.deps[j].type;
        var need = (t === 'FS' || t === 'FF') ? hypEnd : hypStart;
        var have = it[succAnchor(t)];
        var delta = diffDays(have, need);
        if (delta !== 0) res.push({ id: it.id, delta: delta });
      }
    }
    return res;
  }

  // ---------- модальное окно ----------
  var modal = {
    open: function (title, bodyHTML, onMount) {
      el('rm-mtitle').innerHTML = title;
      el('rm-mbody').innerHTML = bodyHTML;
      el('rm-modal').classList.add('open');
      if (onMount) onMount(el('rm-mbody'));
    },
    close: function () {
      el('rm-modal').classList.remove('open');
      el('rm-mbody').innerHTML = '';
    }
  };
  el('rm-mclose').onclick = modal.close;
  el('rm-modal').addEventListener('click', function (e) { if (e.target === el('rm-modal')) modal.close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') modal.close(); });

  // ---------- диапазон шкалы ----------
  function computeRange() {
    var items = allItems();
    var t = todayStr();
    if (!items.length) return { min: t, max: addMonths(t, 6), empty: true };
    var mn = t, mx = t, i;
    for (i = 0; i < items.length; i++) {
      if (items[i].start < mn) mn = items[i].start;
      if (items[i].end > mx) mx = items[i].end;
    }
    return { min: addDays(mn, -2), max: addDays(mx, 2), empty: false };
  }
  function monthCellsHTML(range, ppd, cls) {
    var h = '';
    var d = pd(range.min);
    d = new Date(d.getFullYear(), d.getMonth(), 1);
    var last = pd(range.max);
    while (d <= last) {
      var mStart = (fd(d) < range.min) ? range.min : fd(d);
      var lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      var mEnd = (fd(lastDay) > range.max) ? range.max : fd(lastDay);
      var x = diffDays(range.min, mStart) * ppd;
      var w = (diffDays(mStart, mEnd) + 1) * ppd;
      h += '<div class="' + cls + '" style="left:' + x + 'px;width:' + (w - 1) + 'px">' + MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '</div>';
      d.setMonth(d.getMonth() + 1);
    }
    return h;
  }
  // ---------- легенда и фильтр групп ----------
  function renderLegend() {
    var host = el('rm-legend');
    if (!state.groups.length) {
      host.innerHTML = '<span class="none">Групп пока нет - создайте группу прямо в форме создания/редактирования этапа или шага.</span>';
      return;
    }
    var h = '', i;
    for (i = 0; i < state.groups.length; i++) {
      var g = state.groups[i];
      h += '<span class="rm-chip" data-g="' + g.id + '" title="Редактировать группу"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.name) + '</span>';
    }
    host.innerHTML = h;
    qsa(host, '.rm-chip').forEach(function (c) {
      c.onclick = function () { openGroupModal(c.getAttribute('data-g')); };
    });
  }
  function renderFilters() {
    var host = el('rm-gfilters');
    if (!state.groups.length) {
      host.innerHTML = '<span style="color:#94a3b8">групп нет</span>';
      return;
    }
    var hidden = state.ui.hidden;
    var h = '<span class="rm-fchip' + (hidden[''] ? ' off' : ' on') + '" data-gid=""><span class="dot" style="background:#94a3b8"></span>без группы</span>';
    for (var i = 0; i < state.groups.length; i++) {
      var g = state.groups[i];
      var off = !!hidden[g.id];
      h += '<span class="rm-fchip' + (off ? ' off' : ' on') + '" data-gid="' + g.id + '" title="Показать или скрыть эту группу"><span class="dot" style="background:' + g.color + '"></span>' + esc(g.name) + '</span>';
    }
    host.innerHTML = h;
    qsa(host, '.rm-fchip').forEach(function (chip) {
      chip.onclick = function () {
        var gid = chip.getAttribute('data-gid');
        if (state.ui.hidden[gid]) delete state.ui.hidden[gid];
        else state.ui.hidden[gid] = 1;
        renderAll();
      };
    });
  }

  // ---------- группы ----------
  function openGroupModal(gid) {
    var g = gid ? findGroup(gid) : null;
    var color = g ? g.color : PALETTE[state.groups.length % PALETTE.length];
    var sw = '', i;
    for (i = 0; i < PALETTE.length; i++) {
      sw += '<button type="button" class="rm-sw' + (PALETTE[i].toLowerCase() === String(color).toLowerCase() ? ' sel' : '') + '" data-c="' + PALETTE[i] + '" style="background:' + PALETTE[i] + '" title="' + PALETTE[i] + '"></button>';
    }
    modal.open(g ? 'Редактирование группы' : 'Новая группа',
      '<div class="rm-f"><div class="rm-lbl">Название группы</div>' +
      '<input class="rm-inp" id="rmg-name" value="' + esc(g ? g.name : '') + '" placeholder="Например: проектирование, согласования, разработка"></div>' +
      '<div class="rm-f"><div class="rm-lbl">Цвет</div>' +
      '<div class="rm-swatches" id="rmg-sw">' + sw + '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:8px">' +
      '<input type="color" id="rmg-color" value="' + color + '" style="width:46px;height:30px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;padding:2px">' +
      '<span style="font-size:12px;color:#64748b">свой цвет</span></div></div>' +
      '<div class="rm-err" id="rmg-err">Введите название группы</div>' +
      '<div class="rm-mfoot">' +
      '<button type="button" class="rm-btn rm-btn-p" id="rmg-save">Сохранить</button>' +
      (g ? '<button type="button" class="rm-btn rm-btn-d" id="rmg-del">Удалить группу</button>' : '') +
      '<button type="button" class="rm-btn" id="rmg-cancel">Отмена</button></div>',
      function (body) {
        var curColor = color;
        qsa(body, '.rm-sw').forEach(function (b) {
          b.onclick = function () {
            curColor = b.getAttribute('data-c');
            qs(body, '#rmg-color').value = curColor;
            qsa(body, '.rm-sw').forEach(function (x) { x.classList.remove('sel'); });
            b.classList.add('sel');
          };
        });
        qs(body, '#rmg-color').oninput = function () {
          curColor = this.value;
          qsa(body, '.rm-sw').forEach(function (x) { x.classList.remove('sel'); });
        };
        qs(body, '#rmg-cancel').onclick = modal.close;
        qs(body, '#rmg-save').onclick = function () {
          var name = qs(body, '#rmg-name').value.replace(/^\s+|\s+$/g, '');
          if (!name) { qs(body, '#rmg-err').style.display = 'block'; return; }
          if (g) { g.name = name; g.color = curColor; }
          else { state.groups.push({ id: newId(), name: name, color: curColor }); }
          modal.close();
          renderAll();
        };
        if (g) {
          var delBtn = qs(body, '#rmg-del');
          delBtn.onclick = function () {
            if (delBtn.getAttribute('data-armed') !== '1') {
              delBtn.setAttribute('data-armed', '1');
              delBtn.textContent = 'Удалить?';
              return;
            }
            for (var i = 0; i < state.groups.length; i++) {
              if (state.groups[i].id === g.id) { state.groups.splice(i, 1); break; }
            }
            var items = allItems(), k;
            for (k = 0; k < items.length; k++) { if (items[k].groupId === g.id) items[k].groupId = null; }
            delete state.ui.hidden[g.id];
            modal.close();
            renderAll();
          };
        }
      });
  }
  function groupOptions(sel) {
    var h = '<option value="">без группы</option>', i;
    for (i = 0; i < state.groups.length; i++) {
      h += '<option value="' + state.groups[i].id + '"' + (state.groups[i].id === sel ? ' selected' : '') + '>' + esc(state.groups[i].name) + '</option>';
    }
    return h;
  }

  // ---------- списки для выбора связей ----------
  function depTypeOptions(sel) {
    var h = '', k;
    for (k in DEP_TYPES) {
      if (DEP_TYPES.hasOwnProperty(k)) h += '<option value="' + k + '"' + (k === sel ? ' selected' : '') + '>' + DEP_TYPES[k].name + '</option>';
    }
    return h;
  }
  function itemOptionsHTML(excludeId, selectedId) {
    var html = '<option value="">- выберите -</option>', i, j;
    for (i = 0; i < state.stages.length; i++) {
      var st = state.stages[i];
      var parts = [];
      if (st.id !== excludeId) {
        parts.push('<option value="' + st.id + '"' + (st.id === selectedId ? ' selected' : '') + '>' + esc(st.name || 'Этап') + ' (этап)</option>');
      }
      for (j = 0; j < st.steps.length; j++) {
        var sp = st.steps[j];
        if (sp.id === excludeId) continue;
        parts.push('<option value="' + sp.id + '"' + (sp.id === selectedId ? ' selected' : '') + '>' + esc(sp.name || 'Шаг') + ' (шаг: ' + esc(st.name || 'этап') + ')</option>');
      }
      if (parts.length) html += '<optgroup label="' + esc(st.name || 'Этап') + '">' + parts.join('') + '</optgroup>';
    }
    return html;
  }
  function depRowHTML(excludeId, to, type) {
    return '<div class="rm-deprow">' +
      '<select class="rm-inp rm-depitem">' + itemOptionsHTML(excludeId, to) + '</select>' +
      '<select class="rm-inp rm-deptype" style="flex:none;width:180px">' + depTypeOptions(type) + '</select>' +
      '<button type="button" class="rm-btn rm-deprem" title="Удалить связь">x</button></div>';
  }

  // ---------- удаление элементов ----------
  function deleteItem(id) {
    var i, j;
    for (i = 0; i < state.stages.length; i++) {
      var st = state.stages[i];
      if (st.id === id) {
        var kill = [st.id], k;
        for (k = 0; k < st.steps.length; k++) kill.push(st.steps[k].id);
        state.stages.splice(i, 1);
        for (k = 0; k < kill.length; k++) removeDepsTo(kill[k]);
        return;
      }
      for (j = 0; j < st.steps.length; j++) {
        if (st.steps[j].id === id) {
          st.steps.splice(j, 1);
          removeDepsTo(id);
          return;
        }
      }
    }
  }

  // ---------- редактор этапа / шага ----------
  function openItemModal(kind, id, parentId) {
    var isNew = !id;
    var it = null;
    var parentStage = null;
    if (isNew) {
      if (kind === 'stage') {
        it = { id: null, ci: 0, name: '', link: '', owner: '', groupId: null, start: todayStr(), end: addDays(todayStr(), 13), deps: [] };
      } else {
        parentStage = stageById(parentId);
        if (!parentStage) return;
        var es = parentStage.start;
        var ee = (addDays(es, 2) <= parentStage.end) ? addDays(es, 2) : parentStage.end;
        it = { id: null, pid: parentId, name: '', link: '', owner: '', groupId: null, start: es, end: ee, deps: [] };
      }
    } else {
      it = findItem(id);
      if (!it) return;
    }
    var isStep = (kind === 'step');
    var depRows = '';
    var ds = it.deps || [];
    for (var i = 0; i < ds.length; i++) depRows += depRowHTML(it.id, ds[i].to, ds[i].type);
    // последователи: элементы, зависящие от этого
    var succRows = '';
    var all = allItems(), i3, j3;
    for (i3 = 0; i3 < all.length; i3++) {
      var oi = all[i3];
      if (oi.id === it.id || !oi.deps) continue;
      for (j3 = 0; j3 < oi.deps.length; j3++) {
        if (oi.deps[j3].to === it.id) { succRows += depRowHTML(it.id, oi.id, oi.deps[j3].type); break; }
      }
    }
    modal.open(isNew ? (isStep ? 'Новый шаг' : 'Новый этап') : (isStep ? 'Шаг' : 'Этап'),
      '<div class="rm-f"><div class="rm-lbl">Название</div>' +
      '<input class="rm-inp" id="rmi-name" value="' + esc(it.name) + '" placeholder="' + (isStep ? 'например: согласовать ТЗ' : 'например: проектирование') + '"></div>' +
      '<div class="rm-frow">' +
      '<div class="rm-f"><div class="rm-lbl">Начало</div><input type="date" class="rm-inp" id="rmi-start" value="' + it.start + '"></div>' +
      '<div class="rm-f"><div class="rm-lbl">Окончание</div><input type="date" class="rm-inp" id="rmi-end" value="' + it.end + '"></div></div>' +
      '<div class="rm-f"><div class="rm-lbl">Ответственный</div><input class="rm-inp" id="rmi-owner" value="' + esc(it.owner) + '" placeholder="ФИО или команда"></div>' +
      '<div class="rm-f"><div class="rm-lbl">Ссылка (URL)</div><input class="rm-inp" id="rmi-link" value="' + esc(it.link) + '" placeholder="https://..."></div>' +
      '<div class="rm-f"><div class="rm-lbl">Группа</div>' +
      '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' +
      '<select class="rm-inp" id="rmi-group" style="flex:1;min-width:130px">' + groupOptions(it.groupId) + '</select>' +
      '<button type="button" class="rm-abtn" id="rmi-gadd" style="margin:0;white-space:nowrap">+ создать</button>' +
      '<button type="button" class="rm-abtn" id="rmi-gedit" style="margin:0;white-space:nowrap"' + (it.groupId ? '' : ' disabled') + '>изменить</button></div>' +
      '<div class="rm-gbox" id="rmi-gbox" style="display:none"></div></div>' +
      '<div class="rm-f"><div class="rm-lbl">Связи с другими этапами и шагами</div>' +
      '<div class="rm-sublbl">Этот ' + (isStep ? 'шаг' : 'этап') + ' зависит от (предшественники)</div>' +
      '<div id="rmi-deps">' + depRows + '</div>' +
      '<button type="button" class="rm-btn" id="rmi-adddep">+ предшественник</button>' +
      '<div class="rm-sublbl">От него зависят (последователи)</div>' +
      '<div id="rmi-succs">' + succRows + '</div>' +
      '<button type="button" class="rm-btn" id="rmi-addsucc">+ последователь</button></div>' +
      '<div class="rm-err" id="rmi-err"></div>' +
      '<div class="rm-mfoot">' +
      '<button type="button" class="rm-btn rm-btn-p" id="rmi-save">Сохранить</button>' +
      (!isNew ? '<button type="button" class="rm-btn rm-btn-d" id="rmi-del">Удалить</button>' : '') +
      '<button type="button" class="rm-btn" id="rmi-cancel">Отмена</button></div>',
      function (body) {
        function bindRemove(rowEl) {
          qs(rowEl, '.rm-deprem').onclick = function () { rowEl.parentNode.removeChild(rowEl); };
        }
        qsa(body, '.rm-deprow').forEach(bindRemove);
        function addLinkRow(containerSel) {
          var div = document.createElement('div');
          div.innerHTML = depRowHTML(it.id, '', 'FS');
          var rowEl = div.firstChild;
          qs(body, containerSel).appendChild(rowEl);
          bindRemove(rowEl);
        }
        qs(body, '#rmi-adddep').onclick = function () { addLinkRow('#rmi-deps'); };
        qs(body, '#rmi-addsucc').onclick = function () { addLinkRow('#rmi-succs'); };

        // группа: создание, изменение и удаление прямо в форме
        var gsel = qs(body, '#rmi-group');
        function refreshGroupButtons() {
          qs(body, '#rmi-gedit').disabled = !gsel.value;
        }
        gsel.onchange = refreshGroupButtons;
        function renderGroupBox(mode) {
          var box = qs(body, '#rmi-gbox');
          var g = null;
          if (mode === 'edit') { g = findGroup(gsel.value); if (!g) return; }
          var color = g ? g.color : PALETTE[state.groups.length % PALETTE.length];
          var sw = '', i;
          for (i = 0; i < PALETTE.length; i++) {
            sw += '<button type="button" class="rm-sw' + (PALETTE[i].toLowerCase() === String(color).toLowerCase() ? ' sel' : '') + '" data-c="' + PALETTE[i] + '" style="background:' + PALETTE[i] + '" title="' + PALETTE[i] + '"></button>';
          }
          box.innerHTML = '<input class="rm-inp" id="rmig-name" placeholder="Название группы" value="' + esc(g ? g.name : '') + '">' +
            '<div style="margin-top:8px"><div class="rm-lbl" style="margin-bottom:4px">Цвет</div>' +
            '<div class="rm-swatches" id="rmig-sw">' + sw + '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;margin-top:8px">' +
            '<input type="color" id="rmig-color" value="' + color + '" style="width:44px;height:28px;border:1px solid #cbd5e1;border-radius:7px;background:#fff;padding:2px">' +
            '<span style="font-size:12px;color:#64748b">свой цвет</span></div></div>' +
            '<div class="rm-err" id="rmig-err">Введите название группы</div>' +
            '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">' +
            '<button type="button" class="rm-btn rm-btn-p" id="rmig-save">' + (mode === 'edit' ? 'Сохранить группу' : 'Создать группу') + '</button>' +
            (mode === 'edit' ? '<button type="button" class="rm-btn rm-btn-d" id="rmig-del">Удалить группу</button>' : '') +
            '<button type="button" class="rm-btn" id="rmig-cancel">Свернуть</button></div>';
          box.style.display = 'block';
          var curColor = color;
          qsa(box, '.rm-sw').forEach(function (b) {
            b.onclick = function () {
              curColor = b.getAttribute('data-c');
              qs(box, '#rmig-color').value = curColor;
              qsa(box, '.rm-sw').forEach(function (x) { x.classList.remove('sel'); });
              b.classList.add('sel');
            };
          });
          qs(box, '#rmig-color').oninput = function () {
            curColor = this.value;
            qsa(box, '.rm-sw').forEach(function (x) { x.classList.remove('sel'); });
          };
          qs(box, '#rmig-cancel').onclick = function () { box.style.display = 'none'; box.innerHTML = ''; };
          qs(box, '#rmig-save').onclick = function () {
            var gname = qs(box, '#rmig-name').value.replace(/^\s+|\s+$/g, '');
            if (!gname) { qs(box, '#rmig-err').style.display = 'block'; return; }
            if (mode === 'edit' && g) {
              g.name = gname;
              g.color = curColor;
              gsel.innerHTML = groupOptions(g.id);
            } else {
              var ng = { id: newId(), name: gname, color: curColor };
              state.groups.push(ng);
              gsel.innerHTML = groupOptions(ng.id);
            }
            refreshGroupButtons();
            box.style.display = 'none';
            box.innerHTML = '';
            renderAll();
          };
          if (mode === 'edit' && g) {
            var gdel = qs(box, '#rmig-del');
            gdel.onclick = function () {
              if (gdel.getAttribute('data-armed') !== '1') {
                gdel.setAttribute('data-armed', '1');
                gdel.textContent = 'Удалить?';
                return;
              }
              for (var k = 0; k < state.groups.length; k++) {
                if (state.groups[k].id === g.id) { state.groups.splice(k, 1); break; }
              }
              var items = allItems(), m;
              for (m = 0; m < items.length; m++) { if (items[m].groupId === g.id) items[m].groupId = null; }
              delete state.ui.hidden[g.id];
              gsel.innerHTML = groupOptions('');
              refreshGroupButtons();
              box.style.display = 'none';
              box.innerHTML = '';
              renderAll();
            };
          }
        }
        qs(body, '#rmi-gadd').onclick = function () { renderGroupBox('new'); };
        qs(body, '#rmi-gedit').onclick = function () { if (gsel.value) renderGroupBox('edit'); };

        qs(body, '#rmi-cancel').onclick = modal.close;
        qs(body, '#rmi-save').onclick = function () {
          var err = qs(body, '#rmi-err');
          err.style.display = 'none';
          function fail(msg) { err.textContent = msg; err.style.display = 'block'; }
          var name = qs(body, '#rmi-name').value.replace(/^\s+|\s+$/g, '');
          var start = qs(body, '#rmi-start').value || it.start;
          var end = qs(body, '#rmi-end').value || it.end;
          if (pd(end) < pd(start)) { var tt = start; start = end; end = tt; }
          var depRowsEls = qsa(qs(body, '#rmi-deps'), '.rm-deprow');
          var succRowsEls = qsa(qs(body, '#rmi-succs'), '.rm-deprow');
          var deps = [], succs = [], seenD = {}, seenS = {}, i2;
          for (i2 = 0; i2 < depRowsEls.length; i2++) {
            var to = qs(depRowsEls[i2], '.rm-depitem').value;
            var ty = qs(depRowsEls[i2], '.rm-deptype').value;
            if (!to) continue;
            if (to === it.id) { fail('Элемент не может зависеть от самого себя'); return; }
            if (seenD[to]) { fail('Дублирующая связь среди предшественников'); return; }
            seenD[to] = 1;
            deps.push({ to: to, type: DEP_TYPES[ty] ? ty : 'FS' });
          }
          for (i2 = 0; i2 < succRowsEls.length; i2++) {
            var sid = qs(succRowsEls[i2], '.rm-depitem').value;
            var sty = qs(succRowsEls[i2], '.rm-deptype').value;
            if (!sid) continue;
            if (sid === it.id) { fail('Элемент не может зависеть от самого себя'); return; }
            if (seenS[sid]) { fail('Дублирующая связь среди последователей'); return; }
            if (seenD[sid]) { fail('Один и тот же элемент не может быть и предшественником, и последователем'); return; }
            seenS[sid] = 1;
            succs.push({ id: sid, type: DEP_TYPES[sty] ? sty : 'FS' });
          }
          if (it.id && graphWouldCycle(it.id, deps, succs)) { fail('Эти связи создали бы цикл зависимостей'); return; }
          it.name = name;
          it.owner = qs(body, '#rmi-owner').value;
          it.link = qs(body, '#rmi-link').value;
          it.groupId = gsel.value || null;
          it.start = start;
          it.end = end;
          it.deps = deps;
          if (isNew) {
            it.id = newId();
            if (kind === 'stage') { it.ci = state.seq; it.steps = []; state.stages.push(it); }
            else { parentStage.steps.push(it); }
          }
          // применяем последователей на другие элементы
          var others = allItems(), k;
          for (k = 0; k < others.length; k++) {
            if (others[k].id === it.id || !others[k].deps) continue;
            for (var m2 = others[k].deps.length - 1; m2 >= 0; m2--) {
              if (others[k].deps[m2].to === it.id) others[k].deps.splice(m2, 1);
            }
          }
          for (k = 0; k < succs.length; k++) {
            var so = findItem(succs[k].id);
            if (!so) continue;
            if (!so.deps) so.deps = [];
            so.deps.push({ to: it.id, type: succs[k].type });
          }
          modal.close();
          alignToPreds(it.id);
          propagateShifts(it.id);
          renderAll();
        };
        if (!isNew) {
          var delBtn = qs(body, '#rmi-del');
          delBtn.onclick = function () {
            if (delBtn.getAttribute('data-armed') !== '1') {
              delBtn.setAttribute('data-armed', '1');
              delBtn.textContent = 'Удалить?';
              return;
            }
            deleteItem(it.id);
            modal.close();
            renderAll();
          };
        }
      });
  }

  // ---------- данные: экспорт / импорт ----------
  function openDataModal() {
    modal.open('Данные: экспорт и импорт',
      '<div style="font-size:12px;color:#64748b;margin-bottom:8px">Изменения сохраняются автоматически в вашем браузере (localStorage). Чтобы перенести данные на другой компьютер или передать коллеге - скопируйте JSON или вставьте свой и нажмите "Применить".</div>' +
      '<textarea class="rm-inp" id="rmdta-json" spellcheck="false"></textarea>' +
      '<div class="rm-err" id="rmdta-err">Не удалось разобрать JSON</div>' +
      '<div class="rm-mfoot">' +
      '<button type="button" class="rm-btn rm-btn-p" id="rmdta-apply">Применить</button>' +
      '<button type="button" class="rm-btn" id="rmdta-copy">Скопировать</button>' +
      '<button type="button" class="rm-btn" id="rmdta-close">Закрыть</button></div>',
      function (body) {
        var ta = qs(body, '#rmdta-json');
        ta.value = JSON.stringify({ seq: state.seq, groups: state.groups, stages: state.stages }, null, 2);
        qs(body, '#rmdta-close').onclick = modal.close;
        qs(body, '#rmdta-copy').onclick = function () {
          ta.focus();
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
        };
        qs(body, '#rmdta-apply').onclick = function () {
          var err = qs(body, '#rmdta-err');
          err.style.display = 'none';
          try {
            var o = JSON.parse(ta.value);
            if (!o || !o.stages) throw new Error('bad');
            state.seq = o.seq || 1000;
            state.groups = o.groups || [];
            state.stages = o.stages;
            state.ui = state.ui || { hidden: {}, sort: 'asis' };
            modal.close();
            renderAll();
          } catch (e) { err.style.display = 'block'; }
        };
      });
  }
  // ---------- дорожная карта: отрисовка ----------
  var rmLayout = { range: null, ppd: 10, days: 1 };

  function renderRoadmap() {
    var host = el('rm-road-inner');
    var range = computeRange();
    var days = diffDays(range.min, range.max) + 1;
    var avail = Math.max(el('rm-road').clientWidth - 2, 240);
    var ppd = avail / days;
    if (ppd > 40) ppd = 40;
    if (ppd < 2.5) ppd = 2.5;
    rmLayout = { range: range, ppd: ppd, days: days };
    var width = Math.max(days * ppd, avail);
    var html = '<div class="rm-rmonths">' + monthCellsHTML(range, ppd, 'rm-rmonth') + '</div>';
    var grid = '';
    var d = pd(range.min);
    d = new Date(d.getFullYear(), d.getMonth(), 1);
    var last = pd(range.max);
    while (d <= last) {
      var gx = diffDays(range.min, fd(d)) * ppd;
      if (fd(d) >= range.min) grid += '<div class="rm-rgline" style="left:' + gx + 'px"></div>';
      d.setMonth(d.getMonth() + 1);
    }
    html += '<div class="rm-rgrid">' + grid + '</div>';
    var tx = diffDays(range.min, todayStr()) * ppd;
    if (tx >= -2 && tx <= width + 2) {
      html += '<div class="rm-today" style="left:' + tx + 'px"></div>' +
        '<div class="rm-today-lbl" style="left:' + (tx + 4) + 'px">сегодня</div>';
    }
    if (range.empty) {
      html += '<div class="rm-rempty">Этапов пока нет - показана временная шкала на 6 месяцев вперед. Добавьте первый этап кнопкой "+ Этап" на панели сверху.</div>';
    } else {
      var i, j;
      for (i = 0; i < state.stages.length; i++) {
        var st = state.stages[i];
        var x = diffDays(range.min, st.start) * ppd;
        var w = (diffDays(st.start, st.end) + 1) * ppd;
        var top = 34 + i * 44 + 9;
        var dots = '';
        for (j = 0; j < st.steps.length; j++) {
          var sp = st.steps[j];
          var dx = diffDays(range.min, sp.start) * ppd - x;
          if (dx < 2) dx = 2;
          if (dx > Math.max(w - 10, 2)) dx = Math.max(w - 10, 2);
          dots += '<div class="rm-rdot" data-step="' + sp.id + '" style="left:' + dx + 'px" title="Шаг: ' + esc(sp.name) + ' (' + ruDate(sp.start) + ' - ' + ruDate(sp.end) + ')"></div>';
        }
        html += '<div class="rm-rbar" data-stage="' + st.id + '" style="left:' + x + 'px;top:' + top + 'px;width:' + Math.max(w, 8) + 'px;background:' + stageColor(st) + '" title="' + esc((st.name || 'Этап') + ': ' + ruDate(st.start) + ' - ' + ruDate(st.end) + (st.owner ? ' / ' + st.owner : '')) + '">' +
          '<span class="rm-rname">' + esc(st.name || 'Этап') + '</span>' +
          (w > 130 ? '<span class="rm-rdates">' + ruDate(st.start) + ' - ' + ruDate(st.end) + '</span>' : '') +
          dots + '</div>';
      }
    }
    host.style.height = (34 + (range.empty ? 56 : state.stages.length * 44 + 16)) + 'px';
    host.style.width = width + 'px';
    host.innerHTML = html;
  }

  // ---------- дорожная карта: перетаскивание ----------
  var drag = null;
  var tipEl = null;

  function roadmapNodesOf(id) {
    return qsa(el('rm-road-inner'), '[data-stage="' + id + '"],[data-step="' + id + '"]');
  }
  function ensureTip() {
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'rm-dragtip';
      document.body.appendChild(tipEl);
    }
  }

  el('rm-road-inner').addEventListener('mousedown', function (e) {
    if (e.button !== 0) return;
    var dot = cl(e.target, '.rm-rdot');
    var bar = dot ? null : cl(e.target, '.rm-rbar');
    if (!dot && !bar) return;
    var id = dot ? dot.getAttribute('data-step') : bar.getAttribute('data-stage');
    var it = findItem(id);
    if (!it) return;
    e.preventDefault();
    drag = {
      id: id,
      isStep: !!dot,
      el: dot || bar,
      baseLeft: parseFloat((dot || bar).style.left) || 0,
      lane0: dot ? -1 : stageIndexOf(id),
      startX: e.clientX,
      startY: e.clientY,
      start0: it.start,
      end0: it.end,
      moved: false,
      days: 0,
      lane: null,
      ghostEls: []
    };
  });

  document.addEventListener('mousemove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.startX;
    var dy = e.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      drag.moved = true;
      drag.el.classList.add('rm-dragging');
      ensureTip();
    }
    var ppd = rmLayout.ppd;
    var dDays = Math.round(dx / ppd);
    drag.days = dDays;
    var ns = addDays(drag.start0, dDays);
    var ne = addDays(drag.end0, dDays);
    if (drag.isStep) {
      var barEl = drag.el.parentNode;
      var barLeft = parseFloat(barEl.style.left) || 0;
      var barW = parseFloat(barEl.style.width) || 100;
      var want = drag.baseLeft + dDays * ppd;
      drag.el.style.left = clampNum(want, 2, Math.max(barW - 8, 2)) + 'px';
    } else {
      drag.el.style.left = (drag.baseLeft + dDays * ppd) + 'px';
    }
    // синхронный показ переноса прямых зависимых элементов
    var i;
    for (i = 0; i < drag.ghostEls.length; i++) drag.ghostEls[i].style.transform = '';
    drag.ghostEls = [];
    var shifts = directDepShifts(drag.id, ns, ne);
    for (i = 0; i < shifts.length; i++) {
      var nodes = roadmapNodesOf(shifts[i].id);
      for (var m = 0; m < nodes.length; m++) {
        if (drag.el.contains && drag.el.contains(nodes[m])) continue;
        nodes[m].style.transform = 'translateX(' + (shifts[i].delta * ppd) + 'px)';
        drag.ghostEls.push(nodes[m]);
      }
    }
    // вертикальный перенос (только для этапов)
    if (!drag.isStep) {
      var laneShift = Math.round(dy / 44);
      var target = clampNum(drag.lane0 + laneShift, 0, state.stages.length - 1);
      drag.lane = target;
      drag.el.style.top = (34 + target * 44 + 9) + 'px';
    }
    var cur = findItem(drag.id);
    tipEl.textContent = ((cur && cur.name) || 'Элемент') + ': ' + ruDate(ns) + ' - ' + ruDate(ne) + ' (' + (dDays >= 0 ? '+' : '') + dDays + ' дн.)';
    tipEl.style.display = 'block';
    tipEl.style.left = (e.clientX + 16) + 'px';
    tipEl.style.top = (e.clientY - 34) + 'px';
  });

  document.addEventListener('mouseup', function () {
    if (!drag) return;
    var d = drag;
    drag = null;
    var i;
    for (i = 0; i < d.ghostEls.length; i++) d.ghostEls[i].style.transform = '';
    d.el.classList.remove('rm-dragging');
    if (tipEl) tipEl.style.display = 'none';
    if (!d.moved) {
      // это был клик - открыть редактирование
      if (d.isStep) openItemModal('step', d.id);
      else openItemModal('stage', d.id);
      return;
    }
    var it = findItem(d.id);
    if (!it) { renderAll(); return; }
    if (d.days !== 0) {
      it.start = addDays(d.start0, d.days);
      it.end = addDays(d.end0, d.days);
    }
    if (!d.isStep && typeof d.lane === 'number') {
      var idx = stageIndexOf(d.id);
      var target = clampNum(d.lane, 0, state.stages.length - 1);
      if (target !== idx) {
        state.stages.splice(idx, 1);
        state.stages.splice(target, 0, it);
        state.ui.sort = 'asis';
        var sel = el('rm-sort');
        if (sel) sel.value = 'asis';
      }
    }
    propagateShifts(it.id);
    renderAll();
  });
  // ---------- гантт: отрисовка ----------
  var ROW_H = 36;

  function depPathSVG(x1, y1, x2, y2, type) {
    var out = 8, inn = 10, d, bx, by;
    if (Math.abs(y2 - y1) < 4) {
      d = 'M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2;
      bx = (x1 + x2) / 2;
      by = y1 - 5;
    } else if (x2 - x1 > 34) {
      var mx = x2 - inn;
      d = 'M' + x1 + ' ' + y1 + ' L' + mx + ' ' + y1 + ' L' + mx + ' ' + y2 + ' L' + x2 + ' ' + y2;
      bx = (x1 + mx) / 2;
      by = y1 - 5;
    } else {
      var my = (y1 + y2) / 2;
      d = 'M' + x1 + ' ' + y1 + ' L' + (x1 + out) + ' ' + y1 + ' L' + (x1 + out) + ' ' + my + ' L' + (x2 - inn) + ' ' + my + ' L' + (x2 - inn) + ' ' + y2 + ' L' + x2 + ' ' + y2;
      bx = (x1 + out + x2 - inn) / 2;
      by = my - 5;
    }
    return '<path d="' + d + '" fill="none" stroke="#7c8ba1" stroke-width="1.4" marker-end="url(#rmArrow)"></path>' +
      '<text class="rm-svgbadge" x="' + bx + '" y="' + by + '" text-anchor="middle">' + type + '</text>';
  }

  function renderGantt() {
    var wrap = el('rm-ginner');
    if (!state.stages.length) {
      wrap.innerHTML = '<div style="padding:20px;color:#94a3b8;font-size:13px">Нет этапов. Добавьте первый этап кнопкой "+ Этап" на панели сверху - он появится и на дорожной карте, и здесь.</div>';
      return;
    }
    var hidden = state.ui.hidden || {};
    function stageVisible(st) { var gid = st.groupId || ''; return !hidden[gid]; }
    function stepVisible(st, sp) { var gid = sp.groupId || st.groupId || ''; return !hidden[gid]; }
    var rows = [], i, j;
    for (i = 0; i < state.stages.length; i++) {
      var st = state.stages[i];
      if (!stageVisible(st)) continue;
      rows.push({ kind: 'stage', it: st });
      for (j = 0; j < st.steps.length; j++) {
        if (stepVisible(st, st.steps[j])) rows.push({ kind: 'step', it: st.steps[j] });
      }
    }
    if (!rows.length) {
      wrap.innerHTML = '<div style="padding:20px;color:#94a3b8;font-size:13px">Все элементы скрыты фильтром групп. Включите нужные группы в переключателях выше.</div>';
      return;
    }
    var range = computeRange();
    var days = diffDays(range.min, range.max) + 1;
    var avail = Math.max(el('rm-gwrap').clientWidth - 618, 220);
    var ppd = Math.min(Math.max(avail / days, 6), 40);
    var timeW = Math.max(days * ppd, 140);
    var rowOf = {};
    for (i = 0; i < rows.length; i++) rowOf[rows[i].it.id] = i;

    var th = '<div class="rm-ghcols">' +
      '<div class="rm-ghc" style="width:24px"></div>' +
      '<div class="rm-ghc" style="width:196px">Название</div>' +
      '<div class="rm-ghc" style="width:86px">Группа</div>' +
      '<div class="rm-ghc" style="width:80px">Ответств.</div>' +
      '<div class="rm-ghc" style="width:74px">Начало</div>' +
      '<div class="rm-ghc" style="width:74px">Оконч.</div>' +
      '<div class="rm-ghc" style="width:84px;border-right:0"></div></div>';

    var tRows = '', bars = '', paths = '';
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r], it = row.it, isStep = (row.kind === 'step');
      var color = itemColor(it);
      var grp = it.groupId ? findGroup(it.groupId) : null;
      var linkBtn = it.link ? ' <a class="rm-linkbtn" href="' + esc(it.link) + '" target="_blank" rel="noopener" title="' + esc(it.link) + '">ссылка</a>' : '';
      tRows += '<div class="rm-row' + (isStep ? ' is-step' : '') + '" data-kind="' + row.kind + '" data-id="' + it.id + '">' +
        '<div class="rm-cell rm-drag" style="width:24px" title="Перетащите для изменения порядка (шаги можно переносить между этапами)">&#9776;</div>' +
        '<div class="rm-cell" style="width:196px"><span class="rm-cdot" style="background:' + color + '"></span><span class="rm-gname" data-edit="' + it.id + '" title="Редактировать">' + esc(it.name || (isStep ? 'Шаг' : 'Этап')) + '</span>' + linkBtn + '</div>' +
        '<div class="rm-cell" style="width:86px' + (grp ? '' : ';color:#94a3b8') + '">' + (grp ? esc(grp.name) : '-') + '</div>' +
        '<div class="rm-cell" style="width:80px">' + esc(it.owner || '-') + '</div>' +
        '<div class="rm-cell" style="width:74px;font-size:11.5px" title="' + ruDate(it.start) + '">' + ruShort(it.start) + '</div>' +
        '<div class="rm-cell" style="width:74px;font-size:11.5px" title="' + ruDate(it.end) + '">' + ruShort(it.end) + '</div>' +
        '<div class="rm-cell" style="width:84px;border-right:0">' +
        '<button type="button" class="rm-abtn" data-edit="' + it.id + '">изм.</button>' +
        (isStep ? '' : '<button type="button" class="rm-abtn" data-addstep="' + it.id + '" title="Добавить шаг в этап">+ шаг</button>') +
        '<button type="button" class="rm-abtn danger" data-del="' + it.id + '">уд.</button>' +
        '</div></div>';
      var bx = diffDays(range.min, it.start) * ppd;
      var bw = (diffDays(it.start, it.end) + 1) * ppd;
      var by = r * ROW_H + (isStep ? 13 : 10);
      var bh = isStep ? 10 : 16;
      bars += '<div class="rm-gbar' + (isStep ? ' is-step' : '') + '" data-id="' + it.id + '" style="left:' + bx + 'px;top:' + by + 'px;width:' + Math.max(bw, 6) + 'px;height:' + bh + 'px;background:' + color + '" title="' + esc(it.name + ': ' + ruDate(it.start) + ' - ' + ruDate(it.end)) + '"></div>';
      if (!isStep) {
        bars += '<span class="rm-gbar-lbl" style="left:' + (bx + bw + 6) + 'px;top:' + (r * ROW_H + 10) + 'px">' + esc(it.name || 'Этап') + '</span>';
      }
    }
    for (i = 0; i < rows.length; i++) {
      var itd = rows[i].it;
      if (!itd.deps) continue;
      for (j = 0; j < itd.deps.length; j++) {
        var dep = itd.deps[j];
        var fr = rowOf[dep.to];
        if (fr === undefined) continue;
        var fIt = findItem(dep.to);
        if (!fIt) continue;
        var ty = dep.type;
        var x1 = (ty === 'FS' || ty === 'FF') ? (diffDays(range.min, fIt.end) + 1) * ppd : diffDays(range.min, fIt.start) * ppd;
        var x2 = (ty === 'FS' || ty === 'SS') ? diffDays(range.min, itd.start) * ppd : (diffDays(range.min, itd.end) + 1) * ppd;
        var y1 = fr * ROW_H + ROW_H / 2;
        var y2 = i * ROW_H + ROW_H / 2;
        paths += depPathSVG(x1, y1, x2, y2, ty);
      }
    }
    var monthsHTML = monthCellsHTML(range, ppd, 'rm-gt-month');
    var gridLines = '';
    var d = pd(range.min);
    d = new Date(d.getFullYear(), d.getMonth(), 1);
    var last = pd(range.max);
    while (d <= last) {
      var lx = diffDays(range.min, fd(d)) * ppd;
      if (fd(d) >= range.min) gridLines += '<div class="rm-gline" style="left:' + lx + 'px"></div>';
      d.setMonth(d.getMonth() + 1);
    }
    var tx = diffDays(range.min, todayStr()) * ppd;
    var todayLine = (tx >= 0 && tx <= timeW) ? '<div class="rm-gtoday" style="left:' + tx + 'px"></div>' : '';
    var gridH = rows.length * ROW_H;
    var svg = '<svg class="rm-gsvg" width="' + timeW + '" height="' + gridH + '">' +
      '<defs><marker id="rmArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7c8ba1"></path></marker></defs>' +
      paths + '</svg>';
    wrap.innerHTML = '<div class="rm-gtable">' + th + tRows + '</div>' +
      '<div class="rm-gtime" style="width:' + timeW + 'px">' +
      '<div class="rm-gthead">' + monthsHTML + '</div>' +
      '<div class="rm-ggrid" style="height:' + gridH + 'px">' + gridLines + todayLine + svg + bars + '</div>' +
      '</div>';
  }

  // ---------- гантт: клики ----------
  el('rm-ginner').addEventListener('click', function (e) {
    var editB = cl(e.target, '[data-edit]');
    if (editB) {
      var eid = editB.getAttribute('data-edit');
      openItemModal(kindOf(eid), eid);
      return;
    }
    var addB = cl(e.target, '[data-addstep]');
    if (addB) {
      openItemModal('step', null, addB.getAttribute('data-addstep'));
      return;
    }
    var delB = cl(e.target, '[data-del]');
    if (delB) {
      var did = delB.getAttribute('data-del');
      if (delB.getAttribute('data-armed') !== '1') {
        delB.setAttribute('data-armed', '1');
        delB.textContent = 'точно?';
        setTimeout(function () {
          if (delB.isConnected && delB.getAttribute('data-armed') === '1') {
            delB.removeAttribute('data-armed');
            delB.textContent = 'уд.';
          }
        }, 2400);
        return;
      }
      deleteItem(did);
      renderAll();
      return;
    }
    var bar = cl(e.target, '.rm-gbar');
    if (bar) {
      var bid = bar.getAttribute('data-id');
      openItemModal(kindOf(bid), bid);
    }
  });

  // ---------- гантт: перенос строк ----------
  var dragRow = null;

  function clearDropHi() {
    var nodes = qsa(el('rm-ginner'), '.rm-dropover, .rm-dropbefore, .rm-dropafter');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.remove('rm-dropover');
      nodes[i].classList.remove('rm-dropbefore');
      nodes[i].classList.remove('rm-dropafter');
    }
  }

  el('rm-ginner').addEventListener('mousedown', function (e) {
    var handle = cl(e.target, '.rm-drag');
    if (!handle) return;
    var row = cl(handle, '.rm-row');
    if (row) row.setAttribute('draggable', 'true');
  });
  el('rm-ginner').addEventListener('mouseup', function () {
    var rows = qsa(el('rm-ginner'), '.rm-row[draggable="true"]');
    for (var i = 0; i < rows.length; i++) rows[i].removeAttribute('draggable');
  });
  el('rm-ginner').addEventListener('dragstart', function (e) {
    var row = cl(e.target, '.rm-row');
    if (!row || row.getAttribute('draggable') !== 'true') {
      if (e.preventDefault) e.preventDefault();
      return;
    }
    dragRow = row;
    row.classList.add('rm-dragging');
    try {
      e.dataTransfer.setData('text/plain', row.getAttribute('data-id'));
      e.dataTransfer.effectAllowed = 'move';
    } catch (err) {}
  });
  el('rm-ginner').addEventListener('dragover', function (e) {
    if (!dragRow) return;
    var row = cl(e.target, '.rm-row');
    if (!row) return;
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'move'; } catch (err) {}
    clearDropHi();
    var rect = row.getBoundingClientRect();
    row.classList.add('rm-dropover');
    row.classList.add((e.clientY - rect.top) > rect.height / 2 ? 'rm-dropafter' : 'rm-dropbefore');
  });
  el('rm-ginner').addEventListener('drop', function (e) {
    if (!dragRow) return;
    e.preventDefault();
    var dr = dragRow;
    dragRow = null;
    clearDropHi();
    var row = cl(e.target, '.rm-row');
    if (!row || row === dr) { dr.classList.remove('rm-dragging'); return; }
    var rect = row.getBoundingClientRect();
    var after = (e.clientY - rect.top) > rect.height / 2;
    dr.classList.remove('rm-dragging');
    dr.removeAttribute('draggable');
    ganttDrop(dr.getAttribute('data-id'), dr.getAttribute('data-kind'), row.getAttribute('data-id'), row.getAttribute('data-kind'), after);
  });
  el('rm-ginner').addEventListener('dragend', function () {
    if (dragRow) {
      dragRow.classList.remove('rm-dragging');
      dragRow.removeAttribute('draggable');
    }
    dragRow = null;
    clearDropHi();
  });

  function ganttDrop(dragId, dragKind, tgtId, tgtKind, after) {
    if (dragKind === 'stage') {
      var tId = tgtId;
      if (tgtKind === 'step') {
        var pos = findStepPos(tgtId);
        if (!pos) return;
        tId = pos.stage.id;
        after = false;
      }
      var from = stageIndexOf(dragId);
      var to = stageIndexOf(tId);
      if (from < 0 || to < 0 || from === to) return;
      var ids = [], i;
      for (i = 0; i < state.stages.length; i++) ids.push(state.stages[i].id);
      ids.splice(from, 1);
      var toIdx = ids.indexOf(tId);
      if (toIdx < 0) return;
      ids.splice(after ? toIdx + 1 : toIdx, 0, dragId);
      var map = {};
      for (i = 0; i < state.stages.length; i++) map[state.stages[i].id] = state.stages[i];
      var newArr = [];
      for (i = 0; i < ids.length; i++) newArr.push(map[ids[i]]);
      state.stages = newArr;
    } else {
      var sp = findStepPos(dragId);
      if (!sp) return;
      var step = sp.stage.steps[sp.index];
      var srcStage = sp.stage, sIdx = sp.index;
      var tgtStage = null, tIdx = null;
      if (tgtKind === 'stage') tgtStage = stageById(tgtId);
      else {
        var tpos = findStepPos(tgtId);
        if (tpos) { tgtStage = tpos.stage; tIdx = tpos.index; }
      }
      if (!tgtStage) return;
      srcStage.steps.splice(sIdx, 1);
      if (tIdx === null) tgtStage.steps.push(step);
      else {
        var ni = tIdx + (after ? 1 : 0);
        if (srcStage === tgtStage && sIdx < tIdx) ni -= 1;
        tgtStage.steps.splice(ni, 0, step);
      }
      step.pid = tgtStage.id;
    }
    state.ui.sort = 'asis';
    var sel = el('rm-sort');
    if (sel) sel.value = 'asis';
    renderAll();
  }

  // ---------- сортировка ----------
  function applySort(v) {
    state.ui.sort = v;
    var i;
    if (v === 'start' || v === 'end') {
      state.stages.sort(function (a, b) { return a[v] < b[v] ? -1 : (a[v] > b[v] ? 1 : 0); });
      for (i = 0; i < state.stages.length; i++) {
        state.stages[i].steps.sort(function (a, b) { return a[v] < b[v] ? -1 : (a[v] > b[v] ? 1 : 0); });
      }
    } else if (v === 'name') {
      var cmp = function (a, b) {
        var an = (a.name || '').toLowerCase(), bn = (b.name || '').toLowerCase();
        return an < bn ? -1 : (an > bn ? 1 : 0);
      };
      state.stages.sort(cmp);
      for (i = 0; i < state.stages.length; i++) state.stages[i].steps.sort(cmp);
    }
    renderAll();
  }

  // ---------- панель инструментов ----------
  el('rm-add-stage').onclick = function () { openItemModal('stage', null); };
  el('rm-data-btn').onclick = openDataModal;
  el('rm-reset-btn').onclick = function () {
    var b = el('rm-reset-btn');
    if (b.getAttribute('data-armed') !== '1') {
      b.setAttribute('data-armed', '1');
      b.textContent = 'Точно сбросить?';
      setTimeout(function () {
        if (b.getAttribute('data-armed') === '1') {
          b.removeAttribute('data-armed');
          b.textContent = 'Сбросить';
        }
      }, 2600);
      return;
    }
    b.removeAttribute('data-armed');
    b.textContent = 'Сбросить';
    state = { seq: 0, groups: [], stages: [], ui: { hidden: {}, sort: 'asis' } };
    var sel = el('rm-sort');
    if (sel) sel.value = 'asis';
    save();
    renderAll();
  };

  // ---------- общий рендер ----------
  function renderAll() {
    renderLegend();
    renderFilters();
    renderRoadmap();
    renderGantt();
    save();
  }

  // ---------- инициализация ----------
  load();
  var sortSel = el('rm-sort');
  if (sortSel) {
    sortSel.value = state.ui.sort || 'asis';
    sortSel.onchange = function () { applySort(this.value); };
  }
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderAll, 160);
  });
  renderAll();
})();
</script>
