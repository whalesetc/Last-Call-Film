(function () {
    if (document.getElementById('filterTestModal')) return;

    const styleEl = document.createElement('style');
    styleEl.textContent = `
        .test-filter-btn {
            background: #400D01;
            color: #F2CEAE;
            border: 1px solid rgba(147, 174, 191, 0.45);
            border-radius: 10px;
            padding: 5px 10px;
            font-size: 0.68rem;
            white-space: nowrap;
            cursor: pointer;
        }
        .test-filter-btn.active {
            background: #93AEBF;
            color: #1C2F4D;
            font-weight: 700;
            border-color: #F2CEAE;
        }
        .filter-original { filter: none; }
        .filter-ultramax { filter: contrast(1.1) saturate(1.2) brightness(1.05) sepia(0.15); }
        .filter-fuji { filter: contrast(1.15) saturate(1.1) hue-rotate(-10deg); }
        .filter-gold { filter: sepia(0.25) contrast(1.05) brightness(1.1) saturate(1.1); }
        .filter-agfa { filter: saturate(1.3) contrast(1.1) hue-rotate(5deg); }
        .filter-portra { filter: brightness(1.1) contrast(0.95) saturate(0.9) sepia(0.1); }
        .filter-flash { filter: contrast(1.35) brightness(1.15) saturate(1.2); }
        .filter-vintage90 { filter: sepia(0.4) contrast(1.1) brightness(0.95); }
        .filter-cinematic { filter: contrast(1.2) saturate(0.8) hue-rotate(180deg) brightness(0.95); }
        .filter-mono { filter: grayscale(100%) contrast(1.2); }
    `;
    document.head.appendChild(styleEl);

    const modalEl = document.createElement('div');
    modalEl.id = 'filterTestModal';
    modalEl.style.cssText = 'display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.82); z-index: 1200; justify-content: center; align-items: center; padding: 14px;';
    modalEl.innerHTML = `
        <div style="width: 100%; max-width: 390px; background: #1C2F4D; border: 1.5px solid rgba(147,174,191,0.45); border-radius: 16px; padding: 16px; color: #F2CEAE; box-shadow: 0 14px 36px rgba(0,0,0,0.75);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                <h3 style="font-size: 1rem; font-weight: 700; margin: 0;">Uji Coba Filter Kamera</h3>
                <div style="display: flex; gap: 6px; align-items: center;">
                    <button type="button" id="btnTestFlipCamera" style="background: rgba(64,13,1,0.85); color: #F2CEAE; border: 1px solid rgba(147,174,191,0.45); border-radius: 8px; padding: 5px 10px; font-size: 0.72rem; font-weight: 600; cursor: pointer;">
                        🔄 Kamera
                    </button>
                    <button type="button" id="btnTestCloseModal" style="background: transparent; color: #F2CEAE; border: none; font-size: 1.1rem; cursor: pointer; padding: 2px 6px;">
                        ✕
                    </button>
                </div>
            </div>

            <div id="testCameraBox" style="width: 100%; aspect-ratio: 3 / 4; max-height: 46vh; background: #0e1828; border-radius: 12px; overflow: hidden; position: relative; border: 2px solid #400D01; margin-bottom: 10px;">
                <video id="testCameraVideo" autoplay playsinline style="width: 100%; height: 100%; object-fit: cover; transform-origin: center center;"></video>
                <img id="testCapturedPreview" alt="Hasil Uji Coba" style="display: none; width: 100%; height: 100%; object-fit: cover;">
                <canvas id="testCameraCanvas" style="display: none;"></canvas>
            </div>

            <div style="font-size: 0.72rem; color: rgba(242,206,174,0.8); margin-bottom: 6px;">Pilih &amp; Bandingkan Filter:</div>
            <div id="testFilterList" style="display: flex; gap: 6px; overflow-x: auto; padding-bottom: 6px; margin-bottom: 12px;">
                <button type="button" class="test-filter-btn active" data-filter="filter-original">Original</button>
                <button type="button" class="test-filter-btn" data-filter="filter-ultramax">Ultramax 400</button>
                <button type="button" class="test-filter-btn" data-filter="filter-fuji">Fuji 400</button>
                <button type="button" class="test-filter-btn" data-filter="filter-gold">Gold 200</button>
                <button type="button" class="test-filter-btn" data-filter="filter-agfa">Agfa Vista</button>
                <button type="button" class="test-filter-btn" data-filter="filter-portra">Portra 400</button>
                <button type="button" class="test-filter-btn" data-filter="filter-flash">Flash</button>
                <button type="button" class="test-filter-btn" data-filter="filter-vintage90">90s Warm</button>
                <button type="button" class="test-filter-btn" data-filter="filter-cinematic">Cinematic</button>
                <button type="button" class="test-filter-btn" data-filter="filter-mono">B&amp;W</button>
            </div>

            <div style="display: flex; gap: 8px;">
                <button type="button" id="btnTestAmbilFoto" style="flex: 1; background: #D48D91; color: #1C2F4D; border: none; border-radius: 10px; padding: 10px; font-weight: 700; font-size: 0.82rem; cursor: pointer;">
                    📷 Ambil Foto
                </button>
                <button type="button" id="btnTestTutupBawah" style="background: #400D01; color: #F2CEAE; border: 1px solid rgba(147,174,191,0.45); border-radius: 10px; padding: 10px 16px; font-weight: 600; font-size: 0.82rem; cursor: pointer;">
                    Tutup
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modalEl);

    let testStream = null;
    let testFacingMode = 'user';
    let testActiveFilter = 'filter-original';

    function clampByteTest(val) {
        return Math.max(0, Math.min(255, Math.round(val)));
    }

    function terapkanFilterPikselUjiCoba(ctx, width, height, filterClassName) {
        if (!filterClassName || filterClassName === 'filter-original') return;

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];

            if (filterClassName === 'filter-mono') {
                const gray = 0.299 * r + 0.587 * g + 0.114 * b;
                const c = (gray - 128) * 1.2 + 128;
                r = g = b = clampByteTest(c);
            } else if (filterClassName === 'filter-gold') {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.75 + sr * 0.25;
                g = g * 0.75 + sg * 0.25;
                b = b * 0.75 + sb * 0.25;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 1.1 + lum;
                g = (g - lum) * 1.1 + lum;
                b = (b - lum) * 1.1 + lum;
                r = ((r - 128) * 1.05 + 128) * 1.1;
                g = ((g - 128) * 1.05 + 128) * 1.1;
                b = ((b - 128) * 1.05 + 128) * 1.1;
            } else if (filterClassName === 'filter-vintage90') {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.6 + sr * 0.4;
                g = g * 0.6 + sg * 0.4;
                b = b * 0.6 + sb * 0.4;
                r = ((r - 128) * 1.1 + 128) * 0.95;
                g = ((g - 128) * 1.1 + 128) * 0.95;
                b = ((b - 128) * 1.1 + 128) * 0.95;
            } else if (filterClassName === 'filter-ultramax') {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.85 + sr * 0.15;
                g = g * 0.85 + sg * 0.15;
                b = b * 0.85 + sb * 0.15;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 1.2 + lum;
                g = (g - lum) * 1.2 + lum;
                b = (b - lum) * 1.2 + lum;
                r = ((r - 128) * 1.1 + 128) * 1.05;
                g = ((g - 128) * 1.1 + 128) * 1.05;
                b = ((b - 128) * 1.1 + 128) * 1.05;
            } else if (filterClassName === 'filter-fuji') {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 1.1 + lum;
                g = (g - lum) * 1.1 + lum;
                b = (b - lum) * 1.1 + lum;
                r = ((r - 128) * 1.15 + 128) * 0.96;
                g = ((g - 128) * 1.15 + 128) * 1.03;
                b = ((b - 128) * 1.15 + 128) * 1.04;
            } else if (filterClassName === 'filter-agfa') {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 1.3 + lum;
                g = (g - lum) * 1.3 + lum;
                b = (b - lum) * 1.3 + lum;
                r = ((r - 128) * 1.1 + 128) * 1.04;
                g = ((g - 128) * 1.1 + 128) * 1.01;
                b = ((b - 128) * 1.1 + 128) * 0.96;
            } else if (filterClassName === 'filter-portra') {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.9 + sr * 0.1;
                g = g * 0.9 + sg * 0.1;
                b = b * 0.9 + sb * 0.1;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 0.9 + lum;
                g = (g - lum) * 0.9 + lum;
                b = (b - lum) * 0.9 + lum;
                r = ((r - 128) * 0.95 + 128) * 1.1;
                g = ((g - 128) * 0.95 + 128) * 1.1;
                b = ((b - 128) * 0.95 + 128) * 1.1;
            } else if (filterClassName === 'filter-flash') {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 1.2 + lum;
                g = (g - lum) * 1.2 + lum;
                b = (b - lum) * 1.2 + lum;
                r = ((r - 128) * 1.35 + 128) * 1.15;
                g = ((g - 128) * 1.35 + 128) * 1.15;
                b = ((b - 128) * 1.35 + 128) * 1.15;
            } else if (filterClassName === 'filter-cinematic') {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (r - lum) * 0.8 + lum;
                g = (g - lum) * 0.8 + lum;
                b = (b - lum) * 0.8 + lum;
                r = ((r - 128) * 1.2 + 128) * 1.02 * 0.95;
                g = ((g - 128) * 1.2 + 128) * 0.98 * 0.95;
                b = ((b - 128) * 1.2 + 128) * 1.08 * 0.95;
            }

            data[i] = clampByteTest(r);
            data[i + 1] = clampByteTest(g);
            data[i + 2] = clampByteTest(b);
        }

        ctx.putImageData(imgData, 0, 0);
    }

    function terapkanMirrorUjiCoba() {
        const video = document.getElementById('testCameraVideo');
        if (!video) return;
        video.className = '';
        video.classList.add(testActiveFilter);
        const mirrorScaleX = testFacingMode === 'user' ? -1 : 1;
        video.style.transform = `scale(${mirrorScaleX}, 1)`;
    }

    async function mulaiKameraUjiCoba() {
        if (testStream) {
            testStream.getTracks().forEach(track => track.stop());
            testStream = null;
        }

        const video = document.getElementById('testCameraVideo');
        const previewImg = document.getElementById('testCapturedPreview');
        if (previewImg) previewImg.style.display = 'none';
        if (video) video.style.display = 'block';

        terapkanMirrorUjiCoba();

        try {
            testStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: testFacingMode,
                    width: { ideal: 960 },
                    height: { ideal: 1280 }
                },
                audio: false
            });
            video.srcObject = testStream;
        } catch (err) {
            try {
                testStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: testFacingMode },
                    audio: false
                });
                video.srcObject = testStream;
            } catch (fallbackErr) {
                alert("Gagal mengakses kamera uji coba: " + fallbackErr.message);
            }
        }
    }

    function bukaModalUjiCobaFilter(initialFacingMode = 'user') {
        testFacingMode = initialFacingMode;
        modalEl.style.display = 'flex';
        mulaiKameraUjiCoba();
    }

    function tutupModalUjiCobaFilter() {
        modalEl.style.display = 'none';
        if (testStream) {
            testStream.getTracks().forEach(track => track.stop());
            testStream = null;
        }
    }

    function balikKameraUjiCoba() {
        testFacingMode = testFacingMode === 'user' ? 'environment' : 'user';
        mulaiKameraUjiCoba();
    }

    function pilihFilterUjiCoba(filterClassName, btnEl) {
        testActiveFilter = filterClassName;
        terapkanMirrorUjiCoba();

        document.querySelectorAll('.test-filter-btn').forEach(b => b.classList.remove('active'));
        if (btnEl) btnEl.classList.add('active');

        const video = document.getElementById('testCameraVideo');
        const previewImg = document.getElementById('testCapturedPreview');
        if (previewImg && previewImg.style.display === 'block' && video) {
            previewImg.style.display = 'none';
            video.style.display = 'block';
        }
    }

    function ambilFotoUjiCoba() {
        const video = document.getElementById('testCameraVideo');
        const canvas = document.getElementById('testCameraCanvas');
        const previewImg = document.getElementById('testCapturedPreview');
        if (!video || !canvas || !previewImg) return;

        const targetW = 900;
        const targetH = 1200;
        canvas.width = targetW;
        canvas.height = targetH;

        const ctx = canvas.getContext('2d');
        const vWidth = video.videoWidth || 640;
        const vHeight = video.videoHeight || 480;

        const targetRatio = targetW / targetH;
        const srcRatio = vWidth / vHeight;

        let sx = 0, sy = 0, sWidth = vWidth, sHeight = vHeight;
        if (srcRatio > targetRatio) {
            sWidth = vHeight * targetRatio;
            sx = (vWidth - sWidth) / 2;
        } else {
            sHeight = vWidth / targetRatio;
            sy = (vHeight - sHeight) / 2;
        }

        ctx.save();
        if (testFacingMode === 'user') {
            ctx.scale(-1, 1);
            ctx.drawImage(video, sx, sy, sWidth, sHeight, -targetW, 0, targetW, targetH);
        } else {
            ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, targetW, targetH);
        }
        ctx.restore();

        terapkanFilterPikselUjiCoba(ctx, targetW, targetH, testActiveFilter);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        previewImg.src = dataUrl;
        previewImg.className = '';
        previewImg.style.display = 'block';
        video.style.display = 'none';
    }

    document.getElementById('btnTestFlipCamera').addEventListener('click', balikKameraUjiCoba);
    document.getElementById('btnTestCloseModal').addEventListener('click', tutupModalUjiCobaFilter);
    document.getElementById('btnTestTutupBawah').addEventListener('click', tutupModalUjiCobaFilter);
    document.getElementById('btnTestAmbilFoto').addEventListener('click', ambilFotoUjiCoba);

    document.querySelectorAll('.test-filter-btn').forEach(btn => {
        btn.addEventListener('click', function () {
            pilihFilterUjiCoba(this.getAttribute('data-filter'), this);
        });
    });

    window.bukaModalUjiCobaFilter = bukaModalUjiCobaFilter;
    window.tutupModalUjiCobaFilter = tutupModalUjiCobaFilter;
    window.balikKameraUjiCoba = balikKameraUjiCoba;
})();
