// ============================================================
// Data management with Firebase Firestore (real-time)
// Fallback to localStorage if Firebase is not configured
// ============================================================

const DEFAULT_SITE_SETTINGS = {
    siteName: 'กีฬาวันค่ายเจ้าพระยาจักรี',
    siteSubtitle: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    siteTagline: 'รายงานผลการแข่งขันกีฬาอย่างเป็นทางการ',
    contactEmail: 'info@bpp31.police.go.th',
    contactPhone: '055-XXX-XXXX',
    footerText: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    logoUrl: 'logo.jpg',
    bannerUrl: 'banner.jpg',
    sports: ['ฟุตบอล', 'วอลเลย์บอล', 'ตะกร้อ', 'เปตอง']
};

const DEFAULT_RESULTS = [
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีม A', teamB: 'ทีม B', scoreA: '3', scoreB: '1', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีม C', teamB: 'ทีม D', scoreA: '2', scoreB: '2', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: 'ชนะจุดโทษ 4-3' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมม่วง', teamB: 'ทีมทอง', scoreA: '2', scoreB: '0', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก ชาย', status: 'เสร็จสิ้น', note: '' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมน้ำเงิน', teamB: 'ทีมแดง', scoreA: '2', scoreB: '1', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก ชาย', status: 'เสร็จสิ้น', note: '' },
    { sport: 'takraw', sportName: 'ตะกร้อ', teamA: 'ทีมเหนือ', teamB: 'ทีมใต้', scoreA: '15-12, 15-10', scoreB: '', date: '14 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'petanque', sportName: 'เปตอง', teamA: 'สมชาย & สมหญิง', teamB: 'วิชัย & มาลี', scoreA: '13', scoreB: '8', date: '14 ธ.ค. 2569', round: 'ประเภทคู่', status: 'เสร็จสิ้น', note: '' },
];

function isFirebaseReady() {
    try {
        return typeof firebase !== 'undefined' &&
               firebase.apps.length > 0 &&
               typeof firebaseConfig !== 'undefined' &&
               firebaseConfig.apiKey !== 'YOUR_API_KEY';
    } catch (e) {
        return false;
    }
}

// ---------- Site Settings ----------

async function getSettings() {
    if (isFirebaseReady()) {
        try {
            const doc = await db.collection('settings').doc('site').get();
            if (doc.exists) return { ...DEFAULT_SITE_SETTINGS, ...doc.data() };
            await db.collection('settings').doc('site').set(DEFAULT_SITE_SETTINGS);
            return DEFAULT_SITE_SETTINGS;
        } catch (err) {
            console.warn('Firestore getSettings error:', err);
            return getSettingsLocal();
        }
    }
    return getSettingsLocal();
}

function getSettingsLocal() {
    const data = localStorage.getItem('siteSettings');
    if (!data) {
        localStorage.setItem('siteSettings', JSON.stringify(DEFAULT_SITE_SETTINGS));
        return { ...DEFAULT_SITE_SETTINGS };
    }
    return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(data) };
}

async function saveSettings(settings) {
    const merged = { ...DEFAULT_SITE_SETTINGS, ...settings };
    if (isFirebaseReady()) {
        try {
            await db.collection('settings').doc('site').set(merged, { merge: true });
            return merged;
        } catch (err) {
            console.warn('Firestore saveSettings error:', err);
        }
    }
    localStorage.setItem('siteSettings', JSON.stringify(merged));
    window.dispatchEvent(new Event('storage'));
    return merged;
}

// ---------- Results ----------

async function getResults() {
    if (isFirebaseReady()) {
        try {
            const snapshot = await db.collection('results').orderBy('createdAt', 'desc').get();
            if (snapshot.empty) {
                await seedDefaultResults();
                return getResults();
            }
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (err) {
            console.warn('Firestore getResults error:', err);
            return getResultsLocal();
        }
    }
    return getResultsLocal();
}

function getResultsLocal() {
    const data = localStorage.getItem('sportsResults');
    if (!data) {
        localStorage.setItem('sportsResults', JSON.stringify(
            DEFAULT_RESULTS.map((r, i) => ({ ...r, id: i + 1 }))
        ));
        return JSON.parse(localStorage.getItem('sportsResults'));
    }
    return JSON.parse(data);
}

async function addResult(result) {
    if (isFirebaseReady()) {
        try {
            const doc = {
                ...result,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            const ref = await db.collection('results').add(doc);
            return { id: ref.id, ...result };
        } catch (err) {
            console.warn('Firestore addResult error:', err);
            return addResultLocal(result);
        }
    }
    return addResultLocal(result);
}

function addResultLocal(result) {
    const results = getResultsLocal();
    result.id = Date.now();
    results.unshift(result);
    localStorage.setItem('sportsResults', JSON.stringify(results));
    window.dispatchEvent(new Event('storage'));
    return result;
}

async function updateResult(id, updated) {
    if (isFirebaseReady()) {
        try {
            await db.collection('results').doc(String(id)).update({
                ...updated,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return true;
        } catch (err) {
            console.warn('Firestore updateResult error:', err);
            return updateResultLocal(id, updated);
        }
    }
    return updateResultLocal(id, updated);
}

function updateResultLocal(id, updated) {
    const results = getResultsLocal();
    const index = results.findIndex(r => r.id == id);
    if (index !== -1) {
        results[index] = { ...results[index], ...updated };
        localStorage.setItem('sportsResults', JSON.stringify(results));
        window.dispatchEvent(new Event('storage'));
        return true;
    }
    return false;
}

async function deleteResult(id) {
    if (isFirebaseReady()) {
        try {
            await db.collection('results').doc(String(id)).delete();
            return true;
        } catch (err) {
            console.warn('Firestore deleteResult error:', err);
            return deleteResultLocal(id);
        }
    }
    return deleteResultLocal(id);
}

function deleteResultLocal(id) {
    let results = getResultsLocal();
    results = results.filter(r => r.id != id);
    localStorage.setItem('sportsResults', JSON.stringify(results));
    window.dispatchEvent(new Event('storage'));
    return true;
}

async function seedDefaultResults() {
    if (!isFirebaseReady()) return;
    const batch = db.batch();
    DEFAULT_RESULTS.forEach((r, i) => {
        const ref = db.collection('results').doc();
        batch.set(ref, {
            ...r,
            createdAt: firebase.firestore.Timestamp.fromMillis(Date.now() - i * 1000),
            updatedAt: firebase.firestore.Timestamp.fromMillis(Date.now() - i * 1000)
        });
    });
    await batch.commit();
}

function formatScore(result) {
    if (result.sport === 'takraw' || (typeof result.scoreA === 'string' && result.scoreA.includes(','))) {
        return result.scoreA;
    }
    return result.scoreA + ' - ' + result.scoreB;
}

function onResultsChange(callback) {
    if (isFirebaseReady()) {
        return db.collection('results')
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            }, err => console.warn('Results listener error:', err));
    }
    const interval = setInterval(async () => callback(await getResults()), 3000);
    return () => clearInterval(interval);
}

// Apply site settings to common UI elements
async function applySiteSettings() {
    const s = await getSettings();
    document.querySelectorAll('[data-site-name]').forEach(el => el.textContent = s.siteName);
    document.querySelectorAll('[data-site-subtitle]').forEach(el => el.textContent = s.siteSubtitle);
    document.querySelectorAll('[data-site-tagline]').forEach(el => el.textContent = s.siteTagline);
    document.querySelectorAll('[data-contact-email]').forEach(el => el.textContent = s.contactEmail);
    document.querySelectorAll('[data-contact-phone]').forEach(el => el.textContent = s.contactPhone);
    document.querySelectorAll('[data-footer-text]').forEach(el => el.textContent = s.footerText);
    document.querySelectorAll('[data-logo]').forEach(el => {
        if (s.logoUrl) el.src = s.logoUrl;
    });
    document.querySelectorAll('[data-banner]').forEach(el => {
        if (s.bannerUrl && el.tagName === 'IMG') el.src = s.bannerUrl;
    });
    // Update page title
    const titleEl = document.querySelector('title');
    if (titleEl && !titleEl.dataset.locked) {
        const page = titleEl.textContent.split('|').pop().trim();
        titleEl.textContent = s.siteName + ' | ' + page;
    }
    return s;
}
