// ============================================================
// SCALPEL Intelligence Dashboard — Application Logic v2.0
// Theme Engine, Modal System, Navigation, Dynamic Rendering
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    initThemeEngine();
    initNavigation();
    initKPICounters();
    initClock();
    initModal();
    renderHVTGrid();
    renderOOBContent('naval');
    renderRetaliationTable();
    renderGapsGrid();
    renderTimeline();
    renderSources();
    initOOBTabs();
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
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

function openModal(title, bodyHTML) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHTML;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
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
            if (target) {
                target.classList.add('active');
                target.style.animation = 'none';
                target.offsetHeight;
                target.style.animation = '';
            }
        });
    });
}

// ==================== KPI ANIMATED COUNTERS ====================

function initKPICounters() {
    const counters = document.querySelectorAll('.kpi-value[data-target]');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    counters.forEach(counter => observer.observe(counter));
    setTimeout(() => counters.forEach(c => animateCounter(c)), 300);
}

function animateCounter(el) {
    const target = parseInt(el.dataset.target);
    if (isNaN(target)) return;
    const duration = 1500;
    const startTime = performance.now();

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
    function pad(n) { return String(n).padStart(2, '0'); }

    function formatTime(date, timeZone) {
        try {
            const opts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone };
            return new Intl.DateTimeFormat('en-GB', opts).format(date);
        } catch (e) {
            return pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
        }
    }

    function tick() {
        const now = new Date();
        const elLocal = document.getElementById('clock-local');
        const elUtc = document.getElementById('clock-utc');
        const elTehran = document.getElementById('clock-tehran');

        if (elLocal) elLocal.textContent = formatTime(now, Intl.DateTimeFormat().resolvedOptions().timeZone);
        if (elUtc) elUtc.textContent = formatTime(now, 'UTC');
        if (elTehran) elTehran.textContent = formatTime(now, 'Asia/Tehran');
    }

    tick();
    setInterval(tick, 1000);
}

// ==================== HVT GRID ====================

function renderHVTGrid() {
    const grid = document.getElementById('hvt-grid');
    if (!grid || !DASHBOARD_DATA.hvts) return;

    grid.innerHTML = DASHBOARD_DATA.hvts.map((hvt, i) => `
        <div class="hvt-card status-${hvt.statusClass}" style="animation-delay: ${i * 80}ms" onclick="openHVTModal(${hvt.id})">
            <div class="hvt-card-header">
                <div>
                    <div class="hvt-name">${hvt.name}</div>
                    <div class="hvt-role">${hvt.role}</div>
                </div>
                <span class="hvt-status-badge ${hvt.statusClass}">${hvt.status.toUpperCase()}</span>
            </div>
            <div class="hvt-details">
                <div class="hvt-detail">
                    <span class="hvt-detail-label">Confidence</span>
                    <span class="hvt-detail-value">${hvt.confidence}</span>
                </div>
                <div class="hvt-detail">
                    <span class="hvt-detail-label">Source Grade</span>
                    <span class="hvt-detail-value">${hvt.sourceGrade}</span>
                </div>
            </div>
            <div class="hvt-sources">
                <strong>Sources:</strong> ${hvt.sources}<br>
                <em>${hvt.notes}</em>
            </div>
        </div>
    `).join('');
}

function openHVTModal(id) {
    const hvt = DASHBOARD_DATA.hvts.find(h => h.id === id);
    if (!hvt) return;

    const statusColor = hvt.statusClass === 'dead' ? 'var(--accent-red)' :
        hvt.statusClass === 'targeted' ? 'var(--accent-amber)' : 'var(--accent-rose)';

    openModal(`${hvt.name} — Intel Dossier`, `
        <div class="modal-badge" style="background: ${statusColor}20; color: ${statusColor}; border: 1px solid ${statusColor}40;">
            ${hvt.status.toUpperCase()}
        </div>
        <p><strong>Role:</strong> ${hvt.role}</p>
        <div class="modal-stat-grid">
            <div class="modal-stat">
                <div class="modal-stat-label">Confidence</div>
                <div class="modal-stat-value">${hvt.confidence}</div>
            </div>
            <div class="modal-stat">
                <div class="modal-stat-label">Source Grade</div>
                <div class="modal-stat-value">${hvt.sourceGrade}</div>
            </div>
        </div>
        <h3>Source Attribution</h3>
        <p>${hvt.sources}</p>
        <h3>Analyst Notes</h3>
        <p>${hvt.notes}</p>
        <h3>Collection Requirements</h3>
        <p style="color: var(--text-muted); font-style: italic;">
            GEOINT — Post-strike satellite imagery of known residences / bunkers<br>
            SIGINT — Monitor for voice/data traffic on known personal networks<br>
            HUMINT — Cross-reference insider reporting with medical facility intercepts
        </p>
    `);
}

// ==================== OOB TABS ====================

function initOOBTabs() {
    const tabs = document.querySelectorAll('.oob-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderOOBContent(tab.dataset.tab);
        });
    });
}

function renderOOBContent(tabId) {
    const container = document.getElementById('oob-content');
    if (!container) return;

    let data;
    switch (tabId) {
        case 'naval': data = DASHBOARD_DATA.oobNaval; break;
        case 'air': data = DASHBOARD_DATA.oobAir; break;
        case 'isr': data = DASHBOARD_DATA.oobISR; break;
        default: data = [];
    }

    container.innerHTML = `
        <div class="oob-cards">
            ${data.map((item, i) => `
                <div class="oob-card" style="animation: fadeInSection 0.4s ease-out ${i * 100}ms both" onclick="openOOBModal('${item.name.replace(/'/g, "\\'")}')">
                    <div class="oob-card-icon">${item.icon}</div>
                    <div class="oob-card-name">${item.name}</div>
                    <div class="oob-card-type">${item.type}</div>
                    <div class="oob-card-stats">
                        ${item.stats.map(s => `
                            <div class="oob-card-stat">
                                <span class="oob-card-stat-label">${s.label}</span>
                                <span class="oob-card-stat-value">${s.value}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function openOOBModal(name) {
    const allData = [...DASHBOARD_DATA.oobNaval, ...DASHBOARD_DATA.oobAir, ...DASHBOARD_DATA.oobISR];
    const item = allData.find(d => d.name === name);
    if (!item) return;

    openModal(`${item.icon} ${item.name}`, `
        <p style="color: var(--text-muted); margin-bottom: 16px;">${item.type}</p>
        <div class="modal-stat-grid">
            ${item.stats.map(s => `
                <div class="modal-stat">
                    <div class="modal-stat-label">${s.label}</div>
                    <div class="modal-stat-value">${s.value}</div>
                </div>
            `).join('')}
        </div>
        <h3>Tactical Assessment</h3>
        <p style="color: var(--text-muted); font-style: italic;">
            Asset is currently deployed and operational in theater. Provide continuous ISR coverage and maintain communication links. Updated posture assessments available via CENTCOM J2.
        </p>
    `);
}

// ==================== RETALIATION TABLE ====================

function renderRetaliationTable() {
    const tbody = document.getElementById('retaliation-tbody');
    if (!tbody || !DASHBOARD_DATA.retaliation) return;

    tbody.innerHTML = DASHBOARD_DATA.retaliation.map(r => `
        <tr onclick="openRetaliationModal('${r.target.replace(/'/g, "\\'")}')">
            <td><strong>${r.target}</strong></td>
            <td>${r.country}</td>
            <td>${r.type}</td>
            <td>${r.outcome}</td>
            <td>${r.casualties}</td>
            <td><span class="grade-badge ${r.gradeClass}">${r.grade}</span></td>
        </tr>
    `).join('');
}

function openRetaliationModal(targetName) {
    const r = DASHBOARD_DATA.retaliation.find(d => d.target === targetName);
    if (!r) return;

    openModal(`🚀 ${r.target} — Strike Detail`, `
        <div class="modal-badge ${r.gradeClass}" style="background: var(--accent-blue); color: white;">${r.grade}</div>
        <div class="modal-stat-grid">
            <div class="modal-stat">
                <div class="modal-stat-label">Country</div>
                <div class="modal-stat-value">${r.country}</div>
            </div>
            <div class="modal-stat">
                <div class="modal-stat-label">Attack Type</div>
                <div class="modal-stat-value">${r.type}</div>
            </div>
            <div class="modal-stat">
                <div class="modal-stat-label">Casualties</div>
                <div class="modal-stat-value">${r.casualties}</div>
            </div>
            <div class="modal-stat">
                <div class="modal-stat-label">Source Grade</div>
                <div class="modal-stat-value">${r.grade}</div>
            </div>
        </div>
        <h3>Outcome</h3>
        <p>${r.outcome}</p>
    `);
}

// ==================== INTELLIGENCE GAPS ====================

function renderGapsGrid() {
    const grid = document.getElementById('gaps-grid');
    if (!grid || !DASHBOARD_DATA.gaps) return;

    grid.innerHTML = DASHBOARD_DATA.gaps.map((gap, i) => `
        <div class="gap-card" style="animation: fadeInSection 0.4s ease-out ${i * 60}ms both" onclick="openGapModal('${gap.id}')">
            <span class="gap-priority ${gap.priorityClass}">${gap.priority}</span>
            <div class="gap-content">
                <div class="gap-id">${gap.id}</div>
                <div class="gap-description">${gap.desc}</div>
                <div class="gap-collection">📡 Collection: ${gap.collection}</div>
            </div>
            <span class="gap-status-badge ${gap.statusClass}">${gap.status}</span>
        </div>
    `).join('');
}

function openGapModal(gapId) {
    const gap = DASHBOARD_DATA.gaps.find(g => g.id === gapId);
    if (!gap) return;

    openModal(`${gap.id} — Intelligence Gap`, `
        <div style="display: flex; gap: 10px; margin-bottom: 16px;">
            <span class="modal-badge" style="background: var(--accent-red-dim); color: var(--accent-red);">${gap.priority}</span>
            <span class="modal-badge" style="background: ${gap.statusClass === 'open' ? 'var(--accent-red-dim)' : 'var(--accent-amber-dim)'}; color: ${gap.statusClass === 'open' ? 'var(--accent-red)' : 'var(--accent-amber)'};">${gap.status}</span>
        </div>
        <h3>Gap Description</h3>
        <p>${gap.desc}</p>
        <h3>Collection Vectors</h3>
        <p>${gap.collection}</p>
        <h3>Recommended Actions</h3>
        <p style="color: var(--text-muted); font-style: italic;">
            Task available collection assets to fill this gap. Prioritize multi-INT fusion where possible. Report findings to SCALPEL J2 analytical cell for integration into the running estimate.
        </p>
    `);
}

// ==================== TIMELINE ====================

function renderTimeline() {
    const timeline = document.getElementById('timeline');
    if (!timeline || !DASHBOARD_DATA.timeline) return;

    timeline.innerHTML = DASHBOARD_DATA.timeline.map((event, i) => `
        <div class="timeline-event ${event.type}" style="animation-delay: ${i * 120}ms" onclick="openTimelineModal(${i})">
            <div class="timeline-time">${event.time}</div>
            <div class="timeline-title">${event.title}</div>
            <div class="timeline-desc">${event.desc}</div>
            <div class="timeline-source">SOURCE: ${event.source}</div>
        </div>
    `).join('');
}

function openTimelineModal(index) {
    const event = DASHBOARD_DATA.timeline[index];
    if (!event) return;

    openModal(`${event.title}`, `
        <div class="modal-badge" style="background: ${event.type === 'critical' ? 'var(--accent-red-dim)' : 'var(--accent-amber-dim)'}; color: ${event.type === 'critical' ? 'var(--accent-red)' : 'var(--accent-amber)'};">
            ${event.type.toUpperCase()}
        </div>
        <div class="modal-stat-grid">
            <div class="modal-stat">
                <div class="modal-stat-label">Time</div>
                <div class="modal-stat-value">${event.time}</div>
            </div>
            <div class="modal-stat">
                <div class="modal-stat-label">Classification</div>
                <div class="modal-stat-value">${event.type === 'critical' ? 'CRITICAL EVENT' : 'MAJOR EVENT'}</div>
            </div>
        </div>
        <h3>Event Detail</h3>
        <p>${event.desc}</p>
        <h3>Source Attribution</h3>
        <p style="color: var(--text-muted);">${event.source}</p>
    `);
}

// ==================== SOURCES GRID ====================

function renderSources() {
    const grid = document.getElementById('sources-grid');
    if (!grid || !DASHBOARD_DATA.sources) return;

    grid.innerHTML = DASHBOARD_DATA.sources.map((src, i) => `
        <div class="source-card cat-${src.category}" style="animation: fadeInSection 0.4s ease-out ${i * 80}ms both">
            <div class="source-card-header">
                <span class="source-card-name">${src.name}</span>
                <span class="source-card-type ${src.type}">${src.type.toUpperCase()}</span>
            </div>
            <div class="source-card-desc">${src.desc}</div>
            <a href="${src.url}" target="_blank" rel="noopener noreferrer" class="source-card-link">
                ↗ OPEN SOURCE
            </a>
            <div class="source-card-meta">${src.meta}</div>
        </div>
    `).join('');
}
