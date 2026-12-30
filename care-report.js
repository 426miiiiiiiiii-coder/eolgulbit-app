/* ────────────────────────────────────────────────────────────
   케어 리포트 (2026-12-30) — 차팅 연동 · 사진 없는 피부/바디 리포트
   · 순수 클라이언트 <canvas> 1080×1528 렌더 → PNG 저장 / 공유
   · 디자인: work/care_report_1230 (버건디 #5B1924 · 네이비 #1E2A47 · 골드 #B89658)
   ──────────────────────────────────────────────────────────── */
(function () {
  const CR_W = 1080, CR_H = 1528;
  const MM = CR_W / 210;            // 1mm → px (5.142857)
  const PT = 0.352778 * MM;         // 1pt → px
  const X = v => v * MM;            // mm
  const F = pt => pt * PT;          // pt → px

  const C = {
    burg: '#5B1924', navy: '#1E2A47', gold: '#B89658',
    bg: '#F7F4EF', white: '#FFFFFF', ink: '#2A2320',
    muted: '#8C7B6E', tileBg: '#FCFAF6', tileBorder: '#ECE2D2',
    tileRose: '#F8ECEE', tileGold: '#F8F1E3', tileNavy: '#EAEEF6',
    blush: '#FAEFEA', blushBorder: '#ECD8D0'
  };
  const FONT_SANS = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans CJK KR', sans-serif";
  const FONT_SERIF = "NotoSerifKR, 'Noto Serif KR', 'Noto Serif CJK KR', serif";
  const FONT_CORM = "Cormorant, Georgia, 'Times New Roman', serif";

  const ASSET_BASE = './assets/care-report/';
  const ICON_FILES = ['m1_dry', 'm_oil', 'm3_cheek', 'm_itch', 'm2_flake', 'lift', 'm_pore', 'm4_neck',
    'back', 'trap', 'legs', 'l_energy', 'l3_circulation'];

  /* ── 리포트 종류별 문구·항목 ─────────────────────────────── */
  const KINDS = {
    skin: {
      ebType: '얼굴빛 케어',
      title: '얼굴빛 케어 리포트',
      subtitle: '오늘의 피부를 살피고, 집에서 이어갈 홈케어를 한 장에 정리했습니다.',
      s1Title: '오늘의 피부 상태 체크', s1En: 'SKIN CONDITION',
      per: 4, tile: 'sk',
      items: [
        { id: 'moist', name: '수분', icon: 'm1_dry', tint: 'navy', inv: true, base: 2, states: ['매우 건조', '건조', '보통', '촉촉', '충분'] },
        { id: 'oil', name: '유분', icon: 'm_oil', tint: 'gold', base: 3, states: ['매우 적음', '적음', '보통', '약간', '많음'] },
        { id: 'red', name: '붉은기', icon: 'm3_cheek', tint: 'rose', base: 2, states: ['없음', '옅음', '약간', '뚜렷', '심함'] },
        { id: 'sens', name: '민감도', icon: 'm_itch', tint: 'rose', base: 2, states: ['없음', '약간', '보통', '높음', '매우 높음'] },
        { id: 'flake', name: '각질', icon: 'm2_flake', tint: 'gold', base: 1, states: ['드묾', '약간', '보통', '많음', '심함'] },
        { id: 'firm', name: '탄력', icon: 'lift', tint: 'rose', inv: true, base: 3, states: ['매우 처짐', '처짐', '보통', '탄탄', '매우 탄탄'] },
        { id: 'pore', name: '모공', icon: 'm_pore', tint: 'navy', base: 3, states: ['매우 작음', '작음', '보통', '넓음', '매우 넓음'] },
        { id: 'jaw', name: '턱선', icon: 'm4_neck', tint: 'gold', base: 2, states: ['없음', '긴장', '약간 부기', '부기', '심한 부기'] }
      ],
      s2Title: '오늘의 맞춤 레시피', s2En: "TODAY'S RECIPE",
      s3Title: '관리 후 48시간 피해야 할 것',
      s3Note: '붉어짐 · 따가움이 이어지면 무리하지 말고 카톡으로 알려 주세요.',
      s3Items: [
        { t: '뜨거운 사우나 · 찜질' }, { t: '과음 · 짠 야식' },
        { t: '격한 운동 · 많은 땀' }, { t: '각질제거제 · 자극성 기능성 화장품' }
      ],
      s4Title: '7일 홈케어 체크표', s4En: '7-DAY HOME CARE',
      s4Sub: '하루 하나씩 체크해 보시고, 다음 방문 때 함께 확인해요.',
      s4Rows: ['미온수 클렌징', '충분한 보습', '자외선 차단', '물 마시기 1.5L']
    },
    body: {
      ebType: '체형빛 케어',
      title: '체형빛 케어 리포트',
      subtitle: '오늘의 몸 컨디션을 살피고, 집에서 이어갈 생활습관을 한 장에 정리했습니다.',
      s1Title: '오늘의 바디 컨디션 체크', s1En: 'BODY CONDITION',
      per: 3, tile: 'bd',
      items: [
        { id: 'neck', name: '목·어깨 긴장', icon: 'm4_neck', tint: 'rose', base: 3, states: ['없음', '약간', '보통', '뻐근', '심함'] },
        { id: 'back', name: '등·견갑', icon: 'back', tint: 'navy', base: 3, states: ['없음', '약간', '결림', '뻐근', '심함'] },
        { id: 'trap', name: '승모근', icon: 'trap', tint: 'rose', base: 3, states: ['없음', '약간', '보통', '뭉침', '심함'] },
        { id: 'leg', name: '하체 부종', icon: 'legs', tint: 'navy', base: 2, states: ['없음', '약간', '붓기', '부종', '심함'] },
        { id: 'fatigue', name: '피로도', icon: 'l_energy', tint: 'gold', base: 3, states: ['낮음', '약간', '보통', '높음', '매우 높음'] },
        { id: 'circ', name: '순환감', icon: 'l3_circulation', tint: 'gold', inv: true, base: 2, states: ['원활', '느림', '약간 정체', '정체', '매우 정체'] }
      ],
      s2Title: '오늘의 수기관리 & 아로마 레시피', s2En: 'RECIPE',
      s3Title: '관리 후 48시간 주의사항',
      s3Note: '뻐근함이 1~2일 이어질 수 있어요. 물을 자주 마시고, 불편함이 크면 바로 알려 주세요.',
      s3Items: [
        { t: '미온수 충분히 마시기', ok: true }, { t: '과음 · 찬 음료 자제' },
        { t: '무리한 운동은 하루 쉬기' }, { t: '충분한 수면 취하기', ok: true }
      ],
      s4Title: '7일 컨디션 · 생활습관 체크표', s4En: '7-DAY ROUTINE',
      s4Sub: '하루 하나씩 체크해 보시고, 다음 방문 때 함께 확인해요.',
      s4Rows: ['따뜻한 물 1L+ 마시기', '어깨·목 5분 스트레칭', '다리 올리기', '일찍 눕기']
    }
  };

  /* ── 유틸 ─────────────────────────────────────────────── */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function parseDs(ds) {
    const m = String(ds || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  function fmtDate(ds) {
    const d = parseDs(ds) || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function addDays(ds, n) {
    const d = parseDs(ds) || new Date();
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function diffDays(a, b) {
    const da = parseDs(a), db = parseDs(b);
    if (!da || !db) return 0;
    return Math.round((db - da) / 86400000);
  }
  function fmtKoreanDate(ds) {
    const d = parseDs(ds);
    if (!d) return '';
    const wd = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()) + ' (' + wd + ')';
  }
  function maskName(name) {
    const n = String(name || '').replace(/\s*고객님?$/, '').trim();
    if (!n) return '고객님';
    if (/[○●*]/.test(n)) return n;
    return n[0] + '○'.repeat(Math.min(Math.max(n.length - 1, 1), 3));
  }
  function detectKind(program) {
    const s = String(program || '');
    if (/흐름|온전|비움|등|하체|상체|바디|웨딩|복부|전신|체형/.test(s)) return 'body';
    return 'skin';
  }
  function mapPressure(p) {
    const s = String(p || '');
    if (/약|얕|소프트/.test(s)) return '약';
    if (/강|깊|센|세게/.test(s)) return '강';
    return '중';
  }
  function formatAroma(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    return s.split(/\s*,\s*/).map(part => {
      const m = part.match(/^\d+\s*번\s*([A-Za-z]+(?:\s+[A-Za-z]+)*)\s*\(([^·()]+)·\s*([^()]+)\)\s*$/);
      if (m) return m[3].replace(/\+/g, ' · ').trim() + ' (' + m[2].trim() + ' 블렌딩)';
      return part.trim();
    }).filter(Boolean).join(' / ');
  }
  function splitSeq(s) {
    return String(s || '').split(/→|->|,|\n|\//).map(x => x.trim()).filter(Boolean);
  }

  /* ── 01 상태 자동값 (차팅 태그 반영) ──────────────────── */
  function autoLevels(kind, src) {
    const K = KINDS[kind];
    const tags = [src.skin, src.careDetail, src.note, src.next].map(x => String(x || '')).join(' ');
    const lv = {};
    K.items.forEach(it => { lv[it.id] = it.base; });
    const set = (id, v) => { lv[id] = Math.max(1, Math.min(5, Math.round(v))); };
    const plus = (id, d) => set(id, lv[id] + d);
    if (kind === 'skin') {
      if (/속건조|건조/.test(tags)) set('moist', 1);
      if (/트러블/.test(tags)) { plus('sens', 1); plus('red', 1); }
      if (/홍조|열감|붉은/.test(tags)) { set('red', Math.max(lv.red, 4)); plus('sens', 1); }
      if (/모공|피지/.test(tags)) { set('pore', Math.max(lv.pore, 4)); set('oil', Math.max(lv.oil, 4)); }
      if (/각질|들뜸/.test(tags)) set('flake', Math.max(lv.flake, 4));
      if (/예민|민감/.test(tags)) set('sens', Math.max(lv.sens, 4));
      if (/탄력/.test(tags)) set('firm', Math.min(lv.firm, 2));
      if (/안색|칙칙/.test(tags)) { plus('flake', 1); plus('firm', -1); }
      if (/부기/.test(tags)) set('jaw', Math.max(lv.jaw, 4));
      if (/림프/.test(tags)) set('jaw', Math.max(lv.jaw, 3));
      if (/승모근/.test(tags)) set('jaw', Math.max(lv.jaw, 3));
    } else {
      if (/승모근/.test(tags)) { set('trap', Math.max(lv.trap, 4)); plus('neck', 1); }
      if (/부기/.test(tags)) set('leg', Math.max(lv.leg, 4));
      if (/림프/.test(tags)) { set('circ', Math.max(lv.circ, 4)); plus('leg', 1); }
      if (/트러블|예민/.test(tags)) plus('fatigue', 1);
    }
    return lv;
  }

  /* ── 02 레시피 자동 문구 ──────────────────────────────── */
  function buildRecipe(kind, src) {
    const aroma = formatAroma(src.aroma);
    const noteLine = String(src.note || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
    const seq = splitSeq(src.careDetail);
    if (kind === 'skin') {
      const hand = seq.filter(x => /데콜테|수기|림프|스톤|두피/.test(x));
      const base = seq.filter(x => /스티머|히팅|앰플|크라이오|초음파|팩/.test(x));
      return [
        { k: '클렌징', v: '미온수 · 약산성 클렌저로 부드럽게' },
        { k: '아로마', v: aroma || '라벤더 · 베르가못 (진정 블렌딩)' },
        { k: '수기관리', v: hand.length ? hand.join(' · ') + ' 중심 수기 정돈' : '볼 · 턱선 중심 부드러운 수기 정돈' },
        { k: '베이스/마스크', v: base.length ? base.join(' · ') : '세라마이드 앰플 + 수분 마스크 15분' },
        { k: '마무리 메모', v: noteLine || '장벽 크림 듬뿍 · 각질 제거는 쉬어요' }
      ];
    }
    const tags = String(src.skin || '');
    const parts = [];
    const add = t => { if (t && !parts.includes(t)) parts.push(t); };
    if (/승모근/.test(tags)) add('목 · 어깨 · 승모근');
    if (/부기/.test(tags)) add('하체 부기');
    if (/림프/.test(tags)) add('림프 순환');
    seq.slice(0, 2).forEach(x => add(x));
    if (!parts.length) {
      const p = String(src.program || '');
      if (/등|복부/.test(p)) add('등 · 복부');
      else if (/상체|하체/.test(p)) add('상체 · 하체');
      else if (/전신/.test(p)) add('전신 순환');
      else if (/웨딩/.test(p)) add('등 · 팔뚝 · 승모근');
      else add('목 · 어깨 · 견갑골 주변');
    }
    return [
      { k: '오늘의 아로마', v: aroma || '로즈마리 · 일랑일랑 (순환 블렌딩)' },
      { k: '집중 관리 부위', v: parts.join(' · ') },
      { k: '압 강도', seg: ['약', '중', '강'], segOn: src.pressure || '중' },
      { k: '온열 · 마무리 메모', v: noteLine || '온열 아이백 후 따뜻한 수건으로 마무리' }
    ];
  }

  function defaultDirectorNote(kind, levels) {
    const K = KINDS[kind];
    let top = K.items[0], topScore = -1;
    K.items.forEach(it => {
      const l = levels[it.id] || it.base;
      const sc = it.inv ? (6 - l) : l;
      if (sc > topScore) { topScore = sc; top = it; }
    });
    if (kind === 'skin') {
      return '오늘은 ' + top.name + ' 항목이 가장 두드러졌어요. 이번 주는 각질 제거를 쉬고 미온수 클렌징과 보습을 충분히 올려 주세요. 다음 방문 때 피부결 한 번 더 함께 살펴볼게요.';
    }
    return '오늘은 ' + top.name + ' 항목이 가장 두드러졌어요. 이번 주는 따뜻한 물을 자주 마시고, 자기 전 스트레칭 5분만 꼭 해 주세요. 다음 방문 때 한 번 더 부드럽게 풀어 드릴게요.';
  }

  /* ── 캔버스 드로잉 헬퍼 ──────────────────────────────── */
  function setF(ctx, w, pt, fam) { ctx.font = w + ' ' + F(pt).toFixed(2) + 'px ' + fam; }
  function rr(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
  function cssGrad(ctx, x, y, w, h, deg, stops) {
    const rad = deg * Math.PI / 180;
    const dx = Math.sin(rad), dy = -Math.cos(rad);
    const cx = x + w / 2, cy = y + h / 2;
    const half = Math.abs(w / 2 * dx) + Math.abs(h / 2 * dy);
    const g = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
    stops.forEach(s => g.addColorStop(s[0], s[1]));
    return g;
  }
  // 글자 단위 자간(letter-spacing) 텍스트 — align: left | right | center
  function spacedWidth(ctx, s, ls) {
    const ch = Array.from(String(s));
    const base = ctx.measureText(s).width;
    return base + ls * Math.max(0, ch.length - 1);
  }
  function drawSpaced(ctx, s, x, y, ls, align) {
    const chars = Array.from(String(s));
    const ws = chars.map(c => ctx.measureText(c).width);
    const total = ws.reduce((a, b) => a + b, 0) + ls * Math.max(0, chars.length - 1);
    let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
    const prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (let i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += ws[i] + ls; }
    ctx.textAlign = prev;
    return total;
  }
  function text(ctx, s, x, y, o) {
    o = o || {};
    ctx.font = (o.w || 400) + ' ' + F(o.pt || 9).toFixed(2) + 'px ' + (o.fam || FONT_SANS);
    ctx.fillStyle = o.color || C.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = o.align || 'left';
    if (o.ls) {
      const ls = F(o.pt || 9) * o.ls;
      if (o.measureOnly) return spacedWidth(ctx, s, ls);
      drawSpaced(ctx, s, x, y, ls, o.align || 'left');
      ctx.textAlign = 'left';
      return;
    }
    if (o.measureOnly) return ctx.measureText(s).width;
    ctx.fillText(s, x, y);
    if ((o.align || 'left') !== 'left') ctx.textAlign = 'left';
  }
  function fitText(ctx, s, x, y, maxW, o) {
    o = o || {};
    let pt = o.pt || 9, str = String(s == null ? '' : s);
    const minPt = o.minPt || 6.2;
    ctx.textBaseline = 'middle'; ctx.fillStyle = o.color || C.ink;
    const fam = o.fam || FONT_SANS, w = o.w || 600, align = o.align || 'left';
    while (pt > minPt) {
      ctx.font = w + ' ' + F(pt).toFixed(2) + 'px ' + fam;
      if (ctx.measureText(str).width <= maxW) break;
      pt -= 0.2;
    }
    ctx.font = w + ' ' + F(pt).toFixed(2) + 'px ' + fam;
    if (ctx.measureText(str).width > maxW) {
      let arr = Array.from(str);
      while (arr.length > 1 && ctx.measureText(arr.join('') + '…').width > maxW) arr.pop();
      str = arr.join('') + '…';
    }
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    ctx.textAlign = 'left';
    return pt;
  }
  function wrapLines(ctx, str, maxW, maxLines) {
    str = String(str || '').replace(/\s+/g, ' ').trim();
    if (!str) return [];
    const words = str.split(' ');
    const lines = [];
    let cur = '';
    const push = ln => { if (ln) lines.push(ln); cur = ''; };
    for (const word of words) {
      const test = cur ? cur + ' ' + word : word;
      if (ctx.measureText(test).width <= maxW) { cur = test; continue; }
      if (cur) push(cur);
      if (ctx.measureText(word).width > maxW) {
        let part = '';
        for (const ch of Array.from(word)) {
          if (ctx.measureText(part + ch).width <= maxW) part += ch;
          else { push(part); part = ch; }
        }
        cur = part;
      } else cur = word;
    }
    if (cur) push(cur);
    if (maxLines && lines.length > maxLines) {
      const out = lines.slice(0, maxLines);
      let last = out[maxLines - 1];
      while (last.length && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      out[maxLines - 1] = last + '…';
      return out;
    }
    return lines;
  }
  function drawIconCross(ctx, cx, cy, d) {
    // d = 지름 (3.9mm)
    const r = d / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#F2D7D2'; ctx.fill();
    const k = d / 24;
    ctx.beginPath();
    ctx.moveTo(cx + 7.7 * k - 12 * k, cy + 7.7 * k - 12 * k);
    ctx.lineTo(cx + 16.3 * k - 12 * k, cy + 16.3 * k - 12 * k);
    ctx.moveTo(cx + 16.3 * k - 12 * k, cy + 7.7 * k - 12 * k);
    ctx.lineTo(cx + 7.7 * k - 12 * k, cy + 16.3 * k - 12 * k);
    ctx.strokeStyle = C.burg; ctx.lineWidth = 2.5 * k; ctx.lineCap = 'round';
    ctx.stroke();
  }
  function drawIconCheck(ctx, cx, cy, d) {
    const r = d / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#F4EAD5'; ctx.fill();
    const k = d / 24;
    const ox = cx - 12 * k, oy = cy - 12 * k;
    ctx.beginPath();
    ctx.moveTo(ox + 6.4 * k, oy + 12.4 * k);
    ctx.lineTo(ox + 10.6 * k, oy + 16.4 * k);
    ctx.lineTo(ox + 17.8 * k, oy + 8.6 * k);
    ctx.strokeStyle = '#1E2A47'; ctx.lineWidth = 2.6 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke();
  }

  /* ── 메인 렌더 ───────────────────────────────────────── */
  function draw(canvas, m, assets) {
    const ctx = canvas.getContext('2d');
    canvas.width = CR_W; canvas.height = CR_H;
    const K = KINDS[m.kind === 'body' ? 'body' : 'skin'];
    const isBody = m.kind === 'body';
    const levels = m.levels || {};
    const W = CR_W, H = CR_H, PADX = X(14);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    /* ── 골드 상단 띠 ── */
    let g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#A9864A'); g.addColorStop(0.34, '#EAD6AA'); g.addColorStop(0.62, '#B89658'); g.addColorStop(1, '#EAD6AA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, X(1.3));

    /* ── 헤더 ── */
    const hdrTop = X(1.3);
    const rel = {
      brandTop: X(6.6), brandH: X(12.2),
      titleTop: X(6.6) + X(12.2) + X(2.8),
      titleH: F(24) * 1.14,
      infoBorder: X(0.28), infoPadTop: X(2.4), infoPadBottom: X(4.5)
    };
    rel.subTop = rel.titleTop + rel.titleH + X(1.3);
    rel.subH = F(7.9) * 1.3;
    rel.infoTop = rel.subTop + rel.subH + X(3.0);
    rel.infoCTop = rel.infoTop + rel.infoBorder + rel.infoPadTop;
    rel.labelH = F(6.2);
    rel.valTop = rel.infoCTop + rel.labelH + X(1.25);
    rel.valH = F(10.2);
    rel.infoBottom = rel.valTop + rel.valH;
    rel.headerH = rel.infoBottom + rel.infoPadBottom;
    const hdrBottom = hdrTop + rel.headerH;

    ctx.fillStyle = cssGrad(ctx, 0, hdrTop, W, rel.headerH, 116, [[0, '#3A0F17'], [0.52, '#5B1924'], [1, '#4B141F']]);
    ctx.fillRect(0, hdrTop, W, rel.headerH);

    // 브랜드 행 좌: CARE REPORT ◆ 얼굴빛 케어
    const ebY = hdrTop + rel.brandTop + X(1.1) + F(9.4) / 2;
    let ex = PADX;
    text(ctx, 'CARE REPORT', ex, ebY, { fam: FONT_CORM, w: 600, pt: 9.4, color: '#E7CFA0', ls: 0.3 });
    ex += text(ctx, 'CARE REPORT', 0, 0, { fam: FONT_CORM, w: 600, pt: 9.4, ls: 0.3, measureOnly: true }) + X(2.6);
    // 다이아몬드
    const dm = X(1.35);
    ctx.save(); ctx.translate(ex + dm / 2, ebY); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#D2AE6E'; ctx.fillRect(-dm / 2, -dm / 2, dm, dm); ctx.restore();
    ex += dm + X(2.6);
    text(ctx, K.ebType, ex, ebY, { w: 600, pt: 7.9, color: '#F5E4C1', ls: 0.26 });

    // 브랜드 행 우: 씰 + 워드마크
    const wm1 = '얼굴빛에스테틱', wm2 = 'EOLGULBIT AESTHETIC';
    ctx.font = '600 ' + F(11.4).toFixed(2) + 'px ' + FONT_SERIF;
    const w1w = spacedWidth(ctx, wm1, F(11.4) * 0.07);
    ctx.font = '500 ' + F(6.1).toFixed(2) + 'px ' + FONT_CORM;
    const w2w = spacedWidth(ctx, wm2, F(6.1) * 0.27);
    const wmBlockW = Math.max(w1w, w2w);
    const sealSize = X(12.2);
    const sealX = W - PADX - wmBlockW - X(2.4) - sealSize;
    const sealY = hdrTop + rel.brandTop;
    if (assets && assets.seal) ctx.drawImage(assets.seal, sealX, sealY, sealSize, sealSize);
    const wm1H = F(11.4) * 1.08, wm2H = F(6.1);
    const wmTop = sealY + (sealSize - (wm1H + X(0.9) + wm2H)) / 2;
    const wmTextX = W - PADX - wmBlockW;
    text(ctx, wm1, wmTextX, wmTop + wm1H / 2, { fam: FONT_SERIF, w: 600, pt: 11.4, color: '#FCF6EA', ls: 0.07 });
    text(ctx, wm2, wmTextX, wmTop + wm1H + X(0.9) + wm2H / 2, { fam: FONT_CORM, w: 500, pt: 6.1, color: '#D9BE90', ls: 0.27 });

    // 타이틀
    text(ctx, K.title, PADX, hdrTop + rel.titleTop + rel.titleH / 2, { fam: FONT_SERIF, w: 600, pt: 24, color: '#FDF8EE' });
    // 부제
    text(ctx, K.subtitle, PADX, hdrTop + rel.subTop + rel.subH / 2, { w: 400, pt: 7.9, color: 'rgba(247,239,224,0.78)' });

    // 정보 3칸
    const infoTop = hdrTop + rel.infoTop;
    ctx.strokeStyle = 'rgba(184,150,88,0.55)'; ctx.lineWidth = rel.infoBorder;
    ctx.beginPath(); ctx.moveTo(PADX, infoTop); ctx.lineTo(W - PADX, infoTop); ctx.stroke();
    const cTop = hdrTop + rel.infoCTop, valCy = hdrTop + rel.valTop + rel.valH / 2;
    const i1x = PADX, i2x = PADX + X(55), i3x = i2x + X(54);
    ctx.strokeStyle = 'rgba(184,150,88,0.42)'; ctx.lineWidth = X(0.25);
    [i2x, i3x].forEach(divX => {
      ctx.beginPath(); ctx.moveTo(divX, cTop); ctx.lineTo(divX, hdrTop + rel.infoBottom); ctx.stroke();
    });
    const lblCy = cTop + rel.labelH / 2;
    text(ctx, '고객님', i1x, lblCy, { w: 600, pt: 6.2, color: '#D9BE90', ls: 0.22 });
    text(ctx, '관리일', i2x + X(5.2), lblCy, { w: 600, pt: 6.2, color: '#D9BE90', ls: 0.22 });
    text(ctx, '프로그램', i3x + X(5.2), lblCy, { w: 600, pt: 6.2, color: '#D9BE90', ls: 0.22 });
    const custTxt = m.customer || '고객님';
    fitText(ctx, custTxt, i1x, valCy, i2x - i1x - X(4), { w: 600, pt: 10.2, color: '#FDF8EE', minPt: 7.5 });
    fitText(ctx, fmtKoreanDate(m.date), i2x + X(5.2), valCy, i3x - i2x - X(5.2) - X(2), { w: 600, pt: 10.2, color: '#FDF8EE', minPt: 7.5 });
    const progTxt = (m.program || '') + (Number(m.duration) > 0 ? ' · ' + Number(m.duration) + '분' : '');
    fitText(ctx, progTxt, i3x + X(5.2), valCy, W - PADX - (i3x + X(5.2)), { w: 600, pt: 10.2, color: '#FDF8EE', minPt: 7.5 });

    // 헤더 아래 골드 라인
    g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#8F7038'); g.addColorStop(0.30, '#E2C892'); g.addColorStop(0.70, '#B89658'); g.addColorStop(1, '#8F7038');
    ctx.fillStyle = g; ctx.fillRect(0, hdrBottom, W, X(0.4));

    /* ── 공통 좌표 ── */
    const cardX = PADX, cardW = W - PADX * 2;
    const bw = Math.max(1, X(0.28));
    const SEC_CONTENT_H = Math.max(F(17.5) * 0.86, F(13));
    function secHead(x, y, cw, num, titleTxt, enTxt, opt) {
      opt = opt || {};
      const numCol = opt.numCol || C.gold, titleCol = opt.titleCol || C.burg, enCol = opt.enCol || C.gold;
      const titlePt = opt.titlePt || 13;
      const titleH = F(titlePt) * 1.0;
      const numCy = y + SEC_CONTENT_H / 2;
      const titleCy = y + SEC_CONTENT_H - titleH / 2;
      text(ctx, num, x, numCy, { fam: FONT_CORM, w: 600, pt: 17.5, color: numCol });
      ctx.font = '600 ' + F(17.5).toFixed(2) + 'px ' + FONT_CORM;
      const nw = ctx.measureText(num).width;
      text(ctx, titleTxt, x + nw + X(2.8), titleCy, { fam: FONT_SERIF, w: 600, pt: titlePt, color: titleCol });
      if (enTxt) text(ctx, enTxt, x + cw, titleCy, { fam: FONT_CORM, w: 600, pt: 6.7, color: enCol, ls: 0.25, align: 'right' });
      const lineY = y + SEC_CONTENT_H + X(2.0);
      ctx.strokeStyle = opt.lineCol || '#E5DAC7'; ctx.lineWidth = bw;
      ctx.beginPath(); ctx.moveTo(x, lineY); ctx.lineTo(x + cw, lineY); ctx.stroke();
      return SEC_CONTENT_H + X(2.0) + bw + X(3.2);
    }
    function drawCard(x, y, w, h, fill, stroke, radiusMm) {
      rr(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, X(radiusMm == null ? 3 : radiusMm));
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = bw; ctx.stroke(); }
    }

    /* ── 01 상태 체크 ── */
    const s1Top = hdrBottom + X(0.4) + X(5.2);
    const pad5 = X(5.6), padTop5 = X(5.0), padBot5 = X(4.2);
    const contentX = cardX + bw + pad5;
    const contentW = cardW - 2 * (bw + pad5);
    const tileH = X(17), rowGap = X(2.4);
    const tilesTotal = tileH * 2 + rowGap;
    const footH = F(6.7) * 1.2;
    const s1H = padTop5 + (SEC_CONTENT_H + X(2.0) + bw + X(3.2)) + tilesTotal + X(1.8) + footH + padBot5;
    drawCard(cardX, s1Top, cardW, s1H, C.white, '#E8DDCB');
    secHead(contentX, s1Top + padTop5, contentW, '01', K.s1Title, K.s1En);
    const tilesTop = s1Top + padTop5 + (SEC_CONTENT_H + X(2.0) + bw + X(3.2));
    const per = K.per;
    const tileW = K.tile === 'sk' ? X(40.3) : X(54.6);
    const tileGap = (contentW - per * tileW) / (per - 1);
    const tints = { rose: C.tileRose, gold: C.tileGold, navy: C.tileNavy };
    K.items.forEach((it, idx) => {
      const r = Math.floor(idx / per), c = idx % per;
      const tx = contentX + c * (tileW + tileGap);
      const ty = tilesTop + r * (tileH + rowGap);
      rr(ctx, tx + bw / 2, ty + bw / 2, tileW - bw, tileH - bw, X(2.4));
      ctx.fillStyle = C.tileBg; ctx.fill();
      ctx.strokeStyle = C.tileBorder; ctx.lineWidth = bw * 0.93; ctx.stroke();
      // 아이콘 원
      const icR = X(4.7), icCx = tx + X(2.6) + icR, icCy = ty + tileH / 2;
      ctx.beginPath(); ctx.arc(icCx, icCy, icR, 0, Math.PI * 2);
      ctx.fillStyle = tints[it.tint] || C.tileGold; ctx.fill();
      const iSz = X(6.5);
      if (assets && assets.icons && assets.icons[it.icon]) {
        ctx.drawImage(assets.icons[it.icon], icCx - iSz / 2, icCy - iSz / 2, iSz, iSz);
      }
      // 이름 · 상태어
      const tX = tx + X(14.5), tR = tx + tileW - X(2.6);
      const nameH = F(8.25) * 1.05, dotD = X(2.1), dotGap = X(1.05);
      const blockH = nameH + X(2.15) + dotD;
      const bTop = ty + (tileH - blockH) / 2;
      const lv = Math.max(1, Math.min(5, Number(levels[it.id]) || it.base));
      const stWord = it.states[lv - 1];
      ctx.font = '500 ' + F(6.5).toFixed(2) + 'px ' + FONT_SANS;
      const stW = ctx.measureText(stWord).width;
      let namePt = 8.25;
      ctx.font = '600 ' + F(namePt).toFixed(2) + 'px ' + FONT_SANS;
      const availName = (tR - tX) - stW - X(1.2);
      while (namePt > 6.4) {
        ctx.font = '600 ' + F(namePt).toFixed(2) + 'px ' + FONT_SANS;
        if (ctx.measureText(it.name).width <= availName) break;
        namePt -= 0.2;
      }
      text(ctx, it.name, tX, bTop + nameH / 2, { w: 600, pt: namePt, color: C.navy });
      text(ctx, stWord, tR, bTop + nameH / 2, { w: 500, pt: 6.5, color: '#9A7A40', align: 'right' });
      // 도트 게이지
      const dotsTop = bTop + nameH + X(2.15);
      for (let j = 0; j < 5; j++) {
        const cx = tX + j * (dotD + dotGap) + dotD / 2;
        ctx.beginPath(); ctx.arc(cx, dotsTop + dotD / 2, dotD / 2, 0, Math.PI * 2);
        ctx.fillStyle = j < lv ? C.burg : '#E9E0D2'; ctx.fill();
      }
    });
    text(ctx, '점이 많을수록 오늘 그 상태가 두드러져요 · 1 낮음 ~ 5 높음', contentX + contentW,
      tilesTop + tilesTotal + X(1.8) + footH / 2, { w: 400, pt: 6.7, color: C.muted, align: 'right' });

    /* ── 02 · 03 ── */
    const row23Top = s1Top + s1H + X(3.9);
    const c2W = X(105), c3W = cardW - c2W - 0; // space-between: gap 계산
    const gap23 = cardW - c2W - X(74);
    const c3X = cardX + c2W + gap23, c3Width = X(74);
    const padX2 = X(5.6), padX3 = X(5.1);
    const c2CX = cardX + bw + padX2, c2CW = c2W - 2 * (bw + padX2);
    const c3CX = c3X + bw + padX3, c3CW = c3Width - 2 * (bw + padX3);
    const padTop23 = X(5.0), padBot23 = X(4.0);

    // c2 행 높이 계산
    const recipe = buildRecipe(m.kind === 'body' ? 'body' : 'skin', m);
    const kvLineH = F(8.8) * 1.22;
    const segH = X(5.4);
    function kvRowH(row) { return X(2.0) * 2 + (row.seg ? segH : kvLineH) + bw; }
    let kvsH = 0;
    recipe.forEach((row, i) => { kvsH += kvRowH(row) - (i === recipe.length - 1 ? bw : 0); });

    // c3 높이 계산
    const avIconD = X(3.9), avGap = X(1.9);
    ctx.font = '600 ' + F(8.45).toFixed(2) + 'px ' + FONT_SANS;
    const avTextW = c3CW - avIconD - avGap;
    const avLineH = F(8.45) * 1.41;
    const avRows = K.s3Items.map(it => {
      const lines = wrapLines(ctx, it.t, avTextW, 2);
      return { it, lines, h: X(1.65) * 2 + Math.max(1, lines.length) * avLineH + bw };
    });
    let avH = 0; avRows.forEach((r, i) => { avH += r.h - (i === avRows.length - 1 ? bw : 0); });
    const notePad = X(2.1), noteLineH = F(6.85) * 1.45;
    ctx.font = '400 ' + F(6.85).toFixed(2) + 'px ' + FONT_SANS;
    const avNoteLines = wrapLines(ctx, K.s3Note, c3CW - 2 * (notePad + bw), 3);
    const avNoteH = 2 * bw + 2 * notePad + Math.max(1, avNoteLines.length) * noteLineH;
    const c3H = padTop23 + (SEC_CONTENT_H + X(2.0) + bw + X(3.2)) + avH + X(2.1) + avNoteH + padBot23;
    const c2NeedH = padTop23 + (SEC_CONTENT_H + X(2.0) + bw + X(3.2)) + kvsH + padBot23;
    const row23H = Math.max(c2NeedH, c3H);

    drawCard(cardX, row23Top, c2W, row23H, C.white, '#E8DDCB');
    drawCard(c3X, row23Top, c3Width, row23H, C.blush, C.blushBorder);
    const sec2Block = secHead(c2CX, row23Top + padTop23, c2CW, '02', K.s2Title, K.s2En);
    const sec3Block = SEC_CONTENT_H + X(2.0) + bw + X(1.7);
    secHead(c3CX, row23Top + padTop23, c3CW, '03', K.s3Title, '', { titlePt: 12, lineCol: 'rgba(229,207,200,0.9)' });

    // 02 kv (세로 가운데 정렬)
    const kvAvail = row23H - padTop23 - sec2Block - padBot23;
    let ky = row23Top + padTop23 + sec2Block + Math.max(0, (kvAvail - kvsH) / 2);
    recipe.forEach((row, i) => {
      const rh = kvRowH(row);
      const innerH = rh - X(2.0) * 2 - bw;
      const cy = ky + X(2.0) + innerH / 2;
      text(ctx, row.k, c2CX, cy, { w: 500, pt: 7.9, color: C.muted });
      if (row.seg) {
        const bwSeg = X(11.2), bhSeg = X(5.4), bgap = X(1.4);
        const totalW = row.seg.length * bwSeg + (row.seg.length - 1) * bgap;
        let sx = c2CX + c2CW - totalW;
        ctx.font = '500 ' + F(7.9).toFixed(2) + 'px ' + FONT_SANS;
        const kW = ctx.measureText(row.k).width;
        row.seg.forEach(sname => {
          const on = sname === row.segOn;
          rr(ctx, sx + bw / 2, cy - bhSeg / 2 + bw / 2, bwSeg - bw, bhSeg - bw, X(1.4));
          ctx.fillStyle = on ? C.burg : C.white; ctx.fill();
          ctx.strokeStyle = on ? C.burg : '#C9BBA6'; ctx.lineWidth = X(0.3); ctx.stroke();
          text(ctx, sname, sx + bwSeg / 2, cy, { w: 600, pt: 7.8, color: on ? '#FBF6EC' : C.muted, align: 'center' });
          sx += bwSeg + bgap;
        });
      } else {
        fitText(ctx, row.v, c2CX + c2CW, cy, c2CW - Math.max(70, text(ctx, row.k, 0, 0, { w: 500, pt: 7.9, measureOnly: true })) - X(2.5),
          { w: 600, pt: 8.8, color: C.navy, align: 'right', minPt: 6.4 });
      }
      if (i < recipe.length - 1) {
        const ly = ky + rh;
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#D9CDBA'; ctx.lineWidth = bw;
        ctx.beginPath(); ctx.moveTo(c2CX, ly); ctx.lineTo(c2CX + c2CW, ly); ctx.stroke(); ctx.restore();
      }
      ky += rh;
    });

    // 03 주의사항
    let ay = row23Top + padTop23 + sec3Block;
    avRows.forEach((r, i) => {
      const textBlockH = Math.max(1, r.lines.length) * avLineH;
      const cy0 = ay + X(1.65) + avLineH / 2 + X(0.25);
      const cx = c3CX + avIconD / 2;
      if (r.it.ok) drawIconCheck(ctx, cx, cy0, avIconD);
      else drawIconCross(ctx, cx, cy0, avIconD);
      const tx3 = c3CX + avIconD + avGap;
      ctx.font = '600 ' + F(8.45).toFixed(2) + 'px ' + FONT_SANS;
      r.lines.forEach((ln, li) => {
        text(ctx, ln, tx3, ay + X(1.65) + avLineH * (li + 0.5), { w: 600, pt: 8.45, color: '#3A1B20' });
      });
      if (i < avRows.length - 1) {
        const ly = ay + r.h;
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#E3CFC8'; ctx.lineWidth = bw;
        ctx.beginPath(); ctx.moveTo(c3CX, ly); ctx.lineTo(c3CX + c3CW, ly); ctx.stroke(); ctx.restore();
      }
      ay += r.h;
    });
    ay += X(2.1);
    // 메모 박스
    rr(ctx, c3CX + bw / 2, ay + bw / 2, c3CW - bw, avNoteH - bw, X(2));
    ctx.fillStyle = '#FFFDFB'; ctx.fill();
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#D3ADA5'; ctx.lineWidth = bw; ctx.stroke(); ctx.restore();
    avNoteLines.forEach((ln, li) => {
      text(ctx, ln, c3CX + bw + notePad, ay + bw + notePad + noteLineH * (li + 0.5), { w: 400, pt: 6.85, color: '#7A5A52' });
    });

    /* ── 04 7일 체크표 (네이비) ── */
    const s4Top = row23Top + row23H + X(3.9);
    const padT4 = X(4.8), padB4 = X(4.8), padL4 = X(6.0), padR4 = X(5.2);
    const s4CX = cardX + padL4, s4CW = X(116);
    const s4SecBlock = SEC_CONTENT_H + X(1.7) + bw + X(1.7);
    const s4SubH = F(7.0) * 1.25;
    const d1H = F(7.3), d2H = F(5.7), dayGap = X(0.55);
    const thH = d1H + dayGap + d2H + X(1.35);
    const row4H = X(7.35);
    const tableH = thH + bw + row4H * 4 - X(0.25);
    const s4H = padT4 + s4SecBlock + s4SubH + X(2.2) + tableH + padB4;
    rr(ctx, cardX + bw / 2, s4Top + bw / 2, cardW - bw, s4H - bw, X(3));
    ctx.fillStyle = cssGrad(ctx, cardX, s4Top, cardW, s4H, 112, [[0, '#131D33'], [0.56, '#1E2A47'], [1, '#27365B']]);
    ctx.fill();
    secHead(s4CX, s4Top + padT4, s4CW, '04', K.s4Title, K.s4En,
      { numCol: '#D9BE90', titleCol: '#FBF6EC', enCol: '#C9A86E', lineCol: 'rgba(184,150,88,0.5)' });
    text(ctx, K.s4Sub, s4CX, s4Top + padT4 + s4SecBlock + s4SubH / 2, { w: 400, pt: 7.0, color: 'rgba(247,239,224,0.74)' });

    // 표
    const tblTop = s4Top + padT4 + s4SecBlock + s4SubH + X(2.2);
    const dayW = s4CW * (9.55 / (53.1 + 7 * 9.55));
    const col1W = s4CW - dayW * 7;
    const thCy1 = tblTop + d1H / 2;
    const thCy2 = tblTop + d1H + dayGap + d2H / 2;
    text(ctx, '홈케어 항목', s4CX + X(0.4), tblTop + (d1H + dayGap + d2H) / 2, { w: 600, pt: 6.7, color: '#D9BE90', ls: 0.14 });
    const vDate = m.date || fmtDate(new Date());
    for (let i = 0; i < 7; i++) {
      const dcx = s4CX + col1W + dayW * (i + 0.5);
      text(ctx, 'DAY ' + (i + 1), dcx, thCy1, { fam: FONT_CORM, w: 600, pt: 7.3, color: '#F3E2BE', ls: 0.06, align: 'center' });
      const dd = parseDs(addDays(vDate, i));
      text(ctx, pad2(dd.getMonth() + 1) + '.' + pad2(dd.getDate()), dcx, thCy2, { w: 400, pt: 5.7, color: 'rgba(247,239,224,0.60)', align: 'center' });
    }
    ctx.strokeStyle = 'rgba(184,150,88,0.5)'; ctx.lineWidth = X(0.3);
    ctx.beginPath(); ctx.moveTo(s4CX, tblTop + thH); ctx.lineTo(s4CX + s4CW, tblTop + thH); ctx.stroke();
    const cbS = X(3.7);
    K.s4Rows.forEach((rowTxt, ri) => {
      const ry = tblTop + thH + bw + ri * row4H;
      const cy = ry + row4H / 2;
      text(ctx, rowTxt, s4CX + X(0.4), cy, { w: 600, pt: 8.6, color: '#FBF6EC' });
      for (let j = 0; j < 7; j++) {
        const ccx = s4CX + col1W + dayW * (j + 0.5);
        rr(ctx, ccx - cbS / 2, cy - cbS / 2, cbS, cbS, X(0.9));
        ctx.strokeStyle = 'rgba(247,239,224,0.62)'; ctx.lineWidth = X(0.32); ctx.stroke();
      }
      if (ri < K.s4Rows.length - 1) {
        ctx.strokeStyle = 'rgba(247,239,224,0.15)'; ctx.lineWidth = X(0.25);
        ctx.beginPath(); ctx.moveTo(s4CX, ry + row4H); ctx.lineTo(s4CX + s4CW, ry + row4H); ctx.stroke();
      }
    });

    // QR 카드
    const qrcW = X(47);
    const qPadT = X(3.5), qPadB = X(3.4);
    const qrSize = X(21.4);
    const qlH = F(6.2), qdH = F(11.6), qsH = F(6.7), quH = F(6.5), qcH = F(6.55);
    const qrcH = qPadT + qlH + X(1.35) + qdH + X(1.05) + qsH + X(2.2) + qrSize + X(1.25) + quH + X(1.25) + qcH + qPadB;
    const qrcX = cardX + cardW - padR4 - qrcW;
    const qrcY = s4Top + (s4H - qrcH) / 2;
    rr(ctx, qrcX, qrcY, qrcW, qrcH, X(2.6)); ctx.fillStyle = C.white; ctx.fill();
    const qcx = qrcX + qrcW / 2;
    let qy = qrcY + qPadT;
    text(ctx, '다음 추천 관리일', qcx, qy + qlH / 2, { w: 600, pt: 6.2, color: '#9A7A40', ls: 0.19, align: 'center' });
    qy += qlH + X(1.35);
    const nextMain = fmtKoreanDate(m.nextDate) || '—';
    fitText(ctx, nextMain, qcx, qy + qdH / 2, qrcW - X(6.4), { fam: FONT_SERIF, w: 600, pt: 11.6, color: C.navy, align: 'center', minPt: 8.5 });
    qy += qdH + X(1.05);
    fitText(ctx, m.nextSub || '', qcx, qy + qsH / 2, qrcW - X(6), { w: 500, pt: 6.7, color: '#7A6E62', align: 'center', minPt: 5.8 });
    qy += qsH + X(2.2);
    if (assets && assets.qr) {
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.qr, qcx - qrSize / 2, qy, qrSize, qrSize);
      ctx.restore();
    }
    qy += qrSize + X(1.25);
    text(ctx, 'litt.ly/eolgulbit.com', qcx, qy + quH / 2, { fam: FONT_CORM, w: 600, pt: 6.5, color: '#8C7B6E', ls: 0.05, align: 'center' });
    qy += quH + X(1.25);
    text(ctx, '찍으면 예약 · 안내 링크', qcx, qy + qcH / 2, { w: 600, pt: 6.55, color: C.navy, align: 'center' });

    /* ── 원장 한마디 ── */
    const noteTop = s4Top + s4H + X(3.9);
    const nPadT = X(3.1), nPadB = X(3.1), nPadL = X(4.4), nPadR = X(5.0);
    const barW = X(1.3), barGap = X(4.2), nlW = X(28), qmGap = X(2.6);
    const nX = cardX + bw + nPadL;
    const nlX = nX + barW + barGap;
    const qmX = nlX + nlW;
    ctx.font = '600 ' + F(30).toFixed(2) + 'px ' + FONT_CORM;
    const qmW = ctx.measureText('“').width;
    const nTextX = qmX + qmW + qmGap;
    const nTextW = (cardX + cardW - bw - nPadR) - nTextX;
    const dirText = String(m.director || '').replace(/\s+/g, ' ').trim();
    // 9.15pt 2줄 → 넘치면 글자를 조금씩 줄여 카드 안에 맞춤(최대 3줄, 푸터와 겹침 0)
    let dirPt = 9.15, dirLh = 1.62, dirLines = [];
    for (const cfg of [[9.15, 1.62, 2], [8.4, 1.55, 2], [8.0, 1.5, 3], [7.4, 1.45, 3]]) {
      ctx.font = '400 ' + F(cfg[0]).toFixed(2) + 'px ' + FONT_SERIF;
      const linesNoCap = wrapLines(ctx, dirText, nTextW, 0);
      if (linesNoCap.length <= cfg[2]) {
        dirPt = cfg[0]; dirLh = cfg[1]; dirLines = linesNoCap;
        break;
      }
      if (cfg[0] === 7.4) {
        dirPt = cfg[0]; dirLh = cfg[1];
        ctx.font = '400 ' + F(dirPt).toFixed(2) + 'px ' + FONT_SERIF;
        dirLines = wrapLines(ctx, dirText, nTextW, 3);
      }
    }
    if (!dirLines.length) {
      ctx.font = '400 ' + F(dirPt).toFixed(2) + 'px ' + FONT_SERIF;
      dirLines = wrapLines(ctx, dirText, nTextW, 3);
    }
    const dirLineH = F(dirPt) * dirLh;
    const nlH = F(9) * 1.1 + X(1.2) + F(5.9);
    const noteContentH = Math.max(dirLines.length * dirLineH, nlH);
    const noteH = nPadT + noteContentH + nPadB + 2 * bw;
    drawCard(cardX, noteTop, cardW, noteH, C.white, '#E8DDCB');
    // 골드 세로 바
    const barH = noteH - 2 * (bw + nPadT);
    rr(ctx, nX, noteTop + bw + nPadT, barW, barH, barW / 2);
    const bg2 = ctx.createLinearGradient(0, noteTop + nPadT, 0, noteTop + nPadT + barH);
    bg2.addColorStop(0, '#B89658'); bg2.addColorStop(1, '#E0C794');
    ctx.fillStyle = bg2; ctx.fill();
    // 라벨
    text(ctx, '원장 한마디', nlX, noteTop + bw + nPadT + F(9) * 1.1 / 2, { fam: FONT_SERIF, w: 600, pt: 9, color: C.burg, ls: 0.01 });
    text(ctx, "DIRECTOR'S NOTE", nlX, noteTop + bw + nPadT + F(9) * 1.1 + X(1.2) + F(5.9) / 2, { fam: FONT_CORM, w: 600, pt: 5.9, color: C.gold, ls: 0.22 });
    // 인용부호
    text(ctx, '“', qmX, noteTop + bw + nPadT + F(30) * 0.42, { fam: FONT_CORM, w: 600, pt: 30, color: '#D9BE90' });
    // 본문
    dirLines.forEach((ln, i) => {
      text(ctx, ln, nTextX, noteTop + bw + nPadT + dirLineH * (i + 0.5), { fam: FONT_SERIF, w: 400, pt: dirPt, color: C.ink });
    });

    /* ── 푸터 (하단 고정) ── */
    const f1Segs = ['얼굴빛에스테틱', '전주시 덕진구 추탄로 60, 덕일빌딩 2층 202호', '하가더루벤스 아파트 맞은편', '010-7275-4649'];
    const sepD = X(1.0), sepM = X(1.9);
    let f1Pt = 6.9;
    const f1TotalW = pt => {
      ctx.font = '500 ' + F(pt).toFixed(2) + 'px ' + FONT_SANS;
      const tw = f1Segs.reduce((a, s) => a + ctx.measureText(s).width, 0);
      return tw + (f1Segs.length - 1) * (2 * sepM + sepD);
    };
    while (f1Pt > 5.4 && f1TotalW(f1Pt) > W - PADX * 2) f1Pt -= 0.1;
    ctx.font = '500 ' + F(f1Pt).toFixed(2) + 'px ' + FONT_SANS;
    let fx = (W - f1TotalW(f1Pt)) / 2;
    const f1Cy = X(280.35);
    f1Segs.forEach((seg, i) => {
      text(ctx, seg, fx, f1Cy, { w: 500, pt: f1Pt, color: '#6F645B' });
      ctx.font = '500 ' + F(f1Pt).toFixed(2) + 'px ' + FONT_SANS;
      fx += ctx.measureText(seg).width;
      if (i < f1Segs.length - 1) {
        fx += sepM;
        ctx.save(); ctx.translate(fx + sepD / 2, f1Cy + X(0.32)); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#C2A26A'; ctx.fillRect(-sepD / 2, -sepD / 2, sepD, sepD); ctx.restore();
        fx += sepD + sepM;
      }
    });
    text(ctx, '이 리포트는 개인 관리 기록이며, 의학적 진단이나 치료를 대신하지 않습니다.', W / 2, X(284.3),
      { w: 400, pt: 6.2, color: '#9C9184', align: 'center' });

    return { width: W, height: H };
  }

  /* ── 에셋 로더 ────────────────────────────────────────── */
  let assetPromise = null;
  function loadImage(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }
  function loadAssets() {
    if (assetPromise) return assetPromise;
    const jobs = [loadImage(ASSET_BASE + 'seal_ivory.png'), loadImage(ASSET_BASE + 'qr_littly.png')]
      .concat(ICON_FILES.map(n => loadImage(ASSET_BASE + n + '.svg')));
    assetPromise = Promise.all(jobs).then(arr => {
      const icons = {};
      ICON_FILES.forEach((n, i) => { icons[n] = arr[i + 2]; });
      return { seal: arr[0], qr: arr[1], icons };
    });
    return assetPromise;
  }

  window.CareReport = {
    W: CR_W, H: CR_H, KINDS, ICON_FILES,
    draw, loadAssets,
    autoLevels, buildRecipe, defaultDirectorNote,
    maskName, detectKind, mapPressure, formatAroma,
    fmtDate, addDays, diffDays, fmtKoreanDate
  };
})();
