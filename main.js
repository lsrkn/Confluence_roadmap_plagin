<meta charset="utf-8">
<!-- ============================================================
     Дорожная карта + диаграмма Ганта — для макроса HTML в Confluence Data Center.

     Что делает: сверху дорожная карта (временная шкала с переключаемой
     детализацией месяцы/недели/дни, нумерованные вехи-точки, полосы этапов,
     полосы и метки релизов), ниже диаграмма Ганта. Связи четырёх типов
     (FS финиш→старт, SS старт→старт, FF финиш→финиш, SF старт→финиш)
     можно ставить между любыми элементами — и между этапами, и между
     вехами, и этап↔веха (в карточке список предшественников разбит на
     «Этапы» и «Вехи»). Надписи элементов на карте передвигаются свободно,
     как сами объекты: потяните текст — надпись уезжает и связывается с
     объектом линией-выноской в цвете элемента (чтобы вернуть — тащите
     обратно к объекту). Полосы релизов тоже двигаются и растягиваются
     за края, метка релиза передвигается; создание релиза сразу даёт ему
     строку в диаграмме Ганта — рядом с этапами и вехами.
     В Ганте слева таблица из четырёх колонок: Элемент (№ · название ·
     статус · связи), Jira (ключ задачи), Ответственные (из базы OPL-листа
     и поиска пользователей Confluence), Сроки (даты и длительность),
     правее — сама диаграмма. Задачу Jira можно привязать к элементу и
     синхронизировать: «⟳ Из Jira» приносит даты, ответственных и статус,
     «⇄ В Jira» отправляет их туда; название и связи между этапами/вехами
     меняются только здесь (кнопка «Jira» в шапке — базовый URL и поля дат).
     Перетаскивание на карте двигает элемент и по времени, и по высоте —
     свободно, без привязки к сетке рядов; связанные элементы синхронно
     сдвигаются по шкале, не нарушая связей. В Ганте строку можно
     перетащить на другую — два элемента меняются местами (например,
     RM-001 и RM-002); сортировка и показ выбранных групп — в шапке.
     Правки в любом из представлений синхронно отражаются во втором.

     Хранение: свойства страницы через REST API (как у OPL-листа):
       rm-head-v1      — счётчик номеров + список релизов {name, color, start, end, lab} + порядок строк order
                        (включая строки релизов «rel:…») + настройки Jira {base, fstart, fend};
                        сортировка строк и показ групп — локальные настройки браузера;
       rm-item-RM-NNN  — отдельное свойство на каждый элемент (лимит 32 КБ не страшен):
                        {…, assignees: [ФИО], jira: «KS-123», lab: {x, y} — сдвиг надписи на карте}.
       opl-task-* / opl-list-v1 — чужие свойства OPL-листа: из них читается база
                        ответственных (ФИО + логин) для подсказок и привязки.
     Пишется от имени текущего пользователя: нужны права на редактирование страницы.
     Конфликт версий решается перечитыванием и повтором записи.
     Детализация шкалы (месяцы/недели/дни) — локальная настройка браузера.

     Вне Confluence (нет meta ajs-page-id) включается локальный режим:
     данные хранятся только в этом браузере (localStorage), для пробы инструмента.

     Встраивание: вставьте всё содержимое этого файла в тело макроса HTML.
     ============================================================ -->
<div id="rm">
  <div class="rm-head">
    <h2 class="rm-title" id="rm-title">Дорожная карта</h2>
    <div class="rm-actions">
      <button type="button" class="rm-btn rm-primary" data-act="newbar" title="Полоса с началом и концом">+ Этап</button>
      <button type="button" class="rm-btn rm-primary" data-act="newpoint" title="Точка с одной датой">+ Веха</button>
      <button type="button" class="rm-btn" data-act="releases" title="Добавить, переименовать, перекрасить релизы, задать даты полосы">Релизы</button>
      <button type="button" class="rm-btn" data-act="jset" title="Базовый URL Jira и поля дат задачи — для связки элемент ↔ задача">Jira</button>
      <button type="button" class="rm-btn" data-act="reload">Обновить</button>
      <button type="button" class="rm-btn" data-act="csv" title="Все этапы и вехи одной таблицей">Экспорт в Excel (CSV)</button>
    </div>
  </div>
  <div class="rm-banner" id="rm-banner" hidden></div>

  <section class="rm-sec">
    <div class="rm-sec-head">
      <h3 class="rm-sec-title">Дорожная карта <span class="rm-muted" id="rm-range"></span></h3>
      <div class="rm-sec-tools">
        <span class="rm-muted" id="rm-count"></span>
        <span class="rm-scale" role="group" aria-label="Детализация временной шкалы">
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="auto" title="Выбрать детализацию автоматически">Авто</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="month" title="Шкала по месяцам">Мес</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="week" title="Шкала по неделям">Нед</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="day" title="Шкала по дням">Дни</button>
        </span>
        <span class="rm-zoom">
          <button type="button" class="rm-btn rm-zbtn" data-act="zoomout" title="Уменьшить масштаб">−</button>
          <button type="button" class="rm-btn rm-zbtn" data-act="fit" title="Вернуть масштаб по данным">По данным</button>
          <button type="button" class="rm-btn rm-zbtn" data-act="zoomin" title="Увеличить масштаб">+</button>
        </span>
      </div>
    </div>
    <div class="rm-legend" id="rm-legend" hidden></div>
    <div class="rm-mapwrap" id="rm-mapwrap"><svg id="rm-map" role="img" aria-label="Дорожная карта"></svg></div>
    <p class="rm-hint rm-muted">Клик по точке или полосе — карточка элемента. Перетаскивание двигает элемент по времени и по высоте — свободно, без привязки к сетке (местоположение сохраняется), связанные элементы синхронно сдвигаются по шкале; за края полосы — меняется длительность. Надписи объектов тоже передвигаются: потяните текст — надпись уедет с линией-выноской в цвете элемента и останется контрастной (верните к объекту — встанет на место). Полосу и метку релиза можно двигать и растягивать так же, как этапы и вехи. Esc во время перетаскивания — отменить. Детализация шкалы — кнопками «Авто / Мес / Нед / Дни».</p>
  </section>

  <section class="rm-sec">
    <div class="rm-sec-head">
      <h3 class="rm-sec-title">Диаграмма Ганта</h3>
      <div class="rm-sec-tools">
        <label class="rm-sortw"><span class="rm-muted">Сортировка</span>
          <select id="rm-gsort" class="rm-sel" title="Порядок строк диаграммы Ганта">
            <option value="date">по дате</option>
            <option value="manual">вручную</option>
            <option value="name">по названию</option>
            <option value="group">по релизу</option>
          </select>
        </label>
        <div class="rm-gfilterw">
          <button type="button" class="rm-btn rm-zbtn" data-act="gfilter" id="rm-gfbtn" title="Какие релизы показывать в диаграмме">Группы ▾</button>
          <div class="rm-gfpop" id="rm-gfpop" hidden></div>
        </div>
        <span class="rm-scale" role="group" aria-label="Детализация временной шкалы">
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="auto" title="Выбрать детализацию автоматически">Авто</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="month" title="Шкала по месяцам">Мес</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="week" title="Шкала по неделям">Нед</button>
          <button type="button" class="rm-btn rm-zbtn rm-sc" data-scale="day" title="Шкала по дням">Дни</button>
        </span>
        <span class="rm-zoom">
          <button type="button" class="rm-btn rm-zbtn" data-act="zoomout" title="Уменьшить масштаб">−</button>
          <button type="button" class="rm-btn rm-zbtn" data-act="fit" title="Вернуть масштаб по данным">По данным</button>
          <button type="button" class="rm-btn rm-zbtn" data-act="zoomin" title="Увеличить масштаб">+</button>
        </span>
      </div>
    </div>
    <div class="rm-gscroll" id="rm-gscroll">
      <div class="rm-ghead" id="rm-ghead"></div>
      <div class="rm-gbody">
        <div class="rm-gleft" id="rm-gleft"></div>
        <div class="rm-gcanvas" id="rm-gcanvas"></div>
      </div>
    </div>
    <p class="rm-hint rm-muted">Стрелки — связи между этапами и вехами (в карточке список разбит на «Этапы» и «Вехи»; типы: FS финиш → старт, SS старт → старт, FF финиш → финиш, SF старт → финиш; пунктир — все, кроме FS; красный пунктир — связь нарушена). Колонки слева: Элемент — номер, название, статус, связи; Jira — ключ привязанной задачи (ссылка; «⟳ Из Jira / ⇄ В Jira» в карточке синхронизируют даты, ответственных и статус); Ответственные — из базы OPL-листа и Confluence; Сроки — даты и длительность. Клик по строке, полосе или ромбу — карточка, по строке релиза (⚑) — окно «Релизы». Перетаскивание по горизонтали — даты (связанные элементы едут вместе), по вертикали — обмен местами двух строк, включая релизы (например, RM-001 ⇄ RM-002); за края полосы — длительность. «Сортировка» и «Группы ▾» — порядок строк и показ релизов.</p>
  </section>

  <p class="rm-foot rm-muted" id="rm-foot"></p>

  <div class="rm-overlay" id="rm-ov" hidden>
    <div class="rm-modal" role="dialog" aria-modal="true" aria-labelledby="rm-m-title">
      <div class="rm-m-head">
        <h3 id="rm-m-title">Этап</h3>
        <button type="button" class="rm-x" data-act="close" aria-label="Закрыть">×</button>
      </div>
      <form id="rm-form" autocomplete="off">
        <label class="rm-wide">Название<input name="title" required maxlength="200" placeholder="Что за этап или веха"></label>
        <label class="rm-wide">Ссылка (страница, документ и т.п.)<input name="link" maxlength="500" placeholder="https://…"></label>
        <label>Тип<select name="type"><option value="bar">Этап (полоса)</option><option value="point">Веха (точка)</option></select></label>
        <label>Статус<select name="status"></select></label>
        <label>Релиз<select name="group" id="rm-f-group"></select></label>
        <label><span id="rm-lab-start">Начало</span><input type="date" name="start" required></label>
        <label id="rm-lab-end-wrap"><span>Окончание</span><input type="date" name="end"></label>
        <label class="rm-wide">Задача Jira
          <div class="rm-jrow">
            <input name="jira" id="rm-f-jira" maxlength="40" placeholder="Например: KS-421" style="text-transform:uppercase">
            <button type="button" class="rm-btn" data-act="jget" id="rm-b-jget" title="Взять даты, ответственных и статус из задачи Jira">⟳ Из Jira</button>
            <button type="button" class="rm-btn" data-act="jput" id="rm-b-jput" title="Отправить в задачу даты, ответственных, статус и название">⇄ В Jira</button>
            <a class="rm-jlink" id="rm-jlink" target="_blank" rel="noopener" hidden>открыть ↗</a>
          </div>
          <span class="rm-hint rm-muted" id="rm-jnote" style="margin:3px 0 0">Название и связи меняются только здесь; даты, ответственные и статус — двусторонне. База — кнопка «Jira» в шапке.</span>
        </label>
        <label class="rm-wide">Ответственные
          <div class="rm-pplw" id="rm-pplw">
            <div class="rm-pplchips" id="rm-pplchips"></div>
            <input id="rm-ppl-in" placeholder="Фамилия или имя — подскажем из OPL-листа и Confluence; Enter — добавить" autocomplete="off">
            <div class="rm-pplpop" id="rm-pplpop" hidden></div>
          </div>
          <span class="rm-hint rm-muted" style="margin:3px 0 0">Подсказки — из ответственных OPL-листа на этой странице, пользователей Confluence и уже назначенных в карте.</span>
        </label>
        <div class="rm-wide rm-box">
          <div class="rm-box-head">Цвет элемента <span class="rm-muted" id="rm-f-colnote"></span></div>
          <div class="rm-fcolors" id="rm-fcolors"></div>
        </div>
        <div class="rm-ngroup rm-wide" id="rm-ngroup" hidden>
          <label>Название нового релиза<input id="rm-ng-name" maxlength="80" placeholder="Например: Релиз КС 4.2.4"></label>
          <div class="rm-ng-colors" id="rm-ng-colors"><span class="rm-box-head">Цвет релиза</span></div>
        </div>
        <div class="rm-wide rm-box">
          <div class="rm-box-head">Связи — предшественники и тип связи <span class="rm-muted">(этапы и вехи связываются между собой как угодно)</span></div>
          <div class="rm-deplist" id="rm-deplist"></div>
          <p class="rm-hint rm-muted" style="margin:4px 0 0">Тип связи: FS — финиш → старт · SS — старт → старт · FF — финиш → финиш · SF — старт → финиш. Связывать можно и этапы, и вехи — в любую комбинацию. Элемент не встанет раньше, чем допускают связи. Циклы запрещены.</p>
        </div>
        <label class="rm-wide">Заметка<textarea name="note" rows="2" maxlength="1000" placeholder="Детали, критерии, комментарий"></textarea></label>
        <p class="rm-muted rm-minfo" id="rm-m-info"></p>
        <div class="rm-m-foot rm-wide">
          <span><button type="button" class="rm-btn rm-danger" data-act="del" id="rm-b-del" hidden>Удалить</button></span>
          <span>
            <button type="button" class="rm-btn" data-act="close">Отмена</button>
            <button type="submit" class="rm-btn rm-primary" id="rm-b-save">Сохранить</button>
          </span>
        </div>
      </form>
    </div>
  </div>
  <div class="rm-overlay" id="rm-jov" hidden>
    <div class="rm-modal rm-jmodal" role="dialog" aria-modal="true" aria-labelledby="rm-jm-title">
      <div class="rm-m-head">
        <h3 id="rm-jm-title">Связка с Jira</h3>
        <button type="button" class="rm-x" data-act="jclose" aria-label="Закрыть">×</button>
      </div>
      <form id="rm-jform" autocomplete="off">
        <label class="rm-wide">Базовый URL Jira<input name="base" id="rm-j-base" placeholder="https://jira.company.ru"></label>
        <label>Поле даты начала (id)<input name="fstart" id="rm-j-fs" maxlength="40" placeholder="startdate"></label>
        <label>Поле даты конца (id)<input name="fend" id="rm-j-fe" maxlength="40" placeholder="duedate"></label>
        <p class="rm-hint rm-muted">Ключ задачи вписывается в карточке элемента. «⟳ Из Jira» приносит в карточку даты (по полям начала/конца), ответственных и статус; «⇄ В Jira» отправляет их туда вместе с названием — название и связи этапов/вех в задаче не меняются вручную, их ведёт дорожная карта. Поле конца по умолчанию — duedate. Если Jira на другом домене, попросите администратора разрешить CORS (или поставьте Jira за тем же доменом).</p>
        <div class="rm-m-foot rm-wide">
          <span class="rm-muted rm-hint" style="margin:0">Настройка общая для страницы</span>
          <span>
            <button type="button" class="rm-btn" data-act="jclose">Отмена</button>
            <button type="submit" class="rm-btn rm-primary">Сохранить</button>
          </span>
        </div>
      </form>
    </div>
  </div>
  <div class="rm-overlay" id="rm-relov" hidden>
    <div class="rm-modal rm-relmodal" role="dialog" aria-modal="true" aria-labelledby="rm-rel-title">
      <div class="rm-m-head">
        <h3 id="rm-rel-title">Релизы</h3>
        <button type="button" class="rm-x" data-act="relclose" aria-label="Закрыть">×</button>
      </div>
      <p class="rm-hint rm-muted" style="margin:0 0 10px">Релиз — цветная полоса на временной шкале, цвет его элементов по умолчанию и строка в диаграмме Ганта (⚑): создаётся — строка появляется сразу, как у этапа или вехи. Полосу релиза можно двигать и растягивать прямо на карте, метка передвигается. Даты полосы необязательны: без них полоса строится от самого раннего до самого позднего элемента релиза. Удаление релиза оставляет его элементы без релиза.</p>
      <div id="rm-rellist"></div>
      <div class="rm-reladd"><button type="button" class="rm-btn rm-primary" data-act="reladd">+ Добавить релиз</button></div>
      <div class="rm-m-foot rm-wide">
        <span class="rm-muted rm-hint" style="margin:0">Переименование и удаление обновляют элементы релиза</span>
        <span>
          <button type="button" class="rm-btn" data-act="relclose">Отмена</button>
          <button type="button" class="rm-btn rm-primary" data-act="relsave">Сохранить</button>
        </span>
      </div>
    </div>
  </div>
  <div class="rm-toast" id="rm-toast" role="status" aria-live="polite"></div>
  <div class="rm-tip" id="rm-tip" hidden></div>
</div>

<style>
#rm{--ink:#172b4d;--muted:#5e6c84;--line:#dfe1e6;--grid:#ebecf0;--bg:#fff;--soft:#f4f5f7;--acc:#0052cc;--acc-ink:#fff;--red:#de350b;--amber:#b65c02;
  font:14px/1.45 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);max-width:100%}
html[data-color-mode="dark"] #rm{--ink:#dcdfe4;--muted:#9fadbc;--line:#38414a;--grid:#30363d;--bg:#22272b;--soft:#2c333a;--acc:#579dff;--acc-ink:#1d2125;--red:#f87462;--amber:#f5cd47}
#rm *{box-sizing:border-box}
#rm [hidden]{display:none!important}
#rm .rm-head{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:10px}
#rm .rm-title{margin:0;font-size:20px;font-weight:600}
#rm .rm-actions{display:flex;flex-wrap:wrap;gap:6px}
#rm .rm-btn{font:inherit;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:3px;padding:5px 11px;cursor:pointer;line-height:1.3;margin:0}
#rm .rm-btn:hover{background:var(--soft)}
#rm .rm-btn:disabled{opacity:.6;cursor:default}
#rm .rm-primary{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}
#rm .rm-primary:hover{filter:brightness(1.08)}
#rm .rm-danger{color:var(--red)}
#rm .rm-danger[data-armed]{background:var(--red);border-color:var(--red);color:#fff}
#rm button:focus-visible,#rm input:focus-visible,#rm select:focus-visible,#rm textarea:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
#rm .rm-banner{background:#fffae6;border:1px solid #ffe380;color:#172b4d;border-radius:3px;padding:8px 12px;margin-bottom:10px}
#rm .rm-sec{border:1px solid var(--line);border-radius:4px;background:var(--bg);padding:12px 14px 10px;margin-bottom:16px}
#rm .rm-sec-head{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:baseline;justify-content:space-between;margin-bottom:8px}
#rm .rm-sec-title{margin:0;font-size:15.5px;font-weight:600}
#rm .rm-sec-tools{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#rm .rm-zoom{display:inline-flex;gap:4px}
#rm .rm-zbtn{padding:3px 10px}
#rm .rm-scale{display:inline-flex;gap:3px}
#rm .rm-btn.on{border-color:var(--acc);color:var(--acc);background:var(--soft);font-weight:700}
#rm .rm-muted{color:var(--muted)}
#rm .rm-hint{font-size:12px;margin:8px 0 0}
#rm .rm-foot{font-size:12px;margin-top:2px}
#rm .rm-linkbtn{font:inherit;font-size:12px;background:none;border:0;padding:0;color:var(--acc);cursor:pointer;text-decoration:underline}
/* легенда групп */
#rm .rm-legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin:2px 0 10px;font-size:12.5px}
#rm .rm-lgd{display:inline-flex;gap:6px;align-items:center;color:var(--muted)}
#rm .rm-lgd i{width:11px;height:11px;border-radius:3px;flex:0 0 auto}
#rm .rm-lgd b{color:var(--ink);font-weight:600}
/* дорожная карта (SVG) */
#rm .rm-mapwrap{overflow-x:auto;padding:4px 0 2px}
/* во время перетаскивания карта не подрезает элемент по вертикали — он может выйти за канву и точно следовать за курсором */
#rm.rm-mapdrag .rm-mapwrap{overflow-x:clip;overflow-y:visible}
#rm-map{display:block;overflow:visible}
#rm-map .rm-grid{stroke:var(--grid)}
#rm-map .rm-axis{stroke:var(--muted);stroke-width:1.6}
#rm-map .rm-montxt{fill:var(--muted);font:600 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#rm-map .rm-today{stroke:var(--red);stroke-dasharray:4 4;stroke-width:1.5}
#rm-map .rm-todaytxt{fill:var(--red);font:700 10px -apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#rm-map .rm-stem{stroke:var(--line);stroke-width:1.5}
#rm-map .rm-dot{stroke-width:2.5;cursor:grab}
#rm-map .rm-num{font:700 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-anchor:middle;pointer-events:none}
#rm-map .rm-dt{fill:var(--muted);font:500 10.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-anchor:middle;pointer-events:none}
#rm-map .rm-dt.rm-over{fill:var(--red);font-weight:700}
#rm-map .rm-barg{cursor:grab}
#rm-map .rm-barg.rm-done{opacity:.62}
#rm-map .rm-barlab{font:600 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;pointer-events:none}
#rm-map .rm-barlab.out{fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:3px}
#rm-map .rm-lnk text{font:700 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer}
#rm-map .rm-hand{fill:transparent;cursor:ew-resize}
#rm-map .rm-empty{fill:var(--muted);font:500 13px -apple-system,"Segoe UI",Roboto,Arial,sans-serif}
/* недели/дни на шкале дорожной карты */
#rm-map .rm-tick{stroke:var(--grid);stroke-dasharray:2 3;stroke-width:1}
#rm-map .rm-ticktxt{fill:var(--muted);font:500 9.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:var(--bg);stroke-width:3px}
/* полосы и метки релизов на дорожной карте */
#rm-map .rm-relband{pointer-events:none}
#rm-map .rm-relchiptxt{font:700 10px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;pointer-events:none}
/* гант: слева таблица из четырёх колонок — Элемент / Jira / Ответственные / Сроки */
#rm .rm-gscroll{overflow:auto;max-height:600px;border:1px solid var(--line);border-radius:3px;background:var(--bg)}
#rm .rm-ghead{position:sticky;top:0;z-index:6;display:flex;background:var(--soft);border-bottom:1px solid var(--line)}
#rm .rm-gcols{display:grid;grid-template-columns:minmax(0,1fr) 84px 124px 108px;gap:8px;align-items:center}
#rm .rm-gh-left{position:sticky;left:0;z-index:7;flex:0 0 640px;width:640px;background:var(--soft);border-right:1px solid var(--line);padding:5px 10px;overflow:hidden;white-space:nowrap}
#rm .rm-gh-left b{font-size:12.5px}
#rm .rm-gh-c{font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.02em;overflow:hidden;text-overflow:ellipsis}
#rm .rm-gh-right{position:relative;display:flex;flex-direction:column;height:28px}
#rm .rm-ghm{flex:0 0 auto;border-left:1px solid var(--line);font:600 11px/28px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted);padding:0 4px;overflow:hidden;white-space:nowrap}
#rm .rm-gbody{display:flex}
#rm .rm-gleft{position:sticky;left:0;z-index:5;flex:0 0 640px;width:640px;background:var(--bg);border-right:1px solid var(--line)}
#rm .rm-lrow{display:grid;grid-template-columns:minmax(0,1fr) 84px 124px 108px;gap:8px;align-items:center;height:44px;padding:0 10px;border-bottom:1px solid var(--line);cursor:grab}
#rm .rm-lrow:active{cursor:grabbing}
#rm .rm-lrow:hover{background:var(--soft)}
#rm .rm-lrow:last-child{border-bottom:0}
#rm .rm-lmain{min-width:0}
#rm .rm-lt{display:flex;align-items:center;gap:6px}
#rm .rm-lid{flex:0 0 auto;font:600 10.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted)}
#rm .rm-lico{flex:0 0 auto;width:16px;height:6px;border-radius:3px;margin:0 2px}
#rm .rm-lico-pt{width:9px;height:9px;border-radius:2px;transform:rotate(45deg);margin:0 6px 0 5px}
#rm .rm-lname{flex:0 1 auto;font-weight:500;font-size:13px;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
a.rm-lname{color:var(--acc)}
a.rm-lname:hover{text-decoration:underline}
#rm .rm-ls{color:var(--muted);font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:1px}
#rm .rm-over{color:var(--red);font-weight:600}
/* ячейки колонок Jira / Ответственные / Сроки */
#rm .rm-lcell{font-size:11.5px;color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
#rm .rm-lcell.rm-mutedc{color:var(--muted)}
#rm .rm-ljira a{color:var(--acc);font-weight:600;font-size:11.5px}
#rm .rm-ljira a:hover{text-decoration:underline}
#rm .rm-ljira .rm-jok{color:var(--muted);font-size:10px;margin-left:3px}
/* строка релиза в ганте */
#rm .rm-lrow.rm-lrel{background:var(--soft)}
#rm .rm-lrow.rm-lrel .rm-lname{font-weight:700}
#rm .rm-lrow.rm-lrel:hover{background:var(--line)}
#rm .rm-relflag{flex:0 0 auto;font:700 12px -apple-system,"Segoe UI",Roboto,Arial,sans-serif}
#rm .rm-gcanvas{position:relative}
#rm .rm-crow{position:relative;height:44px;border-bottom:1px solid var(--line)}
#rm .rm-crow:last-child{border-bottom:0}
#rm .rm-bg{position:absolute;top:0;left:0;pointer-events:none}
#rm .rm-bg .rm-mgrid{stroke:var(--grid)}
#rm .rm-bg .rm-wek{fill:var(--soft);opacity:.6}
#rm .rm-gtoday{position:absolute;top:0;bottom:0;border-left:2px dashed var(--red);z-index:1;pointer-events:none}
#rm .rm-gbar{position:absolute;top:11px;height:20px;border-radius:4px;cursor:grab;display:flex;align-items:center;padding:0 8px;overflow:hidden;white-space:nowrap}
#rm .rm-gbar.rm-doneb{opacity:.62}
#rm .rm-gbar b{font:600 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;overflow:hidden;text-overflow:ellipsis}
/* полоса релиза в ганте — выше и с флажком */
#rm .rm-gbar.rm-grel{top:9px;height:26px;border-radius:6px;justify-content:flex-start;gap:5px}
#rm .rm-gbar.rm-grel b{font-size:11.5px}
#rm .rm-gblab{position:absolute;top:15px;font:600 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--ink);pointer-events:none}
#rm .rm-gpt{position:absolute;top:13px;display:flex;align-items:center;gap:5px;cursor:grab;padding:0 2px;white-space:nowrap}
#rm .rm-gpt i{width:13px;height:13px;transform:rotate(45deg);border-radius:2px;flex:0 0 auto}
#rm .rm-gpt em{font:700 10.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted);font-style:normal}
#rm .rm-gpt small{font:500 10.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted)}
#rm .rm-gpt small.rm-ovr{color:var(--red);font-weight:700}
#rm .rm-lnk2{margin-left:4px;color:inherit;text-decoration:none;font-weight:700}
#rm .rm-gbar .rm-lnk2{margin-left:auto;flex:0 0 auto}
#rm .rm-hand-l,#rm .rm-hand-r{position:absolute;top:9px;width:12px;height:28px;cursor:ew-resize}
#rm .rm-arrows{position:absolute;top:0;left:0;pointer-events:none}
#rm .rm-arrows .rm-arw{fill:none;stroke:#7a869a;stroke-width:1.5}
html[data-color-mode="dark"] #rm .rm-arrows .rm-arw{stroke:#8f9bae}
#rm .rm-gempty{position:absolute;top:22px;left:0;right:0;text-align:center;color:var(--muted);font-size:13px}
#rm .rm-crow.rm-rowflash{animation:rm-flash 1.4s ease-out 2}
@keyframes rm-flash{0%{background:#deebff}100%{background:transparent}}
/* двухуровневая шапка ганта (недели/дни) */
#rm .rm-ghmrow{display:flex;height:13px;border-bottom:1px solid var(--grid)}
#rm .rm-ghtrow{display:flex;height:15px}
#rm .rm-ghm.rm-m2{height:13px;font:600 10px/13px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;padding:0 3px}
#rm .rm-ghti{flex:0 0 auto;border-left:1px solid var(--grid);font:500 10px/15px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted);padding:0 2px;overflow:hidden;white-space:nowrap}
#rm .rm-ghti.rm-ghmt{border-left-color:var(--line)}
/* связи не-FS — пунктиром */
#rm .rm-arrows .rm-arw2{stroke-dasharray:5 3}
/* статусы (как в OPL) */
#rm .rm-st{font:700 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-transform:uppercase;border:0;border-radius:3px;padding:2px 4px;white-space:nowrap;flex:0 0 auto;margin-left:auto}
#rm .s-new{background:#dfe1e6;color:#42526e}
#rm .s-queue{background:#e6fcff;color:#00657a}
#rm .s-work{background:#deebff;color:#0747a6}
#rm .s-wait{background:#eae6ff;color:#403294}
#rm .s-blocked{background:#ffebe6;color:#bf2600}
#rm .s-done{background:#e3fcef;color:#006644}
html[data-color-mode="dark"] #rm .s-new{background:#2c333a;color:#9fadbc}
html[data-color-mode="dark"] #rm .s-queue{background:#12474f;color:#8fd8e7}
html[data-color-mode="dark"] #rm .s-work{background:#153a75;color:#9fb7f0}
html[data-color-mode="dark"] #rm .s-wait{background:#2b2f64;color:#b1b2f0}
html[data-color-mode="dark"] #rm .s-blocked{background:#5f1d17;color:#ffbfae}
html[data-color-mode="dark"] #rm .s-done{background:#0e4c34;color:#7ee0bb}
/* подсказка при наведении */
#rm .rm-tip{position:fixed;z-index:4200;background:var(--bg);border:1px solid var(--line);border-radius:4px;padding:8px 10px;font-size:12px;max-width:340px;box-shadow:0 8px 20px rgba(9,30,66,.25);pointer-events:none}
#rm .rm-tip b{font-size:12.5px}
#rm .rm-tip .rm-tiprow{margin-top:3px;color:var(--muted)}
#rm .rm-tip .rm-tiprow b{color:var(--ink);font-weight:600}
#rm .rm-tip a{color:var(--acc)}
/* модальное окно */
#rm .rm-overlay{position:fixed;inset:0;background:rgba(9,30,66,.54);z-index:4000;display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;overflow-y:auto}
#rm .rm-modal{background:var(--bg);color:var(--ink);border-radius:4px;width:100%;max-width:680px;padding:18px 20px;box-shadow:0 8px 24px rgba(9,30,66,.3)}
#rm .rm-m-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
#rm .rm-m-head h3{margin:0;font-size:17px}
#rm .rm-x{font-size:22px;line-height:1;border:0;background:none;color:var(--muted);cursor:pointer}
#rm form{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 12px}
#rm form label{display:flex;flex-direction:column;gap:3px;font-size:12.5px;color:var(--muted);font-weight:600}
#rm .rm-wide{grid-column:1/-1}
#rm form input,#rm form select,#rm form textarea{font:inherit;font-weight:400;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:6px 8px;width:100%}
#rm form textarea{resize:vertical;min-height:52px}
#rm .rm-box{background:var(--soft);border-radius:3px;padding:8px 10px}
#rm .rm-box-head{font-size:12.5px;color:var(--muted);font-weight:600;margin-bottom:4px}
#rm .rm-minfo{margin:2px 0;font-size:12px}
#rm .rm-deplist{max-height:180px;overflow-y:auto;background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:4px 8px}
#rm .rm-dep{display:flex;flex-direction:row;gap:7px;align-items:center;padding:3px 0;font-size:12.5px;font-weight:400;color:var(--ink);cursor:pointer}
#rm .rm-dep:hover{background:var(--soft)}
#rm .rm-dep input{flex:0 0 auto;width:auto;margin:0}
#rm .rm-depn{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rm .rm-depid{font-weight:700;color:var(--muted);font-size:11px;flex:0 0 auto}
#rm .rm-dep .rm-muted{flex:0 0 auto}
#rm .rm-ngroup{display:grid;grid-template-columns:2fr 2fr;gap:10px 12px;background:var(--soft);border-radius:3px;padding:8px 10px}
#rm .rm-ng-colors{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#rm .rm-sw{width:22px;height:22px;border-radius:4px;border:2px solid var(--bg);cursor:pointer;margin:0;padding:0;box-shadow:0 0 0 1px var(--line)}
#rm .rm-sw.on{box-shadow:0 0 0 2px var(--acc)}
/* цвет элемента в карточке */
#rm .rm-fcolors{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#rm .rm-swauto{width:auto;min-width:56px;padding:0 10px;font:600 11px/22px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted)}
/* селектор типа связи в списке предшественников */
#rm .rm-dep .rm-depn{flex:1 1 auto;min-width:0}
#rm .rm-dep select{flex:0 0 auto;width:auto;min-width:54px;margin-left:auto;padding:2px 4px;font-size:11.5px;font-weight:600}
/* менеджер релизов */
#rm .rm-relmodal{max-width:680px}
#rm-relov input{font:inherit;font-weight:400;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:5px 7px;width:100%}
#rm .rm-relrow{display:grid;grid-template-columns:minmax(0,1fr) 110px 110px 34px;gap:6px 8px;align-items:center;border:1px solid var(--line);border-radius:4px;padding:8px 10px;margin-bottom:8px}
#rm .rm-relrow.rm-cut{opacity:.45}
#rm .rm-relrow.rm-cut .rm-relname{text-decoration:line-through}
#rm .rm-relnamewrap{display:flex;gap:6px;align-items:center;min-width:0}
#rm .rm-relnamewrap input{flex:1;min-width:0}
#rm .rm-relcnt{flex:0 0 auto;font-size:11px;white-space:nowrap}
#rm .rm-relsw{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:5px;align-items:center}
#rm .rm-sw.mini{width:16px;height:16px;border-radius:3px}
#rm .rm-reldel{padding:2px 9px;line-height:1.4}
#rm .rm-reladd{margin:2px 0 12px}
#rm .rm-m-foot{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:6px}
#rm .rm-m-foot span{display:flex;gap:6px}
/* сортировка и фильтр групп в ганте */
#rm .rm-sortw{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;color:var(--muted);font-weight:600}
#rm .rm-sel{font:inherit;font-weight:400;font-size:12.5px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:3px 6px;max-width:150px}
#rm .rm-gfilterw{position:relative;display:inline-flex}
#rm .rm-gfpop{position:absolute;top:calc(100% + 6px);right:0;z-index:60;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:4px;padding:8px 10px 10px;min-width:240px;max-width:330px;max-height:280px;overflow-y:auto;box-shadow:0 8px 20px rgba(9,30,66,.25);text-align:left}
#rm .rm-gfall{display:flex;gap:10px;align-items:center;margin:0 0 6px;font-size:12px}
#rm .rm-gfopt{display:flex;gap:8px;align-items:center;padding:3px 0;font-size:12.5px;font-weight:400;color:var(--ink);cursor:pointer}
#rm .rm-gfopt input{margin:0}
#rm .rm-gfopt i{width:11px;height:11px;border-radius:3px;flex:0 0 auto}
#rm .rm-gfhint{margin:6px 0 0;font-size:11.5px}
/* подсветка перетаскиваемой строки/элемента */
#rm .rm-lrow.rm-rdrag,#rm .rm-crow.rm-rdrag{outline:2px solid var(--acc);outline-offset:-2px;background:var(--soft)}
#rm-map .rm-rdrag{filter:drop-shadow(0 0 2.5px var(--acc)) drop-shadow(0 0 2.5px var(--acc))}
/* нарушенная связь — красный пунктир */
#rm .rm-arrows .rm-arw.vio{stroke:var(--red);stroke-dasharray:4 3}
/* тост */
#rm .rm-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#172b4d;color:#fff;padding:8px 14px;border-radius:3px;z-index:4100;opacity:0;pointer-events:none;transition:opacity .2s}
#rm .rm-toast.on{opacity:1}
/* перетаскивание */
body.rm-noselect{user-select:none;-webkit-user-select:none}
#rm.rm-dragging #rm-map *,#rm.rm-dragging .rm-gcanvas *{cursor:grabbing!important}
/* надписи элементов на дорожной карте: передвижные, с линией-выноской */
#rm-map .rm-maplab{font:600 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-anchor:middle;paint-order:stroke;stroke:var(--bg);stroke-width:3px;pointer-events:none}
#rm-map .rm-maplabdt{font:500 10.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-anchor:middle;paint-order:stroke;stroke:var(--bg);stroke-width:3px;pointer-events:none}
#rm-map .rm-labhit{fill:transparent;cursor:grab}
#rm-map .rm-maplabg{cursor:grab}
#rm-map .rm-maplabg:active{cursor:grabbing}
#rm-map .rm-maplabg text{pointer-events:none}
#rm-map .rm-labchip{pointer-events:none}
#rm-map .rm-labchip .rm-labt{font:700 11px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;pointer-events:none}
#rm-map .rm-labchip .rm-labd{font:600 9.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;pointer-events:none;opacity:.92}
#rm-map .rm-lead{pointer-events:none}
/* полосы релизов на карте: двигаются и растягиваются */
#rm-map .rm-relgrab{fill:transparent;cursor:grab}
#rm-map .rm-relgrab:active{cursor:grabbing}
#rm-map .rm-relhand{fill:transparent;cursor:ew-resize}
#rm-map .rm-relchipg{cursor:grab}
#rm-map .rm-relchipg:active{cursor:grabbing}
#rm-map .rm-relchipg .rm-relchiptxt{pointer-events:none}
/* контроль «Ответственные» в карточке */
#rm .rm-pplw{position:relative;background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:3px 6px;min-height:34px}
#rm .rm-pplw:focus-within{border-color:var(--acc)}
#rm .rm-pplchips{display:flex;flex-wrap:wrap;gap:4px}
#rm .rm-pplchips:empty{display:none}
#rm .rm-pplchip{display:inline-flex;align-items:center;gap:5px;background:var(--soft);border:1px solid var(--line);border-radius:3px;padding:1px 4px 1px 8px;font-size:12.5px;font-weight:500;color:var(--ink);max-width:100%}
#rm .rm-pplchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}
#rm .rm-pplchip button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:13px;line-height:1;padding:2px 3px;border-radius:2px}
#rm .rm-pplchip button:hover{color:var(--red)}
#rm #rm-ppl-in{border:0!important;padding:3px 2px!important;box-shadow:none!important;flex:1;min-width:110px}
#rm #rm-ppl-in:focus{outline:none!important}
#rm .rm-pplpop{position:absolute;top:calc(100% + 2px);left:0;right:0;z-index:50;background:var(--bg);border:1px solid var(--line);border-radius:3px;box-shadow:0 8px 20px rgba(9,30,66,.25);max-height:210px;overflow-y:auto}
#rm .rm-pplpop button{display:flex;width:100%;justify-content:space-between;gap:8px;align-items:center;border:0;background:none;color:var(--ink);font:inherit;font-size:12.5px;padding:5px 10px;cursor:pointer;text-align:left}
#rm .rm-pplpop button:hover,#rm .rm-pplpop button.on{background:var(--soft)}
#rm .rm-pplpop small{color:var(--muted);font-size:10.5px;flex:0 0 auto}
#rm .rm-pplpop .rm-ppl-empty{padding:6px 10px;color:var(--muted);font-size:12px}
/* поле Jira в карточке */
#rm .rm-jrow{display:flex;gap:6px;align-items:center}
#rm .rm-jrow input{flex:1;min-width:80px}
#rm .rm-jrow .rm-btn{flex:0 0 auto;padding:5px 9px}
#rm .rm-jlink{flex:0 0 auto;font-size:11.5px;color:var(--acc)}
#rm .rm-jlink:hover{text-decoration:underline}
/* секции «Этапы»/«Вехи» в списке связей */
#rm .rm-deph{margin:6px 0 2px;font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}
#rm .rm-deph:first-child{margin-top:0}
#rm .rm-dep .rm-deptag{flex:0 0 auto;font:700 9.5px -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:var(--muted);background:var(--soft);border-radius:2px;padding:1px 4px;text-transform:uppercase}
@media (max-width:720px){#rm form{grid-template-columns:1fr 1fr}#rm .rm-ngroup{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){#rm .rm-toast{transition:none}#rm .rm-crow.rm-rowflash{animation:none}}
</style>

<script>
(function(){
window.addEventListener('error',function(e){
  var b=document.getElementById('rm-banner');
  if(!b||window.__rmAlive)return;
  if(e.filename&&/\.js(\?|#|$)/i.test(e.filename))return;
  b.textContent='Ошибка скрипта: '+(e.message||'неизвестная')+(e.lineno?' (строка '+e.lineno+')':'');
  b.hidden=false;
});
window.__rmAlive=1;
function boot(){
  var r=document.getElementById('rm'); if(!r)return false;
  if(r.getAttribute('data-ready'))return true;
  r.setAttribute('data-ready','1'); main(r); return true;
}
var tries=0;(function wait(){if(boot())return;tries++;if(tries>=150)return;setTimeout(wait,100)})();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
if(window.AJS&&AJS.toInit)AJS.toInit(boot);

function main(root){
'use strict';
var $=function(s){return root.querySelector(s)};
var $$=function(s){return root.querySelectorAll(s)};

// ============ НАСТРОЙКА ============
var TITLE='Дорожная карта';       // заголовок виджета
var STATUSES=[                    // статусы (как в OPL-листе)
  {k:'new',t:'Новая'},
  {k:'queue',t:'Очередь'},
  {k:'work',t:'В работе'},
  {k:'wait',t:'Проверка'},
  {k:'blocked',t:'Заблокирована'},
  {k:'done',t:'Решена'}
];
var PALETTE=['#de350b','#ff5630','#ffab00','#ffc400','#36b37e','#00875a','#00b8d9','#0065ff','#0747a6','#6554c0','#a548ba','#8993a4'];
var ZOOM_MIN=1.6, ZOOM_MAX=40;    // px на день
var LINKS={FS:'финиш → старт',SS:'старт → старт',FF:'финиш → финиш',SF:'старт → финиш'};  // типы связей
var SCALES=['auto','month','week','day'];  // детализация временной шкалы
var PAD=16, PADG=10, LROW=44, LEFTW=640;  // геометрия
// ============ КОНЕЦ НАСТРОЙКИ ============

var KEY='rm-head-v1';             // свойство-«голова»: {seq, groups — релизы: name, color, start, end}
var TKEY='rm-item-';              // префикс свойства элемента: rm-item-RM-001
var MAX_BYTES=32000;              // потолок одного свойства страницы
var MON=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];

function meta(n){var m=document.querySelector('meta[name="'+n+'"]');return m?m.getAttribute('content'):''}
var AJSp=(window.AJS&&AJS.params)||{};
var ctx=meta('ajs-context-path')||AJSp.contextPath||'';
var pageId=meta('ajs-page-id')||AJSp.pageId||'';
function currentUser(){
  var n=meta('ajs-current-user-fullname')||AJSp.remoteUserFullName||'';
  if(!n&&window.AJS&&AJS.Meta&&AJS.Meta.get)n=AJS.Meta.get('current-user-fullname')||AJS.Meta.get('remote-user-fullname')||'';
  return n||'Я';
}
var me=currentUser();
var DEMO=!pageId;

var state={seq:0,groups:[],items:[],order:[],jira:{}};
var view={pxd:0,min:0,max:0,span:1,fitted:true};
var numbers={};                   // RM-005 -> 3 (номер вехи на карте)
var drag=null, editId=null, demo=null, firstPaint=true, raf=0;
var scaleMode=(function(){var v=store('rm-scale'+(pageId?'-'+pageId:''));return SCALES.indexOf(v)>-1?v:'auto'})();   // детализация шкалы (локальная настройка)
var SORTS=['date','manual','name','group'];
var sortMode=(function(){var v=store('rm-gsort'+(pageId?'-'+pageId:''));return SORTS.indexOf(v)>-1?v:'date'})();  // сортировка строк ганта (локальная настройка)
var gfilter=(function(){try{var j=JSON.parse(store('rm-gfilter'+(pageId?'-'+pageId:''))||'{}');return (j&&typeof j==='object')?j:{}}catch(e){return{}}})();  // скрытые группы ганта (локально)
var LEVEL=26, MAXROW=12;         // вертикаль на карте: шаг 26 px, |положение| ≤ 12 рядов (дробное — свободное)
var NOGRP='— без группы —';
var mapGeo={};                   // геометрия карты: id -> {row, y}
var mapAxis=null;                // геометрия канвы карты: {axisY, H, W, maxTop, maxBot}
var dragHiId=null;               // подсветка перетаскиваемого элемента
var flashIds=[];                 // строки ганта, сдвинутые по связям (вспышка)
var stMap={}; STATUSES.forEach(function(s){stMap[s.k]=s.t});
var oplPeople=[];                // база ответственных из OPL-листа этой страницы: [{name, user, src}]
var DEMO_USERS=[{name:'Иванов Иван',user:'ivanov'},{name:'Петрова Анна',user:'petrova'},{name:'Сидоров Пётр',user:'sidorov'}];
var JIRA_DEF={base:'',fstart:'startdate',fend:'duedate'};   // связка с Jira: база и поля дат
var pplDraft=[], pplUser={}, jiraPulled='';                 // черновик «Ответственные» в карточке + логины для Jira

// ---------- утилиты ----------
function esc(s){return String(s==null?'':s).replace(/[&\x3c>"']/g,function(c){
  if(c==='\x26')return '\x26amp;';
  if(c==='\x3c')return '\x26lt;';
  if(c==='\x3e')return '\x26gt;';
  if(c==='\x22')return '\x26quot;';
  return '\x26#39;';
})}
function pad(n){return String(n).padStart(2,'0')}
function norm(s){return String(s==null?'':s).replace(/\s+/g,' ').trim()}
function trunc(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s}
function bytes(o){var s=JSON.stringify(o);try{return new Blob([s]).size}catch(e){return s.length*2}}
function toast(msg){var e=$('#rm-toast');e.textContent=msg;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('on')},2800)}
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function stamp(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
function ru(s){if(!s)return'—';var p=s.slice(0,10).split('-');var t=s.length>=16?' '+s.slice(11,16):'';return p[2]+'.'+p[1]+'.'+p[0]+t}
function dayN(iso){if(!iso)return null;var p=String(iso).slice(0,10).split('-');if(p.length<3)return null;return Math.round(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function isoOf(n){var d=new Date(n*864e5);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())}
function todayN(){var d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}
function ruD(iso){if(!iso)return'—';var p=iso.slice(0,10).split('-');return p[2]+'.'+p[1]+'.'+p[0]}
function ruS(iso){if(!iso)return'—';var p=iso.slice(0,10).split('-');return p[2]+'.'+p[1]+'.'+p[0].slice(2)}
function monStart(n){var d=new Date(n*864e5);return Math.round(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)/864e5)}
function monEnd(n){var d=new Date(n*864e5);return Math.round(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)/864e5)}
function monLabel(n){var d=new Date(n*864e5);return MON[d.getUTCMonth()]+' '+d.getUTCFullYear()}
function dateLine(t){return t.type==='point'?ruD(t.start):ruD(t.start)+' – '+ruD(t.end||t.start)}
function dur(t){return dayN(t.end||t.start)-dayN(t.start)+1}
function overdue(t){return t.status!=='done'&&dayN(t.end||t.start)<todayN()}
function byId(id){return state.items.find(function(x){return x.id===id})}
function seqOf(id){var m=String(id||'').match(/(\d+)$/);return m?+m[1]:0}
function sortItems(a,b){return (dayN(a.start)-dayN(b.start))||String(a.id).localeCompare(String(b.id))}
function normDep(d){              // связь: строка (старый формат) или {id,type}
  if(d==null)return null;
  if(typeof d==='string')return {id:d,type:'FS'};
  if(d.id)return {id:String(d.id),type:LINKS[d.type]?d.type:'FS'};
  return null;
}
function normDeps(a){return (Array.isArray(a)?a:[]).map(normDep).filter(function(x){return x})}
function normPpl(t){            // ответственные: массив (старое поле assignee — один человек)
  var a=Array.isArray(t.assignees)?t.assignees.slice():[];
  if(!a.length&&t.assignee)a=[t.assignee];
  return a.map(function(s){return norm(s)}).filter(Boolean);
}
function normLab(l){              // сдвиг надписи на карте: {x, y} в пикселях или null (стандартное место)
  return (l&&isFinite(+l.x)&&isFinite(+l.y))?{x:Math.round(+l.x*10)/10,y:Math.round(+l.y*10)/10}:null;
}
function normItem(t){              // элемент + позиция на карте: my — свободная (дробная); mrow — старый целый формат
  var x=Object.assign({},t,{deps:normDeps(t.deps)});
  var v=null;
  if(x.my!=null&&isFinite(+x.my))v=+x.my;
  else if(x.mrow!=null&&isFinite(+x.mrow))v=+x.mrow;
  x.my=v; x.mrow=undefined;
  x.assignees=normPpl(t);
  x.jira=String(norm(t.jira)).toUpperCase();
  x.lab=normLab(t.lab);
  return x;
}
function colorOf(t){
  if(t&&t.color&&/^#[0-9a-f]{6}$/i.test(String(t.color)))return t.color;   // собственный цвет элемента
  var n=norm(t&&t.group);
  if(!n)return '#8993a4';
  var g=state.groups.find(function(x){return norm(x.name)===n});
  return (g&&g.color)||'#8993a4';
}
function textOn(c){
  var m=/^#([0-9a-f]{6})$/i.exec(String(c||'')); if(!m)return '#fff';
  var v=parseInt(m[1],16), r=v>>16, g=(v>>8)&255, b=v&255;
  return (r*299+g*587+b*114)/1000>=150?'#172b4d':'#fff';
}

// ---------- REST: свойства страницы (как в OPL-листе) ----------
var api=ctx+'/rest/api/content/'+pageId+'/property';
var H={'Content-Type':'application/json','Accept':'application/json','X-Atlassian-Token':'no-check'};
async function call(method,url,body){
  return fetch(url,{method:method,credentials:'same-origin',headers:body?H:{Accept:'application/json'},body:body?JSON.stringify(body):undefined});
}
async function failed(r,what){
  var msg='';
  try{var j=await r.json();msg=j.message||(j.data&&j.data.errors&&j.data.errors[0]&&j.data.errors[0].message)||''}
  catch(e){msg=String(await r.text()||'').replace(/\s+/g,' ').slice(0,200)}
  if(r.status===403||r.status===401)return new Error('Нет прав на редактирование этой страницы — запись не сохранена.');
  return new Error(what+': '+r.status+(msg?' — '+msg:''));
}
async function listProps(start,acc,guard){
  var r=await call('GET',api+'?expand=version&limit=100&start='+start);
  if(r.status===404)return acc;
  if(!r.ok)throw await failed(r,'Ошибка чтения');
  var j=await r.json(), res=(j&&j.results)||[];
  acc=acc.concat(res);
  if(res.length&&j._links&&j._links.next&&guard>0)return listProps(start+res.length,acc,guard-1);
  return acc;
}
async function getProp(key){
  var r=await call('GET',api+'/'+encodeURIComponent(key)+'?expand=version');
  if(r.status===404)return null;
  if(!r.ok)throw await failed(r,'Ошибка чтения');
  var j=await r.json();
  return {value:j.value,version:j.version?j.version.number:1};
}
// version 0 — новое свойство (POST); ответ 'conflict' — запись устарела
async function putProp(key,value,version){
  if(bytes(value)>MAX_BYTES)throw new Error('Запись '+key+' больше '+Math.round(MAX_BYTES/1000)+' КБ — Confluence её не примет.');
  var body=version===0?{key:key,value:value}:{key:key,value:value,version:{number:version+1,minorEdit:true}};
  var r=await call(version===0?'POST':'PUT',version===0?api:api+'/'+encodeURIComponent(key),body);
  if(r.status===409)return 'conflict';
  if(!r.ok){
    var e=await failed(r,'Ошибка сохранения');
    if(version===0&&r.status===400){        // кто-то успел создать это свойство раньше
      var p=await getProp(key); if(p)return 'conflict';
    }
    throw e;
  }
  var j=await r.json();
  return j.version?j.version.number:version+1;
}
async function delProp(key){
  var r=await call('DELETE',api+'/'+encodeURIComponent(key));
  if(r.ok||r.status===404)return true;
  throw await failed(r,'Ошибка удаления');
}

// ---------- локальный режим (вне Confluence) ----------
function saveDemo(){if(!DEMO)return;try{localStorage.setItem('rm-demo-v1',JSON.stringify(demo))}catch(e){}}
function demoData(){return {seq:0,groups:[],items:[],order:[]}}

// ---------- чтение ----------
function collectOplPeople(tasks){   // база ответственных: люди из задач OPL-листа на этой же странице
  var seen={}, out=[];
  tasks.forEach(function(t){
    var n=norm(t&&t.assignee); if(!n||seen[n])return; seen[n]=1;
    out.push({name:n,user:norm(t.assigneeUser)||'',src:'OPL'});
  });
  return out;
}
async function load(){
  if(DEMO){
    if(!demo){var raw=store('rm-demo-v1');demo=raw?JSON.parse(raw):demoData();saveDemo()}
    state={seq:demo.seq||0,groups:(demo.groups||[]).slice(),items:(demo.items||[]).map(normItem),order:(demo.order||[]).slice(),jira:(demo.jira||{})};
    oplPeople=DEMO_USERS.map(function(u){return Object.assign({},u,{src:'Confluence'})});
    return;
  }
  var props=await listProps(0,[],50);
  var head=null, own={}, need=[], oplRaw={}, oplNeed=[];
  props.forEach(function(p){
    if(p.key===KEY)head=p;
    else if(p.key&&p.key.indexOf(TKEY)===0){
      if(p.value===undefined)need.push(p.key); else own[p.key.slice(TKEY.length)]=p.value;
    }
    else if(p.key&&(p.key.indexOf('opl-task-')===0||p.key==='opl-list-v1')){
      if(p.value!==undefined)oplRaw[p.key]=p.value; else oplNeed.push(p.key);
    }
  });
  var jobs=need.map(async function(k){var p=await getProp(k);if(p)own[k.slice(TKEY.length)]=p.value});
  jobs=jobs.concat(oplNeed.map(async function(k){var p=await getProp(k);if(p)oplRaw[k]=p.value}));
  await Promise.all(jobs);
  var hv=(head&&head.value)||{};
  var items=Object.keys(own).map(function(id){return own[id]}).filter(function(t){return t&&t.id});
  var seq=hv.seq||0; items.forEach(function(t){seq=Math.max(seq,seqOf(t.id))});
  var oplTasks=[];
  Object.keys(oplRaw).forEach(function(k){
    var v=oplRaw[k];
    if(k==='opl-list-v1'){(v&&v.tasks||[]).forEach(function(t){oplTasks.push(t)})}
    else if(v&&typeof v==='object')oplTasks.push(v);
  });
  oplPeople=collectOplPeople(oplTasks);
  state={seq:seq,groups:(hv.groups||[]).slice(),items:items.map(normItem),order:(hv.order||[]).slice(),jira:(hv.jira||{})};
}

// ---------- запись: голова, группы, элементы ----------
async function updateHead(fn,attempt){
  attempt=attempt||0;
  if(DEMO){var r=fn(demo);saveDemo();return r}
  var p=await getProp(KEY);
  var h=(p&&p.value)||{};
  if(h.groups===undefined)h.groups=[];
  if(h.seq===undefined)h.seq=0;
  var res=fn(h);
  var v=await putProp(KEY,h,p?p.version:0);
  if(v==='conflict'){
    if(attempt>=4)throw new Error('Кто-то сохраняет одновременно. Нажмите «Обновить» и повторите.');
    return updateHead(fn,attempt+1);
  }
  return res;
}
async function ensureGroup(name,color){
  if(state.groups.some(function(g){return norm(g.name)===norm(name)}))return;
  var gs=await updateHead(function(h){
    if(!h.groups)h.groups=[];
    if(!h.groups.some(function(g){return norm(g.name)===norm(name)}))h.groups.push({name:name,color:color});
    return h.groups;
  });
  state.groups=(gs||[]).slice();
}
async function createItem(patch,attempt){
  attempt=attempt||0;
  var s=await updateHead(function(h){h.seq=Math.max(h.seq||0,state.seq||0)+1;return h.seq});
  var id='RM-'+String(s).padStart(3,'0');
  var t=Object.assign({type:'bar',title:'',link:'',assignees:[],assignee:'',jira:'',status:'new',group:'',start:isoOf(todayN()),end:isoOf(todayN()),deps:[],color:'',note:''},patch);
  t.id=id; t.created=stamp(); t.updated=t.created; t.deps=normDeps(t.deps); t.color=t.color||'';
  t.assignees=normPpl(t); t.jira=String(norm(t.jira)).toUpperCase(); t.lab=normLab(t.lab);
  if(DEMO){demo.items=demo.items||[];demo.items.push(t);demo.seq=s;saveDemo()}
  else{
    var v=await putProp(TKEY+id,t,0);
    if(v==='conflict'){
      if(attempt>=3)throw new Error('Номер '+id+' уже занят. Нажмите «Обновить» и повторите.');
      return createItem(patch,attempt+1);
    }
  }
  state.seq=s; state.items.push(t);
  renderAll(true);
  return t;
}
async function editItem(id,patch,attempt){
  attempt=attempt||0;
  var t;
  if(DEMO){
    t=demo.items.find(function(x){return x.id===id});
    if(!t)throw new Error('Элемент удалён другим пользователем.');
    t=Object.assign(t,patch,{updated:stamp()}); t.deps=normDeps(t.deps); t.color=t.color||'';
    t.assignees=normPpl(t); t.jira=String(norm(t.jira)).toUpperCase(); t.lab=normLab(t.lab);
    saveDemo();
  }else{
    var p=await getProp(TKEY+id);
    if(!p||!p.value)throw new Error('Элемент удалён другим пользователем.');
    t=Object.assign(p.value,patch,{updated:stamp()}); t.deps=normDeps(t.deps); t.color=t.color||'';
    t.assignees=normPpl(t); t.jira=String(norm(t.jira)).toUpperCase(); t.lab=normLab(t.lab);
    var v=await putProp(TKEY+id,t,p.version);
    if(v==='conflict'){
      if(attempt>=3)throw new Error('Кто-то сохраняет одновременно. Нажмите «Обновить» и повторите.');
      return editItem(id,patch,attempt+1);
    }
  }
  var i=state.items.findIndex(function(x){return x.id===id});
  if(i>-1)state.items[i]=t; else state.items.push(t);
  renderAll(true);
  return t;
}
async function deleteItem(id){
  if(DEMO){demo.items=(demo.items||[]).filter(function(x){return x.id!==id});saveDemo()}
  else await delProp(TKEY+id);
  // связи на удалённый элемент снимаются у остальных
  var refs=state.items.filter(function(x){return x.id!==id&&normDeps(x.deps).some(function(d){return d.id===id})});
  for(var i=0;i<refs.length;i++){
    try{await editItem(refs[i].id,{deps:normDeps(refs[i].deps).filter(function(d){return d.id!==id})})}
    catch(e){}
  }
  state.items=state.items.filter(function(x){return x.id!==id});
  renderAll(true);
}
// ---------- шкала ----------
function computeRange(){
  var a=Infinity,b=-Infinity;
  state.items.forEach(function(t){
    var s=dayN(t.start),e=dayN(t.end||t.start);
    if(s!=null){a=Math.min(a,s);b=Math.max(b,e==null?s:e)}
  });
  state.groups.forEach(function(g){          // явные даты полос релизов
    var x=dayN(g.start), y=dayN(g.end);
    if(x!=null){a=Math.min(a,x);b=Math.max(b,(y==null||y<x)?x:y)}
  });
  if(a===Infinity){var tn=todayN();a=monStart(tn-20);b=monEnd(tn+40)}
  else{a=Math.min(a-3,monStart(a));b=Math.max(b+3,monEnd(b))}
  view.min=a; view.max=b; view.span=b-a+1;
}
function fitPxd(){
  var w=Math.max(300,($('#rm-mapwrap').clientWidth||300))-PAD*2-18;
  view.pxd=Math.min(26,Math.max(ZOOM_MIN,w/view.span));
  view.fitted=true;
}
function xOf(d){return Math.round((d-view.min)*view.pxd)+PAD}
function xOfG(d){return Math.round((d-view.min)*view.pxd)+PADG}
// ---------- детализация шкалы и засечки ----------
function effScale(){
  if(scaleMode!=='auto')return scaleMode;
  return view.pxd>=7?'day':(view.pxd>=1.4?'week':'month');
}
function weekTicks(){
  var d0=new Date(view.min*864e5), add=(8-d0.getUTCDay())%7, arr=[];   // ближайший понедельник
  for(var n=view.min+add;n<=view.max;n+=7)arr.push(n);
  return arr;
}
function dayTicks(){
  var step=1; while(view.span/step>700)step*=2;   // не более ~700 засечек
  var arr=[]; for(var n=view.min;n<=view.max;n+=step)arr.push(n);
  return arr;
}
function scaleTicks(){var sc=effScale();return sc==='week'?weekTicks():(sc==='day'?dayTicks():[])}
// полоса релиза: явные даты, иначе — по элементам релиза; lab — сдвиг метки-чипа на карте
function releaseSpan(g){
  var s=dayN(g.start), e=dayN(g.end);
  if(s==null||e==null){
    var a=Infinity,b=-Infinity;
    state.items.forEach(function(t){
      if(norm(t.group)!==norm(g.name))return;
      var x=dayN(t.start), y=dayN(t.end||t.start);
      if(x!=null){a=Math.min(a,x);b=Math.max(b,y)}
    });
    if(s==null&&a!==Infinity)s=a;
    if(e==null&&b!==-Infinity)e=b;
  }
  if(s==null)return null;
  if(e==null)e=s;
  if(e<s){var q=s;s=e;e=q}
  return {name:g.name,color:g.color||'#8993a4',s:s,e:e,lab:normLab(g.lab)};
}
// релизы в ганте — «псевдо-элементы»: строка таблицы + полоса, id = rel:<название>
function releasePseudos(){
  return state.groups.map(function(g){
    var sp=releaseSpan(g); if(!sp)return null;
    return {id:'rel:'+norm(g.name),type:'release',title:g.name,group:norm(g.name),
      color:(g.color||'#8993a4'),start:isoOf(sp.s),end:isoOf(sp.e),deps:[],status:'',
      assignees:[],jira:'',lab:sp.lab,__g:g};
  }).filter(Boolean);
}
// сущность по id: элемент или релиз (rel:<название>)
function entOf(id){
  if(String(id||'').indexOf('rel:')===0){
    var n=norm(String(id).slice(4));
    var g=state.groups.find(function(x){return norm(x.name)===n});
    if(!g)return null;
    var sp=releaseSpan(g); if(!sp)return null;
    return {id:String(id),type:'release',title:g.name,group:n,color:(g.color||'#8993a4'),
      start:isoOf(sp.s),end:isoOf(sp.e),deps:[],status:'',assignees:[],jira:'',lab:sp.lab,__g:g};
  }
  return byId(id);
}
// сдвиг элемента вправо, если он нарушает связи (FS/SS/FF/SF)
function applyDeps(t){
  var s=dayN(t.start), e=dayN(t.end||t.start);
  if(s==null)return null;
  var shift=0, why=[];
  normDeps(t.deps).forEach(function(d){
    var p=byId(d.id); if(!p)return;
    var ps=dayN(p.start), pe=dayN(p.end||p.start);
    var need=0;
    if(d.type==='FS'&&pe!=null)need=pe+1-s;
    else if(d.type==='SS'&&ps!=null)need=ps-s;
    else if(d.type==='FF'&&pe!=null)need=pe-e;
    else if(d.type==='SF'&&ps!=null)need=ps-e;
    if(need>0){if(need>shift)shift=need;why.push(d.id+' '+d.type)}
  });
  if(!shift)return null;
  t.start=isoOf(s+shift); t.end=isoOf(e+shift);
  return {shift:shift,why:why.join(', '),start:t.start,end:t.end};
}
// ---------- связи: границы, топология, синхронный сдвиг ----------
function depBound(type,P){          // минимально допустимая дата последователя по связи с P
  var ps=dayN(P.start), pe=dayN(P.end||P.start);
  if(ps==null)return {f:'s',v:null};
  if(type==='FS')return {f:'s',v:pe==null?null:pe+1};
  if(type==='SS')return {f:'s',v:ps};
  if(type==='FF')return {f:'e',v:pe};
  return {f:'e',v:ps};
}
function linkViolated(dep,S){       // связь нарушена текущими датами
  var P=byId(dep.id); if(!P)return false;
  var b=depBound(dep.type,P); if(b.v==null)return false;
  var cur=b.f==='s'?dayN(S.start):dayN(S.end||S.start);
  return cur!=null&&cur<b.v;
}
function topoItems(){               // предшественники раньше последователей
  var adj={}, out=[], mark={};
  state.items.forEach(function(t){normDeps(t.deps).forEach(function(d){if(byId(d.id))(adj[t.id]=adj[t.id]||[]).push(d.id)})});
  function visit(id){if(mark[id])return;mark[id]=1;(adj[id]||[]).forEach(visit);out.push(id)}
  state.items.forEach(function(t){visit(t.id)});
  return out.map(byId).filter(Boolean);
}
function restoreDates(snap){        // вернуть всем элементам даты из снимка
  state.items.forEach(function(x){var s=snap[x.id];if(s){x.start=s.start;x.end=s.end}})
}
function syncAll(snap,movedId){     // синхронный сдвиг последователей: исходные зазоры сохраняются
  var succ={};
  state.items.forEach(function(t){normDeps(t.deps).forEach(function(d){(succ[d.id]=succ[d.id]||[]).push(t.id)})});
  var reach={}, q=[movedId];
  while(q.length){var n=q.shift();(succ[n]||[]).forEach(function(m){if(!reach[m]){reach[m]=1;q.push(m)}})}
  var out=[];
  topoItems().forEach(function(t){
    if(t.id===movedId||!reach[t.id])return;
    var cs=dayN(t.start), ce=dayN(t.end||t.start); if(cs==null)return;
    var shift=null;
    normDeps(t.deps).forEach(function(d){
      var P=byId(d.id); if(!P)return;
      var b=depBound(d.type,P); if(b.v==null)return;
      var sn=snap[t.id], sp=snap[d.id]; if(!sn||!sp)return;
      var os=dayN(sn.start), oe=dayN(sn.end||sn.start);
      if(os==null||oe==null)return;
      var ps=dayN(sp.start), pe=dayN(sp.end||sp.start);
      if(ps==null)return;
      var gap,cur,bound;
      if(b.f==='s'){gap=os-(d.type==='FS'?pe+1:ps);bound=b.v+Math.max(gap,0);cur=cs}
      else{gap=oe-(d.type==='FF'?pe:ps);bound=b.v+Math.max(gap,0);cur=ce}
      var need=bound-cur;
      if(shift===null||need>shift)shift=need;
    });
    if(shift!==null&&shift!==0){
      t.start=isoOf(cs+shift); t.end=isoOf(ce+shift);
      out.push({id:t.id,shift:shift});
    }
  });
  return out;
}
// ---------- строки ганта: фильтр групп + сортировка (элементы + строки релизов) ----------
function gfilterKey(t){return norm(t.group)||NOGRP}
function gHidden(t){return !!gfilter[gfilterKey(t)]}
function ganttRows(){
  var rels=releasePseudos().filter(function(r){return !gfilter[norm(r.title)]});
  var list=state.items.filter(function(t){return !gHidden(t)});
  if(sortMode==='name')return rels.concat(list).sort(function(a,b){return norm(a.title).localeCompare(norm(b.title),'ru')||sortItems(a,b)});
  if(sortMode==='group'){                 // строка релиза — заголовочная, под ней его элементы
    var out=[], seen={};
    state.groups.slice().sort(function(a,b){return norm(a.name).localeCompare(norm(b.name),'ru')}).forEach(function(g){
      if(gfilter[norm(g.name)])return;
      var r=rels.find(function(x){return norm(x.title)===norm(g.name)});
      if(r){out.push(r);seen[r.id]=1}
      list.filter(function(t){return norm(t.group)===norm(g.name)}).sort(sortItems).forEach(function(t){out.push(t);seen[t.id]=1});
    });
    list.forEach(function(t){if(!seen[t.id])out.push(t)});   // без релиза или с удалённым релизом
    return out;
  }
  if(sortMode==='manual'){
    var idx={}; (state.order||[]).forEach(function(id,i){idx[id]=i});
    return rels.concat(list).sort(function(a,b){
      var ia=idx[a.id]; if(ia==null)ia=1000000+seqOf(a.id);
      var ib=idx[b.id]; if(ib==null)ib=1000000+seqOf(b.id);
      return ia-ib||sortItems(a,b);
    });
  }
  return rels.concat(list).sort(sortItems);
}
function ensureManualOrder(){       // стартовый ручной порядок — все строки (элементы и релизы) по дате
  if(!state.order||!state.order.length)state.order=releasePseudos().concat(state.items).sort(sortItems).map(function(t){return t.id});
}
function mergeOrder(oldFull,newVis,oldVis){   // перестановка видимых строк, скрытые остаются на местах
  var out=[], k=0;
  oldFull.forEach(function(id){
    if(oldVis.indexOf(id)>-1){if(k<newVis.length)out.push(newVis[k++])}
    else out.push(id);
  });
  newVis.slice(k).forEach(function(id){if(out.indexOf(id)<0)out.push(id)});
  return out;
}
// x края «старт/финиш» элемента в ганте (для стрелок связей)
function edgeX(t,side){
  var d=side==='S'?dayN(t.start):dayN(t.end||t.start);
  var x=xOfG(d);
  return t.type==='point'?(side==='S'?x-8:x+8):(side==='S'?x:x+1);
}

// ---------- главный рендер ----------
function scheduleRender(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;renderAll(false)})}
function renderAll(recompute){
  if(recompute===undefined)recompute=true;
  if(recompute){computeRange();if(view.fitted)fitPxd()}
  numbering();
  renderCounters();renderLegend();renderMap();renderGantt();renderFoot();
}
function numbering(){
  numbers={};
  state.items.filter(function(t){return t.type==='point'}).sort(sortItems)
    .forEach(function(t,i){numbers[t.id]=i+1});
}
function renderCounters(){
  var bars=state.items.filter(function(t){return t.type!=='point'}).length;
  var pts=state.items.length-bars;
  var ovr=state.items.filter(overdue).length;
  $('#rm-count').textContent='этапов: '+bars+' · вех: '+pts+(ovr?' · просрочено: '+ovr:'');
  $('#rm-range').textContent=state.items.length?(' · '+monLabel(view.min)+' — '+monLabel(monStart(view.max-3))):'';
}
function renderLegend(){
  var box=$('#rm-legend');
  var counts={};
  state.items.forEach(function(t){var n=norm(t.group)||'— без группы —';counts[n]=(counts[n]||0)+1});
  var keys=Object.keys(counts).sort(function(a,b){return counts[b]-counts[a]||a.localeCompare(b,'ru')});
  box.hidden=!keys.length;
  box.innerHTML=keys.map(function(n){
    var c=colorOf({group:n==='— без группы —'?'':n});
    return '<span class="rm-lgd"><i style="background:'+c+'"></i><b>'+esc(n)+'</b> · '+counts[n]+'</span>';
  }).join('');
}

// ---------- дорожная карта (SVG) ----------
function monthMarkup(H,labelY,W){
  var s='', mw=30.4*view.pxd, m=monStart(view.min);
  while(m<=view.max){
    var x=xOf(m), d=new Date(m*864e5), jan=d.getUTCMonth()===0, lab='';
    s+='<line class="rm-grid" x1="'+x+'" y1="4" x2="'+x+'" y2="'+(H-16)+'"/>';
    if(mw>=46)lab=MON[d.getUTCMonth()]+' '+d.getUTCFullYear();
    else if(mw>=22)lab=jan?String(d.getUTCFullYear()):MON[d.getUTCMonth()];
    else if(jan)lab=String(d.getUTCFullYear());
    if(lab&&x+60<W)s+='<text class="rm-montxt" x="'+(x+4)+'" y="'+labelY+'">'+esc(lab)+'</text>';
    m=monEnd(m)+1;
  }
  return s;
}
// засечки недель/дней на дорожной карте
function tickMarkup(axisY,H){
  var sc=effScale();
  if(sc==='month')return '';
  var arr=scaleTicks();
  var tw=sc==='day'?view.pxd:view.pxd*7;
  var step=Math.max(1,Math.ceil((sc==='day'?10:34)/tw));   // метка не чаще, чем влезает
  var s='';
  arr.forEach(function(n,i){
    var x=xOf(n), d=new Date(n*864e5);
    s+='<line class="rm-tick" x1="'+x+'" y1="4" x2="'+x+'" y2="'+(H-16)+'"/>';
    if(i%step===0&&n!==monStart(n))s+='<text class="rm-ticktxt" x="'+x+'" y="'+(axisY+13)+'">'+(sc==='day'?pad(d.getUTCDate()):pad(d.getUTCDate())+'.'+pad(d.getUTCMonth()+1))+'</text>';
  });
  return s;
}
function renderMap(){
  var wrap=$('#rm-mapwrap'), svg=$('#rm-map');
  var frz=(drag&&drag.src==='map'&&drag.geo)?drag.geo:null;   // геометрия заморожена на время драга: канва не растёт под курсором
  var availW=frz?drag.availW0:Math.max(300,(wrap.clientWidth||300));
  var W=Math.max(availW,Math.round(view.span*view.pxd)+PAD*2+18);
  var pts=state.items.filter(function(t){return t.type==='point'}).sort(sortItems);
  var rels=state.groups.map(releaseSpan).filter(Boolean);
  var topPad=rels.length?34:0;              // место под метки релизов
  // плавность во время драга: визуальный «недоход» до целого дня — элемент точно следует за курсором
  var dgi=(drag&&drag.src==='map')?drag.id:null, dgf=(drag&&drag.src==='map')?(drag.frac||0):0, dgp=(drag&&drag.src==='map')?drag.part:'';
  // высота: my — свободное дробное положение (mrow старых данных уже переведён в my), 1 и дальше — над осью, −1 и дальше — под
  var rowOf={}, rowEnd={}, maxTop=1, maxBot=1, bx={};
  state.items.forEach(function(t){
    var r=t.my;
    if(r!=null&&isFinite(r)){
      r=Math.max(-MAXROW,Math.min(MAXROW,+r));
      rowOf[t.id]=r;
      maxTop=Math.max(maxTop,r>0?r:1); maxBot=Math.max(maxBot,r<0?-r:1);
    }
  });
  // полосы без своей высоты — жадная раскладка, начиная со 2-го ряда
  var rowBars={};                 // r -> [{x1,x2}] — занятость ряда полосами (для развязки с вехами)
  var bars=state.items.filter(function(t){return t.type!=='point'}).sort(sortItems);
  bars.forEach(function(t){
    var x1=xOf(dayN(t.start)), x2=Math.max(xOf(dayN(t.end))+1,x1+6);
    if(t.id===dgi){
      if(dgp==='edgeL')x1+=dgf;
      else if(dgp==='edgeR')x2+=dgf;
      else{x1+=dgf;x2+=dgf}
      if(x2<x1+4)x2=x1+4;
    }
    bx[t.id]={x1:x1,x2:x2};
    if(rowOf[t.id]!=null){
      rowEnd[rowOf[t.id]]=Math.max(rowEnd[rowOf[t.id]]||-1e9,x2);
      (rowBars[rowOf[t.id]]=rowBars[rowOf[t.id]]||[]).push(bx[t.id]);
      return;
    }
    var r=null;
    for(var k=2;k<=MAXROW&&r===null;k++){
      if(rowEnd[k]==null||rowEnd[k]<x1-6)r=k;
      else if(rowEnd[-k]==null||rowEnd[-k]<x1-6)r=-k;
    }
    if(r===null)r=(maxTop<=maxBot?maxTop+1:-(maxBot+1));
    rowOf[t.id]=r; rowEnd[r]=x2; (rowBars[r]=rowBars[r]||[]).push(bx[t.id]);
    maxTop=Math.max(maxTop,r>0?r:1); maxBot=Math.max(maxBot,r<0?-r:1);
  });
  // вехи без ручного ряда — жадно над/под осью; надпись живёт на ряд выше точки (или ниже),
  // поэтому развязываем и точку, и надпись с полосами, точками и чужими надписями
  function labW(t){return Math.max(46,Math.round(trunc(t.title,26).length*6.4)+10)}
  var labEnd={}, dotsRow={};
  function regDot(r,x){(dotsRow[r]=dotsRow[r]||[]).push(x)}
  function barHit(r,a,b){var bs=rowBars[r]||[];for(var j=0;j<bs.length;j++){if(bs[j].x1<=b&&bs[j].x2>=a)return true}return false}
  function dotHit(r,a,b){var ds=dotsRow[r]||[];for(var j=0;j<ds.length;j++){if(ds[j]>=a&&ds[j]<=b)return true}return false}
  pts.forEach(function(t){
    var x=xOf(dayN(t.start));
    var wdt=labW(t);
    var a=x-wdt/2-8, bb=x+wdt/2+8;
    if(rowOf[t.id]!=null){          // ручной ряд — регистрируем занятость точки и надписи
      var rr=rowOf[t.id];
      labEnd[rr]=Math.max(labEnd[rr]||-1e9,bb);
      regDot(rr,x);
      return;
    }
    var up=((numbers[t.id]||1)%2===1);
    var placed=null;
    for(var k2=1;k2<=MAXROW&&placed===null;k2++){
      var r2=up?k2:-k2;             // ряд точки
      var rl=r2+(r2>0?1:-1);        // ряд, где лежит надпись
      var rp=r2-(r2>0?1:-1);        // ряд, чьи надписи попадают в полосу нашей точки
      var bad=(labEnd[r2]!=null&&labEnd[r2]>=a)          // надпись задела чужую надпись (ряд r2)
        ||(labEnd[rl]!=null&&labEnd[rl]>=a-12)           // или чужую надпись рядом выше
        ||barHit(rl,a,bb)                                 // надпись задела полосу этапа
        ||dotHit(rl,a-12,bb+12)                           // или чужую точку
        ||barHit(r2,x-14,x+14)                            // точка задела полосу этапа
        ||(rp!==0&&labEnd[rp]!=null&&labEnd[rp]>=x-14);   // точка легла под чужую надпись
      if(!bad)placed=r2;
    }
    if(placed===null)placed=up?1:-1;   // совсем некуда — как раньше
    rowOf[t.id]=placed;
    labEnd[placed]=Math.max(labEnd[placed]||-1e9,bb);
    regDot(placed,x);
    maxTop=Math.max(maxTop,placed>0?placed:1); maxBot=Math.max(maxBot,placed<0?-placed:1);
  });
  if(frz){maxTop=frz.maxTop;maxBot=frz.maxBot}          // заморозка: ось и высота канвы не двигаются, пока тащим
  var axisY=topPad+66+(maxTop-1)*LEVEL;
  var H=axisY+92+(maxBot-1)*LEVEL;   // внизу запас под подписи нижних вех и строчку месяцев
  function rowY(r){return r>0?axisY-34-(r-1)*LEVEL:axisY+34+(-r-1)*LEVEL}
  mapGeo={};
  var s='';
  s+=monthMarkup(H,H-5,W);
  // полосы релизов: сама полоса + область драга + ручки краёв (двигаются и растягиваются, как этапы)
  var rdrag=(drag&&drag.src==='map'&&drag.isRel)?drag.id:null, rfrac=(drag&&drag.src==='map')?(drag.frac||0):0, rpart=(drag&&drag.src==='map')?drag.part:'';
  rels.forEach(function(r){
    var x1=xOf(r.s), x2=Math.max(xOf(r.e)+1,x1+10);
    var rid='rel:'+norm(r.name);
    if(rid===rdrag){
      if(rpart==='relL')x1+=rfrac;
      else if(rpart==='relR')x2+=rfrac;
      else{x1+=rfrac;x2+=rfrac}
      if(x2<x1+4)x2=x1+4;
    }
    var rn=esc(norm(r.name));
    s+='<rect class="rm-relband" x="'+x1+'" y="6" width="'+(x2-x1)+'" height="'+(H-22)+'" rx="5" style="fill:'+r.color+';fill-opacity:.07;stroke:'+r.color+';stroke-opacity:.28"/>'
      +'<rect class="rm-relgrab" data-rel="'+rn+'" data-part="relbody" x="'+Math.min(x1+3,x2-6)+'" y="6" width="'+Math.max(4,x2-x1-6)+'" height="'+(H-22)+'"/>'
      +'<rect class="rm-relhand" data-rel="'+rn+'" data-part="relL" x="'+(x1-7)+'" y="6" width="14" height="'+(H-22)+'"/>'
      +'<rect class="rm-relhand" data-rel="'+rn+'" data-part="relR" x="'+(x2-7)+'" y="6" width="14" height="'+(H-22)+'"/>';
  });
  s+=tickMarkup(axisY,H);
  // метки релизов (чипы) — передвигаются свободно и связываются с полосой линией-выноской
  rels.forEach(function(r){
    var x1=xOf(r.s), lab=trunc(r.name,34), cw=Math.round(lab.length*6.8)+14;
    var cx=Math.max(4,Math.min(x1+2,W-cw-4));
    var lx=cx, ly=7;
    if(r.lab){lx=cx+r.lab.x;ly=7+r.lab.y}
    lx=Math.max(-cw,Math.min(lx,W-8));   // не даём чипу совсем уйти за канву
    var ccx=lx+cw/2, ccy=ly+8;
    var g='<g class="rm-relchipg" data-rel="'+esc(norm(r.name))+'" data-part="label">';
    if(r.lab)g+='<line class="rm-lead" x1="'+Math.min(Math.max(x1+10,4),W-4)+'" y1="15" x2="'+ccx+'" y2="'+ccy+'" style="stroke:'+r.color+';stroke-width:1.4;stroke-opacity:.75"/>';
    g+='<rect x="'+lx+'" y="'+ly+'" width="'+cw+'" height="16" rx="8" style="fill:'+r.color+'"/>'
      +'<text class="rm-relchiptxt" x="'+(lx+7)+'" y="'+(ly+11.5)+'" style="fill:'+textOn(r.color)+'">'+esc(lab)+'</text></g>';
    s+=g;
  });
  s+='<line class="rm-axis" x1="2" y1="'+axisY+'" x2="'+(W-2)+'" y2="'+axisY+'"/>';
  var tn=todayN();
  if(tn>=view.min&&tn<=view.max){
    var tx=xOf(tn);
    s+='<line class="rm-today" x1="'+tx+'" y1="6" x2="'+tx+'" y2="'+(H-16)+'"/>';
    s+='<text class="rm-todaytxt" x="'+Math.min(tx+4,W-56)+'" y="'+(rels.length?28:16)+'">сегодня</text>';
  }
  // полосы этапов: надпись — отдельная передвигаемая группа (потяните текст — уедет с линией-выноской)
  bars.forEach(function(t){
    var g=bx[t.id], r=rowOf[t.id], y=rowY(r)-8, done=t.status==='done', c=colorOf(t), w=g.x2-g.x1;
    var labTxt=trunc(t.title,60);
    var body='<g data-item="'+esc(t.id)+'" data-part="body" data-row="'+r+'" class="rm-barg'+(done?' rm-done':'')+(dragHiId===t.id?' rm-rdrag':'')+'">'
      +'<rect class="rm-bar" x="'+g.x1+'" y="'+y+'" width="'+w+'" height="16" rx="8" style="fill:'+c+'"/>';
    if(t.link&&w>76)body+='<a class="rm-lnk" href="'+esc(t.link)+'" target="_blank" rel="noopener" title="Открыть ссылку"><text x="'+(g.x2-16)+'" y="'+(y+11.5)+'" style="fill:'+textOn(c)+'">↗</text></a>';
    var labInner;
    if(t.lab){
      // надпись-чип в цвете элемента + линия-выноска от центра полосы
      var baseX=(w>=70?g.x1+10:g.x2+7), baseY=y+12;
      var lx=baseX+t.lab.x, ly=baseY+t.lab.y;
      var cw=Math.round(labTxt.length*6.6)+12;
      var ax=g.x1+w/2, ay=y+8;
      labInner='<line class="rm-lead" x1="'+ax+'" y1="'+ay+'" x2="'+(lx+cw/2)+'" y2="'+(ly-12+8.5)+'" style="stroke:'+c+';stroke-width:1.4;stroke-opacity:.75"/>'
        +'<rect x="'+lx+'" y="'+(ly-12)+'" width="'+cw+'" height="17" rx="4" style="fill:'+c+'"/>'
        +'<text x="'+(lx+6)+'" y="'+ly+'" class="rm-labt" style="fill:'+textOn(c)+'">'+esc(labTxt)+'</text>'
        +'<rect class="rm-labhit" x="'+lx+'" y="'+(ly-12)+'" width="'+cw+'" height="17"/>';
    }else if(w>=70){
      labInner='<rect class="rm-labhit" x="'+(g.x1+8)+'" y="'+(y+2)+'" width="'+Math.max(20,Math.min(w-14,labTxt.length*6.6+12))+'" height="14"/>'
        +'<text class="rm-barlab" x="'+(g.x1+10)+'" y="'+(y+12)+'" style="fill:'+textOn(c)+'">'+esc(labTxt)+'</text>';
    }else{
      var outTxt=trunc(t.title,18);
      labInner='<rect class="rm-labhit" x="'+(g.x2+5)+'" y="'+(y+2)+'" width="'+(outTxt.length*6.6+8)+'" height="14"/>'
        +'<text class="rm-barlab out" x="'+(g.x2+7)+'" y="'+(y+12)+'">'+esc(outTxt)+'</text>';
    }
    body+='<g data-item="'+esc(t.id)+'" data-part="label" class="rm-maplabg">'+labInner+'</g>';
    body+='</g>';
    s+=body
      +'<g data-item="'+esc(t.id)+'" data-part="edgeL"><rect class="rm-hand" x="'+(g.x1-7)+'" y="'+(y-4)+'" width="14" height="24"/></g>'
      +'<g data-item="'+esc(t.id)+'" data-part="edgeR"><rect class="rm-hand" x="'+(g.x2-7)+'" y="'+(y-4)+'" width="14" height="24"/></g>';
    mapGeo[t.id]={row:r,y:y+8};
  });
  // вехи-точки: точка с номером + передвигаемая надпись (название + дата) с линией-выноской
  pts.forEach(function(t){
    var x=xOf(dayN(t.start)); if(t.id===dgi)x+=dgf;
    var r=rowOf[t.id], up=r>0, cy=rowY(r), c=colorOf(t), done=t.status==='done', od=overdue(t);
    s+='<g data-item="'+esc(t.id)+'" data-part="dot" data-row="'+r+'"'+(dragHiId===t.id?' class="rm-rdrag"':'')+'>'
      +'<line class="rm-stem" x1="'+x+'" y1="'+axisY+'" x2="'+x+'" y2="'+(up?cy+10:cy-10)+'"/>'
      +'<circle class="rm-dot" cx="'+x+'" cy="'+cy+'" r="10" style="fill:'+(done?'var(--bg)':c)+';stroke:'+(od?'var(--red)':(done?c:'var(--bg)'))+';stroke-width:'+(od?3:2.5)+'"/>'
      +'<text class="rm-num" x="'+x+'" y="'+(cy+3.8)+'" style="fill:'+(done?c:'#fff')+'">'+numbers[t.id]+'</text>'
      +'</g>';
    // надпись: по умолчанию над/под точкой (название в цвете элемента + дата), либо чип-выноска
    var nameTxt=trunc(t.title,26);
    var bw=Math.max(46,Math.round(nameTxt.length*6.4)+10);
    var by=up?(cy-28):(cy+21);          // базовая линия названия
    if(t.lab){
      var lx=x+t.lab.x, ly=by+t.lab.y;
      var chipTxt='№'+numbers[t.id]+' · '+trunc(t.title,30);
      var cw=Math.max(46,Math.round(chipTxt.length*6.6)+12), chh=30;
      s+='<g data-item="'+esc(t.id)+'" data-part="label" class="rm-maplabg">'
        +'<line class="rm-lead" x1="'+x+'" y1="'+cy+'" x2="'+(lx+cw/2)+'" y2="'+(ly-12+15)+'" style="stroke:'+c+';stroke-width:1.4;stroke-opacity:.75"/>'
        +'<rect x="'+lx+'" y="'+(ly-12)+'" width="'+cw+'" height="'+chh+'" rx="4" style="fill:'+c+'"/>'
        +'<text x="'+(lx+6)+'" y="'+ly+'" class="rm-labt" style="fill:'+textOn(c)+'">'+esc(chipTxt)+'</text>'
        +'<text x="'+(lx+6)+'" y="'+(ly+11)+'" class="rm-labd" style="fill:'+textOn(c)+'">'+ruS(t.start)+'</text>'
        +'<rect class="rm-labhit" x="'+lx+'" y="'+(ly-12)+'" width="'+cw+'" height="'+chh+'"/></g>';
    }else{
      s+='<g data-item="'+esc(t.id)+'" data-part="label" class="rm-maplabg">'
        +'<rect class="rm-labhit" x="'+(x-bw/2)+'" y="'+(by-11)+'" width="'+bw+'" height="30"/>'
        +'<text class="rm-maplab" x="'+x+'" y="'+by+'" style="fill:'+c+'">'+esc(nameTxt)+'</text>'
        +'<text class="rm-maplabdt'+(od?' rm-over':'')+'" x="'+x+'" y="'+(by+12)+'">'+ruS(t.start)+'</text>'
        +'</g>';
    }
    mapGeo[t.id]={row:r,y:cy};
  });
  if(!state.items.length)s+='<text class="rm-empty" x="'+(W/2)+'" y="'+(axisY-12)+'" text-anchor="middle">Нет элементов — кнопки «+ Этап» и «+ Веха»; релизы — в окне «Релизы»</text>';
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.style.width=W+'px'; svg.style.height=H+'px';
  svg.innerHTML=s;
  mapAxis={topPad:topPad,axisY:axisY,H:H,W:W,maxTop:maxTop,maxBot:maxBot};
}

// ---------- гант ----------
function jiraCfg(){return Object.assign({},JIRA_DEF,(state.jira||{}))}
function browseUrl(key){
  var b=norm(jiraCfg().base);
  return (b&&/^(https?:\/\/|\/)/i.test(b))?b.replace(/\/+$/,'')+'/browse/'+encodeURIComponent(key):'';
}
function jiraCell(t){
  var key=String(norm(t.jira)).toUpperCase();
  if(!key)return '<span class="rm-mutedc">—</span>';
  var sync=(t.jiraSync?'<span class="rm-jok" title="Обновлено из Jira: '+ru(t.jiraSync)+'">⟳</span>':'');
  var url=browseUrl(key);
  if(url)return '<a href="'+esc(url)+'" target="_blank" rel="noopener" title="Открыть задачу в Jira">'+esc(key)+'</a>'+sync;
  return esc(key)+sync;
}
function rowLeft(t){
  var nd=normDeps(t.deps);
  var deps=nd.length?('← '+esc(nd.map(function(d){return d.id+' '+d.type}).join(', '))):'';
  if(t.type==='release'){           // строка релиза: сущность в ганте как этап/веха
    var c=t.color||'#8993a4';
    var cnt=state.items.filter(function(x){return norm(x.group)===norm(t.title)}).length;
    var durs=dayN(t.end)-dayN(t.start)+1;
    return '<div class="rm-lrow rm-lrel'+(dragHiId===t.id?' rm-rdrag':'')+'" data-lrow="'+esc(t.id)+'" title="Релиз — строка диаграммы Ганта: тяните полосу по горизонтали (даты), по вертикали — обмен местами с другими строками; клик — окно «Релизы»">'
      +'<div class="rm-lmain"><div class="rm-lt"><span class="rm-lid">⚑</span>'
      +'<i class="rm-lico" style="background:'+c+'"></i>'
      +'<span class="rm-lname" title="'+esc(t.title)+'">'+esc(trunc(t.title,64))+'</span>'
      +'<span class="rm-ls" style="flex:0 0 auto;margin:0">'+cnt+' эл.</span></div></div>'
      +'<span class="rm-lcell rm-ljira rm-mutedc">—</span>'
      +'<span class="rm-lcell rm-mutedc">—</span>'
      +'<span class="rm-lcell rm-ldat" title="'+esc(ruD(t.start)+' – '+ruD(t.end))+'">'+esc(ruD(t.start)+' – '+ruD(t.end)+' · '+durs+' дн.')+'</span></div>';
  }
  var c=colorOf(t);
  var name=t.link
    ?'<a class="rm-lname" href="'+esc(t.link)+'" target="_blank" rel="noopener" title="'+esc(t.title)+'">'+esc(trunc(t.title,64))+'</a>'
    :'<span class="rm-lname" title="'+esc(t.title)+'">'+esc(trunc(t.title,64))+'</span>';
  var ico=t.type==='point'?'<i class="rm-lico rm-lico-pt" style="background:'+c+'"></i>':'<i class="rm-lico" style="background:'+c+'"></i>';
  var ppl=(t.assignees||[]).join(', ');
  var dates=dateLine(t)+(t.type==='point'?'':' · '+dur(t)+' дн.');
  return '<div class="rm-lrow'+(dragHiId===t.id?' rm-rdrag':'')+'" data-lrow="'+esc(t.id)+'">'
    +'<div class="rm-lmain"><div class="rm-lt"><span class="rm-lid">'+esc(t.id)+'</span>'+ico
    +name
    +'<span class="rm-st s-'+esc(t.status)+'">'+esc(stMap[t.status]||t.status)+'</span></div>'
    +(deps?'<div class="rm-ls">'+deps+'</div>':'')+'</div>'
    +'<span class="rm-lcell rm-ljira">'+jiraCell(t)+'</span>'
    +'<span class="rm-lcell rm-ldppl" title="'+esc(ppl)+'">'+esc(ppl||'—')+'</span>'
    +'<span class="rm-lcell rm-ldat'+(overdue(t)?' rm-over':'')+'" title="'+esc(dates)+'">'+esc(dates)+'</span></div>';
}
function barHtml(t){
  var c=colorOf(t), done=t.status==='done';
  if(t.type==='release'){           // полоса релиза — с флажком, двигается и растягивается как этап
    var rx1=xOfG(dayN(t.start)), rx2=Math.max(xOfG(dayN(t.end))+1,rx1+6), rw=rx2-rx1;
    var h='<div class="rm-gbar rm-grel" data-item="'+esc(t.id)+'" data-part="body" style="left:'+rx1+'px;width:'+rw+'px;background:'+c+';color:'+textOn(c)+'">'
      +(rw>=120?'<b>⚑ '+esc(trunc(t.title,40))+'</b>':'');
    h+='</div>';
    if(rw<120)h+='<span class="rm-gblab" style="left:'+(rx2+6)+'px">⚑ '+esc(trunc(t.title,44))+'</span>';
    h+='<div class="rm-hand-l" data-item="'+esc(t.id)+'" data-part="edgeL" style="left:'+(rx1-7)+'px"></div>'
      +'<div class="rm-hand-r" data-item="'+esc(t.id)+'" data-part="edgeR" style="left:'+(rx2-5)+'px"></div>';
    return h;
  }
  if(t.type==='point'){
    var x=xOfG(dayN(t.start));
    return '<div class="rm-gpt" data-item="'+esc(t.id)+'" data-part="dot" style="left:'+(x-8)+'px">'
      +'<i style="background:'+c+(done?';opacity:.6':'')+'"></i>'
      +'<em>'+(numbers[t.id]||'')+'</em>'
      +'<small class="'+(overdue(t)?'rm-ovr':'')+'">'+ruS(t.start)+'</small>'
      +(t.link?'<a class="rm-lnk2" href="'+esc(t.link)+'" target="_blank" rel="noopener" title="Открыть ссылку">↗</a>':'')
      +'</div>';
  }
  var x1=xOfG(dayN(t.start)), x2=Math.max(xOfG(dayN(t.end))+1,x1+6), w=x2-x1;
  var h='<div class="rm-gbar'+(done?' rm-doneb':'')+'" data-item="'+esc(t.id)+'" data-part="body" style="left:'+x1+'px;width:'+w+'px;background:'+c+';color:'+textOn(c)+'">'
    +(w>=110?'<b>'+esc(trunc(t.title,40))+'</b>':'');
  if(t.link&&w>=60)h+='<a class="rm-lnk2" href="'+esc(t.link)+'" target="_blank" rel="noopener" title="Открыть ссылку">↗</a>';
  h+='</div>';
  if(w<110)h+='<span class="rm-gblab" style="left:'+(x2+6)+'px">'+esc(trunc(t.title,44))+'</span>';
  h+='<div class="rm-hand-l" data-item="'+esc(t.id)+'" data-part="edgeL" style="left:'+(x1-7)+'px"></div>'
    +'<div class="rm-hand-r" data-item="'+esc(t.id)+'" data-part="edgeR" style="left:'+(x2-5)+'px"></div>';
  return h;
}
function renderGantt(){
  var scroll=$('#rm-gscroll'), cv=$('#rm-gcanvas');
  var avail=Math.max(340,(scroll.clientWidth||340)-LEFTW-2);
  var CW=Math.max(avail,Math.round(view.span*view.pxd)+PADG*2);
  var rows=ganttRows();              // фильтр групп + выбранный порядок строк
  var sc=effScale();
  var rels=state.groups.map(releaseSpan).filter(Boolean);
  // шапка: слева колонки таблицы (Элемент / Jira / Ответственные / Сроки), справа временная шкала
  var hh='<div class="rm-gh-left"><div class="rm-gcols"><b>Элемент</b>'
    +'<span class="rm-gh-c" title="Ключ задачи Jira — привязка элемента к задаче">Jira</span>'
    +'<span class="rm-gh-c" title="Из базы OPL-листа и пользователей Confluence">Ответственные</span>'
    +'<span class="rm-gh-c" title="Даты и длительность">Сроки</span></div></div>'
    +'<div class="rm-gh-right" style="width:'+CW+'px">';
  var mw=30.4*view.pxd, m=monStart(view.min);
  if(sc==='month'){
    while(m<=view.max){
      var days=monEnd(m)-m+1, w=Math.round(days*view.pxd), d=new Date(m*864e5), jan=d.getUTCMonth()===0, lab='';
      if(mw>=46)lab=MON[d.getUTCMonth()]+' '+d.getUTCFullYear();
      else if(mw>=22)lab=jan?String(d.getUTCFullYear()):MON[d.getUTCMonth()];
      else if(jan)lab=String(d.getUTCFullYear());
      hh+='<div class="rm-ghm" style="width:'+w+'px">'+(lab?esc(lab):'&nbsp;')+'</div>';
      m=monEnd(m)+1;
    }
  }else{
    hh+='<div class="rm-ghmrow">';
    while(m<=view.max){
      var days=monEnd(m)-m+1, w=Math.round(days*view.pxd), d=new Date(m*864e5), jan=d.getUTCMonth()===0, lab='';
      if(w>=46)lab=MON[d.getUTCMonth()]+' '+d.getUTCFullYear();
      else if(w>=30)lab=jan?String(d.getUTCFullYear()):MON[d.getUTCMonth()];
      else if(jan&&w>=16)lab=String(d.getUTCFullYear());
      hh+='<div class="rm-ghm rm-m2" style="width:'+w+'px">'+(lab?esc(lab):'&nbsp;')+'</div>';
      m=monEnd(m)+1;
    }
    hh+='</div><div class="rm-ghtrow">';
    var arr=scaleTicks(), tw=sc==='day'?view.pxd:view.pxd*7;
    var lstep=Math.max(1,Math.ceil((sc==='day'?11:34)/tw));   // метка не чаще, чем влезает
    for(var i=0;i<arr.length;i++){
      var n=arr[i], x=xOfG(n), nx=i+1<arr.length?xOfG(arr[i+1]):xOfG(view.max)+1;
      var dd=new Date(n*864e5);
      var lab2=(i%lstep===0)?(sc==='day'?pad(dd.getUTCDate()):pad(dd.getUTCDate())+'.'+pad(dd.getUTCMonth()+1)):'';
      hh+='<div class="rm-ghti'+(n===monStart(n)?' rm-ghmt':'')+'" style="width:'+Math.max(1,nx-x)+'px">'+(lab2?esc(lab2):'&nbsp;')+'</div>';
    }
    hh+='</div>';
  }
  hh+='</div>';
  $('#rm-ghead').innerHTML=hh;
  $('#rm-gleft').innerHTML=rows.map(rowLeft).join('');
  cv.style.width=CW+'px';
  var RH=Math.max(rows.length*LROW,56);
  // фон: полосы релизов + месячные линии + выходные
  var bg='<svg class="rm-bg" width="'+CW+'" height="'+RH+'">';
  rels.forEach(function(r){
    var x1=xOfG(r.s), w=Math.max(xOfG(r.e)+1-x1,4);
    bg+='<rect x="'+x1+'" y="0" width="'+w+'" height="'+RH+'" style="fill:'+r.color+';opacity:.07"/>';
  });
  m=monStart(view.min);
  while(m<=view.max){bg+='<line class="rm-mgrid" x1="'+xOfG(m)+'" x2="'+xOfG(m)+'" y1="0" y2="'+RH+'"/>';m=monEnd(m)+1}
  for(var d2=view.min;d2<=view.max;d2++){
    var dow=new Date(d2*864e5).getUTCDay();
    if(dow===0||dow===6)bg+='<rect class="rm-wek" x="'+xOfG(d2)+'" y="0" width="'+Math.ceil(view.pxd)+'" height="'+RH+'"/>';
  }
  bg+='</svg>';
  var today='';
  var tn=todayN();
  if(tn>=view.min&&tn<=view.max)today='<div class="rm-gtoday" style="left:'+xOfG(tn)+'px"></div>';
  var rowsH=rows.map(function(t){return '<div class="rm-crow'+(dragHiId===t.id?' rm-rdrag':'')+(flashIds.indexOf(t.id)>-1?' rm-rowflash':'')+'" data-row="'+esc(t.id)+'">'+barHtml(t)+'</div>'}).join('');
  // стрелки связей: FS финиш→старт, SS старт→старт, FF финиш→финиш, SF старт→финиш
  var ar='<svg class="rm-arrows" width="'+CW+'" height="'+RH+'"><defs><marker id="rmah" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#7a869a"/></marker></defs>';
  var rowIdx={}; rows.forEach(function(t,i){rowIdx[t.id]=i});
  rows.forEach(function(t){
    normDeps(t.deps).forEach(function(dep){
      var pt=byId(dep.id); if(!pt)return;
      var P=rowIdx[dep.id]; if(P===undefined)return;
      var ty=LINKS[dep.type]?dep.type:'FS';
      var y1=P*LROW+22, y2=rowIdx[t.id]*LROW+22;
      var x1=edgeX(pt,ty.charAt(0)), x2=edgeX(t,ty.charAt(1));
      var tipX=ty.charAt(1)==='S'?x2-3:x2+3;      // конец стрелки: у края «старт» или «финиш»
      var chX=ty.charAt(1)==='S'?x2-8:x2+8;       // вертикальный канал подхода
      var midX=x1+(ty.charAt(0)==='F'?7:-7);      // выход из края предшественника
      var pathd;
      if((ty.charAt(1)==='S'?chX-midX:midX-chX)>=10)
        pathd='M'+x1+' '+y1+' L'+midX+' '+y1+' L'+midX+' '+y2+' L'+chX+' '+y2+' L'+tipX+' '+y2;
      else{
        var my=y1+(y2>y1?33:-33);
        pathd='M'+x1+' '+y1+' L'+midX+' '+y1+' L'+midX+' '+my+' L'+chX+' '+my+' L'+chX+' '+y2+' L'+tipX+' '+y2;
      }
      ar+='<path class="rm-arw'+(ty==='FS'?'':' rm-arw2')+(linkViolated(dep,t)?' vio':'')+'" d="'+pathd+'" marker-end="url(#rmah)"/>';
    });
  });
  ar+='</svg>';
  cv.innerHTML=bg+today+rowsH+ar+(rows.length?'':'<div class="rm-gempty">'+(state.items.length?'Все элементы скрыты — включите их в «Группах ▾»':'Нет элементов — «+ Этап» или «+ Веха»')+'</div>');
  flashIds=[];
}

// ---------- подсказка при наведении ----------
var tip=$('#rm-tip');
function tipHtml(t,live){
  if(t.type==='release'){          // подсказка релиза
    var cnt=state.items.filter(function(x){return norm(x.group)===norm(t.title)}).length;
    var rows=[];
    rows.push('<div class="rm-tiprow"><b>Релиз</b> · <b>'+esc(t.title)+'</b></div>');
    rows.push('<div class="rm-tiprow">'+(live?'<b>':'')+ruD(t.start)+' – '+ruD(t.end)+(live?'</b>':'')+' · '+(dayN(t.end)-dayN(t.start)+1)+' дн.</div>');
    rows.push('<div class="rm-tiprow">Элементов: <b>'+cnt+'</b></div>');
    rows.push('<div class="rm-tiprow" style="margin-top:6px">'+(live?'Отпустите — сохранить, Esc — отменить':'Тяните — сдвинуть полосу; за края — длительность; клик — окно «Релизы»')+'</div>');
    return rows.join('');
  }
  var rows=[];
  rows.push('<div class="rm-tiprow"><b>'+(t.type==='point'?'Веха №'+(numbers[t.id]||'—'):'Этап')+'</b>'
    +(t.group?' · '+esc(t.group):'')+' · <span class="rm-st s-'+esc(t.status)+'">'+esc(stMap[t.status]||t.status)+'</span></div>');
  rows.push('<div class="rm-tiprow">'+(live?'<b>':'')+dateLine(t)+(t.type==='point'?'':' · '+dur(t)+' дн.')+(live?'</b>':'')+'</div>');
  if(t.assignees&&t.assignees.length)rows.push('<div class="rm-tiprow">Ответственные: <b>'+esc(t.assignees.join(', '))+'</b></div>');
  if(t.jira)rows.push('<div class="rm-tiprow">Jira: <b>'+esc(t.jira)+(t.jiraSync?' · ⟳ '+ru(t.jiraSync):'')+'</b></div>');
  var nd=normDeps(t.deps);
  if(nd.length)rows.push('<div class="rm-tiprow">Связи: <b>← '+esc(nd.map(function(d){return d.id+' '+d.type+' ('+LINKS[d.type]+')'}).join(', '))+'</b></div>');
  if(t.note)rows.push('<div class="rm-tiprow">'+esc(trunc(t.note,160))+'</div>');
  if(t.link)rows.push('<div class="rm-tiprow"><a href="'+esc(t.link)+'" target="_blank" rel="noopener">'+esc(trunc(t.link,60))+'</a></div>');
  rows.push('<div class="rm-tiprow" style="margin-top:6px">'+(live?'Отпустите — сохранить, Esc — отменить':'Потяните — сдвинуть даты; надпись тоже передвигается; клик — карточка')+'</div>');
  return '<b>'+esc(t.title)+'</b>'+rows.join('');
}
function tipShow(id){if(drag)return;var t=entOf(id);if(!t)return;tip.innerHTML=tipHtml(t);tip.hidden=false}
function tipLive(){if(!drag)return;var t=entOf(drag.id);if(!t)return;tip.innerHTML=tipHtml(t,true);tip.hidden=false}
function tipMove(e){
  if(tip.hidden)return;
  var x=e.clientX+16,y=e.clientY+18,w=tip.offsetWidth,h=tip.offsetHeight;
  if(x+w>innerWidth-8)x=Math.max(8,e.clientX-w-12);
  if(y+h>innerHeight-8)y=Math.max(8,e.clientY-h-10);
  tip.style.left=x+'px';tip.style.top=y+'px';
}
function tipHide(){tip.hidden=true}
function bindTip(container){
  container.addEventListener('mouseover',function(e){
    var a=e.target.closest?e.target.closest('[data-item],[data-rel]'):null;
    if(a&&!drag)tipShow(a.getAttribute('data-item')||('rel:'+a.getAttribute('data-rel')));
  });
  container.addEventListener('mousemove',tipMove);
  container.addEventListener('mouseout',function(e){
    var a=e.target.closest?e.target.closest('[data-item],[data-rel]'):null;
    if(a&&!drag)tipHide();
  });
}

// ---------- перетаскивание (карта и гант): элементы, их надписи и релизы ----------
function pressable(e){
  if(!e.target.closest)return null;
  if(e.target.closest('a'))return null;
  var a=e.target.closest('[data-item],[data-rel]');
  if(!a)return null;
  return {el:a,id:a.getAttribute('data-item')||('rel:'+a.getAttribute('data-rel')),part:a.getAttribute('data-part')};
}
function restoreGroups(snap){          // вернуть релизам даты/метки из снимка (Esc во время драга)
  snap.forEach(function(s){
    var g=state.groups.find(function(x){return norm(x.name)===s.name});
    if(g){g.start=s.start;g.end=s.end;g.lab=s.lab?{x:s.lab.x,y:s.lab.y}:null}
  });
}
function startDrag(e,id,part,src){
  var t=entOf(id); if(!t)return;
  var isRel=t.type==='release';
  var snap={};
  state.items.forEach(function(x){snap[x.id]={start:x.start,end:x.end}});
  var g=mapGeo[id]||{};
  var row0=g.row!=null?g.row:(t.type==='point'?(((numbers[id]||1)%2===1)?1:-1):2);
  drag={id:id,part:part,src:src,x0:e.clientX,y0:e.clientY,s0:dayN(t.start),e0:dayN(t.end||t.start),snap:snap,
        row0:row0,my0:(!isRel&&t.my!=null?t.my:null),frac:0,order0:null,v0:null,axis:null,moved:false,shifted:[],
        geo:null,availW0:0,scroll0:0,isRel:isRel,g:isRel?t.__g:null,
        lab0:(part==='label'?(isRel?normLab(t.__g&&t.__g.lab):normLab(t.lab)):null)};
  if(isRel)drag.gsnap=state.groups.map(function(x){return {name:norm(x.name),start:x.start||'',end:x.end||'',lab:normLab(x.lab)}});
  if(src==='map'){                       // плавность: замораживаем геометрию и прокрутку карты
    var wrap=$('#rm-mapwrap'), msvg=$('#rm-map');
    drag.geo=mapAxis?{maxTop:mapAxis.maxTop,maxBot:mapAxis.maxBot}:null;
    drag.availW0=wrap?(wrap.clientWidth||300):300;
    drag.scroll0=wrap?(wrap.scrollLeft||0):0;
    root.classList.add('rm-mapdrag');
    if(msvg&&drag.scroll0)msvg.style.transform='translateX('+(-drag.scroll0)+'px)';
  }
  document.body.classList.add('rm-noselect');
  root.classList.add('rm-dragging');
  dragHiId=id;
  if(part!=='row'&&part!=='label')tipLive();
}
function releaseDrag(d){               // общая уборка после драга (мышь или Esc)
  document.body.classList.remove('rm-noselect');
  root.classList.remove('rm-dragging');
  if(d&&d.src==='map'){
    root.classList.remove('rm-mapdrag');
    var msvg=$('#rm-map'), wrap=$('#rm-mapwrap');
    if(msvg)msvg.style.transform='';
    if(wrap&&d.scroll0)try{wrap.scrollLeft=d.scroll0}catch(_){}   // вернуть прежнюю прокрутку карты
  }
  dragHiId=null;
}
function rowDragMove(e,t){          // вертикаль в ганте: обмен местами двух строк (элементы и релизы)
  var cv=$('#rm-gcanvas'); if(!cv||!drag||!drag.v0)return;
  var top=cv.getBoundingClientRect().top;
  var curVis=ganttRows().map(function(x){return x.id});   // текущий видимый порядок
  var cur0=drag.v0.indexOf(t.id); if(cur0<0)return;
  var idx=Math.floor((e.clientY-top)/LROW);
  if(idx<0)idx=0;
  var newVis;
  if(idx>=drag.v0.length)                            // ниже последней строки — в конец
    newVis=drag.v0.filter(function(x){return x!==t.id}).concat([t.id]);
  else if(idx===cur0)newVis=drag.v0.slice();          // вернулись на свою строку — исходный порядок
  else{newVis=drag.v0.slice();newVis[idx]=t.id;newVis[cur0]=drag.v0[idx]}   // обмен со строкой под курсором
  if(newVis.join()===curVis.join())return;
  state.order=mergeOrder(state.order||[],newVis,curVis);
  renderGantt();
  drag.moved=true;
}
window.addEventListener('mousemove',function(e){
  if(!drag)return;
  var dx=e.clientX-drag.x0, dy=e.clientY-drag.y0;
  if(Math.abs(dx)>3||Math.abs(dy)>3)drag.moved=true;
  // в ганте: выбираем ось — вертикаль (обмен строк) или горизонталь (даты); строка таблицы — всегда вертикаль
  if(drag.src==='gantt'&&drag.axis==null&&(drag.part==='row'||Math.abs(dx)>5||Math.abs(dy)>5)){
    if(drag.part==='row'||Math.abs(dy)>Math.abs(dx)){
      drag.axis='v';
      tipHide();
      if(sortMode!=='manual'){
        sortMode='manual'; $('#rm-gsort').value='manual';
        store('rm-gsort'+(pageId?'-'+pageId:''),'manual');
        ensureManualOrder();
        toast('Включена ручная сортировка строк');
      }
      drag.v0=ganttRows().map(function(x){return x.id});
      drag.order0=(state.order||[]).slice();
    }
    else drag.axis='h';
  }
  if(drag.axis==='v'){var de=entOf(drag.id);if(de)rowDragMove(e,de);return}
  // надпись — двигается в свободных пикселях, как сам объект, только текст (с линией-выноской)
  if(drag.part==='label'){
    var lb={x:Math.round(((drag.lab0?drag.lab0.x:0)+dx)*10)/10,y:Math.round(((drag.lab0?drag.lab0.y:0)+dy)*10)/10};
    if(drag.isRel){if(drag.g)drag.g.lab=lb}
    else{var lt=byId(drag.id);if(lt)lt.lab=lb}
    scheduleRender();
    return;
  }
  // релиз: даты — каждый кадр восстанавливаем из снимка и двигаем полосу (связей у релиза нет)
  if(drag.isRel){
    restoreGroups(drag.gsnap);
    var gg=drag.g;
    var ddr=Math.round(dx/view.pxd);
    drag.frac=dx-ddr*view.pxd;
    if(drag.part==='relL')gg.start=isoOf(Math.min(drag.s0+ddr,drag.e0));
    else if(drag.part==='relR')gg.end=isoOf(Math.max(drag.e0+ddr,drag.s0));
    else{gg.start=isoOf(drag.s0+ddr);gg.end=isoOf(drag.e0+ddr)}
    scheduleRender();
    tipLive();tipMove(e);
    return;
  }
  var t=byId(drag.id);
  if(!t)return;
  // даты: каждый кадр возвращаем всё из снимка, двигаем элемент, затем синхронно едут связанные
  restoreDates(drag.snap);
  var dd=Math.round(dx/view.pxd);
  drag.frac=dx-dd*view.pxd;                 // визуальный «недоход» до целого дня — для плавности на карте
  if(t.type==='point'||drag.part==='dot'){t.start=isoOf(drag.s0+dd);t.end=t.start}
  else if(drag.part==='edgeL'){t.start=isoOf(Math.min(drag.s0+dd,drag.e0))}
  else if(drag.part==='edgeR'){t.end=isoOf(Math.max(drag.e0+dd,drag.s0))}
  else{t.start=isoOf(drag.s0+dd);t.end=isoOf(drag.e0+dd)}
  // на карте высота меняется свободно, без привязки к сетке рядов
  if(drag.src==='map'&&(drag.part==='body'||drag.part==='dot')){
    var m0=(drag.my0!=null?drag.my0:drag.row0);
    var my=m0-dy/LEVEL;
    my=Math.round(Math.max(-MAXROW,Math.min(MAXROW,my))*100)/100;
    t.my=my;
  }
  applyDeps(t);                          // раньше связей-предшественников не ставим
  drag.shifted=syncAll(drag.snap,drag.id);  // последователи едут вместе, зазоры сохраняются
  scheduleRender();
  if(drag.part!=='row'){tipLive();tipMove(e)}
});
window.addEventListener('mouseup',function(){
  if(!drag)return;
  var d=drag; drag=null;
  releaseDrag(d);
  tipHide();
  if(!d.moved){
    if(d.isRel)openRel();               // клик по полосе/метке релиза — окно «Релизы»
    else openCard(d.id);
    return;
  }
  commitDrag(d);
});
window.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  if(drag){
    e.preventDefault();
    var d=drag; drag=null;
    restoreDates(d.snap);
    if(d.gsnap)restoreGroups(d.gsnap);
    var t=byId(d.id);
    if(t){
      t.my=(d.my0==null?null:d.my0);
      if(d.part==='label')t.lab=(d.lab0?{x:d.lab0.x,y:d.lab0.y}:null);
    }
    if(d.order0)state.order=d.order0.slice();
    releaseDrag(d);
    tipHide();renderAll(false);
    return;
  }
  if(!$('#rm-ov').hidden){e.preventDefault();closeCard();return}
  if(!$('#rm-jov').hidden){e.preventDefault();closeJset();return}
  if(!relov.hidden){e.preventDefault();closeRel()}
});
async function commitDrag(d){
  try{
    if(d.axis==='v'){                     // сохраняем ручной порядок строк (элементы и релизы)
      await updateHead(function(h){h.order=(state.order||[]).slice()});
      toast('Порядок строк сохранён');
      return;
    }
    // релиз: даты полосы или положение метки-чипа
    if(d.isRel){
      var g=d.g;
      if(d.part==='label'){
        var rlab=normLab(g.lab);
        if(rlab&&Math.abs(rlab.x)<7&&Math.abs(rlab.y)<7)rlab=null;   // вернули метку к полосе — сброс
        await updateHead(function(h){(h.groups||[]).forEach(function(gg){if(norm(gg.name)===norm(g.name))gg.lab=rlab})});
        g.lab=rlab;
        toast(rlab?'Метка релиза «'+g.name+'» передвинута':'Метка релиза «'+g.name+'» на месте');
        renderAll(false);
        return;
      }
      await updateHead(function(h){(h.groups||[]).forEach(function(gg){if(norm(gg.name)===norm(g.name)){gg.start=g.start;gg.end=g.end}})});
      toast('Релиз «'+g.name+'»: '+ruD(g.start)+' – '+ruD(g.end));
      renderAll(true);
      return;
    }
    var t=byId(d.id); if(!t)return;
    // надпись элемента: свободный сдвиг; вернули к объекту — сброс в стандартное место
    if(d.part==='label'){
      var lab=normLab(t.lab);
      if(lab&&Math.abs(lab.x)<7&&Math.abs(lab.y)<7)lab=null;
      await editItem(d.id,{lab:lab});
      toast(lab?('Надпись сохранена: '+d.id+' (+'+Math.round(lab.x)+'; '+Math.round(lab.y)+' px)'):'Надпись '+d.id+' возвращена на место');
      renderAll(false);
      return;
    }
    // мизерное вертикальное смещение от автоматического положения — не считаем ручным
    if(d.src==='map'&&d.my0==null&&t.my!=null&&Math.abs(t.my-d.row0)<0.35)t.my=null;
    var changed=[];
    state.items.forEach(function(x){
      var s0=d.snap[x.id]; if(!s0)return;
      var p={};
      if(x.start!==s0.start||x.end!==s0.end){p.start=x.start;p.end=x.end}
      if(x.id===d.id){
        var curMy=(x.my==null||!isFinite(+x.my))?null:Math.round(+x.my*100)/100;
        if(String(curMy)!==String(d.my0)){p.my=curMy;p.mrow=null}   // свободная высота (null — авто)
      }
      if(Object.keys(p).length)changed.push([x.id,p]);
    });
    if(!changed.length){toast('Без изменений');return}
    for(var i=0;i<changed.length;i++)await editItem(changed[i][0],changed[i][1]);
    var sh=(d.shifted||[]).filter(function(s){return changed.some(function(c){return c[0]===s.id})});
    flashIds=sh.map(function(s){return s.id});
    var dateCh=changed.some(function(c){return c[1].start!=null});
    var msg;
    if(dateCh){
      msg='Сохранено: '+d.id+' — '+dateLine(t);
      if(sh.length)msg+=' · сдвинуто по связям: '+sh.slice(0,4).map(function(s){return s.id+' ('+(s.shift>0?'+':'')+s.shift+' дн.)'}).join(', ')+(sh.length>4?' …':'');
    }else msg='Положение на карте сохранено: '+d.id+(t.my!=null?' (высота '+(t.my>0?'+':'')+t.my.toFixed(1)+')':'');
    toast(msg);
    renderAll(false);
  }catch(e){
    toast(e.message);
    try{await load();renderAll(true)}catch(_){}
  }
}
function zoom(f){
  view.pxd=Math.min(ZOOM_MAX,Math.max(ZOOM_MIN,view.pxd*f));
  view.fitted=false;
  withScroll(function(){renderAll(false)});
}
function withScroll(render){
  var wrap=$('#rm-mapwrap'), gs=$('#rm-gscroll');
  var f1=wrap.scrollLeft/Math.max(1,wrap.scrollWidth-wrap.clientWidth);
  var f2=gs.scrollLeft/Math.max(1,gs.scrollWidth-gs.clientWidth);
  render();
  wrap.scrollLeft=Math.round(f1*(wrap.scrollWidth-wrap.clientWidth));
  gs.scrollLeft=Math.round(f2*(gs.scrollWidth-gs.clientWidth));
}

// ---------- CSV ----------
function exportCsv(){
  var q=function(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'};
  var head=['ID','Тип','Название','Jira','Ссылка','Ответственные','Релиз','Статус','Начало','Окончание','Связи','Цвет','Заметка'];
  var lines=state.items.slice().sort(sortItems).map(function(t){
    return [t.id,t.type==='point'?'Веха':'Этап',t.title,String(t.jira||'').toUpperCase(),t.link,
      (t.assignees&&t.assignees.length)?t.assignees.join(', '):(t.assignee||''),
      t.group,stMap[t.status]||t.status,t.start,t.type==='point'?'':(t.end||''),
      normDeps(t.deps).map(function(d){return d.id+':'+d.type}).join(' '),t.color||'',t.note].map(q).join(';');
  });
  var blob=new Blob(['\ufeff'+head.map(q).join(';')+'\r\n'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='roadmap'+(pageId?'-'+pageId:'')+'.csv';
  root.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
}

function renderFoot(){
  var d=new Date();
  var time=pad(d.getHours())+':'+pad(d.getMinutes());
  var el=$('#rm-foot');
  if(DEMO){
    el.innerHTML='Локальный режим (страница Confluence не найдена): данные хранятся только в этом браузере · '
      +'<button type="button" class="rm-linkbtn" data-act="resetdemo">сбросить</button>';
  }else{
    el.textContent=state.items.length+' элементов · '+state.items.reduce(function(n,t){return n+normDeps(t.deps).length},0)
      +' связей · '+state.groups.length+' релизов · хранение: свойства страницы ('+KEY+', '+TKEY+'*) · обновлено '+time;
  }
}
// ---------- карточка элемента ----------
var ov=$('#rm-ov'), form=$('#rm-form');
form.status.innerHTML=STATUSES.map(function(s){return '<option value="'+s.k+'">'+esc(s.t)+'</option>'}).join('');
function closeModalUI(){ov.hidden=true;editId=null}
function closeCard(){closeModalUI();tipHide()}

function buildGroupOptions(sel){
  var s=$('#rm-f-group');
  var map={};
  state.groups.forEach(function(g){map[norm(g.name)]=g});
  state.items.forEach(function(t){if(t.group&&!map[norm(t.group)])map[norm(t.group)]={name:t.group,color:'#8993a4'}});
  var names=Object.keys(map).sort(function(a,b){return a.localeCompare(b,'ru')});
  var selN=norm(sel||'');
  var html='<option value="">— без релиза —</option>';
  names.forEach(function(n){html+='<option value="'+esc(map[n].name)+'"'+(n===selN?' selected':'')+'>'+esc(map[n].name)+'</option>'});
  html+='<option value="__new"'+(selN==='__new'?' selected':'')+'>＋ Новый релиз…</option>';
  s.innerHTML=html;
  $('#rm-ngroup').hidden=true;
  $('#rm-ng-name').value='';
}
function buildDeps(t){
  var box=$('#rm-deplist');
  var cur=normDeps(t.deps);
  var items=state.items.filter(function(x){return x.id!==t.id}).sort(sortItems);
  if(!items.length){box.innerHTML='<p class="rm-hint rm-muted" style="margin:2px 0">Пока нет других элементов — связь можно добавить позже.</p>';return}
  var bars=items.filter(function(x){return x.type!=='point'});
  var pts=items.filter(function(x){return x.type==='point'});
  function row(x){
    var d=cur.find(function(y){return y.id===x.id});
    var tag=x.type==='point'
      ?'<span class="rm-deptag" title="Веха — связывается как с этапами, так и с другими вехами">веха №'+(numbers[x.id]||'—')+'</span>'
      :'<span class="rm-deptag" title="Этап — связывается и с вехами">этап</span>';
    return '<label class="rm-dep"><input type="checkbox" value="'+esc(x.id)+'"'+(d?' checked':'')+'>'
      +'<span class="rm-depid">'+esc(x.id)+'</span>'+tag
      +'<span class="rm-depn">'+esc(trunc(x.title,40))+'</span>'
      +'<span class="rm-muted">'+esc(dateLine(x))+'</span>'
      +'<select class="rm-depsel"'+(d?'':' disabled')+' aria-label="Тип связи" title="Тип связи">'
      +Object.keys(LINKS).map(function(k){return '<option value="'+k+'"'+(d&&d.type===k?' selected':'')+'>'+k+'</option>'}).join('')
      +'</select></label>';
  }
  var html='';
  if(bars.length)html+='<p class="rm-deph">Этапы · '+bars.length+'</p>'+bars.map(row).join('');
  if(pts.length)html+='<p class="rm-deph">Вехи · '+pts.length+'</p>'+pts.map(row).join('');
  box.innerHTML=html;
}
// ---------- ответственные: база OPL-листа + пользователи Confluence ----------
function pplCache(){try{var j=JSON.parse(store('rm-pplmap'+(pageId?'-'+pageId:''))||'{}');return (j&&typeof j==='object')?j:{}}catch(e){return{}}}
function savePplCache(){try{store('rm-pplmap'+(pageId?'-'+pageId:''),JSON.stringify(pplCache()))}catch(e){}}
function pplSources(){               // все известные люди: OPL-лист → уже назначенные → выбранные из Confluence
  var seen={}, out=[];
  function add(name,user,src){var k=norm(name);if(!k||seen[k])return;seen[k]=1;out.push({name:String(name),user:norm(user||''),src:src})}
  oplPeople.forEach(function(u){add(u.name,u.user,u.src)});
  state.items.forEach(function(x){(x.assignees||[]).forEach(function(n){add(n,'','в карте')})});
  var cache=pplCache(); Object.keys(cache).forEach(function(n){add(n,cache[n],'Confluence')});
  return out;
}
function renderPplChips(){
  $('#rm-pplchips').innerHTML=pplDraft.map(function(n,i){
    return '<span class="rm-pplchip"><span title="'+esc(n)+'">'+esc(n)+'</span>'
      +'<button type="button" data-pplx="'+i+'" aria-label="Убрать '+esc(n)+'">×</button></span>';
  }).join('');
}
function addPpl(name,user){
  name=norm(name); if(!name)return;
  if(!pplDraft.some(function(s){return norm(s)===norm(name)}))pplDraft.push(name);
  if(user)pplUser[norm(name)]=norm(user);
  renderPplChips();
}
function hidePplPop(){var pop=$('#rm-pplpop');if(pop)pop.hidden=true}
function showPplPop(list,q){
  var pop=$('#rm-pplpop');
  if(!list.length){pop.hidden=false;pop.innerHTML='<div class="rm-ppl-empty">Никого не нашли — Enter добавит «'+esc(trunc(q,40))+'» как написано</div>';return}
  pop.hidden=false;
  pop.innerHTML=list.slice(0,9).map(function(u,i){
    return '<button type="button"'+(i===0?' class="on"':'')+' data-pplu="'+esc(u.name)+'" data-pplu-user="'+esc(u.user||'')+'">'
      +'<span>'+esc(u.name)+'</span><small>'+esc(u.src+(u.user?' · @'+u.user:''))+'</small></button>';
  }).join('');
}
var pplTimer=0, pplTok=0;
function suggestPpl(q){
  q=norm(q);
  if(!q){hidePplPop();return}
  var local=pplSources().filter(function(u){return u.name.toLowerCase().indexOf(q.toLowerCase())>-1});
  showPplPop(local,q);
  if(q.length<2)return;
  var tok=++pplTok;
  clearTimeout(pplTimer);
  pplTimer=setTimeout(function(){
    searchUsers(q).then(function(list){
      if(tok!==pplTok)return;
      var seen={}; local.forEach(function(u){seen[norm(u.name)]=1});
      var merged=local.concat(list.filter(function(u){return !seen[norm(u.name)]})
        .map(function(u){return {name:u.name,user:u.username,src:'Confluence'}}));
      showPplPop(merged,q);
    }).catch(function(){});
  },350);
}
// поиск пользователей Confluence (как в OPL-листе): прототип → CQL
function mapUser(u){
  if(!u||typeof u!=='object')return null;
  var nested=u.user||{};
  var username=u.username||u.userName||nested.username||'';
  var name=u.displayName||u.fullName||u.title||nested.displayName||username;
  if(!name)return null;
  return {username:String(username),name:String(name)};
}
function cqlQuote(q){return String(q||'').replace(/["\\]/g,'').replace(/\s+/g,' ').trim().slice(0,60)}
function searchUsers(q){
  if(DEMO)return Promise.resolve(DEMO_USERS.filter(function(u){return (u.name+' '+u.user).toLowerCase().indexOf(String(q||'').toLowerCase())>-1}));
  var proto=ctx+'/rest/prototype/1/search/user.json?maxResults=8&query='+encodeURIComponent(q);
  return fetch(proto,{credentials:'same-origin',headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error('proto');return r.json()})
    .then(function(j){
      var list=(j&&(j.result||j.results))||[];
      var out=list.map(mapUser).filter(Boolean);
      if(!out.length)throw new Error('empty');
      return out;
    }).catch(function(){
      var cql='type=user AND user.fullname~"'+cqlQuote(q)+'"';
      return fetch(ctx+'/rest/api/search?limit=8&cql='+encodeURIComponent(cql),{credentials:'same-origin',headers:{Accept:'application/json'}})
        .then(function(r){if(!r.ok)throw new Error('search');return r.json()})
        .then(function(j){return ((j&&j.results)||[]).map(mapUser).filter(Boolean)});
    });
}
function syncType(){
  var p=form.type.value==='point';
  $('#rm-lab-end-wrap').hidden=p;
  $('#rm-lab-start').textContent=p?'Дата':'Начало';
  if(p)form.end.value=form.start.value;
}
function syncJiraNote(){             // состояние поля Jira в карточке: ссылка, подсказка, кнопки
  var key=String(norm(form.jira.value)).toUpperCase();
  var c=jiraCfg(), b=norm(c.base);
  var a=$('#rm-jlink');
  if(key&&b&&/^(https?:\/\/|\/)/i.test(b)){a.hidden=false;a.href=b.replace(/\/+$/,'')+'/browse/'+encodeURIComponent(key)}
  else a.hidden=true;
  var t=editId?byId(editId):null;
  var note=key
    ?((b?('База: '+b):'Jira не настроена — кнопка «Jira» в шапке'))
      +((t&&t.jiraSync)?' · ⟳ получено '+ru(t.jiraSync):'')
    :'Ключ задачи необязателен; «⟳ Из Jira» — получить даты, ответственных и статус; «⇄ В Jira» — отправить.';
  $('#rm-jnote').textContent=note;
  $('#rm-b-jget').disabled=!key;
  $('#rm-b-jput').disabled=!key;
}
function openCard(id,preset){
  editId=id||null;
  jiraPulled='';
  var t;
  if(id){t=byId(id);if(!t)return}
  else{
    t=Object.assign({type:'bar',title:'',link:'',assignees:[],assignee:'',jira:'',status:'new',group:'',start:isoOf(todayN()),end:isoOf(todayN()+6),deps:[],color:'',note:''},preset||{});
    if(t.type==='point')t.end=t.start;
  }
  form.title.value=t.title||'';
  form.link.value=t.link||'';
  form.jira.value=String(t.jira||'').toUpperCase();
  form.status.value=STATUSES.some(function(s){return s.k===t.status})?t.status:'new';
  form.type.value=t.type||'bar';
  buildGroupOptions(t.group);
  buildDeps(t);
  pplDraft=(t.assignees&&t.assignees.length?t.assignees:(t.assignee?[t.assignee]:[])).slice();
  renderPplChips();
  hidePplPop();
  var pi=$('#rm-ppl-in'); if(pi)pi.value='';
  form.start.value=t.start||isoOf(todayN());
  form.end.value=t.end||t.start||isoOf(todayN());
  form.note.value=t.note||'';
  buildColors(t);
  syncType();
  syncJiraNote();
  $('#rm-m-title').textContent=id?((t.type==='point'?'Веха ':'Этап ')+id):(t.type==='point'?'Новая веха':'Новый этап');
  $('#rm-m-info').textContent=(id&&t.created)?('создан '+ru(t.created)+' · изменён '+ru(t.updated||t.created))
    +((t.assignees&&t.assignees.length)?' · ответственные: '+esc(t.assignees.join(', ')):''):'';
  var del=$('#rm-b-del');
  del.hidden=!id; disarm(del);
  ov.hidden=false;
  form.title.focus();
}
function disarm(b){b.removeAttribute('data-armed');b.textContent='Удалить'}
function delBtn(b){
  if(b.getAttribute('data-armed')){
    var id=editId;
    disarm(b);
    deleteItem(id).then(function(){closeModalUI();toast(id+' удалён')})
      .catch(function(e){toast(e.message)});
  }else{
    b.setAttribute('data-armed','1');
    b.textContent='Точно удалить?';
    setTimeout(function(){if(b.isConnected)disarm(b)},2600);
  }
}
function cyclic(selfId,newDeps){
  var succ={};
  var nodes=state.items.map(function(t){return t.id});
  state.items.forEach(function(t){
    var d=(t.id===selfId)?normDeps(newDeps):normDeps(t.deps);
    d.forEach(function(p){(succ[p.id]=succ[p.id]||[]).push(t.id)});
  });
  var mark={}, hit=false;
  function dfs(n){
    mark[n]=1;
    (succ[n]||[]).forEach(function(m){
      if(mark[m]===1)hit=true;
      else if(!mark[m])dfs(m);
    });
    mark[n]=2;
  }
  nodes.forEach(function(n){if(!mark[n]&&!hit)dfs(n)});
  return hit;
}
async function onSave(){
  var type=form.type.value, title=norm(form.title.value);
  if(!title){toast('Укажите название');form.title.focus();return}
  var link=norm(form.link.value);
  if(link&&!/^https?:\/\//i.test(link)){toast('Ссылка должна начинаться с http:// или https://');form.link.focus();return}
  var jkey=String(norm(form.jira.value)).toUpperCase();
  if(jkey&&!/^[A-Za-z][A-Za-z0-9]*-[0-9]+$/.test(jkey)){toast('Ключ Jira выглядит не так — формат ПРОЕКТ-123, например KS-421');form.jira.focus();return}
  var start=form.start.value;
  if(!start){toast('Укажите дату');form.start.focus();return}
  var end=form.end.value||start;
  if(type==='point')end=start;
  if(dayN(end)<dayN(start)){var swap=end;end=start;start=swap}
  var deps=[].slice.call($('#rm-deplist').querySelectorAll('input:checked')).map(function(i){
    var sel=i.parentNode?i.parentNode.querySelector('select'):null;
    return {id:i.value,type:(sel&&LINKS[sel.value])?sel.value:'FS'};
  });
  var gval=form.group.value, gname='', gcolor='';
  if(gval==='__new'){
    gname=norm($('#rm-ng-name').value);
    if(!gname){toast('Укажите название нового релиза');$('#rm-ng-name').focus();return}
    gcolor=pickedColor();
  }
  if(cyclic(editId,deps)){toast('Такой набор связей создаёт цикл — уберите одну связь');return}
  var tmp={start:start,end:end,deps:deps,type:type};
  var adj=applyDeps(tmp);            // раньше, чем допускают связи, не ставим
  if(adj){start=adj.start;end=adj.end;toast('Даты сдвинуты по связям: '+adj.why)}
  var patch={type:type,title:title,link:link,assignees:pplDraft.slice(),assignee:pplDraft[0]||'',jira:jkey,
    status:form.status.value,
    group:gval==='__new'?gname:(gval||''),start:start,end:end,deps:deps,color:pickedItemColor(),note:form.note.value.trim()};
  if(jiraPulled)patch.jiraSync=jiraPulled;   // отметка последней синхронизации из Jira
  var btn=$('#rm-b-save');
  btn.disabled=true;btn.textContent='Сохранение…';
  try{
    if(gname)await ensureGroup(gname,gcolor);   // новый релиз сразу получает строку в ганте
    if(editId){
      // синхронный сдвиг последователей после правки дат/связей
      var snap={}; state.items.forEach(function(x){snap[x.id]={start:x.start,end:x.end}});
      await editItem(editId,patch);
      var sh=syncAll(snap,editId)||[];
      for(var i=0;i<sh.length;i++){
        var it=byId(sh[i].id);
        if(it)try{await editItem(sh[i].id,{start:it.start,end:it.end})}catch(_){}
      }
      if(sh.length){
        flashIds=sh.map(function(s){return s.id});
        toast('Сохранено · сдвинуто по связям: '+sh.slice(0,4).map(function(s){return s.id+' ('+(s.shift>0?'+':'')+s.shift+' дн.)'}).join(', ')+(sh.length>4?' …':''));
      }else toast('Сохранено');
    }
    else{await createItem(patch);toast('Создан элемент')}
    closeModalUI();
  }catch(e){toast(e.message)}
  btn.disabled=false;btn.textContent='Сохранить';
}
form.addEventListener('submit',function(e){e.preventDefault();onSave()});
form.type.addEventListener('change',syncType);
form.jira.addEventListener('input',syncJiraNote);
form.jira.addEventListener('change',function(){this.value=String(norm(this.value)).toUpperCase();syncJiraNote()});
// контроль «Ответственные»: чипы + подсказки из OPL-листа и Confluence
(function(){
  var inp=$('#rm-ppl-in');
  if(!inp)return;
  var pop=$('#rm-pplpop');
  inp.addEventListener('input',function(){suggestPpl(this.value)});
  inp.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===','||e.key===';'){
      e.preventDefault();
      addPpl(this.value); this.value=''; hidePplPop();
    }
  });
  inp.addEventListener('blur',function(){setTimeout(hidePplPop,200)});
  pop.addEventListener('mousedown',function(e){
    var b=e.target.closest?e.target.closest('[data-pplu]'):null;
    if(!b)return;
    e.preventDefault();
    var name=b.getAttribute('data-pplu'), user=b.getAttribute('data-pplu-user')||'';
    addPpl(name,user);
    if(user){var c=pplCache();c[norm(name)]=norm(user);savePplCache()}
    inp.value=''; hidePplPop();
    // «клик-хвост» этого жеста глотаем: после перерисовки чипов он мог бы попасть в чужой обработчик
    var swallow=function(ev){ev.stopPropagation();ev.preventDefault()};
    document.addEventListener('click',swallow,{capture:true,once:true});
    setTimeout(function(){document.removeEventListener('click',swallow,{capture:true})},400);
    try{inp.focus()}catch(_){}
  });
  $('#rm-pplchips').addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('[data-pplx]'):null;
    if(!b)return;
    pplDraft.splice(+b.getAttribute('data-pplx'),1);
    renderPplChips();
  });
})();

// ---------- Jira: настройка и синхронизация задачи ----------
var jov=$('#rm-jov');
function openJset(){
  var c=jiraCfg();
  $('#rm-j-base').value=c.base||'';
  $('#rm-j-fs').value=c.fstart||'';
  $('#rm-j-fe').value=c.fend||'';
  jov.hidden=false;
  $('#rm-j-base').focus();
}
function closeJset(){jov.hidden=true}
jov.addEventListener('mousedown',function(e){if(e.target===jov)closeJset()});
$('#rm-jform').addEventListener('submit',function(e){
  e.preventDefault();
  var base=norm($('#rm-j-base').value);
  var fs=norm($('#rm-j-fs').value)||'startdate';
  var fe=norm($('#rm-j-fe').value)||'duedate';
  if(base&&!/^(https?:\/\/|\/)/i.test(base)){toast('Базовый URL должен начинаться с http://, https:// или /');return}
  updateHead(function(h){h.jira={base:base,fstart:fs,fend:fe}}).then(function(){
    state.jira={base:base,fstart:fs,fend:fe};
    closeJset();
    renderGantt();               // в колонке Jira появятся ссылки
    toast('Настройки Jira сохранены');
  }).catch(function(err){toast(err.message)});
});
function jiraBase(){
  var b=norm(jiraCfg().base);
  if(!b)throw new Error('Jira не настроена — кнопка «Jira» в шапке');
  if(!/^(https?:\/\/|\/)/i.test(b))throw new Error('Базовый URL Jira должен начинаться с http(s):// или /');
  return b.replace(/\/+$/,'');
}
async function jiraFetch(method,path,body){
  var r;
  try{
    r=await fetch(jiraBase()+path,{method:method,credentials:'include',
      headers:Object.assign({'X-Atlassian-Token':'no-check'},body?{'Content-Type':'application/json'}:{}),
      body:body?JSON.stringify(body):undefined});
  }catch(err){throw new Error('Jira недоступна ('+((err&&err.message)||'сеть')+') — проверьте базовый URL и CORS')}
  if(!r.ok){
    var msg='';
    try{
      var j=await r.json();
      msg=(j.errorMessages&&j.errorMessages.join('; '))
        ||((j.errors&&Object.keys(j.errors).length)?Object.keys(j.errors).map(function(k){return k+': '+j.errors[k]}).join('; '):'');
    }catch(_){}
    throw new Error('Jira '+r.status+(msg?' — '+msg:''));
  }
  if(r.status===204)return null;
  return r.json();
}
function jiraStatusMap(n){            // статус Jira → наш статус (неточно — оставляем текущий)
  var s=norm(n).toLowerCase(); if(!s)return null;
  if(/(решен|решена|готов|закрыт|заверш|done|closed|complete|resolved)/.test(s))return 'done';
  if(/(блок|block|stop|ожид ответ)/.test(s))return 'blocked';
  if(/(провер|ревью|review|тест|test|wait|ожид)/.test(s))return 'wait';
  if(/(работ|прогресс|progress|выполн|implement|in dev)/.test(s))return 'work';
  if(/(очеред|queue|to do|backlog|отлож|отложен)/.test(s))return 'queue';
  if(/(нов|new|open|создан|created)/.test(s))return 'new';
  return null;
}
async function jiraPull(){           // ⟳ Из Jira: даты, ответственный, статус — в карточку (название и связи не трогаем)
  var key=String(norm(form.jira.value)).toUpperCase();
  if(!key){toast('Укажите ключ задачи Jira');form.jira.focus();return}
  var b=$('#rm-b-jget'); b.disabled=true;
  try{
    var c=jiraCfg();
    var fl=['summary','status','assignee','duedate','startdate',c.fstart,c.fend];
    fl=fl.filter(function(f,i){return f&&fl.indexOf(f)===i});
    var j=await jiraFetch('GET','/rest/api/2/issue/'+encodeURIComponent(key)+'?fields='+encodeURIComponent(fl.join(',')));
    var f=(j&&j.fields)||{};
    var dv=function(v){return /^\d{4}-\d{2}-\d{2}/.test(v||'')?String(v).slice(0,10):''};
    var s=dv(f[c.fstart]!==undefined?f[c.fstart]:'')||dv(f.startdate||'');
    var e2=dv(f[c.fend]!==undefined?f[c.fend]:'')||dv(f.duedate||'');
    var isPt=form.type.value==='point';
    if(isPt){if(e2)s=e2;if(s&&!e2)e2=s}
    else{
      if(s&&!e2)e2=form.end.value||form.start.value;
      if(e2&&!s)s=form.start.value;
      if(!s&&e2&&form.start.value)s=form.start.value;
    }
    if(s&&e2){
      if(dayN(e2)<dayN(s)){var q=s;s=e2;e2=q}
      form.start.value=s; form.end.value=e2;
      syncType();
    }
    if(f.assignee!==undefined){
      if(f.assignee&&f.assignee.displayName){
        pplDraft=[String(f.assignee.displayName)];
        if(f.assignee.name)pplUser[norm(f.assignee.displayName)]=String(f.assignee.name);
        renderPplChips();
      }else{pplDraft=[];renderPplChips()}
    }
    var st=jiraStatusMap(f.status&&f.status.name);
    if(st)form.status.value=st;
    if(j&&j.key)form.jira.value=String(j.key).toUpperCase();
    jiraPulled=stamp();
    syncJiraNote();
    toast('Получено из Jira: '+(j&&j.key||key)
      +(st?' · статус «'+stMap[st]+'»':'')
      +(s?' · '+ruD(s)+(e2&&e2!==s?' – '+ruD(e2):''):' · поля дат не найдены')
      +((f.assignee&&f.assignee.displayName)?' · '+f.assignee.displayName:'')
      +' — проверьте и сохраните');
  }catch(err){toast(err.message)}
  b.disabled=false;
}
async function jiraPush(){           // ⇄ В Jira: название, даты, ответственный, статус (связи и название ведём здесь)
  var key=String(norm(form.jira.value)).toUpperCase();
  if(!key){toast('Укажите ключ задачи Jira');form.jira.focus();return}
  var title=norm(form.title.value);
  if(!title){toast('Укажите название — оно уйдёт в задачу');form.title.focus();return}
  var b=$('#rm-b-jput'); b.disabled=true;
  try{
    var c=jiraCfg();
    var fields={summary:title};
    fields[norm(c.fend)||'duedate']=form.end.value||form.start.value;
    if(norm(c.fstart).toLowerCase()!=='duedate')fields[norm(c.fstart)||'startdate']=form.start.value;
    var first=pplDraft[0]||'';
    var login=first?(pplUser[norm(first)]
      ||((oplPeople.filter(function(u){return norm(u.name)===norm(first)})[0]||{}).user)
      ||pplCache()[norm(first)]||''):'';
    if(first&&login)fields.assignee={name:login};
    await jiraFetch('PUT','/rest/api/2/issue/'+encodeURIComponent(key),{fields:fields});
    var stNote='';
    try{
      var tr=await jiraFetch('GET','/rest/api/2/issue/'+encodeURIComponent(key)+'/transitions');
      var want=form.status.value;
      var cand=((tr&&tr.transitions)||[]).find(function(x){return jiraStatusMap((x.to&&x.to.name)||x.name||'')===want});
      if(cand)await jiraFetch('POST','/rest/api/2/issue/'+encodeURIComponent(key)+'/transitions',{id:cand.id});
      else stNote=' · статус «'+(stMap[form.status.value]||'')+'» не найден среди переходов Jira';
    }catch(e2){stNote=' · статус не переведён: '+e2.message}
    var warn='';
    if(pplDraft.length>1)warn='В Jira назначается первый ответственный: '+first+'. ';
    else if(first&&!login)warn='Логин «'+first+'» неизвестен — ответственный не передан. ';
    toast(warn+'Отправлено в '+key+stNote);
    $('#rm-jnote').textContent='⇄ отправлено в '+key+' в '+stamp().slice(11)+' — название и связи остаются в дорожной карте';
  }catch(err){toast(err.message)}
  b.disabled=false;
}
$('#rm-f-group').addEventListener('change',function(){
  $('#rm-ngroup').hidden=this.value!=='__new';
  if(this.value==='__new')$('#rm-ng-name').focus();
});
// выбор цвета новой группы
(function(){
  var box=$('#rm-ng-colors');
  var html='';
  PALETTE.forEach(function(c,i){html+='<button type="button" class="rm-sw'+(i===0?' on':'')+'" data-color="'+c+'" style="background:'+c+'" aria-label="Цвет '+c+'"></button>'});
  box.insertAdjacentHTML('beforeend',html);
  box.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.rm-sw'):null;
    if(!b)return;
    box.querySelectorAll('.rm-sw').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');
  });
})();
function pickedColor(){
  var b=$('#rm-ng-colors .rm-sw.on');
  return b?b.getAttribute('data-color'):PALETTE[0];
}

// ---------- цвет элемента в карточке ----------
function buildColors(t){
  var box=$('#rm-fcolors');
  var cur=(t&&t.color&&/^#[0-9a-f]{6}$/i.test(String(t.color)))?String(t.color).toLowerCase():'';
  var html='<button type="button" class="rm-sw rm-swauto'+(cur?'':' on')+'" data-color="" title="Наследовать цвет релиза">авто · по релизу</button>';
  PALETTE.forEach(function(c){html+='<button type="button" class="rm-sw'+(cur===c.toLowerCase()?' on':'')+'" data-color="'+c+'" style="background:'+c+'" aria-label="Цвет '+c+'"></button>'});
  box.innerHTML=html;
  var g=norm(t&&t.group), gc='#8993a4';
  if(g){var gr=state.groups.find(function(x){return norm(x.name)===g});if(gr&&gr.color)gc=gr.color}
  $('#rm-f-colnote').textContent=cur?'свой цвет: '+cur:'по релизу'+(g?' — '+gc:'');
}
(function(){
  var box=$('#rm-fcolors');
  box.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.rm-sw'):null;
    if(!b)return;
    box.querySelectorAll('.rm-sw').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');
    var cur=b.getAttribute('data-color');
    $('#rm-f-colnote').textContent=cur?'свой цвет: '+cur:'авто · по релизу';
  });
})();
function pickedItemColor(){var b=$('#rm-fcolors .rm-sw.on');return b?(b.getAttribute('data-color')||''):''}
// вкл/выкл селектора типа связи при установке галочки
$('#rm-deplist').addEventListener('change',function(e){
  if(e.target.tagName!=='INPUT')return;
  var sel=e.target.parentNode?e.target.parentNode.querySelector('select'):null;
  if(sel)sel.disabled=!e.target.checked;
});

// ---------- менеджер релизов ----------
var relov=$('#rm-relov');
function relRow(g,count){
  var col=String(g.color||'').toLowerCase();
  return '<div class="rm-relrow" data-orig="'+esc(norm(g.name))+'">'
    +'<div class="rm-relnamewrap"><input class="rm-relname" maxlength="80" value="'+esc(g.name||'')+'" placeholder="Название релиза">'
    +(count?'<span class="rm-relcnt rm-muted" title="Элементов в релизе">'+count+' шт.</span>':'')+'</div>'
    +'<input type="date" class="rm-relstart" value="'+esc(g.start||'')+'" title="Начало полосы релиза (необязательно)">'
    +'<input type="date" class="rm-relend" value="'+esc(g.end||'')+'" title="Конец полосы релиза (необязательно)">'
    +'<button type="button" class="rm-btn rm-danger rm-reldel" data-act="reldel" title="Убрать релиз (его элементы останутся без релиза)">×</button>'
    +'<div class="rm-relsw">'+PALETTE.map(function(c){return '<button type="button" class="rm-sw mini'+(c.toLowerCase()===col?' on':'')+'" data-color="'+c+'" style="background:'+c+'" aria-label="Цвет '+c+'"></button>'}).join('')+'</div>'
    +'</div>';
}
function nextRelColor(){
  var used={};
  state.groups.forEach(function(g){used[String(g.color||'').toLowerCase()]=1});
  var free=PALETTE.filter(function(c){return !used[c.toLowerCase()]});
  return free.length?free[0]:PALETTE[state.groups.length%PALETTE.length];
}
function openRel(){
  var map={}, counts={};
  state.groups.forEach(function(g){map[norm(g.name)]=Object.assign({},g)});
  state.items.forEach(function(t){
    var n=norm(t.group); if(!n)return;
    counts[n]=(counts[n]||0)+1;
    if(!map[n])map[n]={name:t.group,color:'#8993a4',start:'',end:''};
  });
  var names=Object.keys(map).sort(function(a,b){return a.localeCompare(b,'ru')});
  $('#rm-rellist').innerHTML=names.map(function(n){return relRow(map[n],counts[n]||0)}).join('');
  if(!names.length)addRelRow();
  relov.hidden=false;
  var f=$('#rm-rellist .rm-relname'); if(f)f.focus();
}
function addRelRow(){ $('#rm-rellist').insertAdjacentHTML('beforeend',relRow({name:'',color:nextRelColor(),start:'',end:''},0)) }
function closeRel(){relov.hidden=true}
async function saveReleases(){
  var rrows=[].slice.call($('#rm-rellist').querySelectorAll('.rm-relrow'));
  var rels=[], errs=[];
  rrows.forEach(function(r){
    if(r.classList.contains('rm-cut'))return;
    var name=norm(r.querySelector('.rm-relname').value);
    var sw=r.querySelector('.rm-relsw .rm-sw.on');
    var color=sw?sw.getAttribute('data-color'):nextRelColor();
    var start=r.querySelector('.rm-relstart').value||'';
    var end=r.querySelector('.rm-relend').value||'';
    if(!name){errs.push('У одного из релизов нет названия');return}
    if(start&&end&&dayN(end)<dayN(start)){errs.push('У «'+name+'» конец раньше начала');return}
    rels.push({name:name,color:color,start:start,end:end,orig:r.getAttribute('data-orig')||''});
  });
  var seen={};
  rels.forEach(function(r){var n=norm(r.name);if(seen[n])errs.push('Повторяется название: '+r.name);seen[n]=1});
  if(errs.length){toast(errs[0]);return}
  try{
    // сохраняем и положение метки релиза (lab) — по совпадению имени с прежним
    var clean=rels.map(function(r){
      var old=state.groups.find(function(g){return norm(g.name)===norm(r.orig||r.name)});
      return {name:r.name,color:r.color,start:r.start,end:r.end,lab:(old&&old.lab)?{x:old.lab.x,y:old.lab.y}:null};
    });
    await updateHead(function(h){
      h.groups=clean;
      // чистим порядок строк от id переименованных/удалённых релизов
      if(state.order&&state.order.length){
        var valid={};
        clean.forEach(function(g){valid['rel:'+norm(g.name)]=1});
        state.items.forEach(function(t){valid[t.id]=1});
        h.order=(state.order||[]).filter(function(id){return valid[id]});
        state.order=h.order;
      }
    });
    state.groups=clean.map(function(g){return Object.assign({},g)});
    // переименования и удаления отражаем на элементах
    var ops=[];
    state.items.forEach(function(t){
      var n=norm(t.group); if(!n)return;
      var r=rels.find(function(x){return norm(x.name)===n});
      if(!r)ops.push([t.id,{group:''}]);
      else if(r.orig&&norm(r.orig)!==norm(r.name))ops.push([t.id,{group:r.name}]);
    });
    for(var i=0;i<ops.length;i++){try{await editItem(ops[i][0],ops[i][1])}catch(e){}}
    closeRel();
    renderAll(true);
    toast('Релизы сохранены'+(ops.length?' · обновлено элементов: '+ops.length:''));
  }catch(e){toast(e.message)}
}
(function(){
  var list=$('#rm-rellist');
  list.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.rm-sw'):null;
    if(!b)return;
    var wrap=b.parentNode;
    wrap.querySelectorAll('.rm-sw').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on');
  });
  relov.addEventListener('mousedown',function(e){if(e.target===relov)closeRel()});
})();
// ---------- сортировка и показ групп (гант) ----------
var sortSel=$('#rm-gsort');
if(sortSel){
  if(sortMode==='manual')ensureManualOrder();
  sortSel.value=sortMode;
  sortSel.addEventListener('change',function(){
    sortMode=this.value;
    store('rm-gsort'+(pageId?'-'+pageId:''),sortMode);
    if(sortMode==='manual')ensureManualOrder();
    renderAll(false);
  });
}
function saveGfilter(){store('rm-gfilter'+(pageId?'-'+pageId:''),JSON.stringify(gfilter))}
function renderGfPop(){
  var el=$('#rm-gfpop');
  if(!el)return;
  var names=state.groups.map(function(g){return g.name});
  if(state.items.some(function(t){return !norm(t.group)}))names.push(NOGRP);
  if(!names.length){el.innerHTML='<p class="rm-gfhint rm-muted" style="margin:2px 0">Релизов пока нет — создайте их кнопкой «Релизы».</p>';return}
  el.innerHTML='<div class="rm-gfall"><span class="rm-muted">Показывать:</span>'
    +'<button type="button" class="rm-linkbtn" data-gfa="all">все</button>'
    +'<button type="button" class="rm-linkbtn" data-gfa="none">ни одной</button></div>'
    +names.map(function(n){
      var k=norm(n)||NOGRP;
      var g=state.groups.find(function(x){return norm(x.name)===k});
      return '<label class="rm-gfopt"><input type="checkbox" data-gfn="'+esc(n)+'"'+(gfilter[k]?'':' checked')+'><i style="background:'+((g&&g.color)||'#8993a4')+'"></i><span>'+esc(n)+'</span></label>';
    }).join('')
    +'<p class="rm-gfhint rm-muted">Скрытые группы не показываются в диаграмме Ганта; дорожная карта не меняется.</p>';
}
(function(){
  var pop=$('#rm-gfpop');
  if(!pop)return;
  pop.addEventListener('change',function(e){
    var n=e.target.getAttribute('data-gfn'); if(n==null)return;
    var k=norm(n)||NOGRP;
    if(e.target.checked)delete gfilter[k]; else gfilter[k]=1;
    saveGfilter(); renderGantt();
  });
  pop.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('[data-gfa]'):null; if(!b)return;
    var a=b.getAttribute('data-gfa');
    state.groups.forEach(function(g){var k=norm(g.name);if(a==='all')delete gfilter[k];else gfilter[k]=1});
    if(a==='all')delete gfilter[NOGRP];
    else if(state.items.some(function(t){return !norm(t.group)}))gfilter[NOGRP]=1;
    saveGfilter(); renderGfPop(); renderGantt();
  });
  document.addEventListener('click',function(e){
    if(pop.hidden)return;
    var btn=$('#rm-gfbtn');
    if(!pop.contains(e.target)&&!(btn&&btn.contains(e.target)))pop.hidden=true;
  });
})();
// детализация шкалы: подсветка активной кнопки и клики
function syncScale(){[].forEach.call($$('.rm-sc'),function(b){b.classList.toggle('on',b.getAttribute('data-scale')===scaleMode)})}
root.addEventListener('click',function(e){
  var s=e.target.closest?e.target.closest('[data-scale]'):null;
  if(!s)return;
  scaleMode=s.getAttribute('data-scale');
  store('rm-scale'+(pageId?'-'+pageId:''),scaleMode);
  syncScale();
  withScroll(function(){renderAll(false)});
});

// ---------- обработчики ----------
$('#rm-title').textContent=TITLE;
syncScale();
(function(){
  var mdown=function(src){return function(e){
    var a=pressable(e);
    if(!a)return;
    e.preventDefault();
    startDrag(e,a.id,a.part,src);
  }};
  $('#rm-map').addEventListener('mousedown',mdown('map'));
  $('#rm-gcanvas').addEventListener('mousedown',mdown('gantt'));
  bindTip($('#rm-map'));
  bindTip($('#rm-gcanvas'));
  // строка таблицы ганта: перетаскивание по вертикали — обмен местами двух строк; клик — карточка/«Релизы»
  $('#rm-gleft').addEventListener('mousedown',function(e){
    if(e.button!==0)return;
    if(e.target.closest&&e.target.closest('a'))return;
    var r=e.target.closest?e.target.closest('[data-lrow]'):null;
    if(!r)return;
    e.preventDefault();
    startDrag(e,r.getAttribute('data-lrow'),'row','gantt');
  });
})();
root.addEventListener('click',function(e){
  var b=e.target.closest?e.target.closest('[data-act]'):null;
  if(!b)return;
  var act=b.getAttribute('data-act');
  if(act==='newbar')openCard(null,{type:'bar'});
  else if(act==='newpoint')openCard(null,{type:'point'});
  else if(act==='releases')openRel();
  else if(act==='jset')openJset();
  else if(act==='jclose')closeJset();
  else if(act==='jget')jiraPull();
  else if(act==='jput')jiraPush();
  else if(act==='relclose')closeRel();
  else if(act==='reladd')addRelRow();
  else if(act==='relsave')saveReleases();
  else if(act==='reldel'){
    var row=b.closest?b.closest('.rm-relrow'):null;
    if(row){row.classList.toggle('rm-cut');b.textContent=row.classList.contains('rm-cut')?'↺':'×'}
  }
  else if(act==='gfilter'){
    var pop=$('#rm-gfpop');
    if(pop){
      if(pop.hidden){renderGfPop();pop.hidden=false}
      else pop.hidden=true;
    }
  }
  else if(act==='reload')load().then(function(){renderAll(true);toast('Обновлено')}).catch(function(err){toast(err.message)});
  else if(act==='csv')exportCsv();
  else if(act==='zoomin')zoom(1.45);
  else if(act==='zoomout')zoom(1/1.45);
  else if(act==='fit'){view.fitted=true;renderAll(true)}
  else if(act==='close')closeModalUI();
  else if(act==='del')delBtn(b);
  else if(act==='resetdemo'){
    try{localStorage.removeItem('rm-demo-v1')}catch(_){}
    demo=null;
    load().then(function(){renderAll(true);toast('Локальные данные сброшены')});
  }
});
ov.addEventListener('mousedown',function(e){if(e.target===ov)closeModalUI()});
var rsz=0;
window.addEventListener('resize',function(){
  clearTimeout(rsz);
  rsz=setTimeout(function(){renderAll(view.fitted)},150);
});

// ---------- запуск ----------
load().then(function(){
  renderAll(true);
  if(firstPaint){
    firstPaint=false;
    var gs=$('#rm-gscroll'), tn=todayN();
    if(tn>=view.min&&tn<=view.max)gs.scrollLeft=Math.max(0,xOfG(tn)-140);
  }
}).catch(function(e){
  var b=$('#rm-banner');
  b.textContent=e.message;
  b.hidden=false;
  renderAll(true);
});
}
})();
</script>
