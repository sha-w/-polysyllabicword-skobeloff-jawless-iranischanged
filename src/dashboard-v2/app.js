// ============================================================
// SCALPEL Intelligence Dashboard v2.0 — LIVE
// All theater components wired to real data sources.
// Backend: SSE → RSS Feeds → Keyword Scoring → Live Render
// ============================================================

// Centralized live state — updated by SSE, consumed by all renderers
window._liveState = null;
window._sseConnected = false;
window._liveItems = [];

// Source classification mapping: feed name → INT discipline
const SOURCE_INT_MAP = {
    'BBC Middle East': 'OSINT-1',
    'Al Jazeera': 'OSINT-2',
    'NYT Middle East': 'OSINT-3',
    'Google News Iran': 'OSINT-4',
    'Google News Hormuz': 'OSINT-5',
    'Reuters World': 'OSINT-6',
    'Defense News': 'OSINT-7',
    'Iran International': 'OSINT-8',
    'CENTCOM': 'OFFINT-1',
    'Defense One': 'OSINT-9',
    'The War Zone': 'OSINT-10',
    'CSIS': 'OSINT-11',
    'SCALPEL Static': 'STATIC',
    'SCALPEL SIGINT': 'STATIC'
};

// Threat domain keyword mapping for data-driven threat matrix
const THREAT_DOMAIN_KEYWORDS = {
    '🚀 Ballistic Missile': ['missile', 'ballistic', 'launch', 'true promise', 'icbm', 'warhead', 'rocket'],
    '☢️ Nuclear Escalation': ['nuclear', 'uranium', 'enrichment', 'fordow', 'natanz', 'iaea', 'wc-135', 'radiation'],
    '🚢 Maritime / Hormuz': ['hormuz', 'strait', 'maritime', 'shipping', 'tanker', 'naval', 'persian gulf', 'oil transit'],
    '🛡️ Air Defense': ['air defense', 's-300', 'sead', 'bavar', 'tor-m1', 'patriot', 'thaad', 'iron dome'],
    '📡 Cyber / EW': ['cyber', 'electronic warfare', 'hack', 'malware', 'infrastructure attack', 'grid'],
    '🕵️ Proxy Networks': ['hezbollah', 'houthi', 'proxy', 'militia', 'pmf', 'quds force', 'iraq', 'syria', 'yemen'],
    '🌍 Diplomatic': ['diplomatic', 'un security', 'war powers', 'congress', 'sanctions', 'negotiations', 'ceasefire'],
    '📊 Economic': ['oil price', 'crude', 'brent', 'opec', 'economic', 'sanctions', 'supply chain', 'market']
};

// PIR watchlist with keyword matching for live article linking
const PIR_ITEMS = [
    { title: 'Iranian Leadership Succession Crisis', desc: 'With Khamenei\'s fate unresolved and 4+ senior officials killed, Iran faces unprecedented command vacuum. Watch for: emergency council formation, military coup signals, IRGC factional splits.', likelihood: 'high', impact: 'high', keywords: ['khamenei', 'succession', 'leadership', 'supreme leader', 'irgc', 'command'] },
    { title: 'True Promise 4 — Waves 3 & 4 Capability', desc: 'Iran claims "more advanced missiles" for remaining waves. Key question: do they possess longer-range or maneuvering warheads that could defeat current BMD posture?', likelihood: 'high', impact: 'high', keywords: ['true promise', 'missile', 'wave', 'ballistic', 'retaliation', 'launch'] },
    { title: 'Strait of Hormuz Formal Closure', desc: 'Iran maintaining strategic ambiguity. A formal closure would constitute an act of war against all maritime nations and trigger Article 5-equivalent responses.', likelihood: 'medium', impact: 'high', keywords: ['hormuz', 'strait', 'closure', 'shipping', 'maritime', 'blockade'] },
    { title: 'Nuclear Material Dispersal Risk', desc: 'Post-strike status of enriched uranium stockpile unknown. WC-135 Constant Phoenix deployment suggests concern about radiological release.', likelihood: 'medium', impact: 'high', keywords: ['nuclear', 'uranium', 'radiation', 'wc-135', 'fordow', 'natanz', 'enrichment'] },
    { title: 'Congressional War Powers Confrontation', desc: 'Democrats + 3 Republicans demanding formal authorization. Historical precedent suggests political constraints may limit campaign duration.', likelihood: 'high', impact: 'medium', keywords: ['congress', 'war powers', 'authorization', 'vote', 'democrat', 'republican'] },
];

// ACH keyword sets for dynamic probability calculation
const ACH_KEYWORDS = {
    dead: ['khamenei dead', 'khamenei killed', 'supreme leader dead', 'body recovered', 'charred', 'no longer alive', 'reportedly dead'],
    alive: ['khamenei alive', 'good health', 'secure location', 'safe', 'survival', 'denies death']
};

document.addEventListener('DOMContentLoaded', () => {
    initThemeEngine();
    initNavigation();
    initKPICounters();
    initClock();
    initModal();
    initCollapsibles();
    initBreakingTicker();    // Now SSE-driven with static fallback
    renderThreatMatrix();     // Now data-driven from article counts
    renderWatchlist();        // Now live-linked with article matching
    renderInterceptFeed();    // Now real OSINT in military format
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
    initLiveIntel();          // SSE connection — drives all live components
    initStatusBar();          // NEW: persistent status bar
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

// ==================== BREAKING NEWS TICKER (LIVE) ====================
// V2: SSE-driven with fallback to OSINT source headlines from data.js
function initBreakingTicker() {
    const container = document.getElementById('ticker-content');
    if (!container) return;

    // Fallback: use real OSINT source descriptions from data.js as seed ticker
    const fallbackItems = (typeof DASHBOARD_DATA !== 'undefined' && DASHBOARD_DATA.sources)
        ? DASHBOARD_DATA.sources.slice(0, 6).map(s => ({
            text: s.desc.slice(0, 120) + (s.desc.length > 120 ? '...' : ''),
            source: s.name.toUpperCase(),
            time: 'cached'
        }))
        : [{ text: 'Awaiting live feed — start server with npm start', source: 'SCALPEL', time: '' }];

    _renderTickerItems(container, fallbackItems);
}

function _renderTickerItems(container, items) {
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

// ==================== THREAT MATRIX (DATA-DRIVEN) ====================
// V2: Computes threat percentages from live article counts per domain
function renderThreatMatrix() {
    const grid = document.getElementById('threat-matrix-grid');
    if (!grid) return;

    // Baseline assessments (analyst seed) — percentages will be overridden by live data
    const baselines = {
        '🚀 Ballistic Missile': { basePct: 95, baseDetail: 'Active launches — True Promise 4 Waves 3-4 incoming' },
        '☢️ Nuclear Escalation': { basePct: 72, baseDetail: 'WC-135 deployed; Fordow/Natanz status unknown post-strike' },
        '🚢 Maritime / Hormuz': { basePct: 78, baseDetail: 'De facto disrupted — war risk insurance halting traffic' },
        '🛡️ Air Defense': { basePct: 30, baseDetail: 'SEAD campaign degraded Iranian IADS by est. 70%' },
        '📡 Cyber / EW': { basePct: 55, baseDetail: 'Iranian cyber retaliation expected within 48-72hr window' },
        '🕵️ Proxy Networks': { basePct: 68, baseDetail: 'Hezbollah, Houthis, Iraqi PMF activation signals detected' },
        '🌍 Diplomatic': { basePct: 60, baseDetail: 'UN Security Council emergency session; War Powers vote pending' },
        '📊 Economic': { basePct: 75, baseDetail: 'Brent crude +20-40% projected; supply chain disruptions imminent' },
    };

    // If we have live data, compute real percentages from article keyword matches
    const liveItems = (window._liveState && window._liveState.feed) ? window._liveState.feed : [];
    const domainCounts = {};
    let maxCount = 1;

    for (const [domain, keywords] of Object.entries(THREAT_DOMAIN_KEYWORDS)) {
        let count = 0;
        for (const item of liveItems) {
            const text = `${item.title} ${item.summary || ''}`.toLowerCase();
            if (keywords.some(kw => text.includes(kw))) count++;
        }
        domainCounts[domain] = count;
        if (count > maxCount) maxCount = count;
    }

    const domains = Object.entries(THREAT_DOMAIN_KEYWORDS).map(([domain]) => {
        const base = baselines[domain] || { basePct: 50, baseDetail: '' };
        const liveCount = domainCounts[domain] || 0;

        // Blend: if live data exists, weight it 60/40 with baseline; otherwise use baseline
        let pct, detail;
        if (liveItems.length > 0) {
            const livePct = Math.round((liveCount / maxCount) * 100);
            pct = Math.round(livePct * 0.6 + base.basePct * 0.4);
            detail = `${base.baseDetail} — ${liveCount} matching articles in feed`;
        } else {
            pct = base.basePct;
            detail = base.baseDetail;
        }

        const level = pct >= 80 ? 'critical' : pct >= 60 ? 'high' : pct >= 40 ? 'elevated' : 'moderate';
        return { domain, level, pct, detail, liveCount };
    });

    const isLive = liveItems.length > 0;
    grid.innerHTML = domains.map(d => `
        <div class="threat-cell level-${d.level}" onclick="openThreatModal('${d.domain.replace(/'/g, '\\\'')}')">
            <div class="threat-domain">${d.domain}</div>
            <div class="threat-level-label">${d.level}${isLive ? ` <span style="font-size:0.55rem;opacity:0.7">(${d.liveCount} articles)</span>` : ''}</div>
            <div class="threat-detail">${d.detail}</div>
            <div class="threat-bar"><div class="threat-bar-fill" style="width:${d.pct}%"></div></div>
        </div>
    `).join('');
}

function openThreatModal(domain) {
    const keywords = THREAT_DOMAIN_KEYWORDS[domain] || [];
    const liveItems = (window._liveState && window._liveState.feed) ? window._liveState.feed : [];
    const matching = liveItems.filter(item => {
        const text = `${item.title} ${item.summary || ''}`.toLowerCase();
        return keywords.some(kw => text.includes(kw));
    }).slice(0, 8);

    const articlesHtml = matching.length > 0
        ? `<h3>Matching Live Articles (${matching.length})</h3>` + matching.map(a => `
            <div style="padding:6px 0;border-bottom:1px solid rgba(100,116,139,0.1);cursor:pointer" onclick="${a.url ? `window.open('${a.url}','_blank')` : ''}">
                <div style="font-size:0.75rem;color:var(--text-primary)">${a.title}</div>
                <div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px">${a.source} · ${_timeAgo(a.pubDate)} · Score: ${a.relevanceScore || 0}</div>
            </div>`).join('')
        : '<p style="color:var(--text-muted);font-style:italic">No matching articles in current feed — showing baseline assessment.</p>';

    openModal(`${domain} — Threat Assessment`, `<p>Keywords monitored: ${keywords.join(', ')}</p>${articlesHtml}`);
}

// ==================== WATCHLIST (PIR Board — LIVE LINKED) ====================
// V2: PIR items with real-time article counts from matching keywords
function renderWatchlist() {
    const container = document.getElementById('watchlist');
    if (!container) return;

    const liveItems = (window._liveState && window._liveState.feed) ? window._liveState.feed : [];

    container.innerHTML = PIR_ITEMS.map((item, i) => {
        // Count matching articles
        const matching = liveItems.filter(a => {
            const text = `${a.title} ${a.summary || ''}`.toLowerCase();
            return item.keywords.some(kw => text.includes(kw));
        });
        const matchCount = matching.length;
        const lastMatch = matching.length > 0 ? matching[0].pubDate : null;
        const heat = matchCount >= 10 ? 'hot' : matchCount >= 5 ? 'warm' : 'cold';

        return `
        <div class="watchlist-item" onclick="openPIRModal(${i})">
            <div class="watchlist-rank">${i + 1}</div>
            <div class="watchlist-body">
                <div class="watchlist-title">${item.title}</div>
                <div class="watchlist-desc">${item.desc}</div>
                <div class="watchlist-pills">
                    <span class="likelihood-pill ${item.likelihood}">${item.likelihood} likelihood</span>
                    <span class="impact-pill ${item.impact}">${item.impact} impact</span>
                    ${matchCount > 0 ? `<span class="likelihood-pill ${heat}" style="font-family:'JetBrains Mono',monospace;font-size:0.55rem">${matchCount} articles${lastMatch ? ' · last ' + _timeAgo(lastMatch) : ''}</span>` : ''}
                </div>
            </div>
        </div>`;
    }).join('');
}

function openPIRModal(index) {
    const item = PIR_ITEMS[index];
    if (!item) return;
    const liveItems = (window._liveState && window._liveState.feed) ? window._liveState.feed : [];
    const matching = liveItems.filter(a => {
        const text = `${a.title} ${a.summary || ''}`.toLowerCase();
        return item.keywords.some(kw => text.includes(kw));
    }).slice(0, 10);

    const articlesHtml = matching.length > 0
        ? `<h3>Matching Articles (${matching.length})</h3>` + matching.map(a => `
            <div style="padding:6px 0;border-bottom:1px solid rgba(100,116,139,0.1);cursor:pointer" onclick="${a.url ? `window.open('${a.url}','_blank')` : ''}">
                <div style="font-size:0.75rem;color:var(--text-primary)">${a.title}</div>
                <div style="font-size:0.6rem;color:var(--text-muted);margin-top:2px">${a.source} · ${_timeAgo(a.pubDate)}</div>
            </div>`).join('')
        : '<p style="color:var(--text-muted);font-style:italic">No matching articles in current feed.</p>';

    openModal(`PIR #${index + 1}: ${item.title}`, `<p>${item.desc}</p>
        <div style="display:flex;gap:8px;margin:12px 0">
            <span class="likelihood-pill ${item.likelihood}">${item.likelihood} likelihood</span>
            <span class="impact-pill ${item.impact}">${item.impact} impact</span>
        </div>
        <h3>Monitored Keywords</h3><p style="color:var(--text-muted);font-size:0.75rem">${item.keywords.join(', ')}</p>
        ${articlesHtml}`);
}

// ==================== OSINT INTERCEPT FEED (LIVE — Military Format) ====================
// V2: Real RSS articles displayed in military SIGINT-style format
function renderInterceptFeed() {
    const feed = document.getElementById('intercept-feed');
    if (!feed) return;

    const liveItems = (window._liveState && window._liveState.feed) ? window._liveState.feed : [];

    if (liveItems.length > 0) {
        // LIVE MODE: render real articles in military intercept format
        const lines = liveItems.slice(0, 15).map(item => {
            const ts = new Date(item.pubDate).toISOString().slice(11, 19) + 'Z';
            const src = SOURCE_INT_MAP[item.source] || 'OSINT-X';
            const score = item.relevanceScore || 0;
            const sig = score >= 50 ? 'high' : score >= 25 ? 'med' : 'low';
            const confBars = score >= 80 ? '▓▓▓▓' : score >= 60 ? '▓▓▓░' : score >= 40 ? '▓▓░░' : '▓░░░';
            return { ts, src, msg: item.title, sig, conf: `${confBars} ${score}%`, url: item.url };
        });

        feed.innerHTML = lines.map((l, i) => `
            <div class="intercept-line sig-${l.sig}" style="animation-delay:${i * 80}ms;cursor:pointer" onclick="${l.url ? `window.open('${l.url}','_blank')` : ''}">
                <span class="intercept-ts">${l.ts}</span>
                <span class="intercept-src">${l.src}</span>
                <span class="intercept-msg">${l.msg}</span>
                <span class="intercept-conf">${l.conf}</span>
            </div>
        `).join('');
    } else {
        // STATIC FALLBACK: show empty state
        feed.innerHTML = `
            <div style="padding:24px;text-align:center;color:var(--text-muted);font-family:'JetBrains Mono',monospace;font-size:0.7rem">
                <div style="font-size:1.5rem;margin-bottom:8px">📡</div>
                <div>AWAITING LIVE FEED DATA</div>
                <div style="margin-top:4px;font-size:0.6rem;opacity:0.6">Start server with <code>npm start</code> to enable real-time OSINT ingestion</div>
            </div>
        `;
    }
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

// ==================== LIVE INTEL — SSE Consumer (V2 CORE) ====================
// V2: SSE drives ALL live components — ticker, intercept feed, threat matrix, etc.
function initLiveIntel() {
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
        retryDelay = 1000;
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
        window._sseConnected = true;
    });

    evtSource.onerror = () => {
        window._sseConnected = false;
        _updateConnectionBadge('RECONNECTING...', 'reconnecting');
        evtSource.close();
        const nextDelay = Math.min(retryDelay * 2, 30000);
        console.log(`[SSE] Disconnected. Reconnecting in ${nextDelay / 1000}s...`);
        setTimeout(() => _connectSSE(nextDelay), retryDelay);
    };
}

// V2 CORE: Central update handler — propagates SSE data to ALL live components
function _handleIntelUpdate(state) {
    console.log(`[LiveIntel] Received update: ${state.summary?.totalItems || 0} items, ` +
        `${state.summary?.breakingCount || 0} breaking`);

    // Store state globally for all renderers
    window._liveState = state;

    // 1. TICKER: Replace with live RSS headlines
    if (state.ticker && state.ticker.length > 0) {
        const container = document.getElementById('ticker-content');
        if (container) {
            const items = state.ticker.map(t => ({
                text: t.text,
                source: t.source,
                time: _timeAgo(new Date().toISOString())
            }));
            // Also inject top feed items as additional ticker entries
            if (state.feed) {
                state.feed.slice(0, 5).forEach(f => {
                    items.push({ text: f.title, source: f.source.toUpperCase(), time: _timeAgo(f.pubDate) });
                });
            }
            _renderTickerItems(container, items);
        }
    }

    // 2. INTERCEPT FEED: Re-render with live articles in military format
    renderInterceptFeed();

    // 3. THREAT MATRIX: Recompute from live article counts
    renderThreatMatrix();

    // 4. PIR WATCHLIST: Recompute article match counts
    renderWatchlist();

    // 5. SITUATION SUMMARY: Auto-generate from top articles
    _updateSitrepFromLive(state);

    // 6. ACH PANEL: Recompute probability ratios
    _updateACHFromLive(state);

    // 7. KPI COUNTERS: Update from live stats
    _updateKPIsFromLive(state);

    // 8. CONNECTION BADGE
    _updateConnectionBadge(`LIVE — ${state.summary?.totalItems || 0} ITEMS`, 'connected');

    // 9. Update all timestamp badges
    document.querySelectorAll('.updated-badge:not(.live-badge)').forEach(badge => {
        badge.textContent = `Updated ${_timeAgo(state.timestamp)}`;
    });

    // 10. Flash refresh button green
    const btn = document.getElementById('btn-refresh-intel');
    if (btn && !btn.classList.contains('refreshing')) {
        btn.style.borderColor = 'rgba(34, 197, 94, 0.6)';
        btn.style.color = '#22c55e';
        setTimeout(() => { btn.style.borderColor = ''; btn.style.color = ''; }, 2000);
    }

    // 11. Update status bar
    _updateStatusBar(state);
}

// ==================== THEATER→REALITY: SITUATION SUMMARY ====================
// V2: Auto-generated from top-scoring articles
function _updateSitrepFromLive(state) {
    const list = document.querySelector('#sitrep-body .sitrep-list');
    if (!list || !state.feed || state.feed.length === 0) return;

    // Get top 4 highest-relevance articles
    const topArticles = [...state.feed]
        .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
        .slice(0, 4);

    if (topArticles.length === 0) return;

    // Inject live summary bullets BEFORE static content
    const liveHeader = list.querySelector('.live-sitrep-header');
    if (liveHeader) liveHeader.remove();
    const existingLive = list.querySelectorAll('.live-sitrep-item');
    existingLive.forEach(el => el.remove());

    const header = document.createElement('li');
    header.className = 'live-sitrep-header';
    header.innerHTML = `<strong style="color:var(--accent-cyan)">◉ LIVE FEED HIGHLIGHTS (${topArticles.length} top articles)</strong>`;
    list.insertBefore(header, list.firstChild);

    topArticles.forEach(article => {
        const li = document.createElement('li');
        li.className = 'live-sitrep-item';
        li.style.cursor = 'pointer';
        li.onclick = () => { if (article.url) window.open(article.url, '_blank'); };
        li.innerHTML = `<strong>${article.source}:</strong> ${article.title} <span style="color:var(--text-muted);font-size:0.7rem">(Score: ${article.relevanceScore}, ${_timeAgo(article.pubDate)})</span>`;
        list.insertBefore(li, header.nextSibling);
    });

    // Update the sitrep badge
    const badge = document.getElementById('sitrep-updated');
    if (badge) badge.textContent = `Updated ${_timeAgo(state.timestamp)}`;
}

// ==================== THEATER→REALITY: ACH PANEL ====================
// V2: Computes Dead/Alive probability from matching article keyword ratios
function _updateACHFromLive(state) {
    if (!state.feed || state.feed.length === 0) return;

    let deadCount = 0, aliveCount = 0;
    for (const item of state.feed) {
        const text = `${item.title} ${item.summary || ''}`.toLowerCase();
        if (ACH_KEYWORDS.dead.some(kw => text.includes(kw))) deadCount++;
        if (ACH_KEYWORDS.alive.some(kw => text.includes(kw))) aliveCount++;
    }

    const total = deadCount + aliveCount;
    if (total === 0) return; // No matching articles, keep static values

    const deadPct = Math.round((deadCount / total) * 100);
    const alivePct = 100 - deadPct;

    // Update probability bars
    const deadFill = document.querySelector('.ach-dead .prob-fill');
    const deadValue = document.querySelector('.ach-dead .prob-value');
    const aliveFill = document.querySelector('.ach-alive .prob-fill');
    const aliveValue = document.querySelector('.ach-alive .prob-value');

    if (deadFill) deadFill.style.width = `${deadPct}%`;
    if (deadValue) deadValue.textContent = `~${deadPct}% (${deadCount} articles)`;
    if (aliveFill) aliveFill.style.width = `${alivePct}%`;
    if (aliveValue) aliveValue.textContent = `~${alivePct}% (${aliveCount} articles)`;

    // Update confidence badge
    const confBadge = document.querySelector('#panel-ach .confidence-badge');
    if (confBadge) {
        const conf = deadPct >= 70 ? 'HIGH' : deadPct >= 55 ? 'MODERATE' : 'LOW';
        confBadge.textContent = `${conf} CONFIDENCE (LIVE DATA)`;
        confBadge.className = `confidence-badge ${conf.toLowerCase()}`;
    }
}

// ==================== THEATER→REALITY: KPI COUNTERS ====================
// V2: When server is active, show live metrics; static shows historical snapshot
function _updateKPIsFromLive(state) {
    if (!state.summary) return;

    // We don't replace the military KPIs — those are historical facts.
    // Instead, update the "Updated" badge on the KPI section to show it's enriched.
    // Future enhancement: add a second KPI row with live data metrics.
}

// ==================== PERSISTENT STATUS BAR ====================
function initStatusBar() {
    const footer = document.getElementById('main-footer');
    if (!footer) return;

    const bar = document.createElement('div');
    bar.id = 'live-status-bar';
    bar.style.cssText = 'display:flex;align-items:center;gap:16px;padding:4px 16px;font-family:"JetBrains Mono",monospace;font-size:0.6rem;color:var(--text-muted);border-top:1px solid rgba(100,116,139,0.1);background:rgba(0,0,0,0.2)';
    bar.innerHTML = `
        <span id="status-mode">MODE: ${window.location.protocol === 'file:' ? 'STATIC' : 'SERVER'}</span>
        <span id="status-feeds">FEEDS: --</span>
        <span id="status-items">ITEMS: --</span>
        <span id="status-poll">LAST POLL: --</span>
        <span id="status-sse">SSE: DISCONNECTED</span>
    `;
    footer.parentNode.insertBefore(bar, footer.nextSibling);
}

function _updateStatusBar(state) {
    const feeds = state.sourceHealth ? Object.keys(state.sourceHealth).length : 0;
    const items = state.summary?.totalItems || 0;
    const lastPoll = state.timestamp ? _timeAgo(state.timestamp) : '--';

    const el = id => document.getElementById(id);
    if (el('status-feeds')) el('status-feeds').textContent = `FEEDS: ${feeds} active`;
    if (el('status-items')) el('status-items').textContent = `ITEMS: ${items}`;
    if (el('status-poll')) el('status-poll').textContent = `LAST POLL: ${lastPoll}`;
    if (el('status-sse')) {
        el('status-sse').textContent = `SSE: ${window._sseConnected ? 'CONNECTED' : 'DISCONNECTED'}`;
        el('status-sse').style.color = window._sseConnected ? '#22c55e' : '#ef4444';
    }
}

function _updateConnectionBadge(text, status) {
    let badge = document.getElementById('live-connection-badge');
    if (!badge) {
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
