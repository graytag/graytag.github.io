/* Knowledge Base — клиентская навигация. Данные встроены в index.html (kb-data),
   сетевых запросов нет. Все строки из данных экранируются; поля *Html/html/desc
   сформированы компилятором и уже безопасны. */
(function () {
  'use strict';

  var KB;
  try {
    KB = JSON.parse(document.getElementById('kb-data').textContent);
  } catch (e) {
    document.getElementById('main').innerHTML = '<p class="notice">Не удалось прочитать встроенные данные KB.</p>';
    return;
  }

  // Публичная сборка (--public): раздела «Проверка» и предупреждений нет.
  var PUBLIC = !!(KB.meta && KB.meta.public);
  if (PUBLIC) {
    var reportTab = document.querySelector('.tabs a[data-tab="report"]');
    if (reportTab) reportTab.parentNode.removeChild(reportTab);
  }

  var $main = document.getElementById('main');
  var $top = document.getElementById('pane-top');
  var $bottom = document.getElementById('pane-bottom');
  var $q = document.getElementById('q');
  var expanded = Object.create(null);
  var state = { tab: 'blobs', topic: null, blob: null, key: null, source: null, search: '' };
  var lastSidebarKey = '';

  // ---------- утилиты ----------
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function hashFor(p) {
    var parts = [];
    for (var k in p) if (p[k]) parts.push(k + '=' + encodeURIComponent(p[k]));
    return '#' + parts.join('&');
  }
  function parseHash() {
    var h = location.hash.replace(/^#/, '');
    var p = {};
    h.split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = i < 0 ? kv : kv.slice(0, i);
      var v = i < 0 ? '' : kv.slice(i + 1);
      try { p[k] = decodeURIComponent(v); } catch (e) { p[k] = v; }
    });
    return p;
  }
  function topicPath(id) {
    var out = [], seen = {};
    while (id && KB.topics[id] && !seen[id]) { seen[id] = 1; out.unshift(id); id = KB.topics[id].parent; }
    return out;
  }
  function blobLink(id, extra) {
    var b = KB.blobs[id];
    if (!b) return '<span class="ref ref-broken">' + esc(id) + '</span>';
    return '<a href="' + hashFor({ topic: b.topic, blob: id }) + '"' + (extra || '') + '>' + b.titleHtml + '</a>';
  }
  function keyLink(id) {
    var k = KB.keys[id];
    if (!k) return '<span class="ref ref-broken">' + esc(id) + '</span>';
    return '<a class="chip" href="#key=' + esc(id) + '" title="' + esc(k.descText) + '">' + esc(k.label) +
      '<span class="cid">' + esc(id) + '</span></a>';
  }
  function keyInline(id) {
    var k = KB.keys[id];
    if (!k) return esc(id);
    return '<a href="#key=' + esc(id) + '">' + esc(k.label) + '</a> <span class="muted path">' + esc(id) + '</span>';
  }
  function topicLink(id) {
    var t = KB.topics[id];
    return t ? '<a href="#topic=' + esc(id) + '">' + esc(t.label) + '</a>' : esc(id);
  }
  function copyBtn(text) {
    return '<button type="button" class="copy" data-copy="' + esc(text) + '" title="Скопировать">копировать</button>';
  }
  function badge(text, cls, title) {
    return '<span class="badge ' + (cls || '') + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(text) + '</span>';
  }
  var KIND_RU = {
    thesis: 'тезис', hypothesis: 'гипотеза', intuition: 'интуиция', distinction: 'различение',
    definition: 'определение', primitive: 'примитив', method: 'метод', question: 'вопрос'
  };
  var ORIGIN_RU = {
    author_explicit: 'автор: явно', author_inferred: 'автор: выведено', agent_hypothesis: 'гипотеза агента'
  };
  function chevron() {
    return '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  // ---------- сайдбар: дерево топиков ----------
  function renderTree() {
    var root = KB.meta.root;
    var roots = root ? [root] : KB.order.topics.filter(function (id) { return !KB.topics[id].parent; });
    var active = state.topic;
    function node(id, depth) {
      var t = KB.topics[id];
      if (!t || depth > 50) return '';
      var hasKids = t.children.length > 0;
      var open = !!expanded[id];
      var own = t.blobs.length;
      var cnt = own === t.total ? String(own) : own + ' / ' + t.total;
      var html = '<li><div class="tree-row' + (id === active ? ' active' : '') + '">' +
        '<button type="button" class="twisty' + (hasKids ? (open ? ' open' : '') : ' leaf') + '" data-toggle="' + esc(id) +
        '" aria-label="Раскрыть">' + chevron() + '</button>' +
        '<a class="tree-label" href="#topic=' + esc(id) + '" title="' + esc(t.label) + '">' + esc(t.label) + '</a>' +
        '<span class="tree-count" title="собственных / всего с подтопиками">' + cnt + '</span></div>';
      if (hasKids && open) {
        html += '<ul>' + t.children.map(function (c) { return node(c, depth + 1); }).join('') + '</ul>';
      }
      return html + '</li>';
    }
    $top.innerHTML = '<div class="pane-title"><span>Топики</span><span class="count">собств. / всего</span></div>' +
      '<ul class="tree">' + roots.map(function (r) { return node(r, 0); }).join('') + '</ul>';
    var act = $top.querySelector('.tree-row.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }

  function renderTopicBlobList() {
    var t = KB.topics[state.topic];
    var ids = t ? t.blobs : [];
    var html = '<div class="pane-title"><span>' + (t ? esc(t.label) : 'Блобы') + '</span><span class="count">' + ids.length + '</span></div>';
    if (!ids.length) {
      html += '<p class="empty" style="margin:4px">' + (t && t.total ? 'Собственных блобов нет — см. подтопики.' : 'Нет блобов.') + '</p>';
    } else {
      html += '<ul class="item-list">' + ids.map(function (id) {
        var b = KB.blobs[id];
        return '<li><a href="' + hashFor({ topic: state.topic, blob: id }) + '"' + (id === state.blob ? ' class="active"' : '') + '>' +
          '<span class="item-title">' + b.titleHtml + '</span>' +
          '<span class="item-sub">' + esc(b.summary) + '</span>' +
          '<span class="item-meta">' + esc(id) + ' · ' + esc(KIND_RU[b.kind] || b.kind) + '</span></a></li>';
      }).join('') + '</ul>';
    }
    $bottom.innerHTML = html;
    var act = $bottom.querySelector('a.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
  }

  function renderKeyList(filter) {
    var f = norm(filter || '');
    var ids = KB.order.keys.filter(function (id) {
      if (!f) return true;
      var k = KB.keys[id];
      return norm(k.label + ' ' + k.aliases.join(' ') + ' ' + id).indexOf(f) >= 0;
    });
    var html = '<div class="pane-title"><span>Ключи</span><span class="count">' + ids.length + '</span></div>' +
      '<input class="filter" id="key-filter" type="search" placeholder="Фильтр ключей…" value="' + esc(filter || '') + '">';
    var letter = '';
    html += '<ul class="item-list">';
    ids.forEach(function (id) {
      var k = KB.keys[id];
      var l = (k.label || '?').charAt(0).toUpperCase();
      if (l !== letter) { letter = l; html += '<li class="letter">' + esc(l) + '</li>'; }
      var deg = k.out.length + k['in'].length;
      html += '<li><a href="' + hashFor({ tab: state.tab === 'graph' ? 'graph' : '', key: id }) + '"' + (id === state.key ? ' class="active"' : '') + '>' +
        '<span class="item-title">' + esc(k.label) + '</span>' +
        '<span class="item-meta">' + esc(id) + ' · ' + k.blobs.length + ' бл. · ' + deg + ' св.</span></a></li>';
    });
    html += '</ul>';
    $bottom.innerHTML = html;
    var inp = document.getElementById('key-filter');
    inp.addEventListener('input', function () {
      var pos = inp.selectionStart;
      renderKeyList(inp.value);
      var again = document.getElementById('key-filter');
      again.focus();
      try { again.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
    });
    if (!filter) {
      var act = $bottom.querySelector('a.active');
      if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest' });
    }
  }

  var SRC_RU = { main: 'основной', other: 'вне темы', review: 'на проверке', obsolete: 'устаревший', processed: 'обработан',
    pending: 'ожидает', error: 'ошибка' };
  function srcRu(v) { return SRC_RU[v] || v; }
  function srcBadge(v) {
    return badge(srcRu(v), v === 'obsolete' ? 'warn' : (v === 'error' ? 'err' : ''),
      v === 'obsolete' ? 'obsolete: содержание уже покрыто KB' : v);
  }

  function renderSourceList() {
    $top.innerHTML = '';
    var html = '<div class="pane-title"><span>Источники</span><span class="count">' + KB.order.sources.length + '</span></div><ul class="item-list">';
    KB.order.sources.forEach(function (id) {
      var s = KB.sources[id];
      var name = s.original_path.split('/').pop();
      html += '<li><a href="#source=' + esc(id) + '"' + (id === state.source ? ' class="active"' : '') + '>' +
        '<span class="item-title">' + esc(name) + '</span>' +
        '<span class="item-meta">' + esc(id) + ' · ' + esc(srcRu(s.classification)) + ' · ' + s.blobs.length + ' бл.</span></a></li>';
    });
    $bottom.innerHTML = html + '</ul>';
  }

  function renderSidebar() {
    var key = state.tab + '|' + state.topic + '|' + state.blob + '|' + state.key + '|' + state.source;
    if (key === lastSidebarKey) return;
    lastSidebarKey = key;
    if (state.tab === 'blobs' || state.tab === 'search' || state.tab === 'report') {
      renderTree();
      renderTopicBlobList();
    } else if (state.tab === 'index' || state.tab === 'graph') {
      $top.innerHTML = '';
      renderKeyList('');
    } else if (state.tab === 'sources') {
      renderSourceList();
    }
  }

  // ---------- главная панель: блоб ----------
  function crumbs(topicId) {
    return '<div class="crumbs">' + topicPath(topicId).map(function (id) { return topicLink(id); })
      .join('<span class="sep">›</span>') + '</div>';
  }

  function relationCard(rid, perspective) {
    var r = KB.relations[rid];
    if (!r) return '';
    var hyp = r.origin === 'agent_hypothesis';
    var head;
    if (perspective === 'out') {
      head = '<span class="arrow">→</span><span class="rel-type">' + esc(r.type) + '</span><span class="arrow">→</span>' + keyInline(r.to);
    } else if (perspective === 'in') {
      head = keyInline(r.from) + '<span class="arrow">→</span><span class="rel-type">' + esc(r.type) + '</span><span class="arrow">→</span><span class="muted">этот ключ</span>';
    } else {
      head = keyInline(r.from) + '<span class="arrow">→</span><span class="rel-type">' + esc(r.type) + '</span><span class="arrow">→</span>' + keyInline(r.to);
    }
    var ev = r.evidence.length
      ? '<ul class="rel-ev">' + r.evidence.map(function (e) {
          return '<li>' + blobLink(e.blob) + ' <span class="muted">·</span> <span class="path">' + esc(e.source.split('/').pop()) +
            '</span> <span class="muted">·</span> ' + (e.locator ? esc(e.locator) : '<span class="badge warn">локатор не уточнён</span>') + '</li>';
        }).join('') + '</ul>'
      : '<p class="rel-ev empty">Свидетельств нет.</p>';
    return '<div class="rel' + (hyp ? ' hyp' : '') + '">' +
      '<div class="rel-head">' + head + '<span style="flex:1"></span>' +
      badge(ORIGIN_RU[r.origin] || r.origin, hyp ? 'warn' : '', 'origin: ' + r.origin) +
      badge(r.status, r.status === 'reviewed' ? 'topic' : '', 'status') +
      (r.confidence != null ? badge('conf. ' + r.confidence, '') : '') +
      badge(r.id, 'id') + '</div>' +
      '<div class="rel-statement">' + r.statementHtml + '</div>' +
      (r.typeNote ? '<p class="rel-note">Тип связи: ' + esc(r.typeNote) + '</p>' : '') +
      ev +
      (hyp ? '<div class="hyp-note">Гипотеза архивного агента — не авторская позиция.</div>' : '') +
      '</div>';
  }

  function sectionClass(h) {
    if (h === 'Авторская формулировка') return 'section section-quote';
    if (h === 'Комментарий агента') return 'section section-agent';
    return 'section';
  }

  function renderBlob(id) {
    var b = KB.blobs[id];
    if (!b) { renderNotFound('Блоб', id); return; }
    var src = b.source_id ? KB.sources[b.source_id] : null;
    var html = '<article class="article">' + crumbs(b.topic) +
      '<h1 class="title">' + b.titleHtml + '</h1>' +
      '<div class="meta">' + badge(b.id, 'id') + badge(KIND_RU[b.kind] || b.kind, 'kind', 'kind: ' + b.kind) +
      badge(b.status, b.status === 'reviewed' ? 'topic' : '', 'status') +
      '<a class="badge topic" href="#topic=' + esc(b.topic) + '">' + esc(KB.topics[b.topic] ? KB.topics[b.topic].label : b.topic) + '</a></div>';

    if (b.keys.length) {
      html += '<div class="chips" style="margin-bottom:18px">' + b.keys.map(keyLink).join('') + '</div>';
    }

    // происхождение
    html += '<div class="card"><h3>Происхождение</h3><dl class="prov">' +
      '<dt>Исходный файл</dt><dd><span class="path">' + esc(b.source_file) + '</span>' + copyBtn(b.source_file) + '</dd>';
    if (src) {
      html += '<dt>Текущий путь</dt><dd><span class="path">' + esc(src.current_path) + '</span>' + copyBtn(src.current_path) +
        (src.href ? ' <a href="' + esc(src.href) + '" target="_blank" rel="noopener">открыть файл</a>' :
          (src.exists ? '' : ' <span class="badge warn">файл не найден при сборке</span>')) + '</dd>' +
        '<dt>Источник</dt><dd><a href="#source=' + esc(src.id) + '">' + esc(src.id) + '</a> · ' + esc(src.classification) + ' · ' + esc(src.status) + '</dd>';
    }
    html += '<dt>' + (b.sources.length > 1 ? 'Локаторы' : 'Локатор') + '</dt><dd>' + b.sources.map(function (s) {
      var same = s.path === b.source_file;
      return (same ? '' : '<span class="path">' + esc(s.path) + '</span> — ') +
        (s.locator ? esc(s.locator) : '<span class="badge warn">не уточнён</span>');
    }).join('<br>') + '</dd></dl></div>';

    b.sections.forEach(function (s) {
      html += '<section class="' + sectionClass(s.h) + '">' + (s.h ? '<h2>' + esc(s.h) + '</h2>' : '') +
        '<div class="prose">' + s.html + '</div></section>';
    });

    // связанные
    html += '<div class="related">';
    var rels = [];
    var seenRel = {};
    b.keys.forEach(function (k) {
      var key = KB.keys[k];
      if (!key) return;
      key.out.concat(key['in']).forEach(function (rid) {
        var r = KB.relations[rid];
        if (seenRel[rid] || !r) return;
        if (b.keys.indexOf(r.from) >= 0 || r.evidence.some(function (e) { return e.blob === id; })) {
          seenRel[rid] = 1; rels.push(rid);
        }
      });
    });
    if (rels.length) {
      html += '<h2>Отношения ключей этого блоба</h2>' + rels.map(function (rid) { return relationCard(rid, 'both'); }).join('');
    }
    var other = {};
    b.keys.forEach(function (k) {
      (KB.keys[k] ? KB.keys[k].blobs : []).forEach(function (bid) {
        if (bid !== id) (other[bid] = other[bid] || []).push(k);
      });
    });
    var otherIds = Object.keys(other).sort(function (a, c) { return other[c].length - other[a].length || (a < c ? -1 : 1); });
    if (otherIds.length) {
      html += '<h2>Блобы с общими ключами</h2><ul class="blob-links">' + otherIds.slice(0, 30).map(function (bid) {
        return '<li>' + blobLink(bid) + '<span class="sub">общие ключи: ' + other[bid].map(function (k) { return esc(KB.keys[k].label); }).join(', ') + '</span></li>';
      }).join('') + '</ul>';
    }
    if (src) {
      var sib = src.blobs.filter(function (x) { return x !== id; });
      html += '<h2>Другие блобы источника</h2>';
      html += sib.length ? '<ul class="blob-links">' + sib.map(function (bid) { return '<li>' + blobLink(bid) + '</li>'; }).join('') + '</ul>'
        : '<p class="empty">Других блобов из этого документа нет.</p>';
    }
    // пейджер внутри топика
    var tb = KB.topics[b.topic] ? KB.topics[b.topic].blobs : [];
    var i = tb.indexOf(id);
    if (i >= 0 && tb.length > 1) {
      html += '<div class="pager"><span>' + (i > 0 ? '← ' + blobLink(tb[i - 1]) : '') + '</span><span style="text-align:right">' +
        (i < tb.length - 1 ? blobLink(tb[i + 1]) + ' →' : '') + '</span></div>';
    }
    html += '</div></article>';
    $main.innerHTML = html;
  }

  function renderTopic(id) {
    var t = KB.topics[id];
    if (!t) { renderNotFound('Топик', id); return; }
    var html = '<article class="article">' + crumbs(t.parent) +
      '<h1 class="title">' + esc(t.label) + '</h1><div class="meta">' + badge(t.id, 'id') +
      badge(t.blobs.length + ' ' + plural(t.blobs.length, 'блоб', 'блоба', 'блобов'), '') +
      (t.total !== t.blobs.length ? badge('всего с подтопиками: ' + t.total, '') : '') + '</div>' +
      (t.desc ? '<div class="prose lead">' + t.desc + '</div>' : '<p class="empty">Описание не задано.</p>');
    if (t.children.length) {
      html += '<h2>Подтопики</h2><ul class="blob-links">' + t.children.map(function (c) {
        var ct = KB.topics[c];
        return '<li>' + topicLink(c) + ' <span class="muted">· ' + ct.total + '</span>' +
          (ct.desc ? '<span class="sub">' + ct.desc.replace(/<\/?p>/g, '') + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    if (t.blobs.length) {
      html += '<h2>Блобы</h2><ul class="blob-links">' + t.blobs.map(function (bid) {
        return '<li>' + blobLink(bid) + '<span class="sub">' + esc(KB.blobs[bid].summary) + '</span></li>';
      }).join('') + '</ul>';
    }
    $main.innerHTML = html + '</article>';
  }

  // ---------- ключ ----------
  function neighborhoodSvg(id) {
    var k = KB.keys[id];
    var relIds = k.out.concat(k['in']);
    var nbOrder = [];
    var byNb = {};
    relIds.forEach(function (rid) {
      var r = KB.relations[rid];
      var other = r.from === id ? r.to : r.from;
      if (!byNb[other]) { byNb[other] = []; nbOrder.push(other); }
      if (byNb[other].indexOf(rid) < 0) byNb[other].push(rid);
    });
    if (!nbOrder.length) return '';
    var W = 760, H = nbOrder.length > 8 ? 560 : 440, cx = W / 2, cy = H / 2;
    var R = Math.min(W, H) / 2 - 70;
    var pos = {};
    pos[id] = { x: cx, y: cy };
    nbOrder.forEach(function (n, i) {
      var a = -Math.PI / 2 + (2 * Math.PI * i) / nbOrder.length;
      pos[n] = { x: cx + R * Math.cos(a) * 1.25, y: cy + R * Math.sin(a) };
    });
    var r0 = 9;
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Соседи ключа ' + esc(k.label) + '">' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path class="arrowhead" d="M0,0L10,5L0,10z"/></marker>' +
      '<marker id="ahh" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path class="arrowhead hyp" d="M0,0L10,5L0,10z"/></marker></defs>';
    var labels = '';
    nbOrder.forEach(function (n) {
      var list = byNb[n];
      list.forEach(function (rid, j) {
        var r = KB.relations[rid];
        var a = pos[r.from], b = pos[r.to];
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / len, uy = dy / len;
        // смещение для нескольких рёбер между одной парой
        var off = (j - (list.length - 1) / 2) * 34;
        var sign = r.from < r.to ? 1 : -1;
        var px = -uy * off * sign, py = ux * off * sign;
        var sx = a.x + ux * (r0 + 2), sy = a.y + uy * (r0 + 2);
        var ex = b.x - ux * (r0 + 4), ey = b.y - uy * (r0 + 4);
        var mx = (sx + ex) / 2 + px, my = (sy + ey) / 2 + py;
        var cls = r.origin === 'agent_hypothesis' ? 'edge hyp' : (r.origin === 'author_inferred' ? 'edge inferred' : 'edge');
        svg += '<path class="' + cls + '" d="M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' +
          ex.toFixed(1) + ',' + ey.toFixed(1) + '" marker-end="url(#' + (r.origin === 'agent_hypothesis' ? 'ahh' : 'ah') + ')"><title>' +
          esc(r.id + ': ' + r.statement) + '</title></path>';
        var lx = 0.25 * sx + 0.5 * mx + 0.25 * ex, ly = 0.25 * sy + 0.5 * my + 0.25 * ey;
        labels += '<text class="edge-label" x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle">' + esc(r.type) + '</text>';
      });
    });
    svg += labels;
    function trunc(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
    nbOrder.concat([id]).forEach(function (n) {
      var p = pos[n], kk = KB.keys[n];
      var center = n === id;
      var below = p.y >= cy - 1;
      svg += '<a class="node' + (center ? ' center' : '') + '" href="#key=' + esc(n) + '"><title>' + esc(kk.label + ' (' + n + ')') + '</title>' +
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (center ? 11 : r0) + '"/>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (below ? p.y + 26 : p.y - 16).toFixed(1) + '" text-anchor="middle">' + esc(trunc(kk.label, 34)) + '</text></a>';
    });
    svg += '</svg>';
    return '<div class="graph-wrap">' + svg + '<div class="graph-legend">' +
      '<span class="lg"><i></i>автор: явно</span><span class="lg"><i class="inferred"></i>автор: выведено</span>' +
      '<span class="lg"><i class="hyp"></i>гипотеза агента</span><span class="muted">Окрестность 1-hop; щёлкните узел, чтобы перейти.</span></div></div>';
  }

  function renderKey(id) {
    var k = KB.keys[id];
    if (!k) { renderNotFound('Ключ', id); return; }
    var html = '<article class="article"><div class="crumbs"><a href="#tab=index">Индекс ключей</a></div>' +
      '<h1 class="title">' + esc(k.label) + '</h1><div class="meta">' + badge(k.id, 'id') + badge(k.kind, 'kind', 'kind') +
      badge(k.status, '', 'status') + '</div>' +
      (k.desc ? '<div class="prose" style="margin-bottom:16px">' + k.desc + '</div>' : '<p class="empty">Описание не задано.</p>');
    if (k.aliases.length) {
      html += '<p><span class="muted">Алиасы:</span> ' + k.aliases.map(esc).join(', ') + '</p>';
    }
    html += neighborhoodSvg(id);
    html += '<h2>Исходящие отношения <span class="muted">(' + k.out.length + ')</span></h2>' +
      (k.out.length ? k.out.map(function (r) { return relationCard(r, 'out'); }).join('') : '<p class="empty">Нет.</p>');
    html += '<h2>Входящие отношения <span class="muted">(' + k['in'].length + ')</span></h2>' +
      (k['in'].length ? k['in'].map(function (r) { return relationCard(r, 'in'); }).join('') : '<p class="empty">Нет.</p>');
    html += '<h2>Блобы <span class="muted">(' + k.blobs.length + ')</span></h2>' +
      (k.blobs.length ? '<ul class="blob-links">' + k.blobs.map(function (bid) {
        return '<li>' + blobLink(bid) + '<span class="sub">' + esc(KB.blobs[bid].summary) + '</span></li>';
      }).join('') + '</ul>' : '<p class="empty">Ключ не встречается в блобах.</p>');
    $main.innerHTML = html + '</article>';
  }

  function renderIndexOverview() {
    var html = '<article class="article"><h1 class="title">Индекс ключей</h1>' +
      '<p class="lead">Алфавитный список всех ключей-десигнатов. Выберите ключ слева или ниже, чтобы увидеть описание, связанные блобы и входящие/исходящие отношения.</p>';
    var groups = {}, letters = [];
    KB.order.keys.forEach(function (id) {
      var l = (KB.keys[id].label || '?').charAt(0).toUpperCase();
      if (!groups[l]) { groups[l] = []; letters.push(l); }
      groups[l].push(id);
    });
    letters.forEach(function (l) {
      html += '<h2>' + esc(l) + '</h2><div class="chips">' + groups[l].map(keyLink).join('') + '</div>';
    });
    $main.innerHTML = html + '</article>';
  }

  // ---------- граф ----------
  var graphFilter = { type: '', origin: '', q: '' };
  function renderGraph() {
    var types = {}, origins = {};
    KB.order.relations.forEach(function (rid) { var r = KB.relations[rid]; types[r.type] = (types[r.type] || 0) + 1; origins[r.origin] = (origins[r.origin] || 0) + 1; });
    var isolated = KB.order.keys.filter(function (id) { return !KB.keys[id].out.length && !KB.keys[id]['in'].length; });
    var html = '<article class="article" style="max-width:1100px"><h1 class="title">Смысловой граф</h1>' +
      '<p class="lead">Направленный типизированный мультиграф ключей. Каждое отношение показано отдельно, даже если связывает ту же пару ключей. Окрестность любого ключа — на его карточке.</p>' +
      '<div class="stats"><div class="stat"><b>' + KB.order.keys.length + '</b><span>ключей</span></div>' +
      '<div class="stat"><b>' + KB.order.relations.length + '</b><span>отношений</span></div>' +
      '<div class="stat"><b>' + Object.keys(types).length + '</b><span>типов связей</span></div>' +
      '<div class="stat"><b>' + isolated.length + '</b><span>изолированных ключей</span></div></div>' +
      '<div class="toolbar"><select id="gf-type"><option value="">Все типы</option>' + Object.keys(types).sort().map(function (t) {
        return '<option value="' + esc(t) + '"' + (graphFilter.type === t ? ' selected' : '') + '>' + esc(t) + ' (' + types[t] + ')</option>';
      }).join('') + '</select><select id="gf-origin"><option value="">Любое происхождение</option>' + Object.keys(origins).sort().map(function (o) {
        return '<option value="' + esc(o) + '"' + (graphFilter.origin === o ? ' selected' : '') + '>' + esc(ORIGIN_RU[o] || o) + ' (' + origins[o] + ')</option>';
      }).join('') + '</select><input id="gf-q" type="search" placeholder="Фильтр по тексту…" value="' + esc(graphFilter.q) + '"></div>';
    var fq = norm(graphFilter.q);
    var rows = KB.order.relations.filter(function (rid) {
      var r = KB.relations[rid];
      if (graphFilter.type && r.type !== graphFilter.type) return false;
      if (graphFilter.origin && r.origin !== graphFilter.origin) return false;
      if (fq && norm(r.statement + ' ' + KB.keys[r.from].label + ' ' + KB.keys[r.to].label + ' ' + r.id).indexOf(fq) < 0) return false;
      return true;
    });
    html += '<div class="table-scroll"><table class="grid"><thead><tr><th>ID</th><th>От</th><th>Тип</th><th>К</th><th>Формулировка</th><th>Происхождение</th><th>Свид.</th></tr></thead><tbody>' +
      rows.map(function (rid) {
        var r = KB.relations[rid];
        var hyp = r.origin === 'agent_hypothesis';
        return '<tr' + (hyp ? ' class="hyp"' : '') + '><td class="path">' + esc(r.id) + '</td><td>' + keyInline(r.from) + '</td><td><span class="rel-type">' + esc(r.type) +
          '</span></td><td>' + keyInline(r.to) + '</td><td>' + r.statementHtml + '</td><td>' + badge(ORIGIN_RU[r.origin] || r.origin, hyp ? 'warn' : '') +
          ' ' + badge(r.status, '') + '</td><td>' + r.evidence.map(function (e) { return '<a href="' + hashFor({ topic: KB.blobs[e.blob].topic, blob: e.blob }) + '" title="' + esc(e.locator) + '">' + esc(e.blob) + '</a>'; }).join(' ') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    if (!rows.length) html += '<p class="empty">Нет отношений по фильтру.</p>';
    if (isolated.length) {
      html += '<h2>Изолированные ключи</h2><div class="chips">' + isolated.map(keyLink).join('') + '</div>';
    }
    $main.innerHTML = html + '</article>';
    document.getElementById('gf-type').onchange = function (e) { graphFilter.type = e.target.value; renderGraph(); };
    document.getElementById('gf-origin').onchange = function (e) { graphFilter.origin = e.target.value; renderGraph(); };
    var gq = document.getElementById('gf-q');
    gq.oninput = function (e) { graphFilter.q = e.target.value; renderGraph(); var n = document.getElementById('gf-q'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  }

  // ---------- источники ----------
  function renderSourcesOverview() {
    var html = '<article class="article" style="max-width:1100px"><h1 class="title">Источники</h1>' +
      '<p class="lead">Реестр первоисточников. Логическое имя (<code>original_path</code>) не переписывается; текущий физический путь показан отдельно.</p>' +
      '<div class="table-scroll"><table class="grid"><thead><tr><th>ID</th><th>Документ</th><th>Класс</th><th>Статус</th><th>Блобы</th></tr></thead><tbody>';
    KB.order.sources.forEach(function (id) {
      var s = KB.sources[id];
      html += '<tr><td class="path"><a href="#source=' + esc(id) + '">' + esc(id) + '</a></td><td><a href="#source=' + esc(id) + '">' + esc(s.original_path.split('/').pop()) +
        '</a><div class="path muted">' + esc(s.current_path) + '</div></td><td>' + esc(srcRu(s.classification)) + '</td><td>' + srcBadge(s.status) +
        (s.exists ? '' : ' ' + badge('нет файла', 'warn')) + '</td><td>' + s.blobs.length + '</td></tr>';
    });
    $main.innerHTML = html + '</tbody></table></div></article>';
  }

  function renderSource(id) {
    var s = KB.sources[id];
    if (!s) { renderNotFound('Источник', id); return; }
    var html = '<article class="article"><div class="crumbs"><a href="#tab=sources">Источники</a></div>' +
      '<h1 class="title">' + esc(s.original_path.split('/').pop()) + '</h1><div class="meta">' + badge(s.id, 'id') +
      badge(srcRu(s.classification), 'kind', 'classification: ' + s.classification) + srcBadge(s.status) + badge('правила v' + s.rules_version, '') + '</div>' +
      '<div class="card"><h3>Пути</h3><dl class="prov"><dt>Исходное имя</dt><dd><span class="path">' + esc(s.original_path) + '</span>' + copyBtn(s.original_path) + '</dd>' +
      '<dt>Текущий путь</dt><dd><span class="path">' + esc(s.current_path) + '</span>' + copyBtn(s.current_path) +
      (s.href ? ' <a href="' + esc(s.href) + '" target="_blank" rel="noopener">открыть файл</a>' : (s.exists ? '' : ' ' + badge('файл не найден при сборке', 'warn'))) + '</dd>' +
      (s.note ? '<dt>Примечание</dt><dd>' + esc(s.note) + '</dd>' : '') + '</dl></div>';
    html += '<h2>Блобы из документа <span class="muted">(' + s.blobs.length + ')</span></h2>' +
      (s.blobs.length ? '<ul class="blob-links">' + s.blobs.map(function (bid) {
        var b = KB.blobs[bid];
        var loc = b.sources.filter(function (x) { return x.path === s.original_path; }).map(function (x) { return x.locator; }).join('; ');
        return '<li>' + blobLink(bid) + '<span class="sub">' + esc(loc) + ' · ' + esc(b.summary) + '</span></li>';
      }).join('') + '</ul>' : '<p class="empty">Блобов нет' + (s.classification === 'other' ? ' (документ вне основной темы, other).'
        : s.classification === 'obsolete' ? ': содержание документа уже покрыто KB (obsolete), см. примечание выше.' : '.') + '</p>');
    $main.innerHTML = html + '</article>';
  }

  // ---------- отчёт проверки ----------
  function renderReport() {
    var d = KB.diagnostics;
    var byCode = {};
    d.forEach(function (x) { byCode[x.code] = (byCode[x.code] || 0) + 1; });
    var c = KB.meta.counts;
    var html = '<article class="article" style="max-width:1000px"><h1 class="title">Проверка данных</h1>' +
      '<div class="stats">' + [['blobs', 'блобов'], ['topics', 'топиков'], ['keys', 'ключей'], ['relations', 'отношений'], ['sources', 'источников'], ['warnings', 'предупреждений']].map(function (p) {
        return '<div class="stat"><b>' + c[p[0]] + '</b><span>' + p[1] + '</span></div>';
      }).join('') + '</div>' +
      '<p class="lead">Сборка опубликована только потому, что ошибок нет. Предупреждения — кандидаты на обзор архивным агентом или автором; компилятор данные не меняет.</p>' +
      '<div class="toolbar"><select id="rf"><option value="">Все коды (' + d.length + ')</option>' + Object.keys(byCode).sort().map(function (k) {
        return '<option value="' + esc(k) + '">' + esc(k) + ' (' + byCode[k] + ')</option>';
      }).join('') + '</select></div><div id="diag-list"></div>';
    $main.innerHTML = html + '</article>';
    function list(code) {
      var items = d.filter(function (x) { return !code || x.code === code; });
      document.getElementById('diag-list').innerHTML = items.length ? items.map(function (x) {
        var obj = x.object;
        var link = KB.blobs[obj] ? hashFor({ topic: KB.blobs[obj].topic, blob: obj }) : KB.keys[obj] ? '#key=' + obj :
          KB.topics[obj] ? '#topic=' + obj : KB.sources[obj] ? '#source=' + obj : KB.relations[obj] ? '#key=' + KB.relations[obj].from : '';
        return '<div class="diag">' + badge(x.code, x.severity === 'error' ? 'err' : 'warn') + ' ' +
          (obj ? (link ? '<a href="' + esc(link) + '">' + esc(obj) + '</a>' : esc(obj)) + ' — ' : '') + esc(x.message) +
          (x.path ? '<div class="loc">' + esc(x.path) + (x.line ? ':' + x.line : '') + (x.field ? ' · ' + esc(x.field) : '') + '</div>' : '') + '</div>';
      }).join('') : '<p class="empty">Замечаний нет.</p>';
    }
    document.getElementById('rf').onchange = function (e) { list(e.target.value); };
    list('');
  }

  // ---------- поиск ----------
  function highlight(text, terms, max) {
    var t = String(text || '');
    var nt = norm(t);
    var first = -1;
    terms.forEach(function (w) { var i = nt.indexOf(w); if (i >= 0 && (first < 0 || i < first)) first = i; });
    var start = 0;
    if (max && t.length > max) {
      start = Math.max(0, first - 60);
      t = (start > 0 ? '…' : '') + t.slice(start, start + max) + (start + max < String(text).length ? '…' : '');
      nt = norm(t);
    }
    var marks = [];
    terms.forEach(function (w) {
      if (!w) return;
      var i = 0;
      while ((i = nt.indexOf(w, i)) >= 0) { marks.push([i, i + w.length]); i += w.length; }
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      out += esc(t.slice(pos, m[0])) + '<mark>' + esc(t.slice(m[0], m[1])) + '</mark>';
      pos = m[1];
    });
    return out + esc(t.slice(pos));
  }

  function renderSearch(q) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    var res = [];
    if (terms.length) {
      KB.order.blobs.forEach(function (id) {
        var b = KB.blobs[id];
        var title = norm(b.title), body = norm(b.text + ' ' + id);
        if (!terms.every(function (w) { return title.indexOf(w) >= 0 || body.indexOf(w) >= 0; })) return;
        var score = terms.reduce(function (s, w) { return s + (title.indexOf(w) >= 0 ? 5 : 1); }, 0);
        res.push({ type: 'blob', id: id, score: score });
      });
      KB.order.keys.forEach(function (id) {
        var k = KB.keys[id];
        var label = norm(k.label + ' ' + k.aliases.join(' ') + ' ' + id), body = norm(k.descText);
        if (!terms.every(function (w) { return label.indexOf(w) >= 0 || body.indexOf(w) >= 0; })) return;
        var score = terms.reduce(function (s, w) { return s + (label.indexOf(w) >= 0 ? 6 : 1); }, 0);
        res.push({ type: 'key', id: id, score: score });
      });
      KB.order.topics.forEach(function (id) {
        var t = KB.topics[id];
        var label = norm(t.label + ' ' + id);
        if (!terms.every(function (w) { return label.indexOf(w) >= 0; })) return;
        res.push({ type: 'topic', id: id, score: 7 });
      });
    }
    res.sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
    var html = '<article class="article"><h1 class="title">Поиск: «' + esc(q) + '»</h1><p class="muted">Найдено: ' + res.length +
      '. Ищется по названиям и тексту блобов, названиям, алиасам и описаниям ключей, названиям топиков.</p>';
    res.slice(0, 200).forEach(function (r) {
      if (r.type === 'blob') {
        var b = KB.blobs[r.id];
        html += '<div class="result"><div class="rt">' + badge('блоб', 'kind') + '<a href="' + hashFor({ topic: b.topic, blob: r.id }) + '">' + highlight(b.title, terms) + '</a>' +
          '<span class="muted path">' + esc(r.id) + '</span></div><div class="snip">' + highlight(b.text, terms, 220) + '</div></div>';
      } else if (r.type === 'key') {
        var k = KB.keys[r.id];
        html += '<div class="result"><div class="rt"><span class="badge" style="background:var(--key-soft);color:var(--key);border-color:transparent">ключ</span><a href="#key=' + esc(r.id) + '">' +
          highlight(k.label, terms) + '</a><span class="muted path">' + esc(r.id) + '</span></div><div class="snip">' +
          (k.aliases.length ? 'Алиасы: ' + highlight(k.aliases.join(', '), terms) + '. ' : '') + highlight(k.descText, terms, 220) + '</div></div>';
      } else {
        var t = KB.topics[r.id];
        html += '<div class="result"><div class="rt">' + badge('топик', 'topic') + '<a href="#topic=' + esc(r.id) + '">' + highlight(t.label, terms) + '</a></div></div>';
      }
    });
    if (!res.length && terms.length) html += '<p class="empty">Ничего не найдено.</p>';
    $main.innerHTML = html + '</article>';
  }

  function renderNotFound(what, id) {
    $main.innerHTML = '<article class="article"><h1 class="title">' + esc(what) + ' не найден</h1><p>Идентификатор <code>' + esc(id) +
      '</code> отсутствует в этой сборке KB.</p><p><a href="#tab=blobs">На главную</a></p></article>';
  }

  function renderHome() {
    var c = KB.meta.counts;
    var root = KB.topics[KB.meta.root];
    var html = '<article class="article"><h1 class="title">' + esc(root ? root.label : 'Knowledge Base') + '</h1>' +
      (root && root.desc ? '<div class="prose lead">' + root.desc + '</div>' : '') +
      '<div class="stats" style="margin-top:18px">' +
      '<a class="stat" href="#tab=blobs"><b>' + c.blobs + '</b><span>блобов</span></a>' +
      '<a class="stat" href="#topic=' + esc(KB.meta.root) + '"><b>' + c.topics + '</b><span>топиков</span></a>' +
      '<a class="stat" href="#tab=index"><b>' + c.keys + '</b><span>ключей</span></a>' +
      '<a class="stat" href="#tab=graph"><b>' + c.relations + '</b><span>отношений</span></a>' +
      '<a class="stat" href="#tab=sources"><b>' + c.sources + '</b><span>источников</span></a></div>';
    if (root) {
      html += '<h2>Разделы</h2><ul class="blob-links">' + root.children.map(function (ch) {
        var t = KB.topics[ch];
        return '<li>' + topicLink(ch) + ' <span class="muted">· ' + t.total + '</span>' + (t.desc ? '<span class="sub">' + t.desc.replace(/<\/?p>/g, '') + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
    }
    $main.innerHTML = html + '</article>';
  }

  // ---------- маршрутизация ----------
  function route() {
    var p = parseHash();
    state.blob = p.blob && KB.blobs[p.blob] ? p.blob : (p.blob || null);
    state.key = p.key || null;
    state.source = p.source || null;
    state.search = p.search || '';
    if (p.blob) {
      state.tab = 'blobs';
      var b = KB.blobs[p.blob];
      state.topic = p.topic && KB.topics[p.topic] ? p.topic : (b ? b.topic : state.topic);
    } else if (p.topic) {
      state.tab = 'blobs';
      state.topic = p.topic;
    } else if (p.key) {
      state.tab = p.tab === 'graph' ? 'graph' : 'index';
    } else if (p.source) {
      state.tab = 'sources';
    } else if (p.search) {
      state.tab = 'search';
    } else {
      state.tab = p.tab || 'blobs';
    }
    if (PUBLIC && state.tab === 'report') state.tab = 'blobs';
    if (!state.topic) state.topic = KB.meta.root;
    // раскрыть путь к текущему топику (пользователь может потом свернуть ветки)
    topicPath(state.topic).forEach(function (id) { expanded[id] = true; });
    if ($q.value !== state.search && document.activeElement !== $q) $q.value = state.search;

    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      a.classList.toggle('active', a.getAttribute('data-tab') === state.tab);
    });
    renderSidebar();

    if (p.blob) renderBlob(p.blob);
    else if (p.topic) renderTopic(p.topic);
    else if (p.key) renderKey(p.key);
    else if (p.source) renderSource(p.source);
    else if (p.search) renderSearch(p.search);
    else if (state.tab === 'index') renderIndexOverview();
    else if (state.tab === 'graph') renderGraph();
    else if (state.tab === 'sources') renderSourcesOverview();
    else if (state.tab === 'report') renderReport();
    else renderHome();

    var titleEl = $main.querySelector('h1.title');
    document.title = (titleEl ? titleEl.textContent + ' · ' : '') + 'Knowledge Base';
    window.scrollTo(0, 0);
    document.body.classList.remove('nav-open');
  }

  // ---------- события ----------
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-toggle],[data-copy]') : null;
    if (!t) return;
    if (t.hasAttribute('data-toggle')) {
      var id = t.getAttribute('data-toggle');
      expanded[id] = !expanded[id];
      renderTree();
      e.preventDefault();
    } else if (t.hasAttribute('data-copy')) {
      var text = t.getAttribute('data-copy');
      var done = function () { t.textContent = 'скопировано'; t.classList.add('done'); setTimeout(function () { t.textContent = 'копировать'; t.classList.remove('done'); }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    }
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  var searchTimer = null;
  $q.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      var v = $q.value.trim();
      if (v) location.hash = hashFor({ search: v });
      else if (state.tab === 'search') location.hash = '#tab=blobs';
    }, 220);
  });
  document.getElementById('search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $q.value.trim();
    if (v) location.hash = hashFor({ search: v });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault(); $q.focus(); $q.select();
    } else if (e.key === 'Escape') {
      document.body.classList.remove('nav-open');
    }
  });
  var $toggle = document.getElementById('nav-toggle');
  $toggle.addEventListener('click', function () {
    var open = document.body.classList.toggle('nav-open');
    $toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.getElementById('scrim').addEventListener('click', function () { document.body.classList.remove('nav-open'); });

  // переключатель темы: явный выбор хранится в localStorage, иначе — системная тема
  document.getElementById('theme').addEventListener('click', function () {
    var root = document.documentElement;
    var cur = root.getAttribute('data-theme') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('kb-theme', next); } catch (e) { /* ignore */ }
  });

  window.addEventListener('hashchange', route);
  route();
})();
