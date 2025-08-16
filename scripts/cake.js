// cake.js — 적용본 전체

document.addEventListener('DOMContentLoaded', () => {
  // --- Background: 초기 1장 세팅 + 클릭 시 랜덤 교체 (UI 클릭은 제외) ---
  const bgWrap = document.querySelector('.background');
  const bgImg  = bgWrap?.querySelector('.bg-img');
  const game   = document.querySelector('.game-container');

  if (bgWrap && bgImg && game) {
    const BG_BASE = '../assets/background/';
    const files   = ['1.png','2.png','3.png','4.png']; // 실제 파일명에 맞게
    let current   = -1;   // 현재 index
    let loading   = false;

    function pickNextIndex(excludeIdx = -1) {
      let idx;
      do { idx = Math.floor(Math.random() * files.length); }
      while (files.length > 1 && idx === excludeIdx);
      return idx;
    }
    function pickNextSrc() {
      current = pickNextIndex(current);
      return BG_BASE + files[current];
    }

    (function setInitialBackground() {
      const initialFile = (bgImg.getAttribute('src') || '').split('/').pop();
      const foundIdx = files.indexOf(initialFile);
      if (foundIdx !== -1) {
        current = foundIdx; 
        return;
      }
      current = Math.floor(Math.random() * files.length);
      bgImg.src = BG_BASE + files[current];
    })();

    function changeBg() {
      if (loading) return;
      loading = true;

      const nextSrc = pickNextSrc();

      const tmp = new Image();
      tmp.onload = () => {
        bgImg.style.opacity = '0';
        requestAnimationFrame(() => {
          bgImg.src = nextSrc;
          requestAnimationFrame(() => {
            bgImg.style.opacity = '1';
            loading = false;
          });
        });
      };
      tmp.onerror = () => {
        console.error('[bg] 이미지 로드 실패:', nextSrc);
        loading = false;
      };
      tmp.src = nextSrc;
    }

    // 화면 아무데나 클릭 → UI 영역이면 무시, 아니면 배경 교체
    game.addEventListener('click', (e) => {
      const blocked = e.target.closest(
        '.finish_btn, .toolbar, .tabs, .container, .options, .cake, .plate, .layers, .candles, .decos'
      );
      if (blocked) return; // UI 눌렀으면 배경 변경 안 함
      changeBg();
    });

    // (선택) 배경 이미지를 직접 클릭해도 변경
    bgImg.addEventListener('click', (e) => {
      e.stopPropagation();
      changeBg();
    });
  }

  // ---------- Tabs (data-tab) ----------
  const tabsRoot = document.querySelector('.tabs');
  const tabs     = document.querySelectorAll('.tabs .tab');
  const groups   = document.querySelectorAll('.container .options');

  function showTab(name) {
    tabs.forEach(t => t.classList.remove('selected'));
    const activeTab = document.querySelector(`.tabs .tab[data-tab="${name}"]`);
    if (activeTab) activeTab.classList.add('selected');

    groups.forEach(g => {
      const on = g.dataset.tab === name;
      g.classList.toggle('is-active', on);
      g.hidden = !on;
      g.style.display = on ? 'flex' : 'none';
    });
  }

  if (tabsRoot) {
    tabsRoot.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      showTab(btn.dataset.tab);
    });
  }
  showTab('plates');


  // ---------- Plate ----------
  const plateEl = document.querySelector('.plate');

  // 레이어 래퍼/요소 (plate와 같은 기준에서 쌓이도록 사용)
  const layersWrap = document.querySelector('.layers');
  const L1 = document.querySelector('.layers .layer-1');
  const L2 = document.querySelector('.layers .layer-2');
  const L3 = document.querySelector('.layers .layer-3');

  const haveLayers = () => !!(L1 && L2 && L3);

  // 접시 위 “윗면” Y좌표(px): .cake 바닥 기준
  function getPlateTopPx() {
    if (!plateEl) return 60; // fallback
    const cs = getComputedStyle(plateEl);
    const bottom = parseFloat(cs.bottom) || 0;                               // 예: 3
    const height = plateEl.offsetHeight || parseFloat(cs.height) || 60;      // 예: 60
    const SURFACE_OFFSET = 0; // 필요하면 0~12 사이로 조정
    return bottom + height - SURFACE_OFFSET;                                  // 예: 63
  }

  // 현재 flavor 읽기(없으면 vanilla)
  function getCurrentFlavor() {
    const el = document.querySelector('.color-option.selected');
    return (el && el.dataset.flavor) ? el.dataset.flavor : 'vanilla';
  }

  // 현재 층수 읽기 (layersWrap에 저장)
  function getCurrentLayerCount() {
    return Number(layersWrap?.getAttribute('data-layer-count') || 0);
  }

  // 레이어가 보이는지
  function areLayersVisible() {
    return getCurrentLayerCount() > 0;
  }

  // 접시 이미지 교체 + (레이어 없을 때만) 드롭 애니메이션
  document.querySelectorAll('.plate-option').forEach(option => {
    option.addEventListener('click', () => {
      if (!plateEl) return;
      const plateType = option.dataset.plate;

      plateEl.style.backgroundImage = `url('../assets/plates/plate-${plateType}.png')`;
      plateEl.style.opacity = '1';

      if (areLayersVisible()) {
        plateEl.classList.remove('is-dropping');
        return;
      }
      plateEl.classList.remove('is-dropping');
      void plateEl.offsetWidth;
      plateEl.classList.add('is-dropping');
    });
  });


  // ---------- Layers: top/bottom만 사용 ----------
  function clearLayers() {
    [L1, L2, L3].forEach(el => {
      if (!el) return;
      el.style.backgroundImage = '';
      el.style.opacity = '0';
    });
  }

  function positionLayers(count, step = 52) {
    if (!haveLayers()) return;
    const base = getPlateTopPx();        // 접시 윗면
    const arr = [L1, L2, L3];            // 0: 가장 위, 2: 가장 아래

    for (let i = 0; i < arr.length; i++) {
      const el = arr[i]; if (!el) continue;
      const idx = i + 1; // 1,2,3
      const bottomPx = base + step * Math.max(0, count - idx);
      el.style.bottom = `${bottomPx}px`;
      el.style.zIndex = String(300 + idx * 10);
      el.style.transition = 'opacity .2s ease, bottom .25s ease';
    }
  }

  function applyLayerCount(count, flavorRaw) {
    if (!haveLayers()) return;
    const c = Number(count);
    const flavor = flavorRaw || 'vanilla';
    const basePath = `../assets/cake/${flavor}`;

    clearLayers();

    if (c >= 1) {
      L1.style.backgroundImage = `url('${basePath}/top.png')`;
      L1.style.opacity = '1';
    }
    if (c === 2) {
      L2.style.backgroundImage = `url('${basePath}/bottom.png')`;
      L2.style.opacity = '1';
    }
    if (c === 3) {
      L2.style.backgroundImage = `url('${basePath}/bottom.png')`;
      L2.style.opacity = '1';
      L3.style.backgroundImage = `url('${basePath}/bottom.png')`;
      L3.style.opacity = '1';
    }

    layersWrap?.setAttribute('data-layer-count', String(c));
    positionLayers(c);
  }

  // 레이어 옵션 클릭
const layerPanel = document.querySelector('.options[data-tab="layers"]');
if (layerPanel) {
  layerPanel.addEventListener('click', (e) => {
    const option = e.target.closest('.layer-option');
    if (!option) return;

    const plateEl = document.querySelector('.plate');
    const cs = plateEl ? getComputedStyle(plateEl) : null;
    const plateIsVisible =
      !!plateEl &&
      cs.opacity !== '0' &&
      cs.backgroundImage !== 'none';

    if (!plateIsVisible) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      alert('Please select a plate first!');
      return;
    }

    const count  = option.dataset.layer;
    const flavor = getCurrentFlavor();
    applyLayerCount(count, flavor);
  });
}



  // ---------- Flavors: 선택 토글 + 현재 층수로 재적용 ----------
  document.querySelectorAll('.color-option').forEach(opt => {
    opt.addEventListener('click', () => {
      // selected 토글
      document.querySelectorAll('.color-option').forEach(el => {
        el.classList.toggle('selected', el === opt);
      });

      // 현재 층수 유지한 채 맛만 교체
      if (!haveLayers()) return;
      const currentCount = getCurrentLayerCount();
      const newFlavor = getCurrentFlavor();
      if (currentCount > 0) applyLayerCount(currentCount, newFlavor);
    });
  });

  // 초기 flavor 선택(없으면 vanilla 표시)
  if (!document.querySelector('.color-option.selected')) {
    const def = document.querySelector('.color-option[data-flavor="vanilla"]');
    if (def) def.classList.add('selected');
  }

  // ---------- candle ---------- //
  const candlesWrap   = document.querySelector('.candles');
  const leftCandle    = document.querySelector('.candle.left');
  const centerCandle  = document.querySelector('.candle.center');
  const rightCandle   = document.querySelector('.candle.right');

  function getCurrentLayerCount() {
    const wrap = document.querySelector('.layers');
    return Number(wrap?.getAttribute('data-layer-count') || 0);
  }
  function getPlateTopPx() {
    const plateEl = document.querySelector('.plate');
    if (!plateEl) return 60;
    const cs = getComputedStyle(plateEl);
    const bottom = parseFloat(cs.bottom) || 0;
    const height = plateEl.offsetHeight || parseFloat(cs.height) || 60;
    return bottom + height; // 접시 윗면
  }

  function setCandlesVisible(on) {
    if (!candlesWrap) return;
    const v = on ? '1' : '0';
    candlesWrap.style.opacity = v;
    [leftCandle, centerCandle, rightCandle].forEach(el => {
      if (!el) return;
      el.style.opacity = v;
      if (!on) el.style.backgroundImage = '';
    });
    if (!on) candlesWrap.removeAttribute('data-candle');
  }

  document.querySelectorAll('.candle-option').forEach(option => {
    option.addEventListener('click', () => {
      if (!candlesWrap || !leftCandle || !centerCandle || !rightCandle) return;

      const count = option.dataset.candle; // "1" | "2" | "3" | "4"
      const isActive = candlesWrap.dataset.candle === count &&
                      getComputedStyle(candlesWrap).opacity !== '0';

      // 같은 버튼을 다시 누르면 숨김 (토글 off)
      if (isActive) {
        setCandlesVisible(false);
        document.querySelectorAll('.candle-option').forEach(o => o.classList.remove('selected'));
        return;
      }

      // 다른 버튼 or 꺼져있던 상태 → 이미지 적용하고 표시
      const url = `url('../assets/candles/${count}.png')`;
      leftCandle.style.backgroundImage   = url;
      centerCandle.style.backgroundImage = url;
      rightCandle.style.backgroundImage  = url;

      candlesWrap.dataset.candle = count;   // 현재 활성 캔들 타입 저장
      setCandlesVisible(true);

      // 선택 표시 업데이트(선택 사항)
      document.querySelectorAll('.candle-option').forEach(o => {
        o.classList.toggle('selected', o === option);
      });
    });
  });


  // 옵션 클릭: 타입별로 '토글' + 버튼 selected UI 반영
  document.querySelectorAll('.deco-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const type = opt.dataset.deco;  // cherry | strawberry | sprinkle | wedding
      let on = false;
      switch (type) {
        case 'cherry':     on = toggleCherry();     break;
        case 'strawberry': on = toggleStrawberry(); break;
        case 'sprinkle':   on = toggleSprinkle();   break;
        case 'wedding':    on = toggleWedding();    break;
      }
      // 버튼 하이라이트는 상태에 맞춰서
      opt.classList.toggle('selected', !!on);
    });
  });

  // ===== DECOS (토글형) — 교체본 =====
  const decosWrap      = document.querySelector('.decos'); // 안전하게 .decos만
  const decoCherry     = decosWrap?.querySelector('.cherry');
  const decoStrawberry = decosWrap?.querySelector('.strawberry');
  const decoSprinkle   = decosWrap?.querySelector('.sprinkle');
  const decoWedding    = decosWrap?.querySelector('.wedding');

  // 체리/딸기 개별 아이콘들
  const cherryL = decoCherry?.querySelector('.cherry-left');
  const cherryC = decoCherry?.querySelector('.cherry-center');
  const cherryR = decoCherry?.querySelector('.cherry-right');

  const DECO_ASSET = '../assets/deco';

  const isOn  = (el) => el && getComputedStyle(el).opacity !== '0';
  const setOn = (el, v) => { if (el) el.style.opacity = v ? '1' : '0'; };

  // 래퍼 투명도: 하나라도 켜져 있으면 보이게
  function syncDecosWrapOpacity() {
    const anyOn = [decoCherry, decoStrawberry, decoSprinkle, decoWedding]
      .some(el => el && getComputedStyle(el).opacity !== '0');
    if (decosWrap) decosWrap.style.opacity = anyOn ? '1' : '0';
  }

  function toggleCherry() {
    if (!decoCherry) return false;
    const next = !isOn(decoCherry);
    if (next) {
      const url = `url('${DECO_ASSET}/cherry.png')`;
      if (cherryL) cherryL.style.backgroundImage = url;
      if (cherryC) cherryC.style.backgroundImage = url;
      if (cherryR) cherryR.style.backgroundImage = url;
    }
    setOn(decoCherry, next);
    syncDecosWrapOpacity();
    return next;
  }

  function toggleStrawberry() {
    if (!decoStrawberry) return false;
    const next = !isOn(decoStrawberry);
    if (next) {
      decoStrawberry.style.backgroundImage = `url('${DECO_ASSET}/strawberry.png')`;
    }
    setOn(decoStrawberry, next);
    syncDecosWrapOpacity();
    return next;
  }

  function toggleSprinkle() {
    if (!decoSprinkle) return false;
    const next = !isOn(decoSprinkle);
    if (next) {
      // 파일명이 sprinkle.png면 s 빼줘
      decoSprinkle.style.backgroundImage = `url('${DECO_ASSET}/sprinkles.png')`;
    }
    setOn(decoSprinkle, next);
    syncDecosWrapOpacity();
    return next;
  }

  function toggleWedding() {
    if (!decoWedding) return false;
    const next = !isOn(decoWedding);
    if (next) decoWedding.style.backgroundImage = `url('${DECO_ASSET}/wedding.png')`;
    setOn(decoWedding, next);
    syncDecosWrapOpacity();
    return next;
  }

  // ✅ 이벤트 위임(중복 방지용). 기존의 동일 목적 리스너는 모두 삭제하세요.
  const decoPanel = document.querySelector('.options[data-tab="deco"]') || document;
  decoPanel.addEventListener('click', (e) => {
    const opt = e.target.closest('.deco-option');
    if (!opt) return;

    const type = opt.dataset.deco;  // cherry | strawberry | sprinkle | wedding
    let on = false;
    switch (type) {
      case 'cherry':     on = toggleCherry();     break;
      case 'strawberry': on = toggleStrawberry(); break;
      case 'sprinkle':   on = toggleSprinkle();   break;
      case 'wedding':    on = toggleWedding();    break;
    }
    // 버튼 선택 UI
    opt.classList.toggle('selected', !!on);
  });


  // 옵션 클릭: 타입별로 '토글' + 버튼 selected UI 반영
  document.querySelectorAll('.deco-option').forEach(opt => {
    opt.addEventListener('click', () => {
      const type = opt.dataset.deco;  // cherry | strawberry | sprinkle | wedding
      let on = false;
      switch (type) {
        case 'cherry':     on = toggleCherry();     break;
        case 'strawberry': on = toggleStrawberry(); break;
        case 'sprinkle':   on = toggleSprinkle();   break;
        case 'wedding':    on = toggleWedding();    break;
      }
      // 버튼 하이라이트는 상태에 맞춰서
      opt.classList.toggle('selected', !!on);
    });
  });

  // ===== 저장: 케이크/배경 상태 =====
  function saveCakeState() {
    const bgImg      = document.querySelector('.background .bg-img');
    const plateEl    = document.querySelector('.plate');
    const layersWrap = document.querySelector('.layers');
    const candles    = document.querySelector('.candles');
    const decosWrap  = document.querySelector('.decos');

    const getCss = (el) => (el ? getComputedStyle(el) : null);
    const safeBg = (el) => {
      const cs = getCss(el);
      return cs && cs.backgroundImage && cs.backgroundImage !== 'none' ? cs.backgroundImage : '';
    };

    // flavor
    const flavor = document.querySelector('.color-option.selected')?.dataset.flavor || 'vanilla';
    // layers
    const layerCount = Number(layersWrap?.getAttribute('data-layer-count') || 0);
    // plate
    const plateBg = safeBg(plateEl);
    const plateOpacity = getCss(plateEl)?.opacity || '0';

    // candles
    const candleType = candles?.dataset.candle || null;
    const candleVisible = candles && getCss(candles).opacity !== '0';

    // decos (개별 토글 상태)
    const decoCherry     = decosWrap?.querySelector('.cherry');
    const decoStrawberry = decosWrap?.querySelector('.strawberry');
    const decoSprinkle   = decosWrap?.querySelector('.sprinkle');
    const decoWedding    = decosWrap?.querySelector('.wedding');

    const decoState = {
      cherry:     decoCherry && getCss(decoCherry).opacity !== '0',
      strawberry: decoStrawberry && getCss(decoStrawberry).opacity !== '0',
      sprinkle:   decoSprinkle && getCss(decoSprinkle).opacity !== '0',
      wedding:    decoWedding && getCss(decoWedding).opacity !== '0',
    };

    const state = {
      // 배경은 src 그대로 저장
      bgSrc: bgImg ? bgImg.getAttribute('src') : '',
      plate: { bg: plateBg, visible: plateOpacity !== '0' },
      layers: { count: layerCount, flavor },
      candles: { type: candleType, visible: !!candleVisible },
      decos: decoState,
    };

    sessionStorage.setItem('cakeState', JSON.stringify(state));
  }

  const finishBtn = document.querySelector('.finish_btn');
  // 만야에 plate가 없으면 경고주고 못넘어가게
  // if (!plateEl || getComputedStyle(plateEl).opacity === '0') {
    
  if (finishBtn) {
    finishBtn.addEventListener('click', () => {
      saveCakeState();
    window.location.href = './last.html';
    });
  };

  // ---------- Dock 높이 반영 ----------
  const toolbar = document.querySelector('.toolbar');
  function syncDockHeight() {
    if (!toolbar) return;
    const h = toolbar.offsetHeight;
    document.documentElement.style.setProperty('--dock-h', `${h + 6}px`);
  }
  window.addEventListener('load',  syncDockHeight);
  window.addEventListener('resize', syncDockHeight);
  syncDockHeight();
});
