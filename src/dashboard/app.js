// ============================================================
// SCALPEL Intelligence Dashboard — Application Logic v4.0
// Hexagonal Architecture: Live SSE + Ports & Adapters
// Theme Engine, Modal, Collapsibles, Ticker, Threat Matrix,
// Watchlist, SIGINT Feed, Filter Pills, Hormuz Map, LIVE INTEL
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    initThemeEngine();
    initNavigation();
    initKPICounters();
    initClock();
    initModal();
    initCollapsibles();
    initBreakingTicker();
    renderThreatMatrix();
    renderWatchlist();
    renderInterceptFeed();
    renderHormuzMap();
    renderHVTGrid();
    renderOOBContent('naval');
    renderRetaliationTable();
    renderGapsGrid();
    renderTimeline();
    renderSources();
    initOOBTabs();
    initFilterPills();
    initRefreshIntel();
    initLiveIntel();   // SSE connection to hexagonal backend
});

// ==================== THEME ENGINE ====================
function initThemeEngine() {
    const saved = localStorage.getItem('scalpel-theme') || 'night';
    applyTheme(saved);
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            applyTheme(theme);
            localStorage.setItem('scalpel-theme', theme);
        });
    });
}
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.theme === theme);
    });
}

// ==================== MODAL SYSTEM ====================
function initModal() {
    const overlay = document.getElementById('modal-overlay');
    const closeBtn = document.getElementById('modal-close');
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}
function openModal(title, bodyHTML) {
    const overlay = document.getElementById('modal-overlay');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
    document.body.style.overflow = '';
}

// ==================== COLLAPSIBLE PANELS ====================
function initCollapsibles() {
    document.querySelectorAll('.collapsible-header').forEach(header => {
        header.addEventListener('click', (e) => {
            if (e.target.closest('a')) return;
            const panel = header.closest('.collapsible-panel');
            const body = panel.querySelector('.collapsible-body');
            if (panel.classList.contains('collapsed')) {
                body.style.maxHeight = body.scrollHeight + 'px';
                panel.classList.remove('collapsed');
            } else {
                body.style.maxHeight = body.scrollHeight + 'px';
                requestAnimationFrame(() => {
                    body.style.maxHeight = '0px';
                    panel.classList.add('collapsed');
                });
            }
        });
    });
    // Initialize max-heights
    document.querySelectorAll('.collapsible-body').forEach(body => {
        body.style.maxHeight = body.scrollHeight + 'px';
    });
}

// ==================== BREAKING NEWS TICKER ====================
function initBreakingTicker() {
    const container = document.getElementById('ticker-content');
    if (!container) return;
    const items = [
        { text: 'Trump declares Khamenei "one of the most evil people in History" via TruthSocial', source: 'GUARDIAN', time: '13m ago' },
        { text: 'Iran launches Operation True Promise 4 — ballistic missiles target Israel and 8 nations', source: 'PBS', time: '19m ago' },
        { text: 'CENTCOM: Zero U.S. combat casualties across all theaters', source: 'CENTCOM', time: '25m ago' },
        { text: 'Strait of Hormuz de facto disrupted — shipping companies suspending routes', source: 'LLOYD\'S LIST', time: '31m ago' },
        { text: 'Netanyahu: "many signs Supreme Leader is no longer alive"', source: 'TIMES OF ISRAEL', time: '38m ago' },
        { text: 'Task Force Scorpion deploys one-way attack drones for first time in combat', source: 'CENTCOM', time: '42m ago' },
        { text: 'WC-135 Constant Phoenix deployed to Europe for post-strike radiation monitoring', source: 'AIR FORCE MAG', time: '55m ago' },
        { text: 'Iranian-Americans march through Los Angeles celebrating — massive flags', source: 'FOX 11 LA', time: '1h ago' },
    ];
    // Duplicate for seamless loop
    const html = [...items, ...items].map(i =>
        `<span class="ticker-item"><span class="ticker-source">${i.source}</span> ${i.text} <span class="ticker-time">${i.time}</span></span>`
    ).join('');
    container.innerHTML = html;
}

// ==================== NAVIGATION ====================
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.dataset.section;
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
            const target = document.getElementById('section-' + sectionId);
            if (target) { target.classList.add('active'); target.style.animation = 'none'; target.offsetHeight; target.style.animation = ''; }
        });
    });
}

// ==================== KPI ANIMATED COUNTERS ====================
function initKPICounters() {
    const counters = document.querySelectorAll('.kpi-value[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) { animateCounter(entry.target); observer.unobserve(entry.target); } });
    }, { threshold: 0.3 });
    counters.forEach(counter => observer.observe(counter));
    setTimeout(() => counters.forEach(c => animateCounter(c)), 300);
}
function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    if (isNaN(target)) return;
    const duration = 1500, startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ==================== LIVE CLOCK ====================
function initClock() {
    function formatTime(date, timeZone) {
        try { return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone }).format(date); }
        catch { const p = n => String(n).padStart(2, '0'); return p(date.getHours()) + ':' + p(date.getMinutes()) + ':' + p(date.getSeconds()); }
    }
    function tick() {
        const now = new Date();
        const el = (id) => document.getElementById(id);
        if (el('clock-local')) el('clock-local').textContent = formatTime(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
        if (el('clock-utc')) el('clock-utc').textContent = formatTime(now, 'UTC');
        if (el('clock-tehran')) el('clock-tehran').textContent = formatTime(now, 'Asia/Tehran');
    }
    tick(); setInterval(tick, 1000);
}

// ==================== THREAT MATRIX (Skippy Original) ====================
function renderThreatMatrix() {
    const grid = document.getElementById('threat-matrix-grid');
    if (!grid) return;
    const domains = [
        { domain: '🚀 Ballistic Missile', level: 'critical', pct: 95, detail: 'Active launches — True Promise 4 Waves 3-4 incoming' },
        { domain: '☢️ Nuclear Escalation', level: 'high', pct: 72, detail: 'WC-135 deployed; Fordow/Natanz status unknown post-strike' },
        { domain: '🚢 Maritime / Hormuz', level: 'high', pct: 78, detail: 'De facto disrupted — war risk insurance halting traffic' },
        { domain: '🛡️ Air Defense', level: 'moderate', pct: 30, detail: 'SEAD campaign degraded Iranian IADS by est. 70%' },
        { domain: '📡 Cyber / EW', level: 'elevated', pct: 55, detail: 'Iranian cyber retaliation expected within 48-72hr window' },
        { domain: '🕵️ Proxy Networks', level: 'high', pct: 68, detail: 'Hezbollah, Houthis, Iraqi PMF activation signals detected' },
        { domain: '🌍 Diplomatic', level: 'elevated', pct: 60, detail: 'UN Security Council emergency session; War Powers vote pending' },
        { domain: '📊 Economic', level: 'high', pct: 75, detail: 'Brent crude +20-40% projected; supply chain disruptions imminent' },
    ];
    grid.innerHTML = domains.map(d => `
        <div class="threat-cell level-${d.level}" onclick="openModal('${d.domain} — Threat Assessment', '<p>${d.detail}</p><div class=\\'modal-stat-grid\\'><div class=\\'modal-stat\\'><div class=\\'modal-stat-label\\'>Threat Level</div><div class=\\'modal-stat-value\\'>${d.level.toUpperCase()}</div></div><div class=\\'modal-stat\\'><div class=\\'modal-stat-label\\'>Intensity</div><div class=\\'modal-stat-value\\'>${d.pct}%</div></div></div>')">
            <div class="threat-domain">${d.domain}</div>
            <div class="threat-level-label">${d.level}</div>
            <div class="threat-detail">${d.detail}</div>
            <div class="threat-bar"><div class="threat-bar-fill" style="width:${d.pct}%"></div></div>
        </div>
    `).join('');
}

// ==================== WATCHLIST (PIR Board) ====================
function renderWatchlist() {
    const container = document.getElementById('watchlist');
    if (!container) return;
    const items = [
        { title: 'Iranian Leadership Succession Crisis', desc: 'With Khamenei\'s fate unresolved and 4+ senior officials killed, Iran faces unprecedented command vacuum. Watch for: emergency council formation, military coup signals, IRGC factional splits.', likelihood: 'high', impact: 'high' },
        { title: 'True Promise 4 — Waves 3 & 4 Capability', desc: 'Iran claims "more advanced missiles" for remaining waves. Key question: do they possess longer-range or maneuvering warheads that could defeat current BMD posture?', likelihood: 'high', impact: 'high' },
        { title: 'Strait of Hormuz Formal Closure', desc: 'Iran maintaining strategic ambiguity. A formal closure would constitute an act of war against all maritime nations and trigger Article 5-equivalent responses.', likelihood: 'medium', impact: 'high' },
        { title: 'Nuclear Material Dispersal Risk', desc: 'Post-strike status of enriched uranium stockpile unknown. WC-135 Constant Phoenix deployment suggests concern about radiological release.', likelihood: 'medium', impact: 'high' },
        { title: 'Congressional War Powers Confrontation', desc: 'Democrats + 3 Republicans demanding formal authorization. Historical precedent suggests political constraints may limit campaign duration.', likelihood: 'high', impact: 'medium' },
    ];
    container.innerHTML = items.map((item, i) => `
        <div class="watchlist-item" onclick="openModal('PIR #${i + 1}: ${item.title}', '<p>${item.desc}</p>')">
            <div class="watchlist-rank">${i + 1}</div>
            <div class="watchlist-body">
                <div class="watchlist-title">${item.title}</div>
                <div class="watchlist-desc">${item.desc}</div>
                <div class="watchlist-pills">
                    <span class="likelihood-pill ${item.likelihood}">${item.likelihood} likelihood</span>
                    <span class="impact-pill ${item.impact}">${item.impact} impact</span>
                </div>
            </div>
        </div>
    `).join('');
}

// ==================== SIGINT INTERCEPT FEED (Skippy Original) ====================
function renderInterceptFeed() {
    const feed = document.getElementById('intercept-feed');
    if (!feed) return;
    const lines = [
        { ts: '02:47:12Z', src: 'ELINT-4', msg: 'S-300PMU1 search radar — Bushehr sector — EMISSION CEASED post-strike', sig: 'high', conf: '▓▓▓░ 78%' },
        { ts: '02:44:03Z', src: 'COMINT-7', msg: 'IRGC-N HF net: "all positions report status" — no acknowledgment from Bandar Abbas', sig: 'high', conf: '▓▓░░ 62%' },
        { ts: '02:41:55Z', src: 'MASINT-2', msg: 'IR signature consistent with BM launch — Tabriz region — trajectory TBD', sig: 'high', conf: '▓▓▓▓ 91%' },
        { ts: '02:38:11Z', src: 'SIGINT-9', msg: 'Civil aviation freq 121.5: Tehran Imam Khomeini declaring emergency — all departures suspended', sig: 'med', conf: '▓▓▓░ 85%' },
        { ts: '02:35:28Z', src: 'ELINT-1', msg: 'Tor-M1 fire control radar intermittent — Isfahan — likely battle damage', sig: 'med', conf: '▓▓░░ 55%' },
        { ts: '02:32:44Z', src: 'COMINT-3', msg: 'Encrypted burst transmission — Quds Force freq — unable to decrypt — duration 4.2s', sig: 'low', conf: '▓░░░ 31%' },
        { ts: '02:29:17Z', src: 'OSINT-X', msg: 'Multiple Iranian state TV channels offline — IRIB backup frequency detected on Ku-band', sig: 'med', conf: '▓▓▓░ 82%' },
        { ts: '02:26:05Z', src: 'COMINT-5', msg: 'IRIN surface fleet: "awaiting orders from Khatam" — repeated 3x — no response received', sig: 'high', conf: '▓▓▓░ 76%' },
        { ts: '02:22:33Z', src: 'MASINT-1', msg: 'Seismic event 3.1Mw — Fordow facility coordinates — consistent with deep penetrator detonation', sig: 'high', conf: '▓▓▓▓ 94%' },
        { ts: '02:19:48Z', src: 'ELINT-6', msg: 'Bavar-373 engagement radar — Tehran sector — 2 emission events then silence', sig: 'med', conf: '▓▓░░ 67%' },
    ];
    feed.innerHTML = lines.map((l, i) => `
        <div class="intercept-line sig-${l.sig}" style="animation-delay:${i * 80}ms">
            <span class="intercept-ts">${l.ts}</span>
            <span class="intercept-src">${l.src}</span>
            <span class="intercept-msg">${l.msg}</span>
            <span class="intercept-conf">${l.conf}</span>
        </div>
    `).join('');
}

// ==================== HORMUZ SVG MAP ====================
function renderHormuzMap() {
    const mapEl = document.getElementById('leaflet-hormuz-map');
    if (!mapEl || typeof L === 'undefined') return;

    // Initialize Leaflet map centered on Strait of Hormuz
    const map = L.map('leaflet-hormuz-map', {
        center: [26.35, 56.25],
        zoom: 8,
        minZoom: 6,
        maxZoom: 12,
        zoomControl: true,
        attributionControl: true
    });

    // CartoDB Dark Matter tiles — matches our night mode perfectly
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);

    // === SHIPPING LANES ===
    const inboundCoords = [
        [26.65, 52.0], [26.55, 53.0], [26.50, 54.0], [26.42, 54.8],
        [26.35, 55.5], [26.22, 56.1], [26.10, 56.4], [25.95, 56.8],
        [25.60, 57.3], [25.30, 57.8], [24.90, 58.5]
    ];
    const outboundCoords = [
        [24.70, 58.5], [25.10, 57.8], [25.40, 57.3], [25.75, 56.8],
        [25.95, 56.4], [26.08, 56.1], [26.18, 55.5], [26.25, 54.8],
        [26.35, 54.0], [26.42, 53.0], [26.50, 52.0]
    ];
    L.polyline(inboundCoords, { color: '#06b6d4', weight: 3, opacity: 0.7, dashArray: '10 6', className: 'shipping-lane' })
        .bindPopup('<h4>Inbound Shipping Lane</h4><p class="popup-type">TANKER TRAFFIC CORRIDOR</p><p class="popup-detail">Primary route for laden VLCCs and ULCCs transiting from Persian Gulf to Gulf of Oman. Typically ~20 million barrels/day.</p>')
        .addTo(map);
    L.polyline(outboundCoords, { color: '#f59e0b', weight: 2.5, opacity: 0.5, dashArray: '8 5', className: 'shipping-lane-return' })
        .bindPopup('<h4>Outbound Shipping Lane</h4><p class="popup-type">RETURN CORRIDOR</p><p class="popup-detail">Ballast tankers returning to Gulf terminals. Separated from inbound by ~3km median.</p>')
        .addTo(map);

    // === THREAT ZONES ===
    // Main chokepoint threat corridor
    L.polygon([
        [26.45, 56.0], [26.20, 56.5], [25.80, 56.8], [25.50, 57.2],
        [25.60, 57.3], [25.90, 56.9], [26.30, 56.6], [26.55, 56.1]
    ], {
        color: '#ef4444', weight: 1, opacity: 0.4, fillColor: '#ef4444',
        fillOpacity: 0.08, dashArray: '6 4'
    }).bindPopup('<h4>Primary Threat Corridor</h4><p class="popup-type">MINE + ASCM DANGER ZONE</p><p class="popup-detail">Narrowest section of strait (~33km). IRGC-N fast attack craft operating area. Anti-ship cruise missile coverage from both coasts.</p>').addTo(map);

    // IRGC-N area of operations
    L.circle([26.55, 56.28], { radius: 25000, color: '#ef4444', weight: 1, opacity: 0.3, fillColor: '#ef4444', fillOpacity: 0.05, dashArray: '4 3' })
        .bindPopup('<h4>IRGC-N Operating Area</h4><p class="popup-type">HOSTILE NAVAL ZONE</p><p class="popup-detail">IRGC Navy fast attack craft, FAC(M), and fast inshore attack craft staging area. Includes Shahid Bahonar naval base.</p>')
        .addTo(map);

    // Mine threat zone
    L.circle([26.15, 56.45], { radius: 15000, color: '#ef4444', weight: 1.5, opacity: 0.5, fillColor: '#ef4444', fillOpacity: 0.1, dashArray: '3 3' })
        .bindPopup('<h4>⚠ Mine Threat Zone</h4><p class="popup-type">HIGH RISK</p><p class="popup-detail">Historical mine-laying area. Iran maintains ~5,000 naval mines. MCM operations ongoing.</p>')
        .addTo(map);

    // === HELPER: Pulsing circle marker ===
    function pulsingIcon(color, size) {
        return L.divIcon({
            className: '',
            html: `<div style="position:relative;width:${size}px;height:${size}px">
                <div style="position:absolute;inset:0;background:${color};border-radius:50%;opacity:0.9"></div>
                <div style="position:absolute;inset:-${size * 0.4}px;border:2px solid ${color};border-radius:50%;animation:leaflet-pulse 2s ease-out infinite"></div>
                <div style="position:absolute;inset:-${size * 0.8}px;border:1px solid ${color};border-radius:50%;animation:leaflet-pulse 2s ease-out 0.5s infinite;opacity:0.5"></div>
            </div>`,
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2]
        });
    }

    // === USN NAVAL ASSETS ===
    L.marker([25.00, 58.50], { icon: pulsingIcon('rgba(59,130,246,0.9)', 16) })
        .bindPopup('<h4>🚢 USS Abraham Lincoln (CVN-72)</h4><p class="popup-type">CARRIER STRIKE GROUP 3</p><p class="popup-detail">Nimitz-class aircraft carrier<br>Air Wing: CVW-9 (F/A-18E/F, EA-18G, E-2D)<br>Escort: CG-52, DDG-93, DDG-104, DDG-113<br>Status: <strong style="color:#22c55e">COMBAT OPS</strong></p>')
        .addTo(map);
    L.marker([26.30, 54.50], { icon: pulsingIcon('rgba(59,130,246,0.8)', 12) })
        .bindPopup('<h4>⚓ USN DDG Escort Screen</h4><p class="popup-type">SURFACE ACTION GROUP</p><p class="popup-detail">3x Arleigh Burke-class DDGs<br>Mission: Maritime escort + BMD picket<br>Status: <strong style="color:#22c55e">ACTIVE PATROL</strong></p>')
        .addTo(map);
    L.marker([26.05, 56.60], { icon: pulsingIcon('rgba(59,130,246,0.7)', 10) })
        .bindPopup('<h4>🛡️ USN MCM Patrol</h4><p class="popup-type">MINE COUNTERMEASURES</p><p class="popup-detail">MCM squadron conducting clearance ops<br>Assets: MH-53E, Avenger-class MCM<br>Status: <strong style="color:#f59e0b">ENGAGED</strong></p>')
        .addTo(map);

    // === IRGC-N POSITIONS ===
    function threatIcon(size) {
        return L.divIcon({
            className: '',
            html: `<div style="width:${size}px;height:${size}px;background:rgba(239,68,68,0.3);border:1.5px solid rgba(239,68,68,0.6);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:${size * 0.55}px">⚠</div>`,
            iconSize: [size, size], iconAnchor: [size / 2, size / 2]
        });
    }
    L.marker([27.15, 56.25], { icon: threatIcon(22) })
        .bindPopup('<h4>⚠ Bandar Abbas Naval Base</h4><p class="popup-type">IRGC-N HQ</p><p class="popup-detail">Primary IRGC Navy base. Fast attack craft, FAC(M), midget submarines. Post-strike status: <strong style="color:#ef4444">DAMAGED — REDUCED OPS</strong></p>')
        .addTo(map);
    L.marker([26.60, 55.00], { icon: threatIcon(18) })
        .bindPopup('<h4>⚠ IRGC-N FAC Squadron</h4><p class="popup-type">HOSTILE FAST ATTACK</p><p class="popup-detail">Fast attack boats with C-802 ASCM capability. Assessed 8-12 craft, swarm tactics doctrine.</p>')
        .addTo(map);
    L.marker([26.35, 56.30], { icon: threatIcon(16) })
        .bindPopup('<h4>⚠ ASCM Coastal Battery</h4><p class="popup-type">ANTI-SHIP MISSILE SITE</p><p class="popup-detail">Noor/Ghader ASCM launcher positions covering strait narrows. Est. range: 120-200km.</p>')
        .addTo(map);

    // === CITY LABELS ===
    function cityLabel(latlng, name, size) {
        return L.marker(latlng, {
            icon: L.divIcon({
                className: '',
                html: `<div style="font-family:JetBrains Mono,monospace;font-size:${size}px;color:rgba(148,163,184,0.7);font-weight:600;white-space:nowrap;text-shadow:0 1px 3px rgba(0,0,0,0.8)">${name}</div>`,
                iconAnchor: [0, 0]
            })
        });
    }
    cityLabel([27.19, 56.30], 'Bandar Abbas', 11).addTo(map);
    cityLabel([26.63, 54.85], 'Bandar Lengeh', 9).addTo(map);
    cityLabel([25.25, 55.30], 'Dubai', 11).addTo(map);
    cityLabel([24.45, 54.65], 'Abu Dhabi', 10).addTo(map);
    cityLabel([23.60, 58.55], 'Muscat', 11).addTo(map);
    cityLabel([25.12, 56.35], 'Fujairah', 9).addTo(map);
    cityLabel([25.50, 56.35], 'Khasab', 8).addTo(map);

    // === OIL INFRASTRUCTURE ===
    function oilIcon(size) {
        return L.divIcon({
            className: '',
            html: `<div style="width:${size}px;height:${size}px;background:rgba(245,158,11,0.5);border:1px solid rgba(245,158,11,0.7);border-radius:50%"></div>`,
            iconSize: [size, size], iconAnchor: [size / 2, size / 2]
        });
    }
    L.marker([26.68, 50.15], { icon: oilIcon(10) })
        .bindPopup('<h4>🛢️ Ras Tanura Terminal</h4><p class="popup-type">SAUDI ARAMCO</p><p class="popup-detail">World\'s largest offshore oil loading facility. ~6.5M bbl/day capacity.</p>')
        .addTo(map);
    L.marker([25.10, 56.38], { icon: oilIcon(8) })
        .bindPopup('<h4>🛢️ Fujairah Oil Terminal</h4><p class="popup-type">UAE STRATEGIC BYPASS</p><p class="popup-detail">ADNOC terminal bypassing Hormuz via Habshan-Fujairah pipeline. ~1.5M bbl/day.</p>')
        .addTo(map);

    // === FLOATING HTML OVERLAYS ===
    const wrapper = document.getElementById('hormuz-map-wrapper');
    // Title overlay
    const titleOv = document.createElement('div');
    titleOv.className = 'map-overlay-panel top-left';
    titleOv.innerHTML = '<h3>🚢 STRAIT OF HORMUZ</h3><p>Tactical Situation — 20-25% global crude transit</p>';
    wrapper.appendChild(titleOv);
    // Status overlay
    const statusOv = document.createElement('div');
    statusOv.className = 'map-overlay-panel top-right';
    statusOv.innerHTML = '<span class="status-chip warning">⚠ DE FACTO DISRUPTED</span>';
    wrapper.appendChild(statusOv);
    // Legend overlay
    const legendOv = document.createElement('div');
    legendOv.className = 'map-legend';
    legendOv.innerHTML = `
        <div class="map-legend-item"><div class="map-legend-line" style="background:#06b6d4"></div>Inbound</div>
        <div class="map-legend-item"><div class="map-legend-line" style="background:#f59e0b"></div>Outbound</div>
        <div class="map-legend-item"><div class="map-legend-dot" style="background:rgba(59,130,246,0.8)"></div>USN</div>
        <div class="map-legend-item"><span style="color:#ef4444;font-size:0.7rem">⚠</span> Threat</div>
        <div class="map-legend-item"><div class="map-legend-dot" style="background:rgba(245,158,11,0.6)"></div>Oil</div>`;
    wrapper.appendChild(legendOv);

    // Store map reference for refresh
    window._hormuzMap = map;
}

// ==================== FILTER PILLS ====================
function initFilterPills() {
    document.querySelectorAll('.filter-pills').forEach(pillGroup => {
        pillGroup.querySelectorAll('.filter-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                pillGroup.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                const filter = pill.dataset.filter;
                const sectionEl = pillGroup.closest('.dashboard-section');
                if (!sectionEl) return;
                const gridId = sectionEl.querySelector('.hvt-grid, .gaps-grid, .timeline, .sources-grid');
                if (!gridId) return;
                gridId.querySelectorAll(':scope > *').forEach(card => {
                    if (filter === 'all') { card.style.display = ''; return; }
                    const match = card.classList.contains('status-' + filter) ||
                        card.classList.contains(filter) ||
                        card.dataset.filter === filter ||
                        card.classList.contains('cat-' + filter);
                    card.style.display = match ? '' : 'none';
                });
            });
        });
    });
}

// ==================== HVT GRID ====================
function renderHVTGrid() {
    const grid = document.getElementById('hvt-grid');
    if (!grid || !DASHBOARD_DATA.hvts) return;
    grid.innerHTML = DASHBOARD_DATA.hvts.map((hvt, i) => `
        <div class="hvt-card status-${hvt.statusClass}" data-filter="${hvt.statusClass}" style="animation-delay: ${i * 80}ms" onclick="openHVTModal(${hvt.id})">
            <div class="hvt-card-header">
                <div><div class="hvt-name">${hvt.name}</div><div class="hvt-role">${hvt.role}</div></div>
                <span class="hvt-status-badge ${hvt.statusClass}">${hvt.status.toUpperCase()}</span>
            </div>
            <div class="hvt-details">
                <div class="hvt-detail"><span class="hvt-detail-label">Confidence</span><span class="hvt-detail-value">${hvt.confidence}</span></div>
                <div class="hvt-detail"><span class="hvt-detail-label">Source Grade</span><span class="hvt-detail-value">${hvt.sourceGrade}</span></div>
            </div>
            <div class="hvt-sources"><strong>Sources:</strong> ${hvt.sources}<br><em>${hvt.notes}</em></div>
        </div>
    `).join('');
}
function openHVTModal(id) {
    const hvt = DASHBOARD_DATA.hvts.find(h => h.id === id);
    if (!hvt) return;
    const sc = hvt.statusClass === 'dead' ? 'var(--accent-red)' : hvt.statusClass === 'targeted' ? 'var(--accent-amber)' : 'var(--accent-rose)';
    openModal(`${hvt.name} — Intel Dossier`, `
        <div class="modal-badge" style="background:${sc}20;color:${sc};border:1px solid ${sc}40;">${hvt.status.toUpperCase()}</div>
        <p><strong>Role:</strong> ${hvt.role}</p>
        <div class="modal-stat-grid"><div class="modal-stat"><div class="modal-stat-label">Confidence</div><div class="modal-stat-value">${hvt.confidence}</div></div><div class="modal-stat"><div class="modal-stat-label">Source Grade</div><div class="modal-stat-value">${hvt.sourceGrade}</div></div></div>
        <h3>Source Attribution</h3><p>${hvt.sources}</p>
        <h3>Analyst Notes</h3><p>${hvt.notes}</p>
        <h3>Collection Requirements</h3><p style="color:var(--text-muted);font-style:italic;">GEOINT — Post-strike satellite imagery of known residences / bunkers<br>SIGINT — Monitor for voice/data traffic on known personal networks<br>HUMINT — Cross-reference insider reporting with medical facility intercepts</p>`);
}

// ==================== OOB TABS ====================
function initOOBTabs() {
    document.querySelectorAll('.oob-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.oob-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderOOBContent(tab.dataset.tab);
        });
    });
}
function renderOOBContent(tabId) {
    const container = document.getElementById('oob-content');
    if (!container) return;
    let data;
    switch (tabId) { case 'naval': data = DASHBOARD_DATA.oobNaval; break; case 'air': data = DASHBOARD_DATA.oobAir; break; case 'isr': data = DASHBOARD_DATA.oobISR; break; default: data = []; }
    container.innerHTML = `<div class="oob-cards">${data.map((item, i) => `
        <div class="oob-card" style="animation:fadeInSection 0.4s ease-out ${i * 100}ms both" onclick="openOOBModal('${item.name.replace(/'/g, "\\'")}')">
            <div class="oob-card-icon">${item.icon}</div><div class="oob-card-name">${item.name}</div><div class="oob-card-type">${item.type}</div>
            <div class="oob-card-stats">${item.stats.map(s => `<div class="oob-card-stat"><span class="oob-card-stat-label">${s.label}</span><span class="oob-card-stat-value">${s.value}</span></div>`).join('')}</div>
        </div>`).join('')}</div>`;
}
function openOOBModal(name) {
    const allData = [...DASHBOARD_DATA.oobNaval, ...DASHBOARD_DATA.oobAir, ...DASHBOARD_DATA.oobISR];
    const item = allData.find(d => d.name === name);
    if (!item) return;
    openModal(`${item.icon} ${item.name}`, `<p style="color:var(--text-muted);margin-bottom:16px;">${item.type}</p>
        <div class="modal-stat-grid">${item.stats.map(s => `<div class="modal-stat"><div class="modal-stat-label">${s.label}</div><div class="modal-stat-value">${s.value}</div></div>`).join('')}</div>
        <h3>Tactical Assessment</h3><p style="color:var(--text-muted);font-style:italic;">Asset is currently deployed and operational in theater. Provide continuous ISR coverage and maintain communication links.</p>`);
}

// ==================== RETALIATION TABLE ====================
function renderRetaliationTable() {
    const tbody = document.getElementById('retaliation-tbody');
    if (!tbody || !DASHBOARD_DATA.retaliation) return;
    tbody.innerHTML = DASHBOARD_DATA.retaliation.map(r => `
        <tr onclick="openRetaliationModal('${r.target.replace(/'/g, "\\'")}')">
            <td><strong>${r.target}</strong></td><td>${r.country}</td><td>${r.type}</td><td>${r.outcome}</td><td>${r.casualties}</td>
            <td><span class="grade-badge ${r.gradeClass}">${r.grade}</span></td></tr>`).join('');
}
function openRetaliationModal(targetName) {
    const r = DASHBOARD_DATA.retaliation.find(d => d.target === targetName);
    if (!r) return;
    openModal(`🚀 ${r.target} — Strike Detail`, `<div class="modal-badge ${r.gradeClass}" style="background:var(--accent-blue);color:white;">${r.grade}</div>
        <div class="modal-stat-grid"><div class="modal-stat"><div class="modal-stat-label">Country</div><div class="modal-stat-value">${r.country}</div></div><div class="modal-stat"><div class="modal-stat-label">Attack Type</div><div class="modal-stat-value">${r.type}</div></div><div class="modal-stat"><div class="modal-stat-label">Casualties</div><div class="modal-stat-value">${r.casualties}</div></div><div class="modal-stat"><div class="modal-stat-label">Source Grade</div><div class="modal-stat-value">${r.grade}</div></div></div>
        <h3>Outcome</h3><p>${r.outcome}</p>`);
}

// ==================== INTELLIGENCE GAPS ====================
function renderGapsGrid() {
    const grid = document.getElementById('gaps-grid');
    if (!grid || !DASHBOARD_DATA.gaps) return;
    grid.innerHTML = DASHBOARD_DATA.gaps.map((gap, i) => `
        <div class="gap-card" data-filter="${gap.priorityClass}" style="animation:fadeInSection 0.4s ease-out ${i * 60}ms both" onclick="openGapModal('${gap.id}')">
            <span class="gap-priority ${gap.priorityClass}">${gap.priority}</span>
            <div class="gap-content"><div class="gap-id">${gap.id}</div><div class="gap-description">${gap.desc}</div><div class="gap-collection">📡 Collection: ${gap.collection}</div></div>
            <span class="gap-status-badge ${gap.statusClass}">${gap.status}</span>
        </div>`).join('');
}
function openGapModal(gapId) {
    const gap = DASHBOARD_DATA.gaps.find(g => g.id === gapId);
    if (!gap) return;
    openModal(`${gap.id} — Intelligence Gap`, `<div style="display:flex;gap:10px;margin-bottom:16px;"><span class="modal-badge" style="background:var(--accent-red-dim);color:var(--accent-red);">${gap.priority}</span><span class="modal-badge" style="background:${gap.statusClass === 'open' ? 'var(--accent-red-dim)' : 'var(--accent-amber-dim)'};color:${gap.statusClass === 'open' ? 'var(--accent-red)' : 'var(--accent-amber)'};">${gap.status}</span></div>
        <h3>Gap Description</h3><p>${gap.desc}</p><h3>Collection Vectors</h3><p>${gap.collection}</p>
        <h3>Recommended Actions</h3><p style="color:var(--text-muted);font-style:italic;">Task available collection assets to fill this gap. Prioritize multi-INT fusion where possible.</p>`);
}

// ==================== TIMELINE ====================
function renderTimeline() {
    const timeline = document.getElementById('timeline');
    if (!timeline || !DASHBOARD_DATA.timeline) return;
    timeline.innerHTML = DASHBOARD_DATA.timeline.map((event, i) => `
        <div class="timeline-event ${event.type}" data-filter="${event.type}" style="animation-delay:${i * 120}ms" onclick="openTimelineModal(${i})">
            <div class="timeline-time">${event.time}</div><div class="timeline-title">${event.title}</div>
            <div class="timeline-desc">${event.desc}</div><div class="timeline-source">SOURCE: ${event.source}</div>
        </div>`).join('');
}
function openTimelineModal(index) {
    const event = DASHBOARD_DATA.timeline[index];
    if (!event) return;
    openModal(event.title, `<div class="modal-badge" style="background:${event.type === 'critical' ? 'var(--accent-red-dim)' : 'var(--accent-amber-dim)'};color:${event.type === 'critical' ? 'var(--accent-red)' : 'var(--accent-amber)'};">${event.type.toUpperCase()}</div>
        <div class="modal-stat-grid"><div class="modal-stat"><div class="modal-stat-label">Time</div><div class="modal-stat-value">${event.time}</div></div><div class="modal-stat"><div class="modal-stat-label">Classification</div><div class="modal-stat-value">${event.type === 'critical' ? 'CRITICAL EVENT' : 'MAJOR EVENT'}</div></div></div>
        <h3>Event Detail</h3><p>${event.desc}</p><h3>Source Attribution</h3><p style="color:var(--text-muted);">${event.source}</p>`);
}

// ==================== SOURCES GRID ====================
function renderSources() {
    const grid = document.getElementById('sources-grid');
    if (!grid || !DASHBOARD_DATA.sources) return;
    grid.innerHTML = DASHBOARD_DATA.sources.map((src, i) => `
        <div class="source-card cat-${src.category}" data-filter="${src.category}" style="animation:fadeInSection 0.4s ease-out ${i * 80}ms both">
            <div class="source-card-header"><span class="source-card-name">${src.name}</span><span class="source-card-type ${src.type}">${src.type.toUpperCase()}</span></div>
            <div class="source-card-desc">${src.desc}</div>
            <a href="${src.url}" target="_blank" rel="noopener noreferrer" class="source-card-link">↗ OPEN SOURCE</a>
            <div class="source-card-meta">${src.meta}</div>
        </div>`).join('');
}

// ==================== REFRESH INTEL MECHANISM ====================
function initRefreshIntel() {
    const btn = document.getElementById('btn-refresh-intel');
    if (!btn) return;
    btn.addEventListener('click', () => refreshAllIntel());
}

function refreshAllIntel() {
    const btn = document.getElementById('btn-refresh-intel');
    if (!btn || btn.classList.contains('refreshing')) return;

    // Visual: button spin
    btn.classList.add('refreshing');
    btn.querySelector('.refresh-icon').textContent = '⟳';

    // Visual: highlight all panels
    document.querySelectorAll('.collapsible-panel').forEach(p => p.classList.add('refreshing'));

    // Add sweep bars to each panel
    document.querySelectorAll('.collapsible-header').forEach(h => {
        const bar = document.createElement('div');
        bar.className = 'refresh-sweep-bar';
        h.appendChild(bar);
        setTimeout(() => bar.remove(), 1500);
    });

    // === THE REAL DEAL: Hit the server's force-poll endpoint ===
    const isLive = window._sseConnected;
    if (isLive) {
        fetch('/api/refresh', { method: 'POST' })
            .then(r => r.json())
            .then(data => {
                console.log(`[REFRESH] Server pulled ${data.newItems} new items`);
                // SSE will push the update automatically — no need to re-render manually
            })
            .catch(err => {
                console.warn('[REFRESH] Server unreachable, doing local re-render:', err.message);
                _localRefresh();
            });
    } else {
        // Offline/file:// mode — local re-render only
        _localRefresh();
    }

    // Clean up visuals after 2s
    setTimeout(() => {
        btn.classList.remove('refreshing');
        btn.querySelector('.refresh-icon').textContent = '↻';
        document.querySelectorAll('.collapsible-panel').forEach(p => p.classList.remove('refreshing'));
    }, 2000);
}

function _localRefresh() {
    // Fallback: re-render from static data
    setTimeout(() => { renderThreatMatrix(); renderWatchlist(); }, 300);
    setTimeout(() => { renderInterceptFeed(); renderHVTGrid(); }, 600);
    setTimeout(() => {
        const activeTab = document.querySelector('.oob-tab.active');
        renderOOBContent(activeTab ? activeTab.dataset.tab : 'naval');
        renderRetaliationTable();
    }, 900);
    setTimeout(() => { renderGapsGrid(); renderTimeline(); renderSources(); }, 1200);
    setTimeout(() => {
        document.querySelectorAll('.updated-badge:not(.live-badge)').forEach(badge => {
            badge.textContent = 'Updated just now';
        });
    }, 800);
    setTimeout(() => {
        document.querySelectorAll('.kpi-value[data-target]').forEach(el => {
            el.textContent = '0';
            animateCounter(el);
        });
    }, 400);
    setTimeout(() => {
        if (window._hormuzMap) window._hormuzMap.invalidateSize();
    }, 500);
}

// ==================== LIVE INTEL — SSE Consumer ====================
function initLiveIntel() {
    window._sseConnected = false;
    window._liveItems = [];

    // Detect if we're served by the Node server (not file://)
    if (window.location.protocol === 'file:') {
        console.log('[LiveIntel] Running in file:// mode — SSE disabled. Use `npm start` for live feeds.');
        _updateConnectionBadge('STATIC MODE', 'offline');
        return;
    }

    _connectSSE();
}

function _connectSSE(retryDelay) {
    retryDelay = retryDelay || 1000;
    const evtSource = new EventSource('/api/stream');

    evtSource.addEventListener('connected', (e) => {
        const data = JSON.parse(e.data);
        window._sseConnected = true;
        retryDelay = 1000; // Reset backoff on success
        console.log(`[SSE] Connected (${data.clients} clients)`);
        _updateConnectionBadge('LIVE CONNECTED', 'connected');
    });

    evtSource.addEventListener('intel-update', (e) => {
        try {
            const state = JSON.parse(e.data);
            _handleIntelUpdate(state);
        } catch (err) {
            console.error('[SSE] Failed to parse intel-update:', err);
        }
    });

    evtSource.addEventListener('heartbeat', (e) => {
        // Keep-alive — just confirm we're still connected
        window._sseConnected = true;
    });

    evtSource.onerror = () => {
        window._sseConnected = false;
        _updateConnectionBadge('RECONNECTING...', 'reconnecting');
        evtSource.close();
        // Exponential backoff: 1s, 2s, 4s, 8s, max 30s
        const nextDelay = Math.min(retryDelay * 2, 30000);
        console.log(`[SSE] Disconnected. Reconnecting in ${nextDelay / 1000}s...`);
        setTimeout(() => _connectSSE(nextDelay), retryDelay);
    };
}

function _handleIntelUpdate(state) {
    console.log(`[LiveIntel] Received update: ${state.summary?.totalItems || 0} items, ` +
        `${state.summary?.breakingCount || 0} breaking`);

    // 1. Inject breaking items into ticker
    if (state.ticker && state.ticker.length > 0) {
        _injectTickerItems(state.ticker);
    }

    // 2. Inject live feed items into SIGINT panel
    if (state.feed && state.feed.length > 0) {
        _injectLiveFeedItems(state.feed.slice(0, 20));
    }

    // 3. Update connection stats
    _updateConnectionBadge(`LIVE — ${state.summary?.totalItems || 0} ITEMS`, 'connected');

    // 4. Update all badges with real timestamp
    document.querySelectorAll('.updated-badge:not(.live-badge)').forEach(badge => {
        const age = _timeAgo(state.timestamp);
        badge.textContent = `Updated ${age}`;
    });

    // 5. Flash the refresh button to indicate new data
    const btn = document.getElementById('btn-refresh-intel');
    if (btn && !btn.classList.contains('refreshing')) {
        btn.style.borderColor = 'rgba(34, 197, 94, 0.6)';
        btn.style.color = '#22c55e';
        setTimeout(() => {
            btn.style.borderColor = '';
            btn.style.color = '';
        }, 2000);
    }
}

function _injectTickerItems(tickerItems) {
    const tickerContent = document.getElementById('ticker-content');
    if (!tickerContent) return;

    // Build new ticker entries from live data
    const liveEntries = tickerItems.map(t =>
        `<span class="ticker-item"><strong>${t.source}</strong> ${t.text}</span>`
    ).join(' ◆ ');

    // Prepend live items to existing ticker
    const existing = tickerContent.innerHTML;
    tickerContent.innerHTML = liveEntries + ' ◆ ' + existing;
}

function _injectLiveFeedItems(feedItems) {
    // Find or create the live feed container
    let liveFeed = document.getElementById('live-intel-feed');
    if (!liveFeed) {
        // Create a new live feed section inside the SIGINT panel
        const sigintBody = document.querySelector('#panel-intercept .collapsible-body, #intercept-feed');
        if (!sigintBody) return;

        liveFeed = document.createElement('div');
        liveFeed.id = 'live-intel-feed';
        liveFeed.className = 'live-intel-feed';
        sigintBody.insertBefore(liveFeed, sigintBody.firstChild);
    }

    // Render live items
    const threatColors = {
        CRITICAL: 'var(--accent-red)',
        HIGH: 'var(--accent-amber)',
        MODERATE: 'var(--accent-cyan)',
        LOW: 'var(--text-muted)',
        INFO: 'var(--text-muted)'
    };

    liveFeed.innerHTML = `
        <div style="padding:8px 12px;margin-bottom:12px;border-left:3px solid var(--accent-cyan);background:rgba(6,182,212,0.05);border-radius:0 6px 6px 0">
            <div style="font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:var(--accent-cyan);font-weight:700;letter-spacing:0.1em;margin-bottom:8px">
                ◉ LIVE OSINT FEED — ${feedItems.length} items
            </div>
            ${feedItems.slice(0, 10).map(item => `
                <div class="live-feed-item" style="padding:6px 0;border-bottom:1px solid rgba(100,116,139,0.08);cursor:pointer" 
                     onclick="${item.url ? `window.open('${item.url}','_blank')` : ''}">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px">
                        <span style="font-size:0.55rem;font-weight:700;color:${threatColors[item.threatLevel] || 'var(--text-muted)'};letter-spacing:0.08em;font-family:'JetBrains Mono',monospace">${item.threatLevel}</span>
                        <span style="font-size:0.55rem;color:var(--text-muted);font-family:'JetBrains Mono',monospace">${item.category}</span>
                        <span style="font-size:0.5rem;color:var(--text-muted);margin-left:auto;font-family:'JetBrains Mono',monospace">${_timeAgo(item.pubDate)}</span>
                    </div>
                    <div style="font-size:0.72rem;color:var(--text-primary);line-height:1.4">${item.title}</div>
                    <div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px">${item.source}${item.relevanceScore > 0 ? ` · Score: ${item.relevanceScore}` : ''}</div>
                </div>
            `).join('')}
        </div>`;
}

function _updateConnectionBadge(text, status) {
    let badge = document.getElementById('live-connection-badge');
    if (!badge) {
        // Create badge next to the LIVE TRACKING badge
        const liveTrack = document.querySelector('.live-badge');
        if (liveTrack && liveTrack.parentElement) {
            badge = document.createElement('span');
            badge.id = 'live-connection-badge';
            badge.className = 'updated-badge';
            badge.style.marginLeft = '8px';
            badge.style.fontSize = '0.55rem';
            badge.style.fontFamily = "'JetBrains Mono', monospace";
            liveTrack.parentElement.insertBefore(badge, liveTrack.nextSibling);
        }
    }
    if (badge) {
        badge.textContent = text;
        const colors = {
            connected: { bg: 'rgba(34,197,94,0.1)', color: '#22c55e', border: 'rgba(34,197,94,0.3)' },
            reconnecting: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
            offline: { bg: 'rgba(100,116,139,0.1)', color: '#94a3b8', border: 'rgba(100,116,139,0.3)' }
        };
        const c = colors[status] || colors.offline;
        badge.style.background = c.bg;
        badge.style.color = c.color;
        badge.style.border = `1px solid ${c.border}`;
        badge.style.padding = '2px 8px';
        badge.style.borderRadius = '8px';
    }
}

function _timeAgo(isoString) {
    if (!isoString) return 'unknown';
    const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}
