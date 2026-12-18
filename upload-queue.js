// upload-queue.js - Antrean upload lokal bersama (camera.html & album.html)
const MCQueue = (() => {
    const DB_NAME = 'memoircam_upload_queue';
    const STORE_NAME = 'pending_photos';
    const DB_VERSION = 1;

    function openDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function addPhoto(blob, meta = {}) {
        const db = await openDB();
        const item = {
            id: `mc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            blob,
            meta, // contoh: { eventId, uploaderName, createdAt }
            status: 'pending',
            createdAt: Date.now()
        };
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(item);
            tx.oncomplete = () => resolve(item);
            tx.onerror = () => reject(tx.error);
        });
    }

    async function getAll(eventId = null) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = () => {
                let items = req.result || [];
                if (eventId) {
                    items = items.filter(i => i.meta?.eventId === eventId);
                }
                items.sort((a, b) => b.createdAt - a.createdAt);
                resolve(items);
            };
            req.onerror = () => reject(req.error);
        });
    }

    async function remove(id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
        });
    }

    // Mencegah dua halaman meng-upload foto yang sama secara bersamaan
    let isProcessing = false;
    async function processQueue(uploadFn, { eventId = null, onUploaded = null, onError = null } = {}) {
        if (isProcessing) return;
        isProcessing = true;
        try {
            const items = await getAll(eventId);
            for (const item of items) {
                try {
                    const result = await uploadFn(item);
                    await remove(item.id);
                    if (onUploaded) onUploaded(item, result);
                } catch (err) {
                    if (onError) onError(item, err);
                }
            }
        } finally {
            isProcessing = false;
        }
    }

    return { addPhoto, getAll, remove, processQueue };
})();
