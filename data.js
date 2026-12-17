// ============================================================
// Data management with Firebase Firestore (real-time)
// Fallback to localStorage if Firebase is not configured
// ============================================================

const DEFAULT_RESULTS = [
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีมชาติตระการ A', teamB: 'ทีมสัมพันธ์ B', scoreA: '3', scoreB: '1', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีมชาติตระการ C', teamB: 'ทีมสัมพันธ์ D', scoreA: '2', scoreB: '2', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: 'ชนะจุดโทษ 4-3' },
    { sport: 'football', sportName: 'ฟุตบอล', teamA: 'ทีมม่วง', teamB: 'ทีมเขียว', scoreA: '1', scoreB: '0', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมม่วง', teamB: 'ทีมทอง', scoreA: '2', scoreB: '0', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก ชาย', status: 'เสร็จสิ้น', note: '' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมน้ำเงิน', teamB: 'ทีมแดง', scoreA: '2', scoreB: '1', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก ชาย', status: 'เสร็จสิ้น', note: '' },
    { sport: 'volleyball', sportName: 'วอลเลย์บอล', teamA: 'ทีมดอกไม้', teamB: 'ทีมดาว', scoreA: '2', scoreB: '0', date: '15 ธ.ค. 2569', round: 'รอบคัดเลือก หญิง', status: 'เสร็จสิ้น', note: '' },
    { sport: 'takraw', sportName: 'ตะกร้อ', teamA: 'ทีมเหนือ', teamB: 'ทีมใต้', scoreA: '15-12, 15-10', scoreB: '', date: '14 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'takraw', sportName: 'ตะกร้อ', teamA: 'ทีมตะวันออก', teamB: 'ทีมตะวันตก', scoreA: '15-8, 13-15, 15-11', scoreB: '', date: '14 ธ.ค. 2569', round: 'รอบคัดเลือก', status: 'เสร็จสิ้น', note: '' },
    { sport: 'petanque', sportName: 'เปตอง', teamA: 'สมชาย & สมหญิง', teamB: 'วิชัย & มาลี', scoreA: '13', scoreB: '8', date: '14 ธ.ค. 2569', round: 'ประเภทคู่', status: 'เสร็จสิ้น', note: '' },
    { sport: 'petanque', sportName: 'เปตอง', teamA: 'ประสิทธิ์ & สุดา', teamB: 'กิตติ & อรทัย', scoreA: '13', scoreB: '5', date: '14 ธ.ค. 2569', round: 'ประเภทคู่', status: 'เสร็จสิ้น', note: '' },
];

const DEFAULT_STANDINGS = [
    { rank: 1, team: 'ทีมชาติตระการ', gold: 5, silver: 3, bronze: 2 },
    { rank: 2, team: 'ทีมสัมพันธ์', gold: 3, silver: 4, bronze: 3 },
    { rank: 3, team: 'ทีมม่วง', gold: 2, silver: 2, bronze: 4 },
    { rank: 4, team: 'ทีมทอง', gold: 1, silver: 3, bronze: 2 },
    { rank: 5, team: 'ทีมน้ำเงิน', gold: 1, silver: 1, bronze: 2 },
    { rank: 6, team: 'ทีมเขียว', gold: 0, silver: 2, bronze: 3 },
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

async function getResults() {
    if (isFirebaseReady()) {
        try {
            const snapshot = await db.collection(COLLECTIONS.results)
                .orderBy('createdAt', 'desc')
                .get();
            if (snapshot.empty) {
                await seedDefaultResults();
                return getResults();
            }
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (err) {
            console.warn('Firestore getResults error, fallback to localStorage:', err);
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
            const ref = await db.collection(COLLECTIONS.results).add(doc);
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
            await db.collection(COLLECTIONS.results).doc(String(id)).update({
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
            await db.collection(COLLECTIONS.results).doc(String(id)).delete();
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
        const ref = db.collection(COLLECTIONS.results).doc();
        batch.set(ref, {
            ...r,
            createdAt: firebase.firestore.Timestamp.fromMillis(Date.now() - i * 1000),
            updatedAt: firebase.firestore.Timestamp.fromMillis(Date.now() - i * 1000)
        });
    });
    await batch.commit();
}

async function getStandings() {
    if (isFirebaseReady()) {
        try {
            const snapshot = await db.collection(COLLECTIONS.standings)
                .orderBy('rank', 'asc')
                .get();
            if (snapshot.empty) {
                await seedDefaultStandings();
                return getStandings();
            }
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (err) {
            console.warn('Firestore getStandings error:', err);
            return getStandingsLocal();
        }
    }
    return getStandingsLocal();
}

function getStandingsLocal() {
    const data = localStorage.getItem('sportsStandings');
    if (!data) {
        localStorage.setItem('sportsStandings', JSON.stringify(DEFAULT_STANDINGS));
        return DEFAULT_STANDINGS;
    }
    return JSON.parse(data);
}

async function saveStandings(standings) {
    if (isFirebaseReady()) {
        try {
            const snapshot = await db.collection(COLLECTIONS.standings).get();
            const batch = db.batch();
            snapshot.docs.forEach(doc => batch.delete(doc.ref));
            standings.forEach(s => {
                const ref = db.collection(COLLECTIONS.standings).doc();
                batch.set(ref, s);
            });
            await batch.commit();
            return;
        } catch (err) {
            console.warn('Firestore saveStandings error:', err);
        }
    }
    localStorage.setItem('sportsStandings', JSON.stringify(standings));
    window.dispatchEvent(new Event('storage'));
}

async function updateStanding(team, medalType) {
    const standings = await getStandings();
    let teamData = standings.find(s => s.team === team);
    if (!teamData) {
        teamData = { rank: standings.length + 1, team: team, gold: 0, silver: 0, bronze: 0 };
        standings.push(teamData);
    }
    if (medalType === 'gold') teamData.gold++;
    else if (medalType === 'silver') teamData.silver++;
    else if (medalType === 'bronze') teamData.bronze++;

    standings.sort((a, b) => {
        if (b.gold !== a.gold) return b.gold - a.gold;
        if (b.silver !== a.silver) return b.silver - a.silver;
        return b.bronze - a.bronze;
    });
    standings.forEach((s, i) => s.rank = i + 1);
    await saveStandings(standings);
}

async function seedDefaultStandings() {
    if (!isFirebaseReady()) return;
    const batch = db.batch();
    DEFAULT_STANDINGS.forEach(s => {
        const ref = db.collection(COLLECTIONS.standings).doc();
        batch.set(ref, s);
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
        return db.collection(COLLECTIONS.results)
            .orderBy('createdAt', 'desc')
            .onSnapshot(snapshot => {
                const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(results);
            }, err => console.warn('Results listener error:', err));
    }
    const interval = setInterval(async () => callback(await getResults()), 3000);
    return () => clearInterval(interval);
}

function onStandingsChange(callback) {
    if (isFirebaseReady()) {
        return db.collection(COLLECTIONS.standings)
            .orderBy('rank', 'asc')
            .onSnapshot(snapshot => {
                const standings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                callback(standings);
            }, err => console.warn('Standings listener error:', err));
    }
    const interval = setInterval(async () => callback(await getStandings()), 3000);
    return () => clearInterval(interval);
}
