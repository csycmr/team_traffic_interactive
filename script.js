/* 《또 그 자리였다》 인터랙티브 특집 1버전
 * - 스크롤텔링: 고정 배경(.stage .scene)이 제자리에서 바뀌고, 글 카드(.step)가 아래에서 위로 지나간다.
 * - 데이터: data/elder-road.json (서울 교통안전 라이브 FastAPI 응답 스냅숏)
 * - 화면의 숫자는 HTML에 적지 않고 '—'로 두었다가 자료 파일 값으로 채운다.
 */
(() => {
  'use strict';
  const C = { y: '#F1CC48', k: '#202020', p: '#EEEAE0', r: '#C8463D', t: '#438B85', g: '#A39B8D', road: '#2b2b29', side: '#d9d1bf' };
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  };
  const fmt = n => (typeof n === 'number' ? n.toLocaleString('ko-KR') : n);
  // 자료: data/elder-road.json — 서울 교통안전 라이브(csycmr/team_traffic_live)의 GET /api/feature/elder-road 응답을 고정한 스냅숏
  const DATA_URL = 'data/elder-road.json';

  /* ---------- 진행 막대 ---------- */
  addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.width = (h > 0 ? 100 * scrollY / h : 0) + '%';
  }, { passive: true });

  /* ---------- 인물 실루엣 (발끝 기준) ---------- */
  function elder(parent, x, y, s, fill, { cart = false, cane = true, bag = false } = {}) {
    const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
    el('circle', { cx: 0, cy: -41, r: 5, fill }, g);
    el('path', { d: 'M-5,-35 Q2,-37 5,-30 L6,-14 L-6,-14 Q-8,-26 -5,-35Z', fill }, g);
    el('path', { d: 'M-5,-15 L-7,0 L-3,0 L-1,-12 L1,-12 L3,0 L7,0 L5,-15Z', fill }, g);
    if (cane && !cart) el('path', { d: 'M6,-26 L12,-25 L13,0', stroke: fill, 'stroke-width': 1.6, fill: 'none' }, g);
    if (cart) {
      el('path', { d: 'M6,-24 L16,-22', stroke: fill, 'stroke-width': 1.6 }, g);
      el('rect', { x: 12, y: -21, width: 12, height: 15, rx: 1, fill }, g);
      el('circle', { cx: 14, cy: -2.5, r: 2.4, fill }, g); el('circle', { cx: 22, cy: -2.5, r: 2.4, fill }, g);
    }
    if (bag) {
      el('path', { d: 'M-6,-26 L-10,-16', stroke: fill, 'stroke-width': 1.4 }, g);
      el('rect', { x: -15, y: -17, width: 9, height: 11, rx: 1.5, fill }, g);
    }
    return g;
  }
  function sideCar(parent, x, y, w, h, fill) {
    const g = el('g', {}, parent);
    el('rect', { x, y: y - h, width: w, height: h * .6, rx: 4, fill }, g);
    el('path', { d: `M${x + w * .2},${y - h * .4} L${x + w * .32},${y - h} L${x + w * .72},${y - h} L${x + w * .85},${y - h * .4}Z`, fill }, g);
    el('circle', { cx: x + w * .22, cy: y - 2, r: h * .17, fill }, g); el('circle', { cx: x + w * .78, cy: y - 2, r: h * .17, fill }, g);
    return g;
  }
  function text(parent, x, y, s, size, fill, weight = 700, anchor = 'start') {
    return el('text', { x, y, 'font-size': size, fill, 'font-weight': weight, 'text-anchor': anchor }, parent, s);
  }

  /* ---------- 데이터 ---------- */
  let D = null;
  const series = { years: [] };

  function bindNumbers() {
    const a = D.anchor, sm = D.summary, cr = D.crossing, cs = D.case_2021;
    const sp = Object.fromEntries(D.walking_speeds.map(w => [w.key, w.value]));
    const lastYear = sm.years[sm.years.length - 1];
    const [cy, cm, cd] = cs.date.split('-').map(Number);
    const pct = r => `${r.type}(${r.percent}%)`;
    const T = D.timeline;
    const v = {
      anchorName: a.name, ...latestRecord(a.series), anchorYears: a.years_recorded, anchorYearsTotal: a.years_total,
      anchorNearest: a.nearest_zone_m, anchorNearestName: a.nearest_zone_name, anchorStreak: a.streak,
      anchorStreakFrom: String(lastYear - a.streak + 1), lastYear: String(lastYear), yearsN: sm.years.length, repeatMin: 3,
      hotspots: sm.hotspots, repeat3: sm.repeat3, repeat3OutZone: sm.repeat3_out_zone, streak5: sm.streak5, zones: sm.zones,
      damageYear: String(sm.repeat3_damage.year), casesFrom: String(sm.repeat3_cases.from_year), casesTo: String(sm.repeat3_cases.to_year),
      caseDate: `${cy}년 ${cm}월 ${cd}일`, casePlace: cs.place, caseRoad: cs.road, caseSource: cs.source, caseCircumstance: cs.circumstance,
      caseAge: cs.age, caseVehicle: cs.vehicle,
      speed_general: sp.general, speed_elderly_p15: sp.elderly_p15, speed_aid: sp.aid, speedSource: D.walking_speeds_source,
      distance: cr.distance_m, green: cr.green_s, speedGo: cr.speed_go_value, speedReturn: cr.speed_return_value,
      extend: cr.extend_s, crossingSource: cr.source,
      hotspotsOutZone: D.hotspots.filter(h => !h.overlap).length,
      calcText: `계산: 초속 ${cr.speed_return_value}m × ${cr.green_s}초 = ${(cr.speed_return_value * cr.green_s).toFixed(1)}m · × ${cr.green_s + cr.extend_s}초 = ${(cr.speed_return_value * (cr.green_s + cr.extend_s)).toFixed(1)}m · 산정속도 초속 ${cr.slow_speed}m면 녹색 ${cr.distance_m}m ÷ ${cr.slow_speed} = ${Math.ceil(cr.distance_m / cr.slow_speed)}초 · 보행섬이 있으면 ${cr.island_segment_m}m씩 두 번(각 ${(cr.island_segment_m / cr.speed_return_value).toFixed(1)}초).`,
      crossingShare: D.crossing_share.value,
      topTypes: D.facility_types.slice(0, 2).map(pct).join('·'),
      eventsText: T.events.map(e => `${e.year}년 ${e.label}`).join(', '), eventsSource: T.source,
      timelineSite: T.site, timelineCount: T.selected.filter(Boolean).length,
      planSource: D.plan_2021.source, planConfirmed: `${D.plan_2021.confirmed.join('·')} ${D.plan_2021.confirmed.length}곳`,
      srcDamage: sm.repeat3_cases.source, srcHotspots: D.sources.hotspots, srcTypes: D.sources.facility_types,
    };
    $$('[data-bind]').forEach(n => { if (v[n.dataset.bind] != null) n.textContent = fmt(v[n.dataset.bind]); });
    if ($('#planList')) $('#planList').innerHTML = D.plan_2021.items.map(p => `<li><b>${p.type}</b> ${p.target ? p.target + ' ' : ''}${p.count}곳</li>`).join('');
    const srcs = [...Object.values(D.sources), D.walking_speeds_source, D.crossing.source];
    $('#sourceList').innerHTML = srcs.map(t => `<li>${t}</li>`).join('');
    // 2021년 이후 선정 자료의 사고건수는 최근 3년 합계라 해마다 겹친다. 연도별로 더하지 않고 명단 등재만 쌓는다.
    for (const r of a.series) {
      if (r.year < 2021) continue; // 기사 분석 범위(2021~2025년)
      series.years.push(r);
    }
  }

  // 가장 최근 선정 자료 한 건만 쓴다(최근 3년 집계, 합산하지 않음).
  function latestRecord(rows) {
    const r = [...rows].reverse().find(x => x.accidents != null);
    if (!r) return {};
    return { latestFrom: String(r.year - 2), latestYear: String(r.year), latestAcc: r.accidents, latestDead: r.deaths };
  }

  /* ---------- 카운터 ---------- */
  function setCounter(i) {
    const r = series.years[i]; if (!r) return;
    $('#cYears').textContent = series.years.slice(0, i + 1).filter(x => x.accidents != null).length;
    $('#cStrip').innerHTML = series.years.map((x, j) =>
      `<span class="${j <= i ? (x.accidents != null ? 'on' : 'off') : ''}" style="--chip-color:${['#d98085','#dc6e70','#d35a59','#bf3b3c','#9d2028'][j]}">${x.year}</span>`).join('');
  }

  /* ---------- 카카오 로드뷰 ---------- */
  const rvs = [];
  function rvFail(reason) {
    console.warn('로드뷰:', reason);
    ['rvFallback'].forEach(id => {
      const n = document.getElementById(id); if (!n) return;
      n.hidden = false; const p = $('.rv-reason', n); if (p) p.textContent = `로드뷰를 불러오지 못했습니다 · ${reason}`;
    });
  }
  // 서두 로드뷰 시점: 카카오맵 제기동 고산자로(경동시장사거리 서쪽), 2026년 06월 촬영 파노라마
  // https://map.kakao.com/?map_attribute=ROADVIEW&panoid=1212407736&pan=0.0&tilt=13.0 (urlX=508459, urlY=1132972)
  const RV_VIEW = { panoId: 1212407736, lat: 37.578243, lng: 127.038305, pan: 0, tilt: 13 };
  function initRoadviews() {
    const targets = ['roadview'];
    if (!window.kakao || !kakao.maps || !kakao.maps.load) return rvFail('카카오맵 SDK가 로드되지 않음(키·허용 도메인 확인)');
    let settled = false;
    const timer = setTimeout(() => { if (!settled) rvFail('응답 시간 초과(키·허용 도메인 확인)'); }, 8000);
    try {
      kakao.maps.load(() => {
        const pos = new kakao.maps.LatLng(RV_VIEW.lat, RV_VIEW.lng);
        targets.forEach(id => {
          const rv = new kakao.maps.Roadview(document.getElementById(id));
          rv.setPanoId(RV_VIEW.panoId, pos);
          const item = { rv, ready: false, active: false, pan: RV_VIEW.pan, tilt: RV_VIEW.tilt };
          kakao.maps.event.addListener(rv, 'init', () => { settled = true; clearTimeout(timer); item.ready = true; setView(item); });
          rvs.push(item);
        });
        if (!reduce) requestAnimationFrame(spin);
      });
    } catch (e) { settled = true; clearTimeout(timer); rvFail(e.message); }
  }
  function setView(it) {
    try {
      const vp = kakao.maps.Viewpoint ? new kakao.maps.Viewpoint(it.pan, it.tilt, 0) : { pan: it.pan, tilt: it.tilt, zoom: 0 };
      it.rv.setViewpoint(vp);
    } catch (e) { it.ready = false; }
  }
  function spin() {
    for (const it of rvs) {
      if (!it.ready || !it.active) continue;
      it.pan = (it.pan + 0.05) % 360;
      setView(it);
    }
    requestAnimationFrame(spin);
  }

  /* ---------- 1부 차트 ---------- */
  function drawMatrix(hl) {
    const s = $('#matrixSvg'); s.innerHTML = '';
    const rows = D.hotspots.filter(h => h.streak >= 3).sort((a, b) => a.district.localeCompare(b.district, 'ko') || a.name.localeCompare(b.name, 'ko'));
    const years = D.summary.years;
    const W = 1000, rowH = 29, top = 90, left = 440, cw = 76;
    s.setAttribute('viewBox', `0 0 ${W} ${top + rows.length * rowH + 64}`);
    const defs = el('defs', {}, s);
    const gradient = (id, light, dark) => {
      const g = el('radialGradient', { id, cx: '34%', cy: '25%', r: '76%' }, defs);
      el('stop', { offset: '0%', 'stop-color': light }, g);
      el('stop', { offset: '100%', 'stop-color': dark }, g);
    };
    gradient('clayRed', '#d16b59', '#a33b34');
    const clayPath = (cx, cy, i, j) => {
      const points = [];
      for (let k = 0; k < 18; k++) {
        const angle = 2 * Math.PI * k / 18;
        const wobble = 1 + .09 * Math.sin(k * 2.7 + i * 1.9 + j * 3.1)
          + .05 * Math.cos(k * 4.2 + i * 2.3 - j);
        points.push(`${(cx + Math.cos(angle) * 13 * wobble).toFixed(1)},${(cy + Math.sin(angle) * 11.5 * wobble).toFixed(1)}`);
      }
      return `M${points.join(' L')} Z`;
    };
    text(s, 20, 34, '2021~2025년 고령 보행사고 다발지역 선정 현황', 22, C.k, 900);
    years.map(String).forEach((y, j) => text(s, left + j * cw, top - 19, y, 15, C.g, 700, 'middle'));
    rows.forEach((h, i) => {
      const dim = hl === 5 && h.streak < years.length;
      const g = el('g', { opacity: dim ? .25 : 1, style: 'transition:opacity .5s' }, s);
      const cy = top + i * rowH + 10;
      if (h.overlap) el('rect', { x: 12, y: cy - 12, width: 920, height: rowH - 2, rx: 5, fill: '#f1cc48', opacity: .52 }, g);
      const label = text(g, 20, cy + 5, '', 15, C.k, 400);
      el('tspan', { 'font-weight': hl === 5 && h.streak === years.length ? 900 : 400 }, label, h.district);
      el('tspan', { 'font-weight': 400 }, label, ` ${h.name}`);
      let selectedCount = 0;
      h.selected.forEach((selected, j) => {
        const cx = left + j * cw;
        const path = clayPath(cx, cy, i, j);
        if (selected) {
          // 선정된 해: 테라코타 점토 원반 사진. 칸마다 조금씩 돌려 같은 조각이 반복돼 보이지 않게 한다.
          // 첫 단계(hl 0)에서는 연도 열마다 위에서 아래로 하나씩 빠르게 나타난다.
          const r = 14, rot = ((i * 47 + j * 83) % 360);
          const cell = el('g', hl === 0 ? { class: 'clay-pop', style: `animation-delay:${(j * .32 + i * .035).toFixed(3)}s;transform-origin:${cx}px ${cy}px` } : {}, g);
          el('ellipse', { cx: cx + 1.5, cy: cy + 3, rx: 13, ry: 11.5, fill: '#5a4a3e', opacity: .28 }, cell);
          selectedCount += 1;
          const clayImage = selectedCount <= 2 ? 'clay_pink' : selectedCount <= 4 ? 'clay_scarlet' : 'clay_deep';
          el('image', { href: `img/${clayImage}.png`, x: cx - r, y: cy - r, width: r * 2, height: r * 2, transform: `rotate(${rot} ${cx} ${cy})` }, cell);
          return;
        }
        // 미선정 해: 그림자·광택 없이 낮은 대비의 평면 점토 자국으로 남긴다.
        el('path', { d: path, fill: '#e2dfd5', opacity: .68, stroke: '#c9c5b9', 'stroke-width': .45, 'stroke-opacity': .42 }, g);
        for (let n = 0; n < 6; n++) {
          const angle = n * 2.4 + i + j * 1.7;
          el('circle', { cx: cx + Math.cos(angle) * 7, cy: cy + Math.sin(angle) * 6, r: .5, fill: '#b7b2a7', opacity: .18 }, g);
        }
      });
      text(g, left + years.length * cw - 12, cy + 5, h.overlap ? '보호구역 안' : '보호구역 밖', 13, h.overlap ? C.t : C.k, 700);
    });
    const legendY = top + rows.length * rowH + 32;
    [['clay_pink', '선정 1~2회', 32], ['clay_scarlet', '선정 3~4회', 250], ['clay_deep', '선정 5회', 485]].forEach(([img, label, x]) => {
      el('image', { href: `img/${img}.png`, x, y: legendY - 15, width: 24, height: 24 }, s);
      text(s, x + 34, legendY + 3, label, 15, C.k, 700);
    });
  }
  function drawUnits(animate = false) {
    const s = $('#unitsSvg'); s.innerHTML = '';
    s.setAttribute('viewBox', '0 0 1000 520');
    const hs = [...D.hotspots].sort((a, b) => b.streak - a.streak);
    text(s, 40, 50, `2025년 다발지역 ${D.summary.hotspots}곳 중`, 34, C.k, 900);
    // 점토 원반 한 톤(빨강)의 진하기로 구분: 5년 연속 진한 빨강, 3년 이상 다홍, 나머지 분홍
    const disc = (cx, cy, r, img, rot, parent = s) => {
      el('ellipse', { cx: cx + 1.5, cy: cy + 3, rx: r * .92, ry: r * .82, fill: '#5a4a3e', opacity: .25 }, parent);
      el('image', { href: `img/${img}.png`, x: cx - r, y: cy - r, width: r * 2, height: r * 2, transform: `rotate(${rot} ${cx} ${cy})` }, parent);
    };
    hs.forEach((h, i) => {
      const cx = 60 + (i % 12) * 46, cy = 120 + Math.floor(i / 12) * 46;
      const img = h.streak === D.summary.years.length ? 'clay_deep' : h.streak >= 3 ? 'clay_scarlet' : 'clay_pink';
      // 오른쪽 아래(마지막 점)부터 왼쪽 위(첫 점)까지 차례로 빠르게 나타난다
      const cell = animate ? el('g', { class: 'clay-pop', style: `animation-delay:${((hs.length - 1 - i) * .028).toFixed(3)}s;transform-origin:${cx}px ${cy}px` }, s) : s;
      disc(cx, cy, 18, img, (i * 53) % 360, cell);
    });
    [['clay_deep', `${D.summary.years.length}년 연속 선정 ${D.summary.streak5}곳`], ['clay_scarlet', `3년 이상 선정 ${D.summary.repeat3}곳`]].forEach(([img, l], k) => {
      disc(652, 131 + k * 44, 13, img, k * 70);
      text(s, 678, 138 + k * 44, l, 20, C.k, 700);
    });
  }
  function drawKpi(animate = false) {
    const r = D.summary.repeat3_cases;
    const z = animate ? ' class="kpi-zoom"' : '';
    $('#kpi').innerHTML = `<div><span class="kpi-label">고령 포함 사고</span><b${z} style="color:${C.k}">${fmt(r.elderly_accidents)}</b><span>건</span></div><div><span class="kpi-label">사망·중상</span><b${z} style="color:${C.r}">${fmt(r.fatal_serious_accidents)}</b><span>건</span></div>`;
  }
  function drawTimeline(animate = false) {
    const s = $('#timelineSvg'); s.innerHTML = '';
    // 애니메이션: 연도 순서대로 선정 점 → 사고 막대 → 행정 대응이 차례로 나타난다
    const yd = y => (y - 2019) * .22;
    const pop = (cx, cy, delay) => animate ? { class: 'clay-pop', style: `animation-delay:${delay.toFixed(2)}s;transform-origin:${cx}px ${cy}px` } : {};
    const fade = delay => animate ? { class: 'fade-in', style: `animation-delay:${delay.toFixed(2)}s` } : {};
    s.setAttribute('viewBox', '0 0 1000 580');
    const T = D.timeline, ys = D.summary.years, A = T.accidents;
    const y0 = Math.min(ys[0], ...T.events.map(e => e.year)), y1 = Math.max(ys[ys.length - 1], ...T.events.map(e => e.year));
    const x = y => 320 + (y - y0) / Math.max(1, y1 - y0) * 600;
    text(s, 40, 46, '청량리 일대 · 사고 기록과 행정 대응', 24, C.k, 900);
    // 축 이름은 가로선 왼쪽에 둔다
    el('line', { x1: 290, y1: 130, x2: 950, y2: 130, stroke: C.r, 'stroke-width': 4 }, s);
    text(s, 272, 135, `${T.site} 부근 다발지역 선정`, 15, C.r, 700, 'end');
    T.selected.forEach((v, j) => { if (v) el('circle', Object.assign({ cx: x(ys[j]), cy: 130, r: 12, fill: C.r }, pop(x(ys[j]), 130, yd(ys[j]))), s); });
    for (let y = y0; y <= y1; y++) text(s, x(y), 190, String(y), 16, C.g, 700, 'middle');
    // 사고 수: 기사 최종본의 청량리전통시장 다발지역 2022~2025년 합계(연도별 값 없음)
    const base = 330;
    el('line', { x1: 290, y1: base, x2: 950, y2: base, stroke: C.k, 'stroke-width': 1.5, opacity: .5 }, s);
    text(s, 272, base - 12, '청량리전통시장 다발지역', 15, C.k, 700, 'end');
    text(s, 272, base + 8, '고령 포함 보행사고', 15, C.k, 700, 'end');
    const bx0 = x(A.from) - 18, bx1 = x(A.to) + 18;
    const bg = el('g', animate ? { class: 'bar-grow', style: 'animation-delay:.6s' } : {}, s);
    el('rect', { x: bx0, y: base - 70, width: bx1 - bx0, height: 70, fill: C.k, opacity: .82 }, bg);
    text(el('g', fade(1.3), s), (bx0 + bx1) / 2, base - 28, `${A.from}~${A.to}년 ${A.total}건 · 사망·중상 ${A.fatal_serious}건`, 15, '#fff', 900, 'middle');
    if (A.from > y0) text(s, (x(y0) + x(A.from - 1)) / 2, base - 10, '자료 없음', 14, C.g, 500, 'middle');
    // 행정 대응
    el('line', { x1: 290, y1: 420, x2: 950, y2: 420, stroke: C.t, 'stroke-width': 4 }, s);
    text(s, 272, 425, '행정 대응', 15, C.t, 700, 'end');
    T.events.forEach((e, k) => {
      el('rect', Object.assign({ x: x(e.year) - 10, y: 410, width: 20, height: 20, fill: C.t }, pop(x(e.year), 420, 1.6 + yd(e.year))), s);
      text(el('g', fade(1.75 + yd(e.year)), s), x(e.year), 466 + (k % 2) * 28, e.label, 14, C.k, 700, 'middle');
    });
  }

  /* ---------- 2부 차트 ---------- */
  function drawSignal() {
    const s = $('#signalSvg'); s.innerHTML = ''; s.setAttribute('viewBox', '0 0 1000 480');
    text(s, 40, 50, '보행신호는 어떻게 정해지나', 26, C.k, 900);
    el('rect', { x: 60, y: 120, width: 300, height: 70, fill: '#4caf50' }, s); text(s, 210, 164, '녹색 고정', 22, '#fff', 900, 'middle');
    el('rect', { x: 360, y: 120, width: 560, height: 70, fill: '#4caf50', opacity: .45 }, s); text(s, 640, 164, '녹색 점멸 = 횡단거리 ÷ 산정 보행속도', 22, C.k, 900, 'middle');
    text(s, 60, 260, '산정 속도로 걷는 사람', 18, C.k, 700); el('rect', { x: 360, y: 240, width: 560, height: 26, fill: C.k }, s);
    text(s, 60, 330, '더 느린 걸음', 18, C.r, 900); el('rect', { x: 360, y: 310, width: 560, height: 26, fill: C.r, opacity: .9 }, s);
    el('rect', { x: 920, y: 310, width: 70, height: 26, fill: C.r, opacity: .35 }, s); text(s, 980, 370, '시간이 모자란다', 18, C.r, 900, 'end');
    text(s, 60, 440, '* 실제 산정 속도와 녹색 고정 시간은 지침 원문·현장 운영값으로 교체', 14, C.g, 500);
  }
  // 클레이 인형 느낌의 걷는 사람 아이콘(오른쪽을 향해 걷는 옆모습). kind: aid | slow | elder | adult
  function clayWalker(parent, x, baseY, kind, sc = 1, phase = null) {
    const P = {
      aid:   { stride: 10, lean: 12, hair: 'clayHairGrey', jacket: 'clayJacket', curly: true },
      slow:  { stride: 15, lean: 7,  hair: 'clayHairGrey', jacket: 'clayJacket', curly: true },
      elder: { stride: 22, lean: 3,  hair: 'clayHairGrey', jacket: 'clayJacketBrown', curly: true },
      adult: { stride: 30, lean: 0,  hair: 'clayHairDark', jacket: 'clayJacketNavy', curly: false }
    }[kind];
    // phase가 주어지면 다리·팔을 그 위상에 맞춰 흔든다(인터랙션용 걷기 동작)
    const st = phase == null ? P.stride : P.stride * Math.sin(phase);
    const bob = phase == null ? 0 : Math.abs(Math.sin(phase)) * 2.2;
    const g = el('g', { transform: `translate(${x},${baseY - bob * sc}) scale(${sc})`, filter: 'url(#clayTex)' }, parent);
    el('ellipse', { cx: 4, cy: 2, rx: kind === 'aid' ? 40 : 26, ry: 4.5, fill: '#5a4a3e', opacity: .22 }, g);
    const leg = (ang, back) => {
      const lg = el('g', { transform: `rotate(${ang} 0 -44)` }, g);
      el('rect', { x: -7, y: -46, width: 14, height: 42, rx: 7, fill: 'url(#clayPants)', opacity: back ? .85 : 1 }, lg);
      el('ellipse', { cx: 4, cy: -3, rx: 11, ry: 6, fill: 'url(#clayShoe)' }, lg);
    };
    leg(-st, true); leg(st, false);
    const body = el('g', { transform: `rotate(${P.lean} 0 -44)` }, g);
    const arm = (ang, back) => {
      const ag = el('g', { transform: `rotate(${ang} 0 -76)` }, body);
      el('rect', { x: -5.5, y: -79, width: 11, height: 34, rx: 5.5, fill: `url(#${P.jacket})`, opacity: back ? .8 : 1 }, ag);
      el('circle', { cx: 0, cy: -44, r: 5.5, fill: 'url(#claySkin)' }, ag);
    };
    if (kind === 'aid') arm(-48, true); else arm(st * 1.1, true);
    el('rect', { x: -16, y: -84, width: 32, height: 46, rx: 14, fill: `url(#${P.jacket})` }, body);
    el('path', { d: 'M-6,-83 L2,-72 L9,-83', fill: 'none', stroke: '#00000030', 'stroke-width': 2, 'stroke-linecap': 'round' }, body);
    el('rect', { x: -5, y: -91, width: 10, height: 9, rx: 4, fill: 'url(#claySkin)' }, body);
    el('circle', { cx: 2, cy: -103, r: 14, fill: 'url(#claySkin)' }, body);
    el('circle', { cx: 15, cy: -101, r: 3, fill: '#d99a78' }, body);
    el('circle', { cx: -2, cy: -101, r: 3.2, fill: '#d99a78' }, body);
    el('circle', { cx: 9, cy: -105, r: 1.4, fill: '#2a2320' }, body);
    if (P.curly) {
      [[-10, -110, 6], [-4, -116, 6.5], [4, -117, 6], [11, -113, 5], [-13, -102, 5.5], [-9, -96, 4.5], [-1, -111, 5]].forEach(([cx, cy, r]) =>
        el('circle', { cx, cy, r, fill: `url(#${P.hair})` }, body));
    } else {
      el('path', { d: 'M-13,-100 Q-14,-119 2,-119 Q15,-119 16,-108 Q6,-112 -3,-108 L-7,-96 Z', fill: `url(#${P.hair})` }, body);
    }
    if (kind === 'aid') arm(-52, false); else arm(-st * 1.1, false);
    if (kind === 'aid') {
      // 보행보조기(롤레이터): 손잡이에서 앞바퀴까지
      const f = el('g', {}, g);
      el('path', { d: 'M24,-56 L32,-56 M28,-56 L24,-6 M28,-56 L44,-6', stroke: '#7d8ea3', 'stroke-width': 4.5, 'stroke-linecap': 'round', fill: 'none' }, f);
      el('rect', { x: 22, y: -60, width: 13, height: 6, rx: 3, fill: '#3b3f46' }, f);
      el('circle', { cx: 24, cy: -4, r: 5, fill: '#3b3f46' }, f);
      el('circle', { cx: 44, cy: -4, r: 5, fill: '#3b3f46' }, f);
    }
    return g;
  }
  // 클레이 장바구니 캐리어: 걷는 사람 뒤(왼쪽)에서 끌려 온다. 좌표는 clayWalker와 같은 단위(발 위치 기준)
  function clayCart(parent, x, baseY, sc = 1, phase = 0) {
    const g = el('g', { transform: `translate(${x},${baseY}) scale(${sc})`, filter: 'url(#clayTex)' }, parent);
    el('ellipse', { cx: -44, cy: 2, rx: 22, ry: 4, fill: '#5a4a3e', opacity: .22 }, g);
    // 바퀴(-46,-7)에서 뒤쪽 손(-9,-47)까지 기울어진 손잡이
    const ang = Math.atan2(37, 40) * 180 / Math.PI + Math.sin(phase) * 2;
    const b = el('g', { transform: `translate(-46,-7) rotate(${ang.toFixed(1)})` }, g);
    el('rect', { x: -21, y: -42, width: 28, height: 36, rx: 9, fill: 'url(#clayCartBag)' }, b);
    el('rect', { x: -18, y: -40, width: 22, height: 6, rx: 3, fill: '#fff', opacity: .2 }, b);
    el('line', { x1: -20, x2: 6, y1: -28, y2: -28, stroke: '#7a2616', 'stroke-width': 1.4, opacity: .45 }, b);
    el('line', { x1: -20, x2: 6, y1: -18, y2: -18, stroke: '#7a2616', 'stroke-width': 1.4, opacity: .45 }, b);
    el('line', { x1: 0, y1: 0, x2: 0, y2: -55, stroke: '#8f9aa6', 'stroke-width': 3, 'stroke-linecap': 'round' }, b);
    el('rect', { x: -4, y: -58, width: 8, height: 4, rx: 2, fill: '#3b3f46' }, b);
    el('circle', { cx: 0, cy: 0, r: 7, fill: 'url(#clayShoe)' }, b);
    el('circle', { cx: 0, cy: 0, r: 2.4, fill: '#9a9a9a' }, b);
  }
  function clayDefs(svg) {
    const defs = el('defs', {}, svg);
    const grad = (id, light, dark) => {
      const g = el('radialGradient', { id, cx: '35%', cy: '28%', r: '80%' }, defs);
      el('stop', { offset: '0%', 'stop-color': light }, g); el('stop', { offset: '100%', 'stop-color': dark }, g);
    };
    grad('claySkin', '#f6d2b4', '#d9a07e'); grad('clayHairGrey', '#f1eee8', '#a8a49d'); grad('clayHairDark', '#7a5640', '#3c281d');
    grad('clayJacket', '#5b5c60', '#2c2d31'); grad('clayJacketBrown', '#8a6a52', '#54402f'); grad('clayJacketNavy', '#4d6488', '#263752');
    grad('clayPants', '#4a4b52', '#24252a'); grad('clayShoe', '#4a4a4a', '#1f1f1f'); grad('clayCartBag', '#e0674a', '#9c3524');
    // 손자국 같은 미세한 질감과 살짝 울퉁불퉁한 외곽선
    const f = el('filter', { id: 'clayTex', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: 2, seed: 3, result: 'n' }, f);
    el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 1.6, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, f);
    el('feColorMatrix', { in: 'n', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0', result: 'grain' }, f);
    el('feComposite', { in: 'grain', in2: 'd', operator: 'in', result: 'g2' }, f);
    const m = el('feMerge', {}, f); el('feMergeNode', { in: 'd' }, m); el('feMergeNode', { in: 'g2' }, m);
  }
  function drawSpeed() {
    const s = $('#speedSvg'); s.innerHTML = ''; s.setAttribute('viewBox', '0 0 1000 510');
    clayDefs(s);
    const vals = D.walking_speeds.map(w => w.value);
    const lo = Math.floor((Math.min(...vals) - .15) * 10) / 10, hi = Math.ceil((Math.max(...vals) + .15) * 10) / 10;
    const x = v => 80 + (v - lo) / (hi - lo) * 840;
    const AX = 380;
    text(s, 40, 50, '보행속도 (m/s)', 26, C.k, 900);
    el('line', { x1: 80, y1: AX, x2: 920, y2: AX, stroke: C.k, 'stroke-width': 2 }, s);
    for (let v = lo; v <= hi + 1e-9; v += .2) { el('line', { x1: x(v), y1: AX - 8, x2: x(v), y2: AX + 8, stroke: C.k }, s); text(s, x(v), AX + 34, v.toFixed(1), 15, C.g, 700, 'middle'); }
    const figures = {
      aid: ['grandmother_walker', 1132 / 1390],
      elderly_p15: ['grandfather', 874 / 1800],
      elderly: ['grandmother', 1132 / 1390],
      general: ['adult', 1087 / 1446]
    };
    const sorted = [...D.walking_speeds].sort((a, b) => b.value - a.value);
    sorted.forEach((w, i) => {
      const slow = w.value < 1, ly = i % 2 ? 268 : 238;
      const an = i === sorted.length - 1 ? 'end' : i === sorted.length - 2 ? 'start' : 'middle';
      const c = slow ? C.r : C.k;
      const cx = x(w.value);
      const [figure, ratio] = figures[w.key];
      const height = 120, width = height * ratio;
      el('image', {
        href: `img/characters/${figure}.webp`,
        x: cx - width / 2, y: 202 - height, width, height,
        preserveAspectRatio: 'xMidYMax meet'
      }, s);
      el('line', { x1: cx, y1: ly + 12, x2: cx, y2: AX - 12, stroke: c, 'stroke-dasharray': '4 4' }, s);
      el('circle', { cx, cy: AX, r: 13, fill: c }, s);
      text(s, cx, ly, `${w.label} ${w.value}`, 19, c, 900, an);
    });
  }
  // 2장: 359개의 현시를 동대문구 윤곽 안에 고르게 배치한 도식이다.
  // 점의 좌표·점등 순서는 실제 교차로/현시 위치와 무관하다.
  const PHASE_ORDER = (() => {
    const a = [...Array(359).keys()]; let r = 7;
    for (let i = a.length - 1; i > 0; i--) {
      r = (r * 9301 + 49297) % 233280;
      const j = Math.floor(r / 233280 * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  })();
  let phaseShown = 0;
  function phasePositions() {
    const ring = D.phaseBoundary || D.districts.find(g => g.name === '동대문구').ring;
    const xs = ring.map(p => p[0]), ys = ring.map(p => p[1]);
    const minLng = Math.min(...xs), maxLng = Math.max(...xs);
    const minLat = Math.min(...ys), maxLat = Math.max(...ys);
    const k = Math.cos(37.58 * Math.PI / 180);
    const scale = Math.min(650 / ((maxLng - minLng) * k), 420 / (maxLat - minLat));
    const poly = ring.map(([lng, lat]) => [100 + (lng - minLng) * k * scale, 105 + (maxLat - lat) * scale]);
    const inside = (x, y) => poly.reduce((hit, [x1, y1], i) => {
      const [x2, y2] = poly[(i + 1) % poly.length];
      return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !hit : hit;
    }, false);
    let candidates = [];
    for (let gap = 15; gap >= 10; gap -= .5) {
      candidates = [];
      for (let y = 105; y <= 525; y += gap) {
        for (let x = 100; x <= 750; x += gap) {
          if (inside(x, y)) candidates.push([x, y]);
        }
      }
      if (candidates.length >= 359) break;
    }
    if (candidates.length < 359) throw new Error('동대문구 윤곽 안의 현시 점이 부족합니다.');
    return Array.from({ length: 359 }, (_, i) => candidates[Math.floor((i + .5) * candidates.length / 359)]);
  }
  function drawPhases(n) {
    const s = $('#phaseSvg'); s.innerHTML = ''; s.setAttribute('viewBox', '0 0 1000 640');
    text(s, 40, 48, '동대문구 횡단 현시 359건', 26, C.k, 900);
    text(s, 40, 77, '동대문경찰서 관할 교차로 205곳 신호운영표', 15, C.g, 700);
    const positions = phasePositions();
    const active = new Map(PHASE_ORDER.slice(0, n).map((index, order) => [index, order]));
    positions.forEach(([cx, cy], i) => {
      const order = active.get(i);
      if (order == null) {
        el('circle', { cx, cy, r: 5.7, fill: '#d6cfc2', stroke: '#bdb3a4', 'stroke-width': .45 }, s);
        return;
      }
      const firstTen = order < 10;
      const fresh = order >= phaseShown;
      const g = el('g', fresh ? { class: 'clay-pop', style: `animation-delay:${(order - phaseShown) * .03}s;transform-origin:${cx}px ${cy}px` } : {}, s);
      el('image', { href: firstTen ? 'img/clay_deep.png' : 'img/clay_scarlet.png', x: cx - 7, y: cy - 7, width: 14, height: 14, transform: `rotate(${(i * 53) % 360} ${cx} ${cy})` }, g);
    });
    phaseShown = n;
    el('image', { href: 'img/clay_deep.png', x: 42, y: 552, width: 20, height: 20 }, s);
    text(s, 72, 568, `하위 15% 속도(0.88m/s) ${Math.min(n, 10)}건`, 16, C.k, 700);
    el('image', { href: 'img/clay_scarlet.png', x: 380, y: 552, width: 20, height: 20 }, s);
    text(s, 410, 568, `보행보조기 속도(0.78m/s) 추가 ${Math.max(0, n - 10)}건`, 16, C.k, 700);
    text(s, 42, 600, '점 배열은 동대문구 모양을 본뜬 도식이며 각 현시의 실제 위치가 아닙니다.', 14, C.g, 700);
  }
  function drawSignalMap(data) {
    const s = $('#signalMapSvg');
    s.innerHTML = '';
    s.setAttribute('viewBox', '0 0 1000 650');
    const ring = data.boundary;
    const lngs = ring.map(p => p[0]), lats = ring.map(p => p[1]);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const k = Math.cos(37.58 * Math.PI / 180);
    const scale = Math.min(690 / ((maxLng - minLng) * k), 470 / (maxLat - minLat));
    const xy = (lng, lat) => [72 + (lng - minLng) * k * scale, 102 + (maxLat - lat) * scale];
    const d = 'M' + ring.map(p => xy(...p).map(n => n.toFixed(1)).join(',')).join('L') + 'Z';
    const defs = el('defs', {}, s);
    const sh = el('filter', { id: 'signalMapShadow', x: '-10%', y: '-10%', width: '120%', height: '125%' }, defs);
    el('feDropShadow', { dx: 2, dy: 5, stdDeviation: 5, 'flood-color': '#534739', 'flood-opacity': .2 }, sh);
    text(s, 35, 48, '동대문구 · 신호운영표 교차로 위치', 27, C.k, 900);
    text(s, 35, 75, `이름으로 확인한 ${data.matched_count}곳 / PDF ${data.matched_count + data.unmatched_count}개`, 16, C.g, 700);
    el('path', { d, fill: '#e9d99f', stroke: '#a5906b', 'stroke-width': 2, filter: 'url(#signalMapShadow)' }, s);
    data.points.forEach((point, i) => {
      const [x, y] = xy(point.lng, point.lat);
      const g = el('g', { class: 'signal-map-point' }, s);
      el('circle', { cx: x + 1, cy: y + 2, r: 4.4, fill: '#59443f', opacity: .2 }, g);
      el('circle', { cx: x, cy: y, r: 3.9, fill: '#b63d37', stroke: '#fff1de', 'stroke-width': .7 }, g);
      el('title', {}, g, `${point.name} · PDF 교차로번호 ${point.pdf_id} · 서울시 관리번호 ${point.tgis_id}`);
    });
    text(s, 35, 614, '●  교차로 대표 위치 200곳 · 이름이 일치하지 않은 13곳은 제외', 15, C.k, 700);
    text(s, 35, 638, '자료: 동대문경찰서 신호운영표 PDF · 서울시 교차로 및 횡단보도 시설·위치정보(2026.08.24)', 12, C.g, 700);
  }
  // 2장: 출발 시점별 횡단 미완료(녹색 고정 1,059명 중 25명 / 녹색 점멸 137명 중 100명)
  let startMode = null;
  function drawStarts(mode) {
    // 같은 단계가 이어지면 다시 그리지 않는다(점멸 덩어리가 깜빡이지 않게)
    if (mode === startMode) return;
    const fadeFlash = startMode === 'green';
    startMode = mode;
    const s = $('#startSvg'); s.innerHTML = ''; s.setAttribute('viewBox', '0 0 1000 660');
    text(s, 40, 50, '출발 시점에 따라 갈린다', 26, C.k, 900);
    const block = (ox, total, fail, cols, title, sub, seed, anim) => {
      const g = el('g', anim ? { class: 'fade-in' } : {}, s);
      text(g, ox, 104, title, 20, C.k, 900); text(g, ox, 130, sub, 17, C.r, 700);
      const gap = 16, oy = 160;
      const order = [...Array(total).keys()]; let r = seed;
      for (let i = order.length - 1; i > 0; i--) { r = (r * 9301 + 49297) % 233280; const j = Math.floor(r / 233280 * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const bad = new Set(order.slice(0, fail));
      for (let i = 0; i < total; i++) {
        const cx = ox + 7 + (i % cols) * gap, cy = oy + Math.floor(i / cols) * gap;
        if (bad.has(i)) el('image', { href: 'img/clay_deep.png', x: cx - 8.5, y: cy - 8.5, width: 17, height: 17 }, g);
        else el('circle', { cx, cy, r: 6.2, fill: '#d6cfc2' }, g);
      }
    };
    block(40, 1059, 25, 40, '녹색 고정에 출발 1,059명', '25명 못 건넘 · 약 2.4%', 11, false);
    if (mode === 'flash') block(720, 137, 100, 12, '녹색 점멸에 출발 137명', '100명 못 건넘 · 약 73%', 5, fadeFlash);
    text(s, 40, 640, '한국도로교통공단 연구진, 서울 강북권 횡단보도 11곳 관찰. 점 하나가 보행자 한 명이다.', 14, C.g, 500);
  }
  function drawTurn() {
    const s = $('#turnSvg'); s.innerHTML = '';
    el('rect', { width: 640, height: 360, fill: C.road }, s);
    for (const [x, y] of [[0, 0], [420, 0], [0, 240], [420, 240]]) el('rect', { x, y, width: 220, height: 120, fill: C.side }, s);
    for (let i = 0; i < 7; i++) el('rect', { x: 228, y: 128 + i * 16, width: 184, height: 8, fill: C.p, opacity: .85 }, s);
    el('path', { d: 'M300,360 L300,280 Q300,180 400,178 L640,178', stroke: C.r, 'stroke-width': 7, fill: 'none' }, s);
    const car = el('g', { transform: 'translate(300,320)' }, s);
    el('rect', { x: -16, y: -26, width: 32, height: 52, rx: 8, fill: C.y }, car);
    elder(s, 350, 232, 1.4, C.p);
    el('circle', { cx: 362, cy: 184, r: 22, fill: 'none', stroke: C.y, 'stroke-width': 5 }, s);
    text(s, 400, 120, '충돌 지점', 22, C.y, 900);
  }
  function drawPict() {
    const n = Math.round(D.crossing_share.value);
    $('#pict').innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  }

  /* ---------- 3부 지도 ---------- */
  const map = { vb: null, target: null, mode: 'zones', layers: {} };
  const BOUNDS = { minLng: 126.76, maxLng: 127.19, minLat: 37.42, maxLat: 37.705 };
  const KX = Math.cos(37.56 * Math.PI / 180);
  const W0 = (BOUNDS.maxLng - BOUNDS.minLng) * KX * 2000, H0 = (BOUNDS.maxLat - BOUNDS.minLat) * 2000;
  const proj = (lng, lat) => [(lng - BOUNDS.minLng) * KX * 2000, (BOUNDS.maxLat - lat) * 2000];
  function drawMap() {
    const s = $('#mapSvg'); s.innerHTML = '';
    s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const L = map.layers;
    const ringD = r => 'M' + r.map(c => proj(...c).map(v => v.toFixed(1)).join(',')).join('L') + 'Z';
    const whole = D.districts.find(g => g.name === '서울 전체');
    const gus = D.districts.filter(g => g !== whole);
    // 서울 땅: 종이를 오려 올린 듯한 그림자 + 종이결 + 가장자리 밝은 테두리
    const defs = el('defs', {}, s);
    const sh = el('filter', { id: 'landShadow', x: '-10%', y: '-10%', width: '120%', height: '125%' }, defs);
    el('feDropShadow', { dx: 0, dy: 5, stdDeviation: 7, 'flood-color': '#5a4a30', 'flood-opacity': .16 }, sh);
    const grain = el('filter', { id: 'paperGrain', x: 0, y: 0, width: '100%', height: '100%' }, defs);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: .55, numOctaves: 3, seed: 7, result: 'n' }, grain);
    el('feColorMatrix', { in: 'n', type: 'matrix', values: '0 0 0 0 .35  0 0 0 0 .29  0 0 0 0 .2  0 0 0 -1.6 1.05' }, grain);
    const clip = el('clipPath', { id: 'seoulClip' }, defs);
    el('path', { d: ringD(whole.ring) }, clip);
    L.gu = el('g', {}, s);
    el('path', { d: ringD(whole.ring), fill: '#EBDA9E', filter: 'url(#landShadow)' }, L.gu); // 매트한 버터 옐로
    const inLand = el('g', { 'clip-path': 'url(#seoulClip)' }, L.gu);
    el('rect', { x: 0, y: 0, width: W0, height: H0, filter: 'url(#paperGrain)', opacity: .22 }, inLand);
    // 한강(자치구 경계에서 근사한 장식용 선)
    if (D.han_river) {
      const rd = 'M' + D.han_river.line.map(c => proj(...c).map(v => v.toFixed(1)).join(',')).join('L');
      el('path', { d: rd, fill: 'none', stroke: '#a9bfbd', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, inLand);
      el('path', { d: rd, fill: 'none', stroke: '#c3d3cf', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .8 }, inLand);
    }
    // 자치구 경계는 가는 점선으로만
    for (const g of gus) el('path', { d: ringD(g.ring), fill: 'none', stroke: '#c9b26a', 'stroke-width': .8, 'stroke-dasharray': '2 3', 'vector-effect': 'non-scaling-stroke' }, inLand);
    el('path', { d: ringD(whole.ring), fill: 'none', stroke: '#cdb76e', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, L.gu);
    // 점은 점토 원반 이미지(확대 시 크기는 setVb에서 맞춘다)
    const disc = (parent, x, y, r, img, extra = {}) => el('image', { href: img, x: x - r, y: y - r, width: r * 2, height: r * 2, 'data-r': r, 'data-cx': x, 'data-cy': y, ...extra }, parent);
    L.zonePoly = el('g', {}, s);
    for (const z of D.zone_polygons) el('path', { d: 'M' + z.ring.map(c => proj(...c).map(v => v.toFixed(1)).join(',')).join('L') + 'Z', fill: C.t, opacity: .85 }, L.zonePoly);
    L.zonePt = el('g', {}, s);
    for (const z of D.zones) { const [x, y] = proj(z.lng, z.lat); disc(L.zonePt, x, y, 3.6, 'img/clay_teal.png'); }
    L.hot = el('g', { style: 'transition:opacity .5s' }, s);
    L.ring = el('g', { style: 'transition:opacity .5s' }, s);
    for (const h of D.hotspots) {
      const [x, y] = proj(h.lng, h.lat);
      disc(L.hot, x, y, 3.6, 'img/clay_red.png', { 'data-repeat': h.streak >= 3 ? 1 : 0 });
      if (h.streak >= 3) el('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: C.k, 'stroke-width': 1.3, 'data-r': 11, 'data-sw': 1.3 }, L.ring);
    }
    L.zoom = el('g', { opacity: 0, style: 'transition:opacity .5s' }, s);
    const [ax, ay] = proj(D.anchor.lng, D.anchor.lat);
    // 가장 가까운 보호구역 경계 꼭짓점까지 선을 긋는다(표시용, 거리 값은 40번 자료)
    let best = null;
    for (const z of D.zone_polygons) for (const c of z.ring) { const [x, y] = proj(...c); const d = Math.hypot(x - ax, y - ay); if (!best || d < best.d) best = { x, y, d }; }
    if (best) el('line', { x1: ax, y1: ay, x2: best.x, y2: best.y, stroke: C.k, 'stroke-width': 2, 'stroke-dasharray': '5 4', 'vector-effect': 'non-scaling-stroke' }, L.zoom);
    el('circle', { cx: ax, cy: ay, r: 9, fill: C.y, stroke: C.k, 'stroke-width': 4, 'data-r': 9, 'data-sw': 4 }, L.zoom);
    map.label = text(L.zoom, ax + 14, ay - 14, `${D.anchor.name} · ${D.anchor.streak}회 연속`, 18, C.k, 900); map.anchorXY = [ax, ay];
    // 미아사거리역 일대 확대(카카오맵이 안 될 때 쓰는 SVG 대체 화면)
    L.mia = el('g', { opacity: 0, style: 'transition:opacity .5s' }, s);
    const M = D.mia_zoom; let mb = null;
    if (M) {
      const fmt = m => m >= 1000 ? `약 ${(m / 1000).toFixed(2)}km` : `약 ${Math.round(m)}m`;
      for (const z of M.zones) for (const r of z.rings) el('path', { d: 'M' + r.map(([la, ln]) => proj(ln, la).map(v => v.toFixed(2)).join(',')).join('L') + 'Z', fill: C.t, opacity: .6, stroke: C.t, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' }, L.mia);
      for (const a of M.anchors) {
        const [x1, y1] = proj(a.lng, a.lat), [x2, y2] = proj(a.near[1], a.near[0]);
        el('line', { x1, y1, x2, y2, stroke: C.k, 'stroke-width': 2, 'stroke-dasharray': '5 4', 'vector-effect': 'non-scaling-stroke' }, L.mia);
        el('circle', { cx: x1, cy: y1, r: 7, fill: C.y, stroke: C.k, 'stroke-width': 3, 'data-r': 7, 'data-sw': 3 }, L.mia);
        text(L.mia, x1 + 3, y1 - 3, `${a.name} · ${a.streak}회 연속`, 3.2, C.k, 900);
        text(L.mia, (x1 + x2) / 2 - 1.5, (y1 + y2) / 2 + 3.5, fmt(a.distance_m), 3, C.k, 700, 'end');
        for (const [x, y] of [[x1, y1], [x2, y2]]) mb = mb ? [Math.min(mb[0], x), Math.min(mb[1], y), Math.max(mb[2], x), Math.max(mb[3], y)] : [x, y, x, y];
      }
    }
    map.miaVb = mb ? (() => { const cx = (mb[0] + mb[2]) / 2, cy = (mb[1] + mb[3]) / 2, h = (mb[3] - mb[1]) * 1.5 + 10; return [cx - h * .8, cy - h / 2, h * 1.6, h]; })() : null;
    map.full = [0, 0, W0, H0];
    const span = 34;
    map.zoomVb = [ax - span * 1.6, ay - span, span * 3.2, span * 2];
    setVb(map.full);
    $('#mapLegend').innerHTML = `<span><i style="background:url(img/clay_teal.png) center/cover"></i>노인보호구역</span><span><i style="background:url(img/clay_red.png) center/cover"></i>고령 보행사고 다발지역(2025)</span><span><i style="background:#a9bfbd;border-radius:3px;height:5px"></i>한강</span><span><i style="border:2px solid ${C.k};border-radius:50%"></i>3년 이상 연속</span>`;
  }
  function setVb(vb) {
    map.vb = vb;
    const s = $('#mapSvg'); s.setAttribute('viewBox', vb.map(v => v.toFixed(2)).join(' '));
    const k = vb[2] / W0; // 확대할수록 점이 커지지 않게
    $$('[data-r]', s).forEach(c => {
      const r = c.dataset.r * k * 1.6;
      if (c.tagName === 'image') { c.setAttribute('x', c.dataset.cx - r); c.setAttribute('y', c.dataset.cy - r); c.setAttribute('width', r * 2); c.setAttribute('height', r * 2); }
      else c.setAttribute('r', r);
    });
    $$('[data-sw]', s).forEach(c => c.setAttribute('stroke-width', c.dataset.sw * k * 1.6));
    if (map.label) {
      // 미아사거리 화면의 지점 이름과 같은 크기로 보이게(화면 폭 대비 비율을 맞춘다)
      const f = map.miaVb ? vb[2] / map.miaVb[2] : k * 9;
      map.label.setAttribute('font-size', 3.2 * f);
      map.label.setAttribute('x', map.anchorXY[0] + 5 * f); map.label.setAttribute('y', map.anchorXY[1] - 5 * f);
    }
  }
  function animateVb(to) {
    const from = map.vb.slice(); const t0 = performance.now(); const dur = reduce ? 0 : 900;
    const step = now => {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1; const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setVb(from.map((v, i) => v + (to[i] - v) * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  /* ---------- 3부 확대 장면: 카카오맵 ---------- */
  // 서울 전체 장면은 SVG 지도를 쓰고, 경동시장교차로 확대 장면만 실제 지도(카카오맵) 위에 원자료 경계를 얹는다.
  const kz = { ready: false, failed: false, map: null };
  function kOverlay(lat, lng, html, z = 3) {
    return new kakao.maps.CustomOverlay({ map: kz.map, position: new kakao.maps.LatLng(lat, lng), content: html, xAnchor: .5, yAnchor: .5, zIndex: z });
  }
  function initKakaoZoom() {
    if (kz.ready || kz.failed) return kz.ready;
    if (!window.kakao || !kakao.maps || !kakao.maps.load) { kz.failed = true; return false; }
    kakao.maps.load(() => {
      try {
        const a = D.anchor, Z = D.zoom_zones;
        const ll = (lat, lng) => new kakao.maps.LatLng(lat, lng);
        kz.map = new kakao.maps.Map($('#kmap'), { center: ll(a.lat + .0012, a.lng + .0022), level: 4, draggable: false, scrollwheel: false, disableDoubleClickZoom: true, keyboardShortcuts: false });
        kz.map.setZoomable(false);
        // 보호구역 경계(원자료)와 시설 위치
        for (const z of Z.zones) {
          const focus = z.name === Z.focus;
          for (const r of z.rings) new kakao.maps.Polygon({ map: kz.map, path: r.map(([la, ln]) => ll(la, ln)), strokeWeight: focus ? 3 : 2, strokeColor: '#2f7d77', strokeOpacity: .9, fillColor: '#438B85', fillOpacity: focus ? .45 : .3 });
          kOverlay(z.lat, z.lng, `<div class="kz-fac${focus ? ' focus' : ''}"><i></i><span>${z.name}</span></div>`, focus ? 5 : 4);
        }
        // 다발지역(2025)과 3년 이상 연속
        for (const h of D.hotspots) {
          kOverlay(h.lat, h.lng, `<div class="kz-hot${h.streak >= 3 ? ' rep' : ''}"></div>`, 3);
        }
        // 교차로 → 가장 가까운 경동요양병원 보호구역 경계(원자료 기준 최단점)
        const fz = Z.zones.find(z => z.name === Z.focus);
        if (fz) {
          const kx = Math.cos(a.lat * Math.PI / 180);
          const toXY = ([la, ln]) => [(ln - a.lng) * kx, la - a.lat];
          let best = null;
          for (const r of fz.rings) for (let i = 0; i < r.length - 1; i++) {
            const [x1, y1] = toXY(r[i]), [x2, y2] = toXY(r[i + 1]);
            const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / (dx * dx + dy * dy || 1)));
            const px = x1 + t * dx, py = y1 + t * dy, dd = Math.hypot(px, py);
            if (!best || dd < best.d) best = { d: dd, lat: a.lat + py, lng: a.lng + px / kx };
          }
          if (best) new kakao.maps.Polyline({ map: kz.map, path: [ll(a.lat, a.lng), ll(best.lat, best.lng)], strokeWeight: 3, strokeColor: '#202020', strokeOpacity: .9, strokeStyle: 'shortdash' });
        }
        kOverlay(a.lat, a.lng, `<div class="kz-anchor small"><i></i><span>${a.name} · ${a.streak}회 연속</span></div>`, 6);
        // 미아사거리역 일대: 보호구역 경계와 두 다발지역에서 가장 가까운 보호구역까지
        const M = D.mia_zoom;
        if (M) {
          const fmt = m => m >= 1000 ? `약 ${(m / 1000).toFixed(2)}km` : `약 ${Math.round(m)}m`;
          for (const z of M.zones) {
            const focus = M.anchors.some(x => x.zone === z.name);
            for (const r of z.rings) new kakao.maps.Polygon({ map: kz.map, path: r.map(([la, ln]) => ll(la, ln)), strokeWeight: focus ? 3 : 2, strokeColor: '#2f7d77', strokeOpacity: .9, fillColor: '#438B85', fillOpacity: focus ? .45 : .3 });
            kOverlay(z.lat, z.lng, `<div class="kz-fac${focus ? ' focus' : ''}"><i></i><span>${z.name}</span></div>`, focus ? 5 : 4);
          }
          kz.miaBounds = new kakao.maps.LatLngBounds();
          for (const x of M.anchors) {
            new kakao.maps.Polyline({ map: kz.map, path: [ll(x.lat, x.lng), ll(x.near[0], x.near[1])], strokeWeight: 3, strokeColor: '#202020', strokeOpacity: .9, strokeStyle: 'shortdash' });
            kOverlay((x.lat + x.near[0]) / 2, (x.lng + x.near[1]) / 2, `<div class="kz-dist">${fmt(x.distance_m)}</div>`, 6);
            kOverlay(x.lat, x.lng, `<div class="kz-anchor small"><i></i><span>${x.name} · ${x.streak}회 연속</span></div>`, 6);
            kz.miaBounds.extend(ll(x.lat, x.lng)); kz.miaBounds.extend(ll(x.near[0], x.near[1]));
          }
        }
        kz.ready = true;
        if (map.mode === 'zoom' || map.mode === 'mia') showKakaoZoom(true);
      } catch (e) { kz.failed = true; }
    });
    return false;
  }
  function showKakaoZoom(on) {
    const k = $('#kmap'); if (!k) return;
    k.classList.toggle('on', on && kz.ready);
    $('#mapSvg').style.opacity = on && kz.ready ? 0 : 1;
    if (on && kz.ready) {
      kz.map.relayout();
      if (map.mode === 'mia' && kz.miaBounds) kz.map.setBounds(kz.miaBounds, 60, 60, 60, 60);
      else { kz.map.setLevel(4); kz.map.setCenter(new kakao.maps.LatLng(D.anchor.lat + .0012, D.anchor.lng + .0022)); }
    }
  }
  function setMapMode(mode) {
    if (map.mode === mode) return; map.mode = mode;
    const kakaoMode = mode === 'zoom' || mode === 'mia';
    if (kakaoMode) initKakaoZoom();
    showKakaoZoom(kakaoMode);
    const L = map.layers;
    L.hot.style.opacity = mode === 'zones' ? 0 : 1;
    L.ring.style.opacity = mode === 'repeat' || mode === 'zoom' || mode === 'mia' ? 1 : 0;
    $$('image', L.hot).forEach(c => c.setAttribute('opacity', mode === 'repeat' && c.dataset.repeat === '0' ? .25 : 1));
    L.zoom.style.opacity = mode === 'zoom' ? 1 : 0;
    L.mia.style.opacity = mode === 'mia' ? 1 : 0;
    animateVb(mode === 'zoom' ? map.zoomVb : mode === 'mia' && map.miaVb ? map.miaVb : map.full);
  }

  /* ---------- 3·4부 도식 ---------- */
  function drawTypeBars() {
    const types = D.facility_types;
    // 화면에 들어오면 왼쪽에서 오른쪽으로 펼쳐진다
    const bars = $('#typeBars');
    if (bars && 'IntersectionObserver' in window) {
      const ob = new IntersectionObserver(es => es.forEach(e => { bars.classList.toggle("grow", e.isIntersecting); }), { threshold: .3 });
      ob.observe(bars.parentElement); // 자기 자신은 잘려 있어 감지되지 않으므로 부모를 본다
    } else if (bars) bars.classList.add('grow');
    const cols = [C.t, C.y, C.g, C.r, '#cfc7b6', '#8f877a', '#bfb7a6'];
    $('#typeBars').innerHTML = types.map((r, i) => `<div style="flex:${r.zones};background:${cols[i % cols.length]}" title="${r.type} ${r.zones}곳 (${r.percent}%)"><span>${i < 2 ? `${r.type} ${r.zones}` : i === 2 ? `기타 공원·노인교실 등 · ${types.slice(2).reduce((a, t) => a + t.zones, 0)}곳` : ''}</span></div>`).join('');
  }
  function box(s, x, y, w, h, fill, label, color, dash) {
    el('rect', { x, y, width: w, height: h, fill, stroke: dash ? C.k : 'none', 'stroke-dasharray': dash ? '6 4' : 'none', 'stroke-width': 2 }, s);
    label.split('\n').forEach((l, i, a) => text(s, x + w / 2, y + h / 2 + 7 + (i - (a.length - 1) / 2) * 24, l, 19, color, 900, 'middle'));
  }
  function arrow(s, x1, y1, x2, y2, dash) {
    el('line', { x1, y1, x2, y2, stroke: C.k, 'stroke-width': 3, 'stroke-dasharray': dash ? '6 5' : 'none' }, s);
    const a = Math.atan2(y2 - y1, x2 - x1);
    el('path', { d: `M${x2},${y2} L${x2 - 12 * Math.cos(a - .45)},${y2 - 12 * Math.sin(a - .45)} L${x2 - 12 * Math.cos(a + .45)},${y2 - 12 * Math.sin(a + .45)}Z`, fill: C.k }, s);
  }
  function drawPath() {
    const s = $('#pathSvg'); s.innerHTML = '';
    box(s, 20, 50, 190, 70, C.t, '시설 신청', '#fff');
    box(s, 20, 220, 190, 70, C.side, '행정 직접 지정', C.k, true);
    box(s, 280, 135, 150, 80, C.k, '지자체 검토', C.y);
    box(s, 480, 135, 140, 80, C.y, '지정', C.k);
    arrow(s, 210, 85, 278, 160); arrow(s, 210, 255, 278, 195, true); arrow(s, 430, 175, 478, 175);
  }
  function drawFlow() {
    const s = $('#flowSvg'); s.innerHTML = '';
    text(s, 20, 40, '지금', 18, C.g, 900);
    box(s, 20, 55, 260, 70, C.t, '시설 신청', '#fff'); arrow(s, 280, 90, 350, 90); box(s, 352, 55, 268, 70, C.y, '보호구역 지정', C.k);
    text(s, 20, 175, '제안', 18, C.r, 900);
    box(s, 20, 190, 180, 80, C.t, '시설 신청', '#fff'); arrow(s, 200, 230, 226, 230);
    box(s, 228, 190, 200, 80, C.r, '3년 연속\n다발지역 검토', '#fff'); arrow(s, 428, 230, 452, 230);
    box(s, 454, 190, 166, 80, C.y, '지정·개선', C.k);
  }
  function drawCycle() {
    const s = $('#cycleSvg'); s.innerHTML = '';
    el('circle', { cx: 320, cy: 190, r: 120, fill: 'none', stroke: C.k, 'stroke-width': 4, 'stroke-dasharray': '16 10' }, s);
    [['다발지역 선정', -90, C.r, '#fff'], ['현장 진단·조치', 30, C.y, C.k], ['효과 재평가·공개', 150, C.t, '#fff']].forEach(([l, a, f, c]) => {
      const x = 320 + 120 * Math.cos(a * Math.PI / 180), y = 190 + 120 * Math.sin(a * Math.PI / 180);
      box(s, x - 105, y - 28, 210, 56, f, l, c);
    });
    el('line', { x1: 410, y1: 300, x2: 450, y2: 260, stroke: C.r, 'stroke-width': 8 }, s);
    el('line', { x1: 410, y1: 260, x2: 450, y2: 300, stroke: C.r, 'stroke-width': 8 }, s);
  }

  /* ---------- 횡단 시뮬레이터 ---------- */
  class Crossing {
    constructor(root, mode, cr) {
      this.root = root; this.mode = mode; this.cr = cr;
      this.cap = mode === 'A' ? cr.speed_go_value : cr.speed_return_value;
      this.character = {
        A: { file: 'grandfather_stopmotion', width: 175, foot: 183, offset: 70, cropX: 130, cropW: 500 },
        B: { file: 'grandmother_walker_stopmotion', width: 192, foot: 183, offset: 60, cropX: 100, cropW: 550 },
        C: { file: 'grandfather_trolley_stopmotion', width: 182, foot: 181, offset: 55, cropX: 0, cropW: 623.5, frameW: 623.5, frameH: 630.5, sheetW: 1247, sheetH: 1261, ext: 'png' }
      }[mode];
      this.dist = cr.distance_m; this.green = cr.green_s; this.timeScale = cr.time_scale; // 화면 1초 = 가상 time_scale초
      this.opts = new Set();
      this.build(); this.reset();
    }
    build() {
      const s = el('svg', { viewBox: '0 0 1000 380', role: 'img', 'aria-label': `${this.dist}m 횡단보도를 건너는 모의 화면` });
      this.root.appendChild(s); this.svg = s;
      // 원래 보행섬 좌표를 유지하고 새 도로 배경 위에 점토 질감을 입힌다.
      clayDefs(s);
      const defs = el('defs', {}, s);
      const claySurface = (id, file, fallback) => {
        const pattern = el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 220, height: 220 }, defs);
        el('rect', { width: 220, height: 220, fill: fallback }, pattern);
        el('image', { href: `img/${file}`, width: 220, height: 220, preserveAspectRatio: 'none' }, pattern);
      };
      claySurface(`simSidewalk${this.mode}`, 'sim_clay_sidewalk.webp', '#c2571c');
      const relief = el('filter', { id: `simRelief${this.mode}`, x: '-10%', y: '-10%', width: '120%', height: '125%' }, defs);
      el('feDropShadow', { dx: 1, dy: 2, stdDeviation: 1.1, 'flood-color': '#16171a', 'flood-opacity': .42 }, relief);
      // 세로 방향의 차도를 화면 폭에 맞추고 하단 횡단보도가 걷는 발밑에 오도록 자른다.
      el('image', { href: 'img/sim_clay_scene.png', x: 0, y: -180, width: 1000, height: 563, preserveAspectRatio: 'none' }, s);
      const TOP = 175, BOT = 380, SH = .3; // 평면 위·아래 y, 위쪽이 좁아지는 비율
      const P = (u, v) => [500 + (u - .5) * 1000 * (1 - SH * v), BOT - (BOT - TOP) * v];
      const SW = .15;
      // 사진의 차도·인도·횡단보도를 그대로 쓴다. SVG는 움직이는 요소만 담당한다.
      this.VW = .5; // 걷는 깊이
      // 첫 프레임에서 발이 왼쪽 보도 안쪽에 보이도록 여유를 둔다.
      // 완주 프레임은 오른쪽 보도 경계에 맞춘다.
      this.X0 = 65; this.X1 = 870; this.FOOT = P(0, this.VW)[1];
      const lb = (x, t, an) => { const n = text(s, x, 370, t, 17, '#EEEAE0', 900, an); n.setAttribute('stroke', '#2b3138'); n.setAttribute('stroke-width', 5); n.setAttribute('paint-order', 'stroke'); };
      lb(this.X0, '0m', 'start'); lb(this.X1, `${this.dist}m`, 'end');
      // 보행섬: 중앙선 자리에 양끝 인도와 같은 보도블록을 횡단보도 흰 줄과 같은 깊이로 깐다
      this.island = el('g', { opacity: 0 }, s);
      const IW = .054, iv0 = .06, iv1 = .94;
      const iq = (u0, u1, v0, v1, attrs) => el('polygon', Object.assign({ points: [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)].map(p => p.map(n => n.toFixed(1)).join(',')).join(' ') }, attrs), this.island);
      iq(.5 - IW, .5 + IW, iv0, iv1, { fill: `url(#simSidewalk${this.mode})`, filter: `url(#simRelief${this.mode})` });
      for (let i = 1; i < 3; i++) { const u = .5 - IW + 2 * IW * i / 3; const [x1, y1] = P(u, iv0), [x2, y2] = P(u, iv1); el('line', { x1, y1, x2, y2, stroke: '#7f351c', 'stroke-width': 2, opacity: .62 }, this.island); } // 보도블록 3×3
      for (let j = 1; j < 3; j++) { const v = iv0 + (iv1 - iv0) * j / 3; const [x1, y1] = P(.5 - IW, v), [x2, y2] = P(.5 + IW, v); el('line', { x1, y1, x2, y2, stroke: '#7f351c', 'stroke-width': 2, opacity: .62 }, this.island); }
      for (const u of [.5 - IW, .5 + IW]) { const [x1, y1] = P(u, iv0), [x2, y2] = P(u, iv1); el('line', { x1, y1, x2, y2, stroke: '#f2b077', 'stroke-width': 5, filter: `url(#simRelief${this.mode})` }, this.island); }
      { const [x1, y1] = P(.5 - IW, iv0), [x2, y2] = P(.5 + IW, iv0); el('line', { x1, y1, x2, y2, stroke: '#f2b077', 'stroke-width': 5, filter: `url(#simRelief${this.mode})` }, this.island); }
      { const [x1, y1] = P(.5 - IW, iv1), [x2, y2] = P(.5 + IW, iv1); el('line', { x1, y1, x2, y2, stroke: '#f2b077', 'stroke-width': 4, filter: `url(#simRelief${this.mode})` }, this.island); }
      const [ix] = P(.5, 0);
      const itx = text(this.island, ix, 372, '보행섬', 17, '#EEEAE0', 900, 'middle'); itx.setAttribute('stroke', '#2b3138'); itx.setAttribute('stroke-width', 5); itx.setAttribute('paint-order', 'stroke');
      this.car = el('g', {}, s); this.carShade = el('rect', {}, this.car); // 차량 그림은 쓰지 않는다
      // 신호등과 카운트를 우상단의 한 판에 배치한다. 기둥 없이 캐릭터와 분리된다.
      const signalPanel = el('g', {}, s);
      el('rect', { x: 735, y: 18, width: 245, height: 82, rx: 13, fill: '#172126', stroke: '#f5cf42', 'stroke-width': 3 }, signalPanel);
      el('rect', { x: 750, y: 29, width: 42, height: 60, rx: 9, fill: '#0c1115', stroke: '#566471', 'stroke-width': 2 }, signalPanel);
      this.lr = el('circle', { cx: 771, cy: 44, r: 10, fill: '#e0443a' }, signalPanel);
      this.lg = el('circle', { cx: 771, cy: 73, r: 10, fill: '#2fbf71' }, signalPanel);
      this.clock = text(signalPanel, 863, 74, String(this.green), 51, '#f5d34d', 900, 'middle');
      text(signalPanel, 929, 67, '초 남음', 18, '#f5f2e9', 800, 'middle');
      this.walkG = el('g', {}, s);
      // 영상 속 클레이 인물의 투명 이미지. 신발과 바퀴를 도로면에 맞춘다.
      this.walkShadow = el('ellipse', { rx: this.mode === 'A' ? 45 : 65, ry: 7, fill: '#181b20', opacity: .2 }, this.walkG);
      // 이미지의 발끝·바퀴 기준점은 assets/characters/manifest.json에도 기록했다.
      const contacts = {
        A: [{ dx: -22, dy: -3, rx: 14 }, { dx: 52, dy: -2, rx: 14 }],
        B: [{ dx: -17, dy: -3, rx: 13 }, { dx: 9, dy: -2, rx: 12 }, { dx: 42, dy: 0, rx: 11 }, { dx: 98, dy: 0, rx: 11 }],
        C: [{ dx: -18, dy: -3, rx: 13 }, { dx: 22, dy: -6, rx: 12 }, { dx: 82, dy: 0, rx: 11 }]
      };
      this.footShadows = contacts[this.mode].map(f => ({ ...f, node: el('ellipse', { rx: f.rx, ry: 3.5, fill: '#121416', opacity: .52 }, this.walkG) }));
      // 세 모드 모두 2×2 스톱모션 시트에서 한 컷씩 보여 준다.
      this.walkImage = el('svg', {
        width: this.character.width, height: 190, overflow: 'hidden',
        preserveAspectRatio: 'none'
      }, this.walkG);
      el('image', {
        href: `img/characters/${this.character.file}.${this.character.ext || 'webp'}`,
        width: this.character.sheetW || 1448, height: this.character.sheetH || 1086,
        preserveAspectRatio: 'none'
      }, this.walkImage);
      this.walkBubble = el('g', {}, this.walkG);
      this.bracket = el('g', { opacity: 0 }, s);
      // 남은 거리는 발 접지선보다 아래에 두어 세 캐릭터와 겹치지 않게 한다.
      const measureY = 337;
      this.bLine = el('line', { y1: measureY, y2: measureY, x2: this.X1, stroke: C.r, 'stroke-width': 4 }, this.bracket);
      this.bL = el('line', { y1: measureY - 10, y2: measureY + 10, stroke: C.r, 'stroke-width': 4 }, this.bracket);
      el('line', { x1: this.X1, x2: this.X1, y1: measureY - 10, y2: measureY + 10, stroke: C.r, 'stroke-width': 4 }, this.bracket);
      this.bText = text(this.bracket, 0, measureY - 16, '', 28, C.r, 900, 'middle');
      this.lpiTag = text(s, 560, 60, '', 22, '#2b3138', 900, 'middle');
      // 조작부
      const bar = document.createElement('div'); bar.className = 'sim-bar'; this.root.appendChild(bar);
      if (this.mode !== 'C') {
        this.tapBtn = Object.assign(document.createElement('button'), { className: 'tap', type: 'button', textContent: '출발하기 ▶' });
        this.tapBtn.setAttribute('aria-describedby', 'tapHelp' + this.mode);
        bar.appendChild(this.tapBtn);
        this.tapBtn.addEventListener('pointerdown', e => { e.preventDefault(); this.tap(); });
        this.tapBtn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.tap(); } });
        this.autoBtn = Object.assign(document.createElement('button'), { className: 'ghost', type: 'button', textContent: '자동으로 보기' });
        this.autoBtn.addEventListener('click', () => { if (this.hint) this.hint.hidden = true; this.auto = true; this.start(); });
        bar.appendChild(this.autoBtn);
      } else {
        // 출발하기 → (출발 후) 다시 시작: 처음 자리에서 새로 건넌다
        this.playBtn = Object.assign(document.createElement('button'), { className: 'tap', type: 'button', textContent: '출발하기 ▶' });
        this.playBtn.addEventListener('click', () => { this.reset(); this.auto = true; this.start(); });
        bar.appendChild(this.playBtn);
        // 멈추기: 지금 자리에 멈춘다(다시 누르면 이어 간다)
        this.stopBtn = Object.assign(document.createElement('button'), { className: 'ghost', type: 'button', textContent: '멈추기' });
        this.stopBtn.addEventListener('click', () => {
          if (this.done) return;
          if (this.running) { cancelAnimationFrame(this.raf); this.running = false; this.paused = true; this.stopBtn.textContent = '이어 가기'; }
          else if (this.paused) { this.paused = false; this.stopBtn.textContent = '멈추기'; this.start(); }
        });
        bar.appendChild(this.stopBtn);
      }
      if (this.mode !== 'C') {
        this.resetBtn = Object.assign(document.createElement('button'), { className: 'ghost', type: 'button', textContent: '처음부터' });
        this.resetBtn.addEventListener('click', () => this.reset());
        bar.appendChild(this.resetBtn);
      }
      this.msg = document.createElement('p'); this.msg.className = 'msg'; this.msg.setAttribute('aria-live', 'polite'); this.msg.id = 'tapHelp' + this.mode;
      bar.appendChild(this.msg);
    }
    setOpts(set) { this.opts = set; this.island.setAttribute('opacity', set.has('island') ? 1 : 0); this.reset(); }
    reset() {
      if (this.hint) this.hint.hidden = false;
      cancelAnimationFrame(this.raf);
      this.pos = 0; this.t = 0; this.effort = 0; this.running = false; this.done = false; this.locked = false; this.auto = false;
      this.phase = 1; this.waitUntil = 0; this.carX = 0; this.endedOnce = false; this.leftAtRed = null;
      // 산정속도를 0.7m/s로 낮추면 녹색 시간 = 횡단거리 ÷ 0.7
      this.signal = (this.opts.has('slow07') ? Math.ceil(this.dist / this.cr.slow_speed) : this.green) + (this.opts.has('extend') ? this.cr.extend_s : 0);
      this.segment = this.opts.has('island') ? this.cr.island_segment_m : this.dist;
      this.paused = false;
      if (this.tapBtn) { this.tapBtn.disabled = false; this.autoBtn.disabled = false; this.tapBtn.textContent = '출발하기 ▶'; }
      if (this.playBtn) this.playBtn.textContent = '출발하기 ▶';
      if (this.stopBtn) { this.stopBtn.textContent = '멈추기'; this.stopBtn.disabled = true; }
      this.msg.textContent = this.mode === 'C' ? '조건을 고르고 "출발하기"를 누르세요.' : '노란색 버튼을 빠르게 눌러 걸음을 재촉하세요.';
      this.lpiTag.textContent = '';
      if (this.mode === 'B') { const a = $('#afterB'); if (a) a.hidden = true; }
      this.render();
    }
    tap() {
      if (this.hint) this.hint.hidden = true;
      if (this.locked || this.done) return;
      if (!this.running) this.start();
      this.effort = Math.min(1, this.effort + .22);
    }
    start() {
      if (this.running) return;
      this.running = true; this.last = performance.now();
      if (this.autoBtn) this.autoBtn.disabled = true;
      if (this.tapBtn) this.tapBtn.textContent = '재촉하기 ▶';
      if (this.playBtn) this.playBtn.textContent = '다시 시작 ▶';
      if (this.stopBtn) this.stopBtn.disabled = false;
      const loop = now => {
        const dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
        this.step(dt);
        this.render();
        if (this.running) this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
    speed() {
      if (this.auto) return this.cap;
      return this.cap * (.25 + .75 * this.effort);
    }
    step(dtReal) {
      const dt = dtReal * this.timeScale;
      if (this.waitUntil) { // 보행섬 대기
        if (performance.now() < this.waitUntil) return;
        this.waitUntil = 0; this.t = 0; this.phase = 2;
        this.msg.textContent = `다음 신호. 남은 ${this.dist - this.segment}m를 건넌다.`;
      }
      this.t += dt;
      if (!this.auto) this.effort = Math.max(0, this.effort - .9 * dtReal);
      const red = this.t >= this.signal;
      // LPI: 차량은 보행 신호 3초 뒤 출발
      if (!red) {
        this.pos = Math.min(this.dist, this.pos + this.speed() * dt);
        const segEnd = this.phase === 1 ? this.segment : this.dist;
        if (this.segment < this.dist && this.phase === 1 && this.pos >= segEnd) {
          this.pos = segEnd; this.waitUntil = performance.now() + 1400;
          this.msg.textContent = `보행섬 도착 (${(segEnd / this.cap).toFixed(1)}초). 안전하게 다음 신호를 기다린다.`;
          return;
        }
        if (this.pos >= this.dist) return this.finish(true);
        return;
      }
      // 신호 종료
      const left = this.dist - this.pos;
      if (this.mode === 'A') {
        if (!this.endedOnce) { this.endedOnce = true; this.leftAtRed = left; this.auto = true; }
        this.msg.textContent = `신호가 끝났다. ${this.leftAtRed.toFixed(1)}m가 남았다. 남은 거리는 운전자의 양보에 맡겨진다.`;
        this.pos = Math.min(this.dist, this.pos + this.cap * .9 * dt);
        if (this.pos >= this.dist) { this.running = false; this.done = true; this.endedOnce = false; }
        return;
      }
      this.leftAtRed = left; this.finish(false);
    }
    finish(ok) {
      this.running = false; this.done = true;
      if (this.stopBtn) this.stopBtn.disabled = true;
      if (this.tapBtn) this.tapBtn.disabled = true;
      if (ok) {
        const parts = [];
        if (this.opts.has('slow07')) parts.push(`산정속도 초속 ${this.cr.slow_speed}m`);
        if (this.opts.has('extend')) parts.push(`신호 ${this.cr.extend_s}초 연장`);
        if (this.opts.has('island')) parts.push('보행섬');
        this.msg.textContent = `끝까지 건넜다${parts.length ? ' · ' + parts.join(' + ') : ''}.`;
      } else {
        this.locked = true;
        const tip = this.mode === 'C'
          ? (this.opts.has('extend') && !this.opts.has('island') ? ` ${this.cr.extend_s}초를 더해도 모자란다. 시간만으로는 닿지 않는 걸음이 있다.` : '')
          : ' 입력이 끝났다.';
        this.msg.textContent = `신호가 끝났다. 아직 길 위에 ${this.leftAtRed.toFixed(1)}m가 남았다.${tip}`;
        if (this.mode === 'B') { const a = $('#afterB'); if (a) a.hidden = false; }
      }
      this.render();
    }
    render() {
      const sig = Math.max(0, this.signal - this.t);
      const red = !!this.waitUntil || this.t >= this.signal;
      const flash = this.running && !red && sig <= Math.min(10, this.signal / 3);
      this.lr.setAttribute('opacity', red ? 1 : .16);
      const greenLit = !red && (!flash || Math.floor(performance.now() / 300) % 2 === 0);
      this.lg.setAttribute('opacity', greenLit ? 1 : .16);
      this.lr.setAttribute('filter', red ? 'drop-shadow(0 0 6px #e0443a)' : ''); this.lg.setAttribute('filter', greenLit ? 'drop-shadow(0 0 6px #2fbf71)' : '');
      this.clock.textContent = this.waitUntil ? '–' : Math.ceil(sig);
      const x = this.X0 + (this.pos / this.dist) * (this.X1 - this.X0);
      // 발·지팡이 끝(또는 장바구니 바퀴)을 도로면에 붙인 채 수평으로 이동시킨다.
      this.walkShadow.setAttribute('cx', x + (this.mode === 'A' ? 10 : 25));
      this.walkShadow.setAttribute('cy', this.FOOT - 2);
      for (const { dx, dy, node } of this.footShadows) {
        node.setAttribute('cx', x + dx);
        node.setAttribute('cy', this.FOOT + dy + .5);
      }
      this.walkImage.setAttribute('x', x - this.character.offset);
      this.walkImage.setAttribute('y', this.FOOT - this.character.foot);
      // 이동한 거리에 맞춰 컷을 넘긴다. 보행섬 대기·일시정지에는 멈춘다.
      const frame = Math.floor(this.pos / .75) % 4;
      const sx = this.character.cropX + (frame % 2) * (this.character.frameW || 724);
      const sy = Math.floor(frame / 2) * (this.character.frameH || 543);
      this.walkImage.setAttribute('viewBox', `${sx} ${sy} ${this.character.cropW} ${this.character.frameH || 543}`);
      this.walkBubble.replaceChildren();
      // 신호등이 깜빡이기 시작하면 캐릭터 오른쪽에 말풍선(오른쪽 끝에 닿으면 왼쪽으로)
      if (flash && !this.done && this.pos < this.dist) {
        const bw = 150, bh = 40, cy = this.FOOT - 150;
        const right = x - this.character.offset + this.character.width - 6, left = x - this.character.offset + 6;
        const onRight = right + 16 + bw <= 990;
        const bx0 = onRight ? right + 16 : left - 16 - bw;
        const tip = onRight ? `M${bx0},${cy - 6} L${bx0 - 14},${cy + 4} L${bx0},${cy + 8}` : `M${bx0 + bw},${cy - 6} L${bx0 + bw + 14},${cy + 4} L${bx0 + bw},${cy + 8}`;
        const bg = el('g', {}, this.walkBubble);
        el('rect', { x: bx0, y: cy - bh / 2, width: bw, height: bh, rx: 12, fill: '#fff', stroke: '#202020', 'stroke-width': 2 }, bg);
        el('path', { d: tip, fill: '#fff', stroke: '#202020', 'stroke-width': 2, 'stroke-linejoin': 'round' }, bg);
        el('rect', { x: onRight ? bx0 - 1 : bx0 + bw - 2, y: cy - 4, width: 3, height: 10, fill: '#fff' }, bg); // 꼬리와 몸통 이음새 지우기
        const t = text(bg, bx0 + bw / 2, cy + 7, '빨리 가야 해!', 19, '#202020', 700, 'middle');
        t.setAttribute('font-family', "'Heejoy','AliceDigitalLearning',sans-serif"); // 히조이(눈누)
      }
      const showB = this.done && !(this.dist - this.pos < .05) || (this.mode === 'A' && this.endedOnce);
      this.bracket.setAttribute('opacity', showB ? 1 : 0);
      if (showB) {
        const x1 = x + 24;
        this.bLine.setAttribute('x1', x1); this.bL.setAttribute('x1', x1); this.bL.setAttribute('x2', x1);
        this.bText.setAttribute('x', Math.min((x1 + this.X1) / 2, 860));
        this.bText.textContent = `${(this.leftAtRed ?? this.dist - this.pos).toFixed(1)}m 남음`;
      }

    }
  }

  function initSims() {
    const sims = {};
    $$('.sim').forEach(n => { sims[n.dataset.sim] = new Crossing(n, n.dataset.sim, D.crossing); });
    const opts = $('#optionsC');
    if (opts && sims.C) {
      const syncOptions = () => sims.C.setOpts(new Set($$('input:checked', opts).map(i => i.value)));
      opts.addEventListener('change', syncOptions);
      syncOptions();
    }
  }

  /* ---------- 스크롤 컨트롤러 ---------- */
  function initScrolly() {
    const active = new Map();
    const videoScenes = ['#walkerVideo', '#nowVideo', '#fieldVideo', '#epilogueVideo'];
    const visibleVideos = new WeakMap();
    const syncVideos = () => {
      const mid = innerHeight * .5;
      videoScenes.forEach(sel => {
        const v = $(sel); if (!v) return;
        const section = v.closest('.scrolly');
        const scene = v.closest('.scene');
        const rect = section.getBoundingClientRect();
        // 섹션이 화면 위쪽 20% 아래에 걸쳐 있는 동안은 계속 재생(페이지 끝에서도 멈추지 않게)
        const visible = rect.top <= mid && rect.bottom > innerHeight * .2 && scene.classList.contains('on');
        const wasVisible = visibleVideos.get(v) || false;
        if (visible) {
          if (!wasVisible) v.currentTime = 0;
          if (v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
        visibleVideos.set(v, visible);
      });
    };
    const activate = step => {
      const sec = step.closest('.scrolly');
      const id = step.dataset.scene;
      $$('.scene', sec).forEach(s => s.classList.toggle('on', s.dataset.scene === id));
      active.set(sec, step);
      // 다른 장의 카드가 활성화돼도 현재 화면의 영상은 계속 재생한다.
      syncVideos();
      // 장면별 상태
      if (step.dataset.hl != null) drawMatrix(+step.dataset.hl);
      if (step.dataset.ph != null) drawPhases(+step.dataset.ph);
      if (step.dataset.st) drawStarts(step.dataset.st);
      const sameScene = sec._lastScene === id; sec._lastScene = id; // 같은 장면 안에서 카드만 바뀌면 다시 그리지 않는다
      if (sec.dataset.stage === 'ch1' && id === 'units' && !sameScene) drawUnits(true);
      if (sec.dataset.stage === 'ch1' && id === 'kpi' && !sameScene) drawKpi(true);
      if (sec.dataset.stage === 'ch1' && id === 'timeline' && !sameScene) drawTimeline(true);
      if (step.dataset.map) setMapMode(step.dataset.map);
      if (sec.dataset.stage === 'prologue') {
        const mode = step.dataset.rv;
        $('#counter').classList.toggle('on', mode === 'count' || mode === 'total');
        if (mode === 'total') setCounter(series.years.length - 1);
        if (mode === 'intro') setCounter(0);
      }
      const rvOn = sec.dataset.stage === 'prologue' && id === 'rv';
      rvs.forEach((it, k) => {
        const on = rvOn && k === 0;
        if (on && !it.active && it.ready) { try { it.rv.relayout(); } catch (e) { /* 무시 */ } }
        it.active = on;
      });
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(e.target); }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.step').forEach(s => io.observe(s));
    // 첫 화면은 첫 글 카드가 가리키는 장면으로 시작한다(프롤로그 타이틀은 검은 화면)
    $$('.scrolly').forEach(sec => {
      const step = $('.step', sec), id = step && step.dataset.scene;
      const first = (id && $(`.scene[data-scene="${id}"]`, sec)) || $('.scene', sec);
      if (first) first.classList.add('on');
    });
    addEventListener('scroll', syncVideos, { passive: true });
    addEventListener('resize', syncVideos);
    addEventListener('visibilitychange', syncVideos);
    syncVideos();
    // 카운트 단계: 스크롤 위치를 연도로 바꾼다
    const countStep = $('.step[data-rv="count"]');
    addEventListener('scroll', () => {
      if (!countStep || !series.years.length) return;
      const r = countStep.getBoundingClientRect();
      if (r.top > innerHeight * .5 || r.bottom < innerHeight * .5) return;
      const p = Math.min(.999, Math.max(0, (innerHeight * .5 - r.top) / r.height));
      setCounter(Math.floor(p * series.years.length));
    }, { passive: true });
  }

  /* ---------- 상단 메뉴: 지금 읽는 장 표시 ---------- */
  (function navState() {
    const links = $$('.topbar nav a');
    const secs = links.map(a => document.querySelector(a.getAttribute('href')));
    let cur = -1;
    const update = () => {
      const line = innerHeight * .4;
      let k = 0;
      secs.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top <= line) k = i; });
      if (k === cur) return; cur = k;
      links.forEach((a, i) => { a.classList.toggle('on', i === k); if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    };
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  })();

  /* ---------- 시작 ---------- */
  drawPath(); drawFlow();
  // 4장 인터뷰 배경 영상: 화면에 들어오면 재생, 벗어나면 멈춤
  (function () {
    const v = $('#kimVideo'); if (!v) return;
    const pb = $('#kimPlay'), mb = $('#kimMute');
    let userPaused = false;
    const sync = () => {
      pb.textContent = v.paused ? '▶' : '❚❚'; pb.setAttribute('aria-label', v.paused ? '재생' : '일시정지'); pb.title = pb.getAttribute('aria-label');
      mb.textContent = v.muted ? '🔇' : '🔊'; mb.setAttribute('aria-label', v.muted ? '소리 켜기' : '소리 끄기'); mb.title = mb.getAttribute('aria-label'); mb.setAttribute('aria-pressed', String(!v.muted));
    };
    pb.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); } });
    mb.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted && v.paused && !userPaused) v.play().catch(() => {}); sync(); });
    ['play', 'pause', 'volumechange'].forEach(ev => v.addEventListener(ev, sync));
    // 화면에 들어오면 재생(직접 멈춘 경우는 그대로), 벗어나면 멈춘다
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (!userPaused) v.play().catch(() => {}); } else v.pause(); }), { threshold: .25 }).observe(v);
    sync();
  })();
  fetch(DATA_URL).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then(data => {
    D = data;
    bindNumbers(); setCounter(0);
    drawMatrix(0); drawUnits(); drawKpi(); drawTimeline(); drawSpeed(); drawPhases(0); drawStarts('green'); drawPict(); drawMap(); drawTypeBars();
    fetch('data/dongdaemun-signal-locations.json').then(r => {
      if (!r.ok) throw new Error(`교차로 좌표 HTTP ${r.status}`);
      return r.json();
    }).then(data => {
      D.phaseBoundary = data.boundary;
      drawPhases(phaseShown);
      drawSignalMap(data);
    }).catch(err => {
      console.error('동대문구 교차로 지도 로드 실패', err);
      text($('#signalMapSvg'), 40, 80, '교차로 좌표를 불러오지 못했습니다.', 20, C.k);
    });
    initSims(); initScrolly(); initRoadviews();
  }).catch(err => {
    console.error('특집 자료 로드 실패', err);
    initScrolly();
    rvFail('자료 파일을 불러오지 못함');
    $$('.sim').forEach(n => { n.innerHTML = '<p class="small" style="padding:1rem;color:#A39B8D">자료 파일을 불러오지 못해 시뮬레이터를 표시할 수 없습니다.</p>'; });
  });
})();
