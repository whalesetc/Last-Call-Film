(function () {
    function clampBytePatch(val) {
        return Math.max(0, Math.min(255, Math.round(val)));
    }

    function applyPixelFilterPatch(ctx, width, height, classStr) {
        if (!classStr || classStr === 'filter-original') return;

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];

            if (classStr.includes('filter-mono')) {
                const gray = 0.299 * r + 0.587 * g + 0.114 * b;
                const c = (gray - 128) * 1.2 + 128;
                r = g = b = clampBytePatch(c);
            } else if (classStr.includes('filter-gold')) {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.75 + sr * 0.25;
                g = g * 0.75 + sg * 0.25;
                b = b * 0.75 + sb * 0.25;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = ((r - lum) * 1.1 + lum - 128) * 1.05 + 128;
                g = ((g - lum) * 1.1 + lum - 128) * 1.05 + 128;
                b = ((b - lum) * 1.1 + lum - 128) * 1.05 + 128;
                r *= 1.1; g *= 1.1; b *= 1.1;
            } else if (classStr.includes('filter-vintage90')) {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = ((r * 0.6 + sr * 0.4) - 128) * 1.1 + 128;
                g = ((g * 0.6 + sg * 0.4) - 128) * 1.1 + 128;
                b = ((b * 0.6 + sb * 0.4) - 128) * 1.1 + 128;
                r *= 0.95; g *= 0.95; b *= 0.95;
            } else if (classStr.includes('filter-ultramax')) {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.85 + sr * 0.15;
                g = g * 0.85 + sg * 0.15;
                b = b * 0.85 + sb * 0.15;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = ((r - lum) * 1.2 + lum - 128) * 1.1 + 128;
                g = ((g - lum) * 1.2 + lum - 128) * 1.1 + 128;
                b = ((b - lum) * 1.2 + lum - 128) * 1.1 + 128;
                r *= 1.05; g *= 1.05; b *= 1.05;
            } else if (classStr.includes('filter-fuji')) {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (((r - lum) * 1.1 + lum) - 128) * 1.15 + 128;
                g = (((g - lum) * 1.1 + lum) - 128) * 1.15 + 128;
                b = (((b - lum) * 1.1 + lum) - 128) * 1.15 + 128;
                r *= 0.96; g *= 1.03; b *= 1.04;
            } else if (classStr.includes('filter-agfa')) {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (((r - lum) * 1.3 + lum) - 128) * 1.1 + 128;
                g = (((g - lum) * 1.3 + lum) - 128) * 1.1 + 128;
                b = (((b - lum) * 1.3 + lum) - 128) * 1.1 + 128;
                r *= 1.04; g *= 1.01; b *= 0.96;
            } else if (classStr.includes('filter-portra')) {
                const sr = 0.393 * r + 0.769 * g + 0.189 * b;
                const sg = 0.349 * r + 0.686 * g + 0.168 * b;
                const sb = 0.272 * r + 0.534 * g + 0.131 * b;
                r = r * 0.9 + sr * 0.1;
                g = g * 0.9 + sg * 0.1;
                b = b * 0.9 + sb * 0.1;
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (((r - lum) * 0.9 + lum) - 128) * 0.95 + 128;
                g = (((g - lum) * 0.9 + lum) - 128) * 0.95 + 128;
                b = (((b - lum) * 0.9 + lum) - 128) * 0.95 + 128;
                r *= 1.1; g *= 1.1; b *= 1.1;
            } else if (classStr.includes('filter-flash')) {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (((r - lum) * 1.2 + lum) - 128) * 1.35 + 128;
                g = (((g - lum) * 1.2 + lum) - 128) * 1.35 + 128;
                b = (((b - lum) * 1.2 + lum) - 128) * 1.35 + 128;
                r *= 1.15; g *= 1.15; b *= 1.15;
            } else if (classStr.includes('filter-cinematic')) {
                const lum = 0.299 * r + 0.587 * g + 0.114 * b;
                r = (((r - lum) * 0.8 + lum) - 128) * 1.2 + 128;
                g = (((g - lum) * 0.8 + lum) - 128) * 1.2 + 128;
                b = (((b - lum) * 0.8 + lum) - 128) * 1.2 + 128;
                r = r * 1.02 * 0.95;
                g = g * 0.98 * 0.95;
                b = b * 1.08 * 0.95;
            }

            data[i] = clampBytePatch(r);
            data[i + 1] = clampBytePatch(g);
            data[i + 2] = clampBytePatch(b);
        }

        ctx.putImageData(imgData, 0, 0);
    }

    function findTestModalContainer() {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, div, span'));
        const titleEl = headings.find(el => (el.textContent || '').trim() === 'Uji Coba Filter Kamera');
        if (!titleEl) return null;

        let curr = titleEl;
        while (curr && curr !== document.body) {
            const hasVideo = curr.querySelector && curr.querySelector('video');
            const hasTakeBtn = curr.querySelector && Array.from(curr.querySelectorAll('button')).some(b => (b.textContent || '').includes('Ambil Foto'));
            if (hasVideo && hasTakeBtn) {
                return curr;
            }
            curr = curr.parentElement;
        }
        return null;
    }

    function isFrontCameraActive(videoEl) {
        if (!videoEl || !videoEl.srcObject) return true;
        const tracks = videoEl.srcObject.getVideoTracks ? videoEl.srcObject.getVideoTracks() : [];
        if (!tracks.length) return true;
        const settings = tracks[0].getSettings ? tracks[0].getSettings() : {};
        return settings.facingMode !== 'environment';
    }

    function syncVideoMirror(videoEl) {
        if (!videoEl) return;
        const front = isFrontCameraActive(videoEl);
        if (front) {
            videoEl.style.setProperty('transform', 'scaleX(-1)', 'important');
            videoEl.style.setProperty('-webkit-transform', 'scaleX(-1)', 'important');
        } else {
            videoEl.style.setProperty('transform', 'scaleX(1)', 'important');
            videoEl.style.setProperty('-webkit-transform', 'scaleX(1)', 'important');
        }
        videoEl.style.transformOrigin = 'center center';
    }

    function patchExistingModal() {
        const modalContainer = findTestModalContainer();
        if (!modalContainer) return;

        const videoEl = modalContainer.querySelector('video');
        if (!videoEl) return;

        syncVideoMirror(videoEl);

        if (!videoEl.dataset.mirrorPatched) {
            videoEl.dataset.mirrorPatched = '1';

            const observer = new MutationObserver(() => syncVideoMirror(videoEl));
            observer.observe(videoEl, { attributes: true, attributeFilter: ['style', 'class'] });

            const origSrcDesc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'srcObject');
            if (origSrcDesc && origSrcDesc.set) {
                Object.defineProperty(videoEl, 'srcObject', {
                    configurable: true,
                    enumerable: true,
                    get() {
                        return origSrcDesc.get.call(this);
                    },
                    set(val) {
                        origSrcDesc.set.call(this, val);
                        setTimeout(() => syncVideoMirror(this), 0);
                        setTimeout(() => syncVideoMirror(this), 150);
                    }
                });
            }

            const takePhotoBtn = Array.from(modalContainer.querySelectorAll('button')).find(
                b => (b.textContent || '').includes('Ambil Foto')
            );

            if (takePhotoBtn && !takePhotoBtn.dataset.canvasMirrorPatched) {
                takePhotoBtn.dataset.canvasMirrorPatched = '1';
                takePhotoBtn.addEventListener('click', () => {
                    setTimeout(() => {
                        if (!isFrontCameraActive(videoEl)) return;
                        const canvas = modalContainer.querySelector('canvas');
                        const imgPreview = modalContainer.querySelector('img');
                        if (!canvas || !imgPreview) return;

                        const w = canvas.width || 900;
                        const h = canvas.height || 1200;
                        if (videoEl.videoWidth && videoEl.videoHeight) {
                            const ctx = canvas.getContext('2d');
                            const vWidth = videoEl.videoWidth;
                            const vHeight = videoEl.videoHeight;
                            const targetRatio = w / h;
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
                            ctx.scale(-1, 1);
                            ctx.drawImage(videoEl, sx, sy, sWidth, sHeight, -w, 0, w, h);
                            ctx.restore();
                            applyPixelFilterPatch(ctx, w, h, videoEl.className || '');

                            const fixedUrl = canvas.toDataURL('image/jpeg', 0.85);
                            imgPreview.src = fixedUrl;
                        }
                    }, 80);
                }, true);
            }
        }
    }

    const bodyObserver = new MutationObserver(() => {
        patchExistingModal();
    });

    document.addEventListener('DOMContentLoaded', () => {
        patchExistingModal();
        bodyObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    });

    window.addEventListener('load', patchExistingModal);
    setInterval(patchExistingModal, 500);
})();
