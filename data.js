// ============================================================
// Data management - Firebase Firestore + localStorage fallback
// ============================================================

const DEFAULT_SITE_SETTINGS = {
    siteName: 'กีฬาวันค่ายเจ้าพระยาจักรี',
    siteSubtitle: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    siteTagline: 'รายงานผลการแข่งขันกีฬาอย่างเป็นทางการ',
    contactEmail: 'info@bpp31.police.go.th',
    contactPhone: '055-XXX-XXXX',
    footerText: 'กองกำกับการตำรวจตระเวนชายแดนที่ 31',
    logoUrl: 'logo.jpg',
    bannerUrl: 'banner.jpg'
};

const SPORT_LIST = [
    { key: 'football', name: 'ฟุตบอล', icon: 'fa-futbol' },
    { key: 'volleyball', name: 'วอลเลย์บอล', icon: 'fa-volleyball' },
    { key: 'petanque', name: 'เปตอง', icon: 'fa-bowling-ball' },
    { key: 'rowing', name: 'พายเรือ', icon: 'fa-ship' },
    { key: 'triathlon', name: 'ไตรกีฬา', icon: 'fa-person-swimming' }
];

const DEFAULT_RESULTS = [
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีม A', teamB: 'ทีม B', scoreA: '3', scoreB: '1', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมม่วง', teamB: 'ทีมทอง', scoreA: '2', scoreB: '0', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'petanque', sportName: 'เปตอง', teamA: 'สมชาย & สมหญิง', teamB: 'วิชัย & มาลี', scoreA: '13', scoreB: '8', date: '14 ธ.ค. 2569', round: 'ประเภทคู่', status: 'เสร็จสิ้น', note: '' },
    { sport: 'rowing', sportName: 'พายเรือ', teamA: 'ทีมเรือเร็ว', teamB: 'ทีมเรือแข็ง', scoreA: '1', scoreB: '2', date: '14 ธ.ค. 2569', round: 'รอบชิงชนะเลิศ', status: 'เสร็จสิ้น', note: '' },
    { sport: 'triathlon', sportName: 'ไตรกีฬา', teamA: 'นักกีฬา A', teamB: 'นักกีฬา B', scoreA: '1:25:30', scoreB: '1:28:12', date: '13 ธ.ค. 2569', round: 'บุคคลชาย', status: 'เสร็จสิ้น', note: '' },
];

const DEFAULT_SCHEDULE = [
    { date: '16 ธ.ค. 2569', time: '09:00', sport: 'football', sportName: 'ฟุตบอล', match: 'ทีม A vs ทีม C', venue: 'สนามฟุตบอลกลาง', status: 'กำลังจะแข่ง' },
    { date: '16 ธ.ค. 2569', time: '11:00', sport: 'volleyball', sportName: 'วอลเลย์บอล', match: 'ทีมม่วง vs ทีมเขียว', venue: 'โรงยิม A', status: 'กำลังจะแข่ง' },
    { date: '16 ธ.ค. 2569', time: '13:00', sport: 'rowing', sportName: 'พายเรือ', match: 'รอบคัดเลือก ทีมเรือเร็ว vs ทีมเรือแข็ง', venue: 'อ่างเก็บน้ำ', status: 'กำลังจะแข่ง' },
    { date: '16 ธ.ค. 2569', time: '14:00', sport: 'petanque', sportName: 'เปตอง', match: 'คู่ A vs คู่ B', venue: 'ลานเปตอง', status: 'กำลังจะแข่ง' },
    { date: '17 ธ.ค. 2569', time: '08:00', sport: 'triathlon', sportName: 'ไตรกีฬา', match: 'บุคคลชาย รอบชิง', venue: 'จุดเริ่มต้นริมน้ำ', status: 'รอดำเนินการ' },
    { date: '17 ธ.ค. 2569', time: '13:00', sport: 'football', sportName: 'ฟุตบอล', match: 'รอบรองชนะเลิศ', venue: 'สนามฟุตบอลกลาง', status: 'รอดำเนินการ' },
    { date: '18 ธ.ค. 2569', time: '09:00', sport: 'rowing', sportName: 'พายเรือ', match: 'ชิงชนะเลิศ', venue: 'อ่างเก็บน้ำ', status: 'รอดำเนินการ' },
    { date: '18 ธ.ค. 2569', time: '15:00', sport: 'volleyball', sportName: 'วอลเลย์บอล', match: 'ชิงชนะเลิศ', venue: 'โรงยิม A', status: 'รอดำเนินการ' },
];

function isFirebaseReady() {
    try {
        return typeof firebase !== 'undefined' &&
               firebase.apps.length > 0 &&
               typeof firebaseConfig !== 'undefined' &&
               firebaseConfig.apiKey !== 'YOUR_API_KEY';
    } catch (e) { return false; }
}

function sportName(key) {
    const s = SPORT_LIST.find(x => x.key === key);
    return s ? s.name : key;
}

// ---------- Settings ----------
async function getSettings() {
    if (isFirebaseReady()) {
        try {
            const doc = await db.collection('settings').doc('site').get();
            if (doc.exists) return { ...DEFAULT_SITE_SETTINGS, ...doc.data() };
            await db.collection('settings').doc('site').set(DEFAULT_SITE_SETTINGS);
            return { ...DEFAULT_SITE_SETTINGS };
        } catch (err) { return getSettingsLocal(); }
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
        try { await db.collection('settings').doc('site').set(merged, { merge: true }); return merged; }
        catch (err) { /* fallback */ }
    }
    localStorage.setItem('siteSettings', JSON.stringify(merged));
    window.dispatchEvent(new Event('storage'));
    return merged;
}

// ---------- Results ----------
async function getResults() {
    if (isFirebaseReady()) {
        try {
            const snap = await db.collection('results').orderBy('createdAt', 'desc').get();
            if (snap.empty) { await seedCollection('results', DEFAULT_RESULTS); return getResults(); }
            return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (err) { return getResultsLocal(); }
    }
    return getResultsLocal();
}
function getResultsLocal() {
    let data = localStorage.getItem('sportsResults');
    if (!data) {
        data = JSON.stringify(DEFAULT_RESULTS.map((r, i) => ({ ...r, id: i + 1 })));
        localStorage.setItem('sportsResults', data);
    }
    return JSON.parse(data);
}
async function addResult(result) {
    if (isFirebaseReady()) {
        try {
            const ref = await db.collection('results').add({
                ...result,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { id: ref.id, ...result };
        } catch (err) { return addResultLocal(result); }
    }
    return addResultLocal(result);
}
function addResultLocal(result) {
    const list = getResultsLocal();
    result.id = Date.now();
    list.unshift(result);
    localStorage.setItem('sportsResults', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return result;
}
async function updateResult(id, updated) {
    if (isFirebaseReady()) {
        try {
            await db.collection('results').doc(String(id)).update({
                ...updated, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return true;
        } catch (err) { return updateResultLocal(id, updated); }
    }
    return updateResultLocal(id, updated);
}
function updateResultLocal(id, updated) {
    const list = getResultsLocal();
    const i = list.findIndex(r => r.id == id);
    if (i !== -1) { list[i] = { ...list[i], ...updated }; localStorage.setItem('sportsResults', JSON.stringify(list)); window.dispatchEvent(new Event('storage')); return true; }
    return false;
}
async function deleteResult(id) {
    if (isFirebaseReady()) {
        try { await db.collection('results').doc(String(id)).delete(); return true; }
        catch (err) { return deleteResultLocal(id); }
    }
    return deleteResultLocal(id);
}
function deleteResultLocal(id) {
    const list = getResultsLocal().filter(r => r.id != id);
    localStorage.setItem('sportsResults', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return true;
}

// ---------- Schedule ----------
async function getSchedule() {
    if (isFirebaseReady()) {
        try {
            const snap = await db.collection('schedule').orderBy('createdAt', 'asc').get();
            if (snap.empty) { await seedCollection('schedule', DEFAULT_SCHEDULE); return getSchedule(); }
            return snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (err) { return getScheduleLocal(); }
    }
    return getScheduleLocal();
}
function getScheduleLocal() {
    let data = localStorage.getItem('sportsSchedule');
    if (!data) {
        data = JSON.stringify(DEFAULT_SCHEDULE.map((r, i) => ({ ...r, id: i + 1 })));
        localStorage.setItem('sportsSchedule', data);
    }
    return JSON.parse(data);
}
async function addScheduleItem(item) {
    if (isFirebaseReady()) {
        try {
            const ref = await db.collection('schedule').add({
                ...item,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { id: ref.id, ...item };
        } catch (err) { return addScheduleLocal(item); }
    }
    return addScheduleLocal(item);
}
function addScheduleLocal(item) {
    const list = getScheduleLocal();
    item.id = Date.now();
    list.push(item);
    localStorage.setItem('sportsSchedule', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return item;
}
async function updateScheduleItem(id, updated) {
    if (isFirebaseReady()) {
        try { await db.collection('schedule').doc(String(id)).update(updated); return true; }
        catch (err) { return updateScheduleLocal(id, updated); }
    }
    return updateScheduleLocal(id, updated);
}
function updateScheduleLocal(id, updated) {
    const list = getScheduleLocal();
    const i = list.findIndex(r => r.id == id);
    if (i !== -1) { list[i] = { ...list[i], ...updated }; localStorage.setItem('sportsSchedule', JSON.stringify(list)); window.dispatchEvent(new Event('storage')); return true; }
    return false;
}
async function deleteScheduleItem(id) {
    if (isFirebaseReady()) {
        try { await db.collection('schedule').doc(String(id)).delete(); return true; }
        catch (err) { return deleteScheduleLocal(id); }
    }
    return deleteScheduleLocal(id);
}
function deleteScheduleLocal(id) {
    const list = getScheduleLocal().filter(r => r.id != id);
    localStorage.setItem('sportsSchedule', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
    return true;
}

async function seedCollection(name, defaults) {
    if (!isFirebaseReady()) return;
    const batch = db.batch();
    defaults.forEach((r, i) => {
        const ref = db.collection(name).doc();
        batch.set(ref, { ...r, createdAt: firebase.firestore.Timestamp.fromMillis(Date.now() - (defaults.length - i) * 1000) });
    });
    await batch.commit();
}

function formatScore(result) {
    if (typeof result.scoreA === 'string' && (result.scoreA.includes(',') || result.scoreA.includes(':'))) {
        if (!result.scoreB) return result.scoreA;
    }
    return result.scoreA + ' - ' + (result.scoreB || '');
}

async function applySiteSettings() {
    const s = await getSettings();
    document.querySelectorAll('[data-site-name]').forEach(el => el.textContent = s.siteName);
    document.querySelectorAll('[data-site-subtitle]').forEach(el => el.textContent = s.siteSubtitle);
    document.querySelectorAll('[data-site-tagline]').forEach(el => el.textContent = s.siteTagline);
    document.querySelectorAll('[data-contact-email]').forEach(el => el.textContent = s.contactEmail);
    document.querySelectorAll('[data-contact-phone]').forEach(el => el.textContent = s.contactPhone);
    document.querySelectorAll('[data-footer-text]').forEach(el => el.textContent = s.footerText);
    document.querySelectorAll('[data-logo]').forEach(el => { if (s.logoUrl) el.src = s.logoUrl; });
    return s;
}
