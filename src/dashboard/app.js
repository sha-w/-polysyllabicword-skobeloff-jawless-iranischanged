// ============================================================
// SCALPEL Intelligence Dashboard — Application Logic
// Navigation, rendering, animated counters, dynamic content
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initKPICounters();
    initClock();
    renderHVTGrid();
    renderOOBContent('naval');
    renderRetaliationTable();
    renderGapsGrid();
    renderTimeline();
    renderSources();
    initOOBTabs();
});

// ==================== NAVIGATION ====================

function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const sectionId = btn.dataset.section;
            // Update nav
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // Update sections
            document.querySelectorAll('.dashboard-section').forEach(s => s.classList.remove('active'));
            const target = document.getElementById('section-' + sectionId);
            if (target) {
                target.classList.add('active');
                // Re-trigger animations
                target.style.animation = 'none';
                target.offsetHeight; // trigger reflow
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
    // Also trigger immediately for visible ones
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
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ==================== HVT GRID ====================

function renderHVTGrid() {
    const grid = document.getElementById('hvt-grid');
    if (!grid || !DASHBOARD_DATA.hvts) return;

    grid.innerHTML = DASHBOARD_DATA.hvts.map((hvt, i) => `
        <div class="hvt-card status-${hvt.statusClass}" style="animation-delay: ${i * 80}ms">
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
                <div class="oob-card" style="animation: fadeInSection 0.4s ease-out ${i * 100}ms both">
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

// ==================== RETALIATION TABLE ====================

function renderRetaliationTable() {
    const tbody = document.getElementById('retaliation-tbody');
    if (!tbody || !DASHBOARD_DATA.retaliation) return;

    tbody.innerHTML = DASHBOARD_DATA.retaliation.map(r => `
        <tr>
            <td><strong>${r.target}</strong></td>
            <td>${r.country}</td>
            <td>${r.type}</td>
            <td>${r.outcome}</td>
            <td>${r.casualties}</td>
            <td><span class="grade-badge ${r.gradeClass}">${r.grade}</span></td>
        </tr>
    `).join('');
}

// ==================== INTELLIGENCE GAPS ====================

function renderGapsGrid() {
    const grid = document.getElementById('gaps-grid');
    if (!grid || !DASHBOARD_DATA.gaps) return;

    grid.innerHTML = DASHBOARD_DATA.gaps.map((gap, i) => `
        <div class="gap-card" style="animation: fadeInSection 0.4s ease-out ${i * 60}ms both">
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

// ==================== TIMELINE ====================

function renderTimeline() {
    const timeline = document.getElementById('timeline');
    if (!timeline || !DASHBOARD_DATA.timeline) return;

    timeline.innerHTML = DASHBOARD_DATA.timeline.map((event, i) => `
        <div class="timeline-event ${event.type}" style="animation-delay: ${i * 120}ms">
            <div class="timeline-time">${event.time}</div>
            <div class="timeline-title">${event.title}</div>
            <div class="timeline-desc">${event.desc}</div>
            <div class="timeline-source">SOURCE: ${event.source}</div>
        </div>
    `).join('');
}

// ==================== LIVE CLOCK ====================

function initClock() {
    function pad(n) { return String(n).padStart(2, '0'); }

    function formatTime(date, timeZone) {
        try {
            const opts = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone };
            return new Intl.DateTimeFormat('en-GB', opts).format(date);
        } catch (e) {
            // Fallback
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
