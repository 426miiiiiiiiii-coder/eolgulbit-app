/* ────────────────────────────────────────────────────────────
   케어 리포트 v4.1 (2026-12-30) — 차팅 연동 · 사진 없는 피부/바디 리포트
   · v4.1: `04 핵심 홈케어 가이드` 3줄을 오늘 관리 중점(focus) 항목에 맞춰 자동 조합
          (관리 중점 우선 → 보통 → 기본 공통 팁, 중복 없이 정확히 3줄 · 모달에서 직접 수정·자동 채우기)
   · 순수 클라이언트 <canvas> 1240×1754 (A4 비율) 렌더 → PNG 저장 / 공유
   · v4 업그레이드 (4개 AI 만장일치 TOP 3 반영)
       ① 상단 `1회차 → 오늘` 비교 블록(연도 포함 날짜 · 핵심 3항목 state→state) + `다음 5회 목표` 1줄
          (1회차는 `첫 맞춤 기준점 기록` 1줄, 기록 없으면 추정 금지 · 10회차는 `10회차 누적 정리` 라벨)
       ② 항목별 방향 표시(↑ 높을수록 양호 / ↓ 낮을수록 양호) · 배지 `양호 / 보통 / 관리 중점` 통일
          · 유분 과다 시 장벽 크림 이유 1줄 · 바디 압 강도 안내 · 원장 한마디 4단 2문장
       ③ 48시간 기준 통일 · `기기 · 마스크` 라벨 · 아로마 쉬운 표기 · 효능 단정 표현 0건 · 물 1L~1.5L 통일
          · 작은 글씨 소폭 확대 · 모달에 예약 링크 복사 버튼
   · 디자인: 버건디 #5B1924 · 네이비 #1E2A47 · 골드 #B89658 · 세이지 #3D5A50
   ──────────────────────────────────────────────────────────── */
(function () {
  const CR_W = 1240, CR_H = 1754;
  const MM = CR_W / 210;            // 1mm → px (5.904762)
  const PT = 0.352778 * MM;         // 1pt → px (2.08333)
  const X = v => v * MM;            // mm
  const F = pt => pt * PT;          // pt → px

  const C = {
    burg: '#5B1924', navy: '#1E2A47', gold: '#B89658',
    bg: '#F7F4EF', white: '#FFFFFF', ink: '#2A2320',
    muted: '#8C7B6E', tileBg: '#FCFAF6', tileBorder: '#ECE2D2',
    tileRose: '#F8ECEE', tileGold: '#F8F1E3', tileNavy: '#EAEEF6',
    blush: '#FAEFEA', blushBorder: '#ECD8D0',
    sage: '#3D5A50', sageBg: '#E7EEE9', sageBorder: '#C3D5CB',
    warmGray: '#73685C', warmGrayBg: '#F1ECE3', warmGrayBorder: '#DED4C3'
  };
  const FONT_SANS = "Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans CJK KR', sans-serif";
  const FONT_SERIF = "NotoSerifKR, 'Noto Serif KR', 'Noto Serif CJK KR', serif";
  const FONT_CORM = "Cormorant, Georgia, 'Times New Roman', serif";

  /* ── 상태 배지 3단계 (양호 · 보통 · 관리 중점) ─────────────── */
  const BADGE = {
    good: { label: '양호', bg: '#E7EEE9', fg: '#3D5A50', border: '#C3D5CB' },
    mid: { label: '보통', bg: '#F1ECE3', fg: '#73685C', border: '#DED4C3' },
    focus: { label: '관리 중점', bg: '#5B1924', fg: '#FDF8EE', border: '#5B1924' }
  };
  /* 아로마 영문 코드 → 고객이 바로 읽는 한 단어 설명 */
  const BLEND_WORD = { BALANCE: '밸런싱', ENERGY: '활력', RELAX: '이완', LOVE: '릴랙싱', PURIFY: '정화', FOCUS: '리프레시', HARMONY: '조화' };

  /* ── [v4.1] 항목별 핵심 홈케어 팁 (일상어 1줄) ───────────────
     관리 중점(focus) 항목이 있으면 그 항목의 팁을 먼저, 3줄이 덜 차면 보통(3점) → 기본 공통 팁 순으로 채운다 */
  const HOMECARE_TIPS = {
    skin: {
      moist: '미온수 클렌징 · 수분·장벽 보습 겹바르기',
      oil: '가벼운 보습 · 유분 많은 크림 얇게',
      tone: '자외선 차단 꼼꼼히 · 수분 챙기기',
      pigment: '외출 전 자외선 차단 · 덧바르기 챙기기',
      firm: '턱선·볼 위로 가볍게 바르기 · 충분한 수면',
      wrinkle: '건조 부위 보습 · 찡그림 습관 줄이기',
      pore: '미온수 클렌징 · 피지 자극·손 만짐 피하기',
      temp: '뜨거운 물·사우나 피하기 · 진정 보습'
    },
    body: {
      neck: '어깨·목 5분 가볍게 스트레칭',
      back: '가슴 펴는 기지개 · 등 따뜻하게',
      trap: '턱 당긴 바른 자세 · 온찜질 10분',
      leg: '잠들기 전 다리 올리기 10분',
      fatigue: '일찍 눕기 · 충분한 수면 챙기기',
      circ: '미온수 충분히 마시기 (1L~1.5L)'
    }
  };

  const ASSET_BASE = './assets/care-report/';
  const ICON_FILES = ['m1_dry', 'm_oil', 'm3_cheek', 'm_itch', 'm2_flake', 'lift', 'm_pore', 'm4_neck',
    'back', 'trap', 'legs', 'l_energy', 'l3_circulation', 'm_tone', 'm_wrinkle', 'm_pigment', 'm_temp'];

  /* ── 리포트 종류별 문구·항목 ─────────────────────────────── */
  /* polarity: 'good' = 점수가 높을수록 좋음 / 'warn' = 점수가 높을수록 관리 필요 */
  const KINDS = {
    skin: {
      ebType: '얼굴빛 케어',
      title: '얼굴빛 케어 리포트',
      subtitle: '오늘의 피부를 살피고, 집에서 이어갈 홈케어를 한 장에 정리했습니다.',
      s1Title: '오늘의 피부 상태 체크', s1En: 'SKIN CONDITION',
      s1Sub: '봄텍 A-ONE Smart 8항목 기준',
      per: 2, tile: 'sk',
      /* 봄텍 A-ONE Smart 공식 8항목 — 연관 지표 1:1 짝 배치
         (수분↔유분 · 피부톤↔색소침착 · 탄력↔주름 · 모공↔피부온도)
         ord = A-ONE 공식 순번(동률 정렬 기준), 배열 순서 = 2열×4행 표시 순서 */
      items: [
        { id: 'moist', name: '수분', icon: 'm1_dry', tint: 'navy', polarity: 'good', base: 2, ord: 1, states: ['매우 건조', '건조', '보통', '촉촉', '충분'] },
        { id: 'oil', name: '유분', icon: 'm_oil', tint: 'gold', polarity: 'warn', base: 3, ord: 5, states: ['적음', '적정', '보통', '과다', '심함'] },
        { id: 'tone', name: '피부톤', icon: 'm_tone', tint: 'gold', polarity: 'good', base: 3, ord: 3, states: ['어두움', '다소 어두움', '보통', '맑음', '매우 맑음'] },
        { id: 'pigment', name: '색소침착', icon: 'm_pigment', tint: 'gold', polarity: 'warn', base: 2, ord: 7, states: ['없음', '옅음', '보통', '뚜렷', '짙음'] },
        { id: 'firm', name: '탄력', icon: 'lift', tint: 'rose', polarity: 'good', base: 3, ord: 2, states: ['매우 처짐', '처짐', '보통', '탄탄', '매우 탄탄'] },
        { id: 'wrinkle', name: '주름', icon: 'm_wrinkle', tint: 'rose', polarity: 'warn', base: 2, ord: 6, states: ['없음', '옅음', '보통', '뚜렷', '깊음'] },
        { id: 'pore', name: '모공', icon: 'm_pore', tint: 'navy', polarity: 'warn', base: 3, ord: 4, states: ['매우 작음', '작음', '보통', '넓음', '매우 넓음'] },
        { id: 'temp', name: '피부온도', icon: 'm_temp', tint: 'rose', polarity: 'warn', base: 3, ord: 8, states: ['낮음', '약간 낮음', '보통', '약간 높음', '높음'] }
      ],
      s2Title: '오늘의 맞춤 레시피', s2En: "TODAY'S RECIPE",
      s3Title: '관리 후 48시간 피해야 할 것',
      s3Note: '붉어짐 · 따가움이 이어지면 무리하지 말고\n카톡으로 알려 주세요.',
      s3Items: [
        { t: '뜨거운 사우나 · 찜질' }, { t: '과음 · 짠 야식' },
        { t: '격한 운동 · 많은 땀' }, { t: '각질제거제 · 자극성 기능성 화장품' }
      ],
      s4Title: '핵심 홈케어 가이드', s4En: 'HOME CARE',
      s4Sub: '오늘 확인한 피부 포인트를 집에서 가볍게 이어가세요.',
      s4Rows: ['미온수 · 약산성 클렌징', '충분한 보습 · 장벽 크림', '자외선 차단 · 미온수 1L~1.5L']
    },
    body: {
      ebType: '체형빛 케어',
      title: '체형빛 케어 리포트',
      subtitle: '오늘의 몸 컨디션을 살피고, 집에서 이어갈 생활습관을 한 장에 정리했습니다.',
      s1Title: '오늘의 바디 컨디션 체크', s1En: 'BODY CONDITION',
      per: 2, tile: 'bd',
      items: [
        { id: 'neck', name: '목·어깨 긴장', icon: 'm4_neck', tint: 'rose', polarity: 'warn', base: 3, states: ['없음', '약간 뻐근', '보통', '뻐근', '심함'] },
        { id: 'back', name: '등·견갑', icon: 'back', tint: 'navy', polarity: 'warn', base: 3, states: ['없음', '약간 결림', '보통', '결림', '심함'] },
        { id: 'trap', name: '승모근', icon: 'trap', tint: 'rose', polarity: 'warn', base: 3, states: ['없음', '약간 뭉침', '보통', '뭉침', '심함'] },
        { id: 'leg', name: '하체 부종', icon: 'legs', tint: 'navy', polarity: 'warn', base: 2, states: ['없음', '약간 붓기', '보통', '붓기', '심함'] },
        { id: 'fatigue', name: '피로도', icon: 'l_energy', tint: 'gold', polarity: 'warn', base: 3, states: ['없음', '약간 피로', '보통', '피로', '매우 피로'] },
        /* 순환감은 점수가 높을수록 좋은 항목 (polarity: good) — 1~2점 집중 / 3점 보통 / 4~5점 좋음 */
        { id: 'circ', name: '순환감', icon: 'l3_circulation', tint: 'gold', polarity: 'good', base: 2, states: ['매우 느림', '느림', '보통', '원활', '아주 좋음'] }
      ],
      s2Title: '오늘의 수기관리 & 아로마 레시피', s2En: 'RECIPE',
      s3Title: '관리 후 48시간 주의사항',
      s3Note: '뻐근함이 48시간 정도 이어질 수 있어요.\n미온수를 자주 마시고, 불편하면 바로 알려 주세요.',
      s3Groups: [
        { label: '피할 것', tone: 'avoid', items: ['과음 · 찬 음료는 피하기', '무리한 운동은 48시간 쉬기'] },
        { label: '챙길 것', tone: 'keep', items: ['미온수 자주 마시기', '충분한 수면 취하기'] }
      ],
      s4Title: '핵심 홈케어 가이드', s4En: 'HOME CARE',
      s4Sub: '오늘 확인한 바디 포인트를 집에서 가볍게 이어가세요.',
      s4Rows: ['미온수 충분히 마시기 (1L~1.5L)', '어깨 · 목 5분 스트레칭', '다리 올리기 · 일찍 눕기']
    }
  };

  /* ── 유틸 ─────────────────────────────────────────────── */
  function pad2(n) { return String(n).padStart(2, '0'); }
  function clampLv(v) { return Math.max(1, Math.min(5, Math.round(Number(v) || 3))); }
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
  function fmtShortDate(ds, refDs) {
    const d = parseDs(ds);
    if (!d) return '';
    const r = parseDs(refDs);
    const md = (d.getMonth() + 1) + '.' + pad2(d.getDate());
    if (r && r.getFullYear() !== d.getFullYear()) return String(d.getFullYear()).slice(2) + '.' + md;
    return md;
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
  /* [v4.1] 브랜드 프로그램명 표시용 — DB 원본 `빛채(담)`·`정돈(결)`은 그대로 두고 리포트에는 `빛채;담`·`정돈;결`로 출력
     · 2글자 브랜드명 + (1글자 한글) 패턴만 `;`로 변환 — `(60분 · 90,000원)` 같은 일반 괄호는 건드리지 않는다 */
  function fmtProgName(name) {
    return String(name == null ? '' : name).replace(/(정돈|빛채|향연|온전|흐름|균형)\s*\(\s*(결|담|쉼|율|선|정)\s*\)/g, '$1;$2');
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
      /* 예: `4번 Heart(LOVE·로즈+일랑일랑)` → `로즈 · 일랑일랑 (릴랙싱)` — 영문 내부 코드명 대신 쉬운 한 단어 */
      const m = part.match(/^\d+\s*번\s*[A-Za-z]+(?:\s+[A-Za-z]+)*\s*\(([A-Za-z]+)\s*[·.]\s*([^()]+)\)\s*$/);
      if (m) {
        const easy = BLEND_WORD[String(m[1]).toUpperCase()];
        const names = m[2].replace(/\+/g, ' · ').trim();
        return easy ? names + ' (' + easy + ')' : names;
      }
      return part.trim().replace(/\s*블렌딩\s*/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').trim();
    }).filter(Boolean).join(' / ');
  }
  function splitSeq(s) {
    return String(s || '').split(/→|->|,|\n|\//).map(x => x.trim()).filter(Boolean);
  }
  /* 2026.10.01 — 연도 포함 날짜 표기 (비교 블록용) */
  function fmtDotDate(ds) {
    const d = parseDs(ds);
    if (!d) return '';
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  /* ── 상태 배지 (polarity 기준) ─────────────────────────── */
  function badgeOf(it, lv) {
    const l = clampLv(lv);
    if (l === 3) return { key: 'mid', label: BADGE.mid.label };
    const good = it && it.polarity === 'good';
    const positive = good ? l >= 4 : l <= 2;
    return positive ? { key: 'good', label: BADGE.good.label } : { key: 'focus', label: BADGE.focus.label };
  }
  /* 항목별 방향 표시 — good: ↑ 높을수록 양호 / warn: ↓ 낮을수록 양호 */
  function polarityDirText(it) {
    return it && it.polarity === 'good' ? '↑ 높을수록 양호' : '↓ 낮을수록 양호';
  }
  function polarityDirArrow(it) {
    return it && it.polarity === 'good' ? '↑' : '↓';
  }

  /* ── `1회차 → 오늘` 비교 (실제 저장된 1회차 기록만 — 추정 금지) ──
     · 핵심 최대 3항목: 개선 큰 순 → 변화 없음 → 나머지 (동률은 A-ONE 순번)
     · 변화가 없는 항목도 그대로 보여 준다 */
  function buildCompare(kind, curLevels, first) {
    if (!first || !first.levels) return null;
    const K = KINDS[kind === 'body' ? 'body' : 'skin'];
    const cur = curLevels || {};
    const rows = [];
    K.items.forEach((it, idx) => {
      const f = Number(first.levels[it.id]), c = Number(cur[it.id]);
      if (!(f >= 1 && f <= 5) || !(c >= 1 && c <= 5)) return;
      const delta = c - f;
      const improved = it.polarity === 'good' ? delta > 0 : delta < 0;
      rows.push({
        id: it.id, name: it.name, from: f, to: c, delta, mag: Math.abs(delta), improved,
        fromState: it.states[f - 1], toState: it.states[c - 1],
        ord: it.ord != null ? it.ord : idx + 1, idx
      });
    });
    if (!rows.length) return null;
    const rank = r => (r.improved ? 0 : (r.delta === 0 ? 1 : 2));
    rows.sort((a, b) => {
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      if (b.mag !== a.mag) return b.mag - a.mag;
      return a.ord - b.ord;
    });
    return { date: first.date || '', kind: first.kind || kind, items: rows.slice(0, 3), total: rows.length };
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
      // A-ONE Smart 8항목 매핑 — 차팅 태그 → 항목 점수
      if (/속건조|건조/.test(tags)) set('moist', 1);
      if (/홍조|열감|붉은/.test(tags)) set('temp', Math.max(lv.temp, 4));
      if (/트러블/.test(tags)) { plus('temp', 1); plus('oil', 1); }
      if (/모공|피지/.test(tags)) { set('pore', Math.max(lv.pore, 4)); set('oil', Math.max(lv.oil, 4)); }
      if (/각질|들뜸/.test(tags)) { set('moist', Math.min(lv.moist, 2)); set('tone', Math.min(lv.tone, 2)); }
      if (/예민|민감/.test(tags)) set('temp', Math.max(lv.temp, 4));
      if (/탄력/.test(tags)) set('firm', Math.min(lv.firm, 2));
      if (/안색|칙칙/.test(tags)) set('tone', Math.min(lv.tone, 2));
    } else {
      if (/승모근/.test(tags)) { set('trap', Math.max(lv.trap, 4)); plus('neck', 1); }
      if (/부기/.test(tags)) set('leg', Math.max(lv.leg, 4));
      /* 순환감은 polarity good — 림프정체 태그는 점수를 낮춰 '느림(집중)'으로 */
      if (/림프/.test(tags)) { set('circ', Math.min(lv.circ, 2)); plus('leg', 1); }
      if (/트러블|예민/.test(tags)) plus('fatigue', 1);
    }
    return lv;
  }

  /* ── 02 레시피 자동 문구 ──────────────────────────────── */
  function buildRecipe(kind, src) {
    const aroma = formatAroma(src.aroma);
    const noteLine = String(src.note || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
    const seq = splitSeq(src.careDetail);
    const lv = src.levels || {};
    if (kind === 'skin') {
      const hand = seq.filter(x => /데콜테|수기|림프|스톤|두피/.test(x));
      const base = seq.filter(x => /스티머|히팅|앰플|크라이오|초음파|팩/.test(x));
      /* `데콜테 · 페이스수기 중심 수기 정돈` → `데콜테 · 페이스 수기 정돈` (단어 중복 제거) */
      const handClean = hand.map(x => String(x).replace(/수기/g, ' 수기').replace(/\s+/g, ' ').trim());
      const handJoin = handClean.join(' · ');
      const handVal = hand.length
        ? (/수기/.test(handJoin) ? handJoin + ' 정돈' : handJoin + ' 중심 수기 정돈')
        : '볼 · 턱선 중심 부드러운 수기 정돈';
      /* 유분 과다 시 장벽 크림을 권하는 이유 1줄 */
      const oilHigh = Number(lv.oil) >= 4;
      const memoRow = { k: '마무리 메모', v: noteLine || '장벽 크림 충분히 · 각질 제거는 쉬어요' };
      if (oilHigh) memoRow.sub = '유분 과다 → 수분·장벽 보호를 위해 얇게 보습';
      return [
        { k: '클렌징', v: '미온수 · 약산성 클렌저로 부드럽게' },
        { k: '아로마', v: aroma || '라벤더 · 베르가못 (이완)' },
        { k: '수기관리', v: handVal },
        { k: '기기 · 마스크', v: base.length ? base.join(' · ') : '세라마이드 앰플 + 수분 마스크 15분' },
        memoRow
      ];
    }
    const tags = String(src.skin || '');
    const parts = [];
    const add = t => { if (t && !parts.includes(t)) parts.push(t); };
    const seqHasLymph = seq.some(x => /림프/.test(x));
    if (/승모근/.test(tags)) add('목 · 어깨 · 승모근');
    if (/부기/.test(tags)) add('하체 부기');
    if (/림프/.test(tags) && !seqHasLymph) add('림프 순환');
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
      { k: '오늘의 아로마', v: aroma || '로즈마리 · 페퍼민트 (리프레시)' },
      { k: '관리 방식 · 도구', v: parts.join(' · ') },
      { k: '압 강도', seg: ['약', '중', '강'], segOn: src.pressure || '중', sub: '약: 순환 중심 · 강: 뭉친 부위 중심' },
      { k: '온열 · 마무리 메모', v: noteLine || '온열 아이백 후 따뜻한 수건으로 마무리' }
    ];
  }

  /* ── 고민/관리 중점 항목 고르기 (관리 중점 배지 우선, 없으면 최상위 1개) ── */
  function pickFocus(kind, levels) {
    const K = KINDS[kind === 'body' ? 'body' : 'skin'];
    const lv = {};
    const scored = K.items.map((it, idx) => {
      const l = clampLv((levels || {})[it.id] || it.base);
      lv[it.id] = l;
      return { it, l, sc: it.polarity === 'good' ? (6 - l) : l, ord: it.ord != null ? it.ord : idx + 1 };
    });
    const byScore = (a, b) => b.sc - a.sc || a.ord - b.ord;
    const focus = scored.filter(s => badgeOf(s.it, lv[s.it.id]).key === 'focus').sort(byScore);
    const picks = focus.length ? focus.slice(0, 2) : scored.slice().sort(byScore).slice(0, 1);
    return { picks, lv };
  }

  /* ── `다음 5회 목표` 자동값 — 관리 중점 항목 기반 간결 생성 ── */
  function defaultGoal(kind, levels) {
    return pickFocus(kind, levels).picks.map(s => s.it.name).join(' · ');
  }

  /* ── [v4.1] `04 핵심 홈케어 가이드` 3줄 자동 조합 ─────────────
     ① 관리 중점(focus) 항목을 점수·심각도(높은 sc, 동률은 A-ONE 순번) 순으로 최대 3줄
     ② 3줄이 덜 차면 보통(3점) 항목을 순번 순으로
     ③ 그래도 덜 차면 항목 종류 기본 공통 팁(s4Rows) → 남은 항목 팁 순으로
     · 같은 문구는 한 번만 · 항상 정확히 3줄 */
  function defaultHomecare(kind, levels) {
    const k = kind === 'body' ? 'body' : 'skin';
    const K = KINDS[k];
    const T = HOMECARE_TIPS[k];
    const scored = K.items.map((it, idx) => {
      const l = clampLv((levels || {})[it.id] || it.base);
      return { it, key: badgeOf(it, l).key, sc: it.polarity === 'good' ? (6 - l) : l, ord: it.ord != null ? it.ord : idx + 1 };
    });
    const byScore = (a, b) => b.sc - a.sc || a.ord - b.ord;
    const focus = scored.filter(s => s.key === 'focus').sort(byScore);
    const mid = scored.filter(s => s.key === 'mid').sort((a, b) => a.ord - b.ord);
    const rest = scored.slice().sort(byScore);
    const out = [], used = {};
    const norm = s => String(s).replace(/\s+/g, '');
    const add = t => {
      if (!t || out.length >= 3) return;
      const key = norm(t);
      if (used[key]) return;
      used[key] = true; out.push(t);
    };
    focus.forEach(s => add(T[s.it.id]));
    mid.forEach(s => add(T[s.it.id]));
    (K.s4Rows || []).forEach(add);
    rest.forEach(s => add(T[s.it.id]));
    return out.slice(0, 3);
  }
  /* 직접 수정값(custom) 3줄이 있으면 빈칸만 자동값으로 메워 항상 3줄로 맞춘다 */
  function resolveHomecare(kind, levels, custom) {
    const auto = defaultHomecare(kind, levels);
    if (!Array.isArray(custom)) return auto;
    return [0, 1, 2].map(i => String(custom[i] == null ? '' : custom[i]).trim() || auto[i]);
  }

  /* ── 원장 한마디 자동 문구 ──
     구조: 고민/관리 중점 → 오늘 상태 → 관리 이유 → 다음 계획 (자연스러운 2문장) */
  const SKIN_REASON = {
    moist: '수분이 부족하면 각질이 들뜨기 쉬워 보습을 충분히 채워 주는 데 집중했고',
    oil: '피지가 많을 땐 장벽 보호가 먼저라 수분·보습 중심으로 관리했고',
    pore: '모공은 유분·탄력을 함께 볼 때 변화가 잘 보여 수분·탄력 수기를 함께 했고',
    firm: '탄력은 수분과 함께 볼 때 변화가 잘 보여 보습·탄력 수기를 함께 했고',
    wrinkle: '잔주름은 건조함이 더해지면 눈에 띄기 쉬워 보습을 충분히 채워 주는 데 집중했고',
    tone: '피부톤은 진정과 보습을 함께 챙길 때 변화가 잘 보여 자극을 줄여 관리했고',
    pigment: '색소침착은 자외선 차단과 보습을 함께 챙길 때 변화가 잘 보여 진정·보습 위주로 관리했고',
    temp: '열감이 있을 땐 자극을 줄이고 진정부터 챙기는 게 좋아 진정 중심으로 관리했고'
  };
  const BODY_REASON = {
    neck: '목·어깨 긴장은 그대로 두면 등까지 굳기 쉬워',
    back: '등·견갑 결림은 자세와 함께 풀어 줄 때 편안해지기 쉬워',
    trap: '승모근 뭉침은 목·어깨 긴장과 함께 풀어야 편해져서',
    leg: '하체 부종은 순환과 함께 풀어 줄 때 가벼워짐을 체감하기 쉬워',
    fatigue: '피로가 쌓이면 근육이 뭉치기 쉬워',
    circ: '순환이 느리면 붓기와 피로가 쌓이기 쉬워'
  };
  function defaultDirectorNote(kind, levels, opts) {
    opts = opts || {};
    const { picks, lv } = pickFocus(kind, levels);
    const names = picks.map(s => s.it.name).join('·');
    const states = picks.map(s => s.it.name + '(' + s.it.states[lv[s.it.id] - 1] + ')').join('·');
    const firstId = picks[0].it.id;
    const head = '고민이신 ' + names + ' 항목을 중심으로 살펴보니 ' + states + ' 상태였어요.';
    if (kind === 'skin') {
      const reason = SKIN_REASON[firstId] || '수분과 장벽을 함께 챙기는 게 좋아 보습 중심으로 관리했고';
      return head + ' ' + reason + ', 48시간은 각질 제거를 쉬며 다음 방문 때 ' + names + ' 변화를 함께 살펴볼게요.';
    }
    const p = opts.pressure || '중';
    const method = p === '강'
      ? '림프 순환은 부드럽게, 뭉친 부위는 압을 높여 풀어 드렸고'
      : (p === '약' ? '부드러운 압으로 순환을 천천히 도와드렸고' : '결리는 부위를 중심으로 편안한 압으로 풀어 드렸고');
    const reason = BODY_REASON[firstId] || '뭉친 부위를 중심으로 풀어 드렸고';
    return head + ' ' + reason + ' ' + method + ', 다음 방문 때 ' + names + ' 변화를 함께 살펴볼게요.';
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
  // 텍스트를 그리고 그려진 폭(px)을 돌려준다
  function text(ctx, s, x, y, o) {
    o = o || {};
    ctx.font = (o.w || 400) + ' ' + F(o.pt || 9).toFixed(2) + 'px ' + (o.fam || FONT_SANS);
    ctx.fillStyle = o.color || C.ink;
    ctx.textBaseline = 'middle';
    ctx.textAlign = o.align || 'left';
    const ls = o.ls ? F(o.pt || 9) * o.ls : 0;
    const wd = ls ? spacedWidth(ctx, s, ls) : ctx.measureText(String(s)).width;
    if (o.measureOnly) return wd;
    if (ls) {
      drawSpaced(ctx, s, x, y, ls, o.align || 'left');
      ctx.textAlign = 'left';
      return wd;
    }
    ctx.fillText(s, x, y);
    if ((o.align || 'left') !== 'left') ctx.textAlign = 'left';
    return wd;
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
    return { pt: pt, w: ctx.measureText(str).width };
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
    // d = 지름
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
    const kind = m.kind === 'body' ? 'body' : 'skin';
    const K = KINDS[kind];
    const levels = m.levels || {};
    const hcLines = resolveHomecare(kind, levels, m.homecare);
    const W = CR_W, H = CR_H, PADX = X(14);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const cardX = PADX, cardW = W - PADX * 2;
    const bw = Math.max(1, X(0.28));
    const FOOTER_LIMIT = X(286.0);

    function drawCard(x, y, w, h, fill, stroke, radiusMm) {
      rr(ctx, x + bw / 2, y + bw / 2, w - bw, h - bw, X(radiusMm == null ? 3 : radiusMm));
      ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = bw; ctx.stroke(); }
    }

    /* ── 섹션 헤더 공통 치수 ── */
    const SEC_CONTENT_H = Math.max(F(19) * 0.86, F(16.2));
    const SEC_PAD_BELOW = X(2.8);
    const SEC_HEAD_H = SEC_CONTENT_H + X(2.0) + bw + SEC_PAD_BELOW;
    function secHead(x, y, cw, num, titleTxt, enTxt, opt) {
      opt = opt || {};
      const numCol = opt.numCol || C.gold, titleCol = opt.titleCol || C.burg, enCol = opt.enCol || C.gold;
      const titlePt = opt.titlePt || 16.2;
      const titleH = F(titlePt) * 1.0;
      const numCy = y + SEC_CONTENT_H / 2;
      const titleCy = y + SEC_CONTENT_H - titleH / 2;
      const nw = text(ctx, num, x, numCy, { fam: FONT_CORM, w: 600, pt: 19, color: numCol });
      let enW = 0;
      if (enTxt) {
        enW = text(ctx, enTxt, x + cw, titleCy, { fam: FONT_CORM, w: 600, pt: 7.6, color: enCol, ls: 0.25, align: 'right' }) + X(3.2);
      }
      const tx = x + nw + X(2.6);
      // 서브라벨(예: 봄텍 A-ONE Smart 8항목 기준)은 제목 줄 오른쪽에 작게 — 영문 태그 왼쪽에 붙인다
      let subPt = 8.6, subW = 0;
      if (opt.subLabel) {
        subW = text(ctx, opt.subLabel, 0, 0, { w: 500, pt: subPt, measureOnly: true });
        const availS = (x + cw) - enW - tx - X(3.0);
        while (subPt > 6.8 && subW > availS) { subPt -= 0.2; subW = text(ctx, opt.subLabel, 0, 0, { w: 500, pt: subPt, measureOnly: true }); }
      }
      const fTitle = fitText(ctx, titleTxt, tx, titleCy, (x + cw) - tx - enW - (subW ? subW + X(2.2) : 0), { fam: FONT_SERIF, w: 600, pt: titlePt, color: titleCol, minPt: 10.5 });
      if (opt.subLabel) {
        text(ctx, opt.subLabel, tx + fTitle.w + X(2.2), titleCy + X(0.12), { w: 500, pt: subPt, color: '#A38B60' });
      }
      const lineY = y + SEC_CONTENT_H + X(2.0);
      ctx.strokeStyle = opt.lineCol || '#E5DAC7'; ctx.lineWidth = bw;
      ctx.beginPath(); ctx.moveTo(x, lineY); ctx.lineTo(x + cw, lineY); ctx.stroke();
      return SEC_HEAD_H;
    }

    /* ═══════════ A. 헤더 치수 ═══════════ */
    const hdrTop = X(1.4);
    const rel = {};
    rel.brandTop = X(4.0); rel.brandH = X(10.2);
    rel.titleTop = rel.brandTop + rel.brandH + X(1.6);
    rel.titleH = F(29) * 1.1;
    rel.subTop = rel.titleTop + rel.titleH + X(0.8);
    rel.subH = F(8.8) * 1.26;
    rel.infoTop = rel.subTop + rel.subH + X(1.8);
    rel.infoBorder = X(0.28); rel.infoPadTop = X(1.6);
    rel.infoCTop = rel.infoTop + rel.infoBorder + rel.infoPadTop;
    rel.labelH = F(7.9);
    rel.valGap = X(0.8);
    rel.valTop = rel.infoCTop + rel.labelH + rel.valGap;
    rel.valH = F(12.8);
    rel.infoBottom = rel.valTop + rel.valH;
    rel.infoPadBottom = X(2.8);
    rel.headerH = rel.infoBottom + rel.infoPadBottom;
    const hdrBottom = hdrTop + rel.headerH;

    /* ═══════════ B. `1회차 → 오늘` 비교 블록 + `다음 5회 목표` (실제 1회차 기록이 있을 때만) ═══════════ */
    const firstRec = (m.first && m.first.levels && m.first.date && String(m.first.date) < String(m.date)) ? m.first : null;
    const cmp = firstRec ? buildCompare(kind, levels, firstRec) : null;
    const hasFirst = !!cmp;
    const goalTxt = String(m.goal || '').trim() || defaultGoal(kind, levels);
    const goalLabel = Number(m.sessionNo) === 10 ? '10회차 누적 정리' : '다음 5회 목표';
    const cmpRows = hasFirst ? 2 : 1;
    const cmpGapT = X(2.4), cmpH = hasFirst ? X(15.4) : X(8.8);
    const cmpTop = hdrBottom + cmpGapT;
    const afterCmp = cmpTop + cmpH;

    /* ═══════════ C. 01 상태 체크 치수 ═══════════ */
    const pad5 = X(5.4), padTop5 = X(3.6), padBot5 = X(3.0);
    const contentX = cardX + bw + pad5;
    const contentW = cardW - 2 * (bw + pad5);
    const per = 2, colGap = X(3.8);
    const tileW = (contentW - colGap) / 2;
    const tileH = X(12.55), rowGap = X(1.7);
    const nRows = Math.ceil(K.items.length / per);
    const tilesTotal = tileH * nRows + rowGap * (nRows - 1);
    const footH = F(8.8) * 1.25;
    const s1H = padTop5 + SEC_HEAD_H + tilesTotal + X(1.2) + footH + padBot5;

    /* ═══════════ D. 02 · 03 치수 ═══════════ */
    const c2W = X(98), gap23 = X(3.6), c3W = cardW - c2W - gap23;
    const c3X = cardX + c2W + gap23;
    const padX2 = X(5.0), padX3 = X(4.4);
    const c2CX = cardX + bw + padX2, c2CW = c2W - 2 * (bw + padX2);
    const c3CX = c3X + bw + padX3, c3CW = c3W - 2 * (bw + padX3);
    const padTop23 = X(3.8), padBot23 = X(3.2);

    const recipe = buildRecipe(kind, m);
    const kvLineH = F(12.2) * 1.2;
    const subLineH = F(8.2) * 1.34;
    const segH = X(6.6);
    const kvPadY = X(1.05);
    function kvRowH(row) {
      const mainH = row.seg ? segH : kvLineH;
      return kvPadY * 2 + mainH + (row.sub ? subLineH : 0) + bw;
    }
    let kvsH = 0;
    recipe.forEach((row, i) => { kvsH += kvRowH(row) - (i === recipe.length - 1 ? bw : 0); });
    const c2H = padTop23 + SEC_HEAD_H + kvsH + padBot23;

    // 03 주의사항 — 11.4pt 우선, 한 줄에 안 들어가면 10.6pt까지 줄여 1줄, 그래도 안 되면 2줄
    const avIconD = X(4.2), avGap = X(2.0);
    const avTextW = c3CW - avIconD - avGap;
    const avLineH = F(11.4) * 1.32;
    const avPadY = X(0.55);
    function avLayout(txt) {
      const tryPts = [11.4, 10.6];
      for (const pt of tryPts) {
        ctx.font = '600 ' + F(pt).toFixed(2) + 'px ' + FONT_SANS;
        if (ctx.measureText(txt).width <= avTextW) return { pt: pt, lines: [txt] };
      }
      ctx.font = '600 ' + F(11.4).toFixed(2) + 'px ' + FONT_SANS;
      return { pt: 11.4, lines: wrapLines(ctx, txt, avTextW, 2) };
    }
    const avGrpH = X(5.1);
    const avParts = [];
    if (K.s3Groups) {
      // 바디: `피할 것` / `챙길 것` 소구분
      K.s3Groups.forEach(g => {
        avParts.push({ type: 'group', label: g.label, tone: g.tone, h: avGrpH });
        g.items.forEach(txt => {
          const lay = avLayout(txt);
          avParts.push({ type: 'item', t: txt, ok: g.tone === 'keep', pt: lay.pt, lines: lay.lines, h: avPadY * 2 + Math.max(1, lay.lines.length) * avLineH });
        });
      });
    } else {
      K.s3Items.forEach(it => {
        const lay = avLayout(it.t);
        avParts.push({ type: 'item', it: it, t: it.t, ok: !!it.ok, pt: lay.pt, lines: lay.lines, h: avPadY * 2 + Math.max(1, lay.lines.length) * avLineH });
      });
    }
    let avH = 0; avParts.forEach(r => { avH += r.h; });
    const notePad = X(1.5), noteLineH = F(8.9) * 1.42;
    ctx.font = '400 ' + F(8.9).toFixed(2) + 'px ' + FONT_SANS;
    const avNoteLines = [];
    String(K.s3Note || '').split('\n').forEach(part => {
      const ls = wrapLines(ctx, part, c3CW - 2 * (notePad + bw), Math.max(1, 3 - avNoteLines.length));
      ls.forEach(x => avNoteLines.push(x));
    });
    const avNoteH = 2 * bw + 2 * notePad + Math.max(1, avNoteLines.length) * noteLineH;
    const c3H = padTop23 + SEC_HEAD_H + avH + X(1.2) + avNoteH + padBot23;
    const row23H = Math.max(c2H, c3H);

    /* ═══════════ E. 04 핵심 홈케어 가이드 + QR 카드 치수 ═══════════ */
    const padT4 = X(3.8), padB4 = X(3.8), padL4 = X(6.0), padR4 = X(4.6);
    const qrcW = X(68);
    const guideW = cardW - padL4 - padR4 - qrcW - X(3.6);
    const s4CX = cardX + padL4, s4CW = guideW;
    const row4H = X(9.1);
    const guideH = row4H * hcLines.length;
    // QR 카드 (가로형: 왼쪽 QR · 오른쪽 다음 추천일)
    const qPad = X(2.8), qrSize = X(19.4), qGap = X(2.3);
    const qlH = F(8.0), qdH = F(15.6), qsH = F(8.8), quH = F(9.0), qcH = F(8.2);
    const qTextStackH = qlH + X(0.7) + qdH + X(0.5) + qsH + X(0.7) + quH + X(0.3) + qcH;
    const qrcH = 2 * qPad + Math.max(qrSize, qTextStackH);
    const s4BodyH = Math.max(guideH, qrcH);
    const s4H = padT4 + SEC_HEAD_H + s4BodyH + padB4;

    /* ═══════════ F. 원장 한마디 치수 ═══════════ */
    const nPadT = X(1.85), nPadB = X(1.85), nPadL = X(4.2), nPadR = X(4.8);
    const barW = X(1.3), barGap = X(3.8), nlW = X(26), qmGap = X(2.0);
    const nX = cardX + bw + nPadL;
    const nlX = nX + barW + barGap;
    const qmX = nlX + nlW;
    ctx.font = '600 ' + F(32).toFixed(2) + 'px ' + FONT_CORM;
    const qmW = ctx.measureText('“').width;
    const nTextX = qmX + qmW + qmGap;
    const nTextW = (cardX + cardW - bw - nPadR) - nTextX;
    const dirText = String(m.director || '').replace(/\s+/g, ' ').trim();
    let dirPt = 10.9, dirLh = 1.5, dirLines = [];
    for (const cfg of [[10.9, 1.5, 2], [10.3, 1.45, 2], [9.8, 1.42, 3], [9.2, 1.38, 3]]) {
      ctx.font = '400 ' + F(cfg[0]).toFixed(2) + 'px ' + FONT_SERIF;
      const linesNoCap = wrapLines(ctx, dirText, nTextW, 0);
      if (linesNoCap.length <= cfg[2]) {
        dirPt = cfg[0]; dirLh = cfg[1]; dirLines = linesNoCap;
        break;
      }
      if (cfg[0] === 9.2) {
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
    const nlH = F(10.2) * 1.1 + X(0.9) + F(6.6);
    const noteContentH = Math.max(dirLines.length * dirLineH, nlH);
    const noteH = nPadT + noteContentH + nPadB + 2 * bw;

    /* ═══════════ G. 세로 배치 (남는 여백은 간격으로 고르게) ═══════════ */
    const gapBase = [X(2.8), X(2.8), X(2.8), X(2.6)];
    let fixedBottom = afterCmp + s1H + row23H + s4H + noteH + gapBase.reduce((a, b) => a + b, 0);
    let slack = FOOTER_LIMIT - fixedBottom;
    let extra = Math.max(0, Math.min(X(3.6), (slack - X(1.2)) / 4));
    let g1 = gapBase[0] + extra, g2 = gapBase[1] + extra, g3 = gapBase[2] + extra, g4 = gapBase[3] + extra;
    if (slack < 0) {
      // 넘침 방지 안전장치 — 간격을 먼저 고르게 줄인다 (4곳 최대 1.2mm)
      const cut = Math.min(X(1.2), (-slack) / 4 + X(0.1));
      g1 = gapBase[0] - cut; g2 = gapBase[1] - cut; g3 = gapBase[2] - cut; g4 = gapBase[3] - cut;
      extra = 0;
      slack = FOOTER_LIMIT - (afterCmp + s1H + row23H + s4H + noteH + g1 + g2 + g3 + g4);
    }
    const s1Top = afterCmp + g1;
    const row23Top = s1Top + s1H + g2;
    const s4Top = row23Top + row23H + g3;
    const noteTop = s4Top + s4H + g4;
    const noteBottom = noteTop + noteH;

    /* ═══════════ 그리기: 골드 상단 띠 ═══════════ */
    let g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#A9864A'); g.addColorStop(0.34, '#EAD6AA'); g.addColorStop(0.62, '#B89658'); g.addColorStop(1, '#EAD6AA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, X(1.4));

    /* ═══════════ 그리기: 헤더 ═══════════ */
    ctx.fillStyle = cssGrad(ctx, 0, hdrTop, W, rel.headerH, 116, [[0, '#3A0F17'], [0.52, '#5B1924'], [1, '#4B141F']]);
    ctx.fillRect(0, hdrTop, W, rel.headerH);

    // 브랜드 행 좌: CARE REPORT ◆ 얼굴빛 케어
    const ebY = hdrTop + rel.brandTop + rel.brandH / 2;
    let ex = PADX;
    ex += text(ctx, 'CARE REPORT', ex, ebY, { fam: FONT_CORM, w: 600, pt: 10.0, color: '#E7CFA0', ls: 0.3 }) + X(2.6);
    const dm = X(1.4);
    ctx.save(); ctx.translate(ex + dm / 2, ebY); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#D2AE6E'; ctx.fillRect(-dm / 2, -dm / 2, dm, dm); ctx.restore();
    ex += dm + X(2.6);
    text(ctx, K.ebType, ex, ebY, { w: 600, pt: 8.4, color: '#F5E4C1', ls: 0.26 });

    // 브랜드 행 우: 씰 + 워드마크
    const wm1 = '얼굴빛에스테틱', wm2 = 'EOLGULBIT AESTHETIC';
    ctx.font = '600 ' + F(11.8).toFixed(2) + 'px ' + FONT_SERIF;
    const w1w = spacedWidth(ctx, wm1, F(11.8) * 0.07);
    ctx.font = '500 ' + F(6.4).toFixed(2) + 'px ' + FONT_CORM;
    const w2w = spacedWidth(ctx, wm2, F(6.4) * 0.27);
    const wmBlockW = Math.max(w1w, w2w);
    const sealSize = rel.brandH;
    const sealX = W - PADX - wmBlockW - X(2.2) - sealSize;
    const sealY = hdrTop + rel.brandTop;
    if (assets && assets.seal) ctx.drawImage(assets.seal, sealX, sealY, sealSize, sealSize);
    const wm1H = F(11.8) * 1.08, wm2H = F(6.4);
    const wmTop = sealY + (sealSize - (wm1H + X(0.8) + wm2H)) / 2;
    const wmTextX = W - PADX - wmBlockW;
    text(ctx, wm1, wmTextX, wmTop + wm1H / 2, { fam: FONT_SERIF, w: 600, pt: 11.8, color: '#FCF6EA', ls: 0.07 });
    text(ctx, wm2, wmTextX, wmTop + wm1H + X(0.8) + wm2H / 2, { fam: FONT_CORM, w: 500, pt: 6.4, color: '#D9BE90', ls: 0.27 });

    // 타이틀 · 부제
    text(ctx, K.title, PADX, hdrTop + rel.titleTop + rel.titleH / 2, { fam: FONT_SERIF, w: 600, pt: 29, color: '#FDF8EE' });
    // 회차 배지 (예: 5회차 리포트) — 타이틀 줄 오른쪽
    if (m.sessionLabel) {
      const sessTxt = String(m.sessionLabel);
      const sPt = 10.2, sPadX = X(4.2), sH = X(8.2);
      ctx.font = '700 ' + F(sPt).toFixed(2) + 'px ' + FONT_SANS;
      const sTW = ctx.measureText(sessTxt).width;
      const sW = sTW + sPadX * 2;
      const sX = W - PADX - sW, sY = hdrTop + rel.titleTop + (rel.titleH - sH) / 2;
      rr(ctx, sX, sY, sW, sH, sH / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
      ctx.strokeStyle = 'rgba(217,190,144,0.78)'; ctx.lineWidth = X(0.3); ctx.stroke();
      text(ctx, sessTxt, sX + sW / 2, sY + sH / 2 + X(0.04), { w: 700, pt: sPt, color: '#F5E4C1', align: 'center' });
    }
    text(ctx, K.subtitle, PADX, hdrTop + rel.subTop + rel.subH / 2, { w: 400, pt: 8.8, color: 'rgba(247,239,224,0.80)' });

    // 정보 3칸
    const infoTop = hdrTop + rel.infoTop;
    ctx.strokeStyle = 'rgba(184,150,88,0.55)'; ctx.lineWidth = rel.infoBorder;
    ctx.beginPath(); ctx.moveTo(PADX, infoTop); ctx.lineTo(W - PADX, infoTop); ctx.stroke();
    const cTop = hdrTop + rel.infoCTop, valCy = hdrTop + rel.valTop + rel.valH / 2;
    const i1x = PADX, i2x = PADX + X(50), i3x = i2x + X(54);
    ctx.strokeStyle = 'rgba(184,150,88,0.42)'; ctx.lineWidth = X(0.25);
    [i2x, i3x].forEach(divX => {
      ctx.beginPath(); ctx.moveTo(divX, cTop); ctx.lineTo(divX, hdrTop + rel.infoBottom); ctx.stroke();
    });
    const lblCy = cTop + rel.labelH / 2;
    text(ctx, '고객님', i1x, lblCy, { w: 600, pt: 7.9, color: '#D9BE90', ls: 0.22 });
    text(ctx, '관리일', i2x + X(4.8), lblCy, { w: 600, pt: 7.9, color: '#D9BE90', ls: 0.22 });
    text(ctx, '프로그램', i3x + X(4.8), lblCy, { w: 600, pt: 7.9, color: '#D9BE90', ls: 0.22 });
    const custTxt = m.customer || '고객님';
    fitText(ctx, custTxt, i1x, valCy, i2x - i1x - X(4), { w: 600, pt: 12.8, color: '#FDF8EE', minPt: 9 });
    fitText(ctx, fmtKoreanDate(m.date), i2x + X(4.8), valCy, i3x - i2x - X(4.8) - X(2), { w: 600, pt: 12.8, color: '#FDF8EE', minPt: 9 });
    const progTxt = fmtProgName(m.program) + (Number(m.duration) > 0 ? ' · ' + Number(m.duration) + '분' : '');
    fitText(ctx, progTxt, i3x + X(4.8), valCy, W - PADX - (i3x + X(4.8)), { w: 600, pt: 12.8, color: '#FDF8EE', minPt: 9 });

    // 헤더 아래 골드 라인
    g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#8F7038'); g.addColorStop(0.30, '#E2C892'); g.addColorStop(0.70, '#B89658'); g.addColorStop(1, '#8F7038');
    ctx.fillStyle = g; ctx.fillRect(0, hdrBottom, W, X(0.4));

    /* ═══════════ 그리기: `1회차 → 오늘` 비교 블록 + `다음 5회 목표` ═══════════ */
    drawCard(cardX, cmpTop, cardW, cmpH, C.white, C.tileBorder, 3);
    const cLeft = cardX + bw + X(4.2), cRight = cardX + cardW - bw - X(4.2);
    // 목표 알약(오른쪽) — 폭·높이 계산
    const goalH = X(6.2), goalPadX = X(3.4);
    const goalLabelW = text(ctx, goalLabel, 0, 0, { w: 700, pt: 9.6, measureOnly: true });
    const goalValW = text(ctx, goalTxt, 0, 0, { w: 700, pt: 10.8, measureOnly: true });
    const goalDotGap = X(2.6);
    const goalW = goalPadX * 2 + goalLabelW + goalDotGap + X(1.2) + goalValW;
    const goalX = cRight - goalW;
    function drawGoalPill(cy) {
      const gy = cy - goalH / 2;
      rr(ctx, goalX, gy, goalW, goalH, goalH / 2);
      ctx.fillStyle = '#F8F1E3'; ctx.fill();
      ctx.strokeStyle = '#E3D4B8'; ctx.lineWidth = X(0.28); ctx.stroke();
      let gx = goalX + goalPadX;
      gx += text(ctx, goalLabel, gx, cy + X(0.02), { w: 700, pt: 9.6, color: C.burg }) + goalDotGap;
      ctx.save(); ctx.translate(gx, cy); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#C2A26A'; ctx.fillRect(-X(0.55), -X(0.55), X(1.1), X(1.1)); ctx.restore();
      gx += X(1.2) + goalDotGap;
      text(ctx, goalTxt, gx, cy + X(0.02), { w: 700, pt: 10.8, color: C.navy });
    }
    const rowAy = cmpTop + X(4.5);
    if (hasFirst) {
      let ax = cLeft;
      ax += text(ctx, '1회차 → 오늘', ax, rowAy, { w: 700, pt: 10.8, color: C.burg }) + X(3.2);
      ax += text(ctx, fmtDotDate(m.first.date) + ' → ' + fmtDotDate(m.date), ax, rowAy, { w: 500, pt: 9.9, color: C.muted });
      drawGoalPill(rowAy);
      // 행 B: 핵심 3항목 (항목명 · 1회차 상태 → 오늘 상태)
      const rowBy = cmpTop + X(11.0);
      const gridX = cLeft, gridW = cRight - cLeft, colW = gridW / 3;
      cmp.items.forEach((t, i) => {
        const x0 = gridX + colW * i;
        if (i > 0) {
          ctx.strokeStyle = '#EDE3D2'; ctx.lineWidth = bw;
          ctx.beginPath(); ctx.moveTo(x0, rowBy - X(2.4)); ctx.lineTo(x0, rowBy + X(2.4)); ctx.stroke();
        }
        let cx = x0 + (i > 0 ? X(2.6) : 0);
        const colEnd = x0 + colW - X(1.6);
        cx += text(ctx, t.name, cx, rowBy, { w: 700, pt: 10.2, color: C.navy }) + X(2.2);
        cx += text(ctx, t.fromState, cx, rowBy, { w: 500, pt: 10.6, color: '#8C7B6E' }) + X(1.5);
        cx += text(ctx, '→', cx, rowBy, { w: 600, pt: 10.2, color: '#B89658' }) + X(1.5);
        const toCol = t.improved ? C.sage : (t.delta === 0 ? C.navy : C.warmGray);
        fitText(ctx, t.toState, cx, rowBy, colEnd - cx, { w: 700, pt: 11.6, color: toCol, minPt: 8.8 });
      });
    } else {
      // 1회차: 비교 숨김 — `첫 맞춤 기준점 기록` 1줄
      const cy = cmpTop + cmpH / 2;
      let ax = cLeft;
      ax += text(ctx, '첫 맞춤 기준점 기록', ax, cy, { w: 700, pt: 10.8, color: C.sage }) + X(3.2);
      fitText(ctx, '오늘 상태를 기준점으로 남겨 두었어요', ax, cy, goalX - X(2.4) - ax, { w: 500, pt: 9.9, color: C.muted, minPt: 8 });
      drawGoalPill(cy);
    }

    /* ═══════════ 그리기: 01 상태 체크 ═══════════ */
    drawCard(cardX, s1Top, cardW, s1H, C.white, '#E8DDCB');
    secHead(contentX, s1Top + padTop5, contentW, '01', K.s1Title, K.s1En, K.s1Sub ? { subLabel: K.s1Sub } : null);
    const tilesTop = s1Top + padTop5 + SEC_HEAD_H;
    const tints = { rose: C.tileRose, gold: C.tileGold, navy: C.tileNavy };
    const BADGE_H = X(4.9), BADGE_PT = 8.4;
    function badgeWidth(label) {
      ctx.font = '600 ' + F(BADGE_PT).toFixed(2) + 'px ' + FONT_SANS;
      return Math.max(X(11.2), ctx.measureText(label).width + X(4.2));
    }
    K.items.forEach((it, idx) => {
      const r = Math.floor(idx / per), c = idx % per;
      const tx = contentX + c * (tileW + colGap);
      const ty = tilesTop + r * (tileH + rowGap);
      rr(ctx, tx + bw / 2, ty + bw / 2, tileW - bw, tileH - bw, X(2.5));
      ctx.fillStyle = C.tileBg; ctx.fill();
      ctx.strokeStyle = C.tileBorder; ctx.lineWidth = bw * 0.93; ctx.stroke();
      // 아이콘 원
      const icR = X(3.15), icCx = tx + X(2.5) + icR, icCy = ty + tileH / 2;
      ctx.beginPath(); ctx.arc(icCx, icCy, icR, 0, Math.PI * 2);
      ctx.fillStyle = tints[it.tint] || C.tileGold; ctx.fill();
      const iSz = X(4.3);
      if (assets && assets.icons && assets.icons[it.icon]) {
        ctx.drawImage(assets.icons[it.icon], icCx - iSz / 2, icCy - iSz / 2, iSz, iSz);
      }
      // 이름 · 상태어 · 도트 · 배지
      const tX = tx + X(2.5) + icR * 2 + X(2.6), tR = tx + tileW - X(2.5);
      const lv = clampLv(levels[it.id] || it.base);
      const bd = badgeOf(it, lv);
      const line1H = F(12.6) * 1.0;
      const blockH = line1H + X(0.8) + BADGE_H;
      const bTop = ty + (tileH - blockH) / 2;
      const cy1 = bTop + line1H / 2;
      const stWord = it.states[lv - 1];
      const stW = text(ctx, stWord, tR, cy1, { w: 500, pt: 9.8, color: '#9A7A40', align: 'right' });
      let namePt = 12.6;
      const nameAvail = (tR - tX) - stW - X(1.6);
      ctx.font = '600 ' + F(namePt).toFixed(2) + 'px ' + FONT_SANS;
      while (namePt > 9.0 && ctx.measureText(it.name).width > nameAvail) {
        namePt -= 0.2;
        ctx.font = '600 ' + F(namePt).toFixed(2) + 'px ' + FONT_SANS;
      }
      text(ctx, it.name, tX, cy1, { w: 600, pt: namePt, color: C.navy });
      const cy2 = bTop + line1H + X(0.8) + BADGE_H / 2;
      const dotD = X(3.2), dotGap = X(1.35);
      for (let j = 0; j < 5; j++) {
        const cx = tX + j * (dotD + dotGap) + dotD / 2;
        ctx.beginPath(); ctx.arc(cx, cy2, dotD / 2, 0, Math.PI * 2);
        ctx.fillStyle = j < lv ? C.burg : '#E9E0D2'; ctx.fill();
      }
      const bdC = BADGE[bd.key];
      const bdW = badgeWidth(bd.label);
      const bxr = tR - bdW, byr = cy2 - BADGE_H / 2;
      rr(ctx, bxr, byr, bdW, BADGE_H, BADGE_H / 2);
      ctx.fillStyle = bdC.bg; ctx.fill();
      ctx.strokeStyle = bdC.border; ctx.lineWidth = X(0.26); ctx.stroke();
      text(ctx, bd.label, bxr + bdW / 2, cy2 + X(0.02), { w: 600, pt: BADGE_PT, color: bdC.fg, align: 'center' });
      // 항목별 방향 표시 — 도트와 배지 사이에 작게
      const dirMaxW = (bxr - X(1.4)) - (tX + 5 * dotD + 4 * dotGap + X(1.2));
      fitText(ctx, polarityDirText(it), bxr - X(1.6), cy2 + X(0.02), dirMaxW, { w: 500, pt: 7.5, color: '#9C8E7F', align: 'right', minPt: 6.5 });
    });
    // 범례
    const fY = tilesTop + tilesTotal + X(1.2) + footH / 2;
    const legend = [['상태 배지 기준', '#8C7B6E', 600], ['  ·  ', '#B9AC93', 400], ['양호', C.sage, 600], [' / ', '#B9AC93', 400], ['보통', C.warmGray, 600], [' / ', '#B9AC93', 400], ['관리 중점', C.burg, 700]];
    let lgW = 0;
    legend.forEach(sg => { lgW += text(ctx, sg[0], 0, 0, { w: sg[2], pt: 8.8, measureOnly: true }); });
    let lgX = contentX + contentW - lgW;
    legend.forEach(sg => { lgX += text(ctx, sg[0], lgX, fY, { w: sg[2], pt: 8.8, color: sg[1] }); });

    /* ═══════════ 그리기: 02 · 03 ═══════════ */
    drawCard(cardX, row23Top, c2W, row23H, C.white, '#E8DDCB');
    drawCard(c3X, row23Top, c3W, row23H, C.blush, C.blushBorder);
    const sec2Block = secHead(c2CX, row23Top + padTop23, c2CW, '02', K.s2Title, K.s2En);
    const sec3Block = secHead(c3CX, row23Top + padTop23, c3CW, '03', K.s3Title, '', { titlePt: 14.4, lineCol: 'rgba(229,207,200,0.9)' });

    // 02 kv
    const kvAvail = row23H - padTop23 - sec2Block - padBot23;
    let ky = row23Top + padTop23 + sec2Block + Math.max(0, (kvAvail - kvsH) / 2);
    recipe.forEach((row, i) => {
      const rh = kvRowH(row);
      const mainH = row.seg ? segH : kvLineH;
      const cy = ky + kvPadY + mainH / 2;
      text(ctx, row.k, c2CX, cy, { w: 500, pt: 10.2, color: C.muted });
      if (row.seg) {
        const bwSeg = X(13.6), bhSeg = X(6.6), bgap = X(1.5);
        const totalW = row.seg.length * bwSeg + (row.seg.length - 1) * bgap;
        let sx = c2CX + c2CW - totalW;
        row.seg.forEach(sname => {
          const on = sname === row.segOn;
          rr(ctx, sx + bw / 2, cy - bhSeg / 2 + bw / 2, bwSeg - bw, bhSeg - bw, X(1.5));
          ctx.fillStyle = on ? C.burg : C.white; ctx.fill();
          ctx.strokeStyle = on ? C.burg : '#C9BBA6'; ctx.lineWidth = X(0.3); ctx.stroke();
          text(ctx, sname, sx + bwSeg / 2, cy, { w: 600, pt: 10.0, color: on ? '#FBF6EC' : C.muted, align: 'center' });
          sx += bwSeg + bgap;
        });
      } else {
        const kW = text(ctx, row.k, 0, 0, { w: 500, pt: 10.2, measureOnly: true });
        fitText(ctx, row.v, c2CX + c2CW, cy, c2CW - kW - X(2.6), { w: 600, pt: 12.2, color: C.navy, align: 'right', minPt: 9.4 });
      }
      if (row.sub) {
        const sy = ky + kvPadY + mainH + subLineH / 2;
        fitText(ctx, row.sub, c2CX + c2CW, sy, c2CW - X(0.5), { w: 500, pt: 8.2, color: '#8A6B52', align: 'right', minPt: 7.0 });
      }
      if (i < recipe.length - 1) {
        const ly = ky + rh;
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#D9CDBA'; ctx.lineWidth = bw;
        ctx.beginPath(); ctx.moveTo(c2CX, ly); ctx.lineTo(c2CX + c2CW, ly); ctx.stroke(); ctx.restore();
      }
      ky += rh;
    });

    // 03 주의사항 (스킨: 4줄 리스트 / 바디: 피할 것 · 챙길 것 소구분)
    let ay = row23Top + padTop23 + sec3Block;
    avParts.forEach((r, i) => {
      if (r.type === 'group') {
        const keep = r.tone === 'keep';
        const pPt = 8.8, pH = X(4.5), pPadX = X(2.8);
        ctx.font = '700 ' + F(pPt).toFixed(2) + 'px ' + FONT_SANS;
        const pTW = ctx.measureText(r.label).width;
        const pw = pTW + pPadX * 2;
        const py = ay + (r.h - pH) / 2;
        rr(ctx, c3CX, py, pw, pH, pH / 2);
        ctx.fillStyle = keep ? C.sageBg : '#F3DEDB'; ctx.fill();
        ctx.strokeStyle = keep ? C.sageBorder : '#E0BDB8'; ctx.lineWidth = X(0.28); ctx.stroke();
        text(ctx, r.label, c3CX + pw / 2, py + pH / 2 + X(0.03), { w: 700, pt: pPt, color: keep ? C.sage : C.burg, align: 'center' });
        ay += r.h;
        return;
      }
      const cx0 = c3CX + avIconD / 2;
      const lineCy = ay + avPadY + avLineH / 2;
      if (r.ok) drawIconCheck(ctx, cx0, lineCy, avIconD);
      else drawIconCross(ctx, cx0, lineCy, avIconD);
      const tx3 = c3CX + avIconD + avGap;
      r.lines.forEach((ln, li) => {
        if (li === 0) text(ctx, ln, tx3, lineCy, { w: 600, pt: r.pt, color: '#3A1B20' });
        else text(ctx, ln, tx3, lineCy + avLineH * li, { w: 600, pt: r.pt, color: '#3A1B20' });
      });
      if (i < avParts.length - 1 && avParts[i + 1].type === 'item') {
        const ly = ay + r.h;
        ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#E3CFC8'; ctx.lineWidth = bw;
        ctx.beginPath(); ctx.moveTo(c3CX, ly); ctx.lineTo(c3CX + c3CW, ly); ctx.stroke(); ctx.restore();
      }
      ay += r.h;
    });
    ay += X(1.2);
    rr(ctx, c3CX + bw / 2, ay + bw / 2, c3CW - bw, avNoteH - bw, X(2));
    ctx.fillStyle = '#FFFDFB'; ctx.fill();
    ctx.save(); ctx.setLineDash([4, 3]); ctx.strokeStyle = '#D3ADA5'; ctx.lineWidth = bw; ctx.stroke(); ctx.restore();
    avNoteLines.forEach((ln, li) => {
      text(ctx, ln, c3CX + bw + notePad, ay + bw + notePad + noteLineH * (li + 0.5), { w: 400, pt: 8.9, color: '#7A5A52' });
    });

    /* ═══════════ 그리기: 04 핵심 홈케어 가이드 (네이비) ═══════════ */
    rr(ctx, cardX + bw / 2, s4Top + bw / 2, cardW - bw, s4H - bw, X(3));
    ctx.fillStyle = cssGrad(ctx, cardX, s4Top, cardW, s4H, 112, [[0, '#131D33'], [0.56, '#1E2A47'], [1, '#27365B']]);
    ctx.fill();
    secHead(s4CX, s4Top + padT4, s4CW, '04', K.s4Title, '', { numCol: '#D9BE90', titleCol: '#FBF6EC', lineCol: 'rgba(184,150,88,0.5)', titlePt: 15.2 });
    // 섹션 부제는 타이틀 줄 오른쪽 끝(카드 전체 폭)에 — QR 카드는 그 아래에 놓인다
    fitText(ctx, K.s4Sub, cardX + cardW - padR4, s4Top + padT4 + SEC_CONTENT_H - F(15.2) / 2, guideW + qrcW + X(3.6), { w: 400, pt: 8.8, color: 'rgba(247,239,224,0.74)', align: 'right', minPt: 7.4 });

    // 핵심 홈케어 3줄 (큰 글씨) — 관리 중점 항목 맞춤 자동값 또는 원장님이 직접 고친 값
    const guideTop = s4Top + padT4 + SEC_HEAD_H;
    hcLines.forEach((rowTxt, ri) => {
      const cy = guideTop + row4H * (ri + 0.5);
      const nR = X(3.0), nCx = s4CX + nR + X(0.2);
      ctx.beginPath(); ctx.arc(nCx, cy, nR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(184,150,88,0.20)'; ctx.fill();
      ctx.strokeStyle = 'rgba(217,190,144,0.78)'; ctx.lineWidth = X(0.3); ctx.stroke();
      text(ctx, String(ri + 1), nCx, cy + X(0.1), { fam: FONT_CORM, w: 600, pt: 12.6, color: '#F3E2BE', align: 'center' });
      fitText(ctx, rowTxt, s4CX + nR * 2 + X(2.8), cy, guideW - (nR * 2 + X(2.8)), { w: 600, pt: 15.2, color: '#FBF6EC', minPt: 11.8 });
      if (ri < hcLines.length - 1) {
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(247,239,224,0.18)'; ctx.lineWidth = X(0.26);
        ctx.beginPath(); ctx.moveTo(s4CX + X(0.6), guideTop + row4H * (ri + 1)); ctx.lineTo(s4CX + guideW - X(0.6), guideTop + row4H * (ri + 1)); ctx.stroke();
        ctx.restore();
      }
    });

    // QR 카드 (가로형)
    const qrcX = cardX + cardW - padR4 - qrcW;
    const qrcY = guideTop + (s4BodyH - qrcH) / 2;
    drawCard(qrcX, qrcY, qrcW, qrcH, C.white, C.tileBorder, 2.6);
    if (assets && assets.qr) {
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.qr, qrcX + qPad, qrcY + (qrcH - qrSize) / 2, qrSize, qrSize);
      ctx.restore();
    }
    const qTX = qrcX + qPad + qrSize + qGap, qTW = qrcW - 2 * qPad - qrSize - qGap;
    let qy = qrcY + (qrcH - qTextStackH) / 2;
    text(ctx, '다음 추천 관리일', qTX, qy + qlH / 2, { w: 600, pt: 8.0, color: '#9A7A40', ls: 0.14 });
    qy += qlH + X(0.7);
    fitText(ctx, fmtKoreanDate(m.nextDate) || '—', qTX, qy + qdH / 2, qTW, { fam: FONT_SERIF, w: 600, pt: 15.6, color: C.navy, minPt: 10 });
    qy += qdH + X(0.5);
    fitText(ctx, fmtProgName(m.nextSub || ''), qTX, qy + qsH / 2, qTW, { w: 500, pt: 8.8, color: '#7A6E62', minPt: 6.8 });
    qy += qsH + X(0.7);
    // URL은 선명한 산세리프(Pretendard) — Cormorant 소형에서 e가 c처럼 뭉개지지 않게
    fitText(ctx, 'litt.ly/eolgulbit.com', qTX, qy + quH / 2, qTW, { w: 600, pt: 9.0, color: '#6F645B', minPt: 7.6 });
    qy += quH + X(0.3);
    text(ctx, '찍으면 예약 · 안내 링크', qTX, qy + qcH / 2, { w: 600, pt: 8.2, color: C.navy });

    /* ═══════════ 그리기: 원장 한마디 ═══════════ */
    drawCard(cardX, noteTop, cardW, noteH, C.white, '#E8DDCB');
    const barH = noteH - 2 * (bw + nPadT);
    rr(ctx, nX, noteTop + bw + nPadT, barW, barH, barW / 2);
    const bg2 = ctx.createLinearGradient(0, noteTop + nPadT, 0, noteTop + nPadT + barH);
    bg2.addColorStop(0, '#B89658'); bg2.addColorStop(1, '#E0C794');
    ctx.fillStyle = bg2; ctx.fill();
    const noteCTop = noteTop + bw + nPadT;
    text(ctx, '원장 한마디', nlX, noteCTop + F(10.2) * 1.1 / 2, { fam: FONT_SERIF, w: 600, pt: 10.2, color: C.burg });
    text(ctx, "DIRECTOR'S NOTE", nlX, noteCTop + F(10.2) * 1.1 + X(0.9) + F(6.6) / 2, { fam: FONT_CORM, w: 600, pt: 6.2, color: C.gold, ls: 0.12 });
    text(ctx, '“', qmX, noteCTop + F(32) * 0.44, { fam: FONT_CORM, w: 600, pt: 32, color: '#D9BE90' });
    dirLines.forEach((ln, i) => {
      text(ctx, ln, nTextX, noteCTop + dirLineH * (i + 0.5), { fam: FONT_SERIF, w: 400, pt: dirPt, color: C.ink });
    });

    /* ═══════════ 그리기: 푸터 (하단 고정) ═══════════ */
    const f1Segs = ['얼굴빛에스테틱', '전주시 덕진구 추탄로 60, 덕일빌딩 2층 202호', '하가더루벤스 아파트 맞은편', '010-7275-4649'];
    const sepD = X(1.0), sepM = X(1.9);
    let f1Pt = 8.2;
    const f1TotalW = pt => {
      ctx.font = '500 ' + F(pt).toFixed(2) + 'px ' + FONT_SANS;
      const tw = f1Segs.reduce((a, s) => a + ctx.measureText(s).width, 0);
      return tw + (f1Segs.length - 1) * (2 * sepM + sepD);
    };
    while (f1Pt > 5.4 && f1TotalW(f1Pt) > W - PADX * 2) f1Pt -= 0.1;
    ctx.font = '500 ' + F(f1Pt).toFixed(2) + 'px ' + FONT_SANS;
    let fx = (W - f1TotalW(f1Pt)) / 2;
    const f1Cy = X(289.3);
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
    text(ctx, '이 리포트는 개인 관리 기록이며, 의학적 진단이나 치료를 대신하지 않습니다.', W / 2, X(293.3),
      { w: 400, pt: 7.4, color: '#9C9184', align: 'center' });

    return {
      width: W, height: H,
      metrics: {
        kind: kind, sessionLabel: m.sessionLabel || '', hdrBottom: hdrBottom, cmpTop: cmpTop, cmpH: cmpH, cmpRows: cmpRows, hasFirst: hasFirst,
        hasGoal: !!goalTxt, goalLabel: goalLabel, goalTxt: goalTxt,
        s1Top: s1Top, s1H: s1H, s1Bottom: s1Top + s1H,
        row23Top: row23Top, row23H: row23H, row23Bottom: row23Top + row23H, c2H: c2H, c3H: c3H, avH: avH,
        s4Top: s4Top, s4H: s4H, s4Bottom: s4Top + s4H, guideH: guideH, guideW: guideW, qrcH: qrcH,
        noteTop: noteTop, noteH: noteH, noteBottom: noteBottom, footerLimit: FOOTER_LIMIT,
        footerTop: X(289.3) - F(f1Pt) / 2, footerBottom: X(293.3) + F(7.4) / 2, slack: slack, extra: extra,
        over: noteBottom > FOOTER_LIMIT,
        cmpCount: cmp ? cmp.items.length : -1, dirPt: dirPt, dirLines: dirLines.length,
        tileH: tileH, tileW: tileW, row4H: row4H, qrcW: qrcW, c2W: c2W, c3W: c3W,
        homecare: hcLines.slice()
      }
    };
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
    W: CR_W, H: CR_H, KINDS, ICON_FILES, BADGE,
    draw, loadAssets,
    autoLevels, buildRecipe, defaultDirectorNote, defaultGoal, defaultHomecare, resolveHomecare, HOMECARE_TIPS, polarityDirText, polarityDirArrow,
    maskName, detectKind, mapPressure, formatAroma, fmtProgName,
    fmtDate, addDays, diffDays, fmtKoreanDate, fmtShortDate, fmtDotDate,
    badgeOf, buildCompare, clampLv
  };
})();
