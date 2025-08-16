document.addEventListener('DOMContentLoaded', () => {
    const raw = sessionStorage.getItem('cakeState');
    if (!raw) return;
    const st = JSON.parse(raw);

    const bgImg      = document.querySelector('.background .bg-img');
    const plateEl    = document.querySelector('.plate');
    const layersWrap = document.querySelector('.layers');
    const L1 = document.querySelector('.layers .layer-1');
    const L2 = document.querySelector('.layers .layer-2');
    const L3 = document.querySelector('.layers .layer-3');
    const candles    = document.querySelector('.candles');
    const leftCandle   = candles?.querySelector('.candle.left');
    const centerCandle = candles?.querySelector('.candle.center');
    const rightCandle  = candles?.querySelector('.candle.right');
    const decosWrap    = document.querySelector('.decos');
    const decoCherry     = decosWrap?.querySelector('.cherry');
    const decoStrawberry = decosWrap?.querySelector('.strawberry');
    const decoSprinkle   = decosWrap?.querySelector('.sprinkle');
    const decoWedding    = decosWrap?.querySelector('.wedding');

    // 1) 배경 복원
    if (bgImg && st.bgSrc) {
        bgImg.src = st.bgSrc;
    }

    // 2) 접시 복원
    if (plateEl && st.plate?.bg) {
        plateEl.style.backgroundImage = st.plate.bg;
        plateEl.style.opacity = st.plate.visible ? '1' : '0';
    }

    // 3) 레이어/맛 복원
    function clearLayers() {
        [L1, L2, L3].forEach(el => {
        if (!el) return;
        el.style.backgroundImage = '';
        el.style.opacity = '0';
        });
    }
    function getPlateTopPx() {
        const cs = getComputedStyle(plateEl);
        const bottom = parseFloat(cs.bottom) || 0;
        const height = plateEl.offsetHeight || parseFloat(cs.height) || 60;
        return bottom + height;
    }
    function positionLayers(count, step = 52) {
        const base = getPlateTopPx();
        [L1, L2, L3].forEach((el, i) => {
        if (!el) return;
        const idx = i + 1;
        const bottomPx = base + step * Math.max(0, count - idx);
        el.style.bottom = `${bottomPx}px`;
        el.style.zIndex = String(300 + idx * 10);
        el.style.transition = 'opacity .2s ease, bottom .25s ease';
        });
    }
    function applyLayerCount(count, flavor) {
        clearLayers();
        const c = Number(count) || 0;
        const basePath = `../assets/cake/${flavor || 'vanilla'}`;
        if (c >= 1) { L1.style.backgroundImage = `url('${basePath}/top.png')`;    L1.style.opacity = '1'; }
        if (c === 2) { L2.style.backgroundImage = `url('${basePath}/bottom.png')`; L2.style.opacity = '1'; }
        if (c === 3) {
        L2.style.backgroundImage = `url('${basePath}/bottom.png')`; L2.style.opacity = '1';
        L3.style.backgroundImage = `url('${basePath}/bottom.png')`; L3.style.opacity = '1';
        }
        if (layersWrap) layersWrap.setAttribute('data-layer-count', String(c));
        positionLayers(c);
    }

    if (L1 && L2 && L3) {
        applyLayerCount(st.layers?.count || 0, st.layers?.flavor || 'vanilla');
        // flavor UI selected 표시도 원하면 여기서 갱신:
        document.querySelectorAll('.color-option').forEach(el => {
        el.classList.toggle('selected', el.dataset.flavor === (st.layers?.flavor || 'vanilla'));
        });
    }

    // 4) 캔들 복원
    function setCandlesVisible(on) {
        if (!candles) return;
        const v = on ? '1' : '0';
        candles.style.opacity = v;
        [leftCandle, centerCandle, rightCandle].forEach(el => {
        if (!el) return;
        el.style.opacity = v;
        if (!on) el.style.backgroundImage = '';
        });
        if (!on) delete candles.dataset.candle;
    }
    if (candles) {
        if (st.candles?.type) {
        const url = `url('../assets/candles/${st.candles.type}.png')`;
        if (leftCandle)   leftCandle.style.backgroundImage   = url;
        if (centerCandle) centerCandle.style.backgroundImage = url;
        if (rightCandle)  rightCandle.style.backgroundImage  = url;
        candles.dataset.candle = st.candles.type;
        }
        setCandlesVisible(!!st.candles?.visible && !!st.candles?.type);
    }

    // 5) 데코 복원 (교체)
    const setOn = (el, v) => { if (el) el.style.opacity = v ? '1' : '0'; };
    if (decosWrap) {
    const CHERRY_URL     = `url('../assets/deco/cherry.png')`;
    const STRAWBERRY_URL = `url('../assets/deco/strawberry.png')`;
    const SPRINKLE_URL   = `url('../assets/deco/sprinkles.png')`; // 파일명이 sprinkle.png면 s 제거
    const WEDDING_URL    = `url('../assets/deco/wedding.png')`;

    // on일 때는 이미지까지 세팅
    if (st.decos?.cherry && decoCherry) {
        const L = decoCherry.querySelector('.cherry-left');
        const C = decoCherry.querySelector('.cherry-center');
        const R = decoCherry.querySelector('.cherry-right');
        if (L) L.style.backgroundImage = CHERRY_URL;
        if (C) C.style.backgroundImage = CHERRY_URL;
        if (R) R.style.backgroundImage = CHERRY_URL;
    }
    if (st.decos?.strawberry && decoStrawberry) {
        decoStrawberry.style.backgroundImage = STRAWBERRY_URL;
    }
    if (st.decos?.sprinkle && decoSprinkle) {
        decoSprinkle.style.backgroundImage = SPRINKLE_URL;
    }
    if (st.decos?.wedding && decoWedding) {
        decoWedding.style.backgroundImage = WEDDING_URL;
    }

    // 표시/숨김
    setOn(decoCherry,     !!st.decos?.cherry);
    setOn(decoStrawberry, !!st.decos?.strawberry);
    setOn(decoSprinkle,   !!st.decos?.sprinkle);
    setOn(decoWedding,    !!st.decos?.wedding);

    const anyOn = !!(st.decos?.cherry || st.decos?.strawberry || st.decos?.sprinkle || st.decos?.wedding);
    decosWrap.style.opacity = anyOn ? '1' : '0';
    }

    // 6) 진입 애니메이션: 케이크 아래로 슬라이드
    const cake = document.querySelector('.cake.current-cake');
    if (cake) cake.classList.add('cake-enter-down');

    // 7) 캡처 버튼 이벤트
    // animation이 끝나야 캡처 가능

    const captureBtn = document.querySelector('.capture-btn');
    if (captureBtn) {
    captureBtn.addEventListener('click', async () => {
        const target = document.querySelector('.game-container'); // 배경 포함 전체
        if (!target || !window.html2canvas) return;

        try {
        // 폰트/이미지 로딩 대기
        if (document.fonts?.ready) {
            try { await document.fonts.ready; } catch {}
        }
        await new Promise(r => requestAnimationFrame(r)); // 레이아웃 안정화

        const scale = Math.max(2, window.devicePixelRatio || 1);

        const canvas = await html2canvas(target, {
            useCORS: true,            // 같은 오리진 사용 + <img crossorigin="anonymous"> 권장
            allowTaint: false,        // CORS 미지원이면 true로도 시도 가능(단, toDataURL 차단될 수 있음)
            scale,
            backgroundColor: null,    // 투명 배경. 흰 배경 원하면 '#fff'
            logging: false,
            scale: Math.max(3, window.devicePixelRatio || 1),
            ignoreElements: (el) => !!el.closest('.toolbar, .tabs, .container, .options')
        });

        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

        if (isIOS) {
            const dataUrl = canvas.toDataURL('image/png');
            window.open(dataUrl, '_blank');
            return;
        }

        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            const ts = new Date().toISOString().replace(/[:.]/g, '-');
            a.href = url;
            a.download = `cake-${ts}.png`;    // 파일명
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        }, 'image/png');
        } catch (err) {
        console.error('Capture failed:', err);
        alert('캡처 중 오류가 발생했어요. 콘솔을 확인해 주세요.');
        } finally {
        document.documentElement.classList.remove('capture-mode');
        }
    });
    }

    // 8) 리셋 버튼 이벤트
    const resetBtn = document.querySelector('.reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        window.electronAPI.openPage('cake');
        sessionStorage.removeItem('cakeState');
      });
    }

});
