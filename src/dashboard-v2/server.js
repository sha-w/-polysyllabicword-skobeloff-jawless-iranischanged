// ============================================================
// SCALPEL Intelligence Dashboard — Server
// Hexagonal Architecture: Wires ports, adapters, & scheduler
// ============================================================

const express = require('express');
const path = require('path');

// Core Domain
const Aggregator = require('./core/aggregator');

// Inbound Adapters (DataSourcePort implementations)
const RSSAdapter = require('./adapters/inbound/RSSAdapter');
const StaticAdapter = require('./adapters/inbound/StaticAdapter');

// Outbound Adapters (OutputPort implementations)
const SSEAdapter = require('./adapters/outbound/SSEAdapter');
const CacheAdapter = require('./adapters/outbound/CacheAdapter');

// Scheduler
const Scheduler = require('./scheduler/Scheduler');

// ==================== BOOTSTRAP ====================
const PORT = process.env.PORT || 3737;
const app = express();

// Core
const aggregator = new Aggregator();

// Inbound adapters
const rssAdapter = new RSSAdapter();
const staticAdapter = new StaticAdapter();

// Outbound adapters
const sseAdapter = new SSEAdapter();
const cacheAdapter = new CacheAdapter();

// Scheduler
const scheduler = new Scheduler(
    aggregator,
    [staticAdapter, rssAdapter],
    [sseAdapter, cacheAdapter]
);

// ==================== STARTUP SEQUENCE ====================
async function boot() {
    console.log('');
    console.log('╔══════════════════════════════════════════════════╗');
    console.log('║   SCALPEL Intelligence Dashboard v2.0           ║');
    console.log('║   Hexagonal Architecture — Ports & Adapters     ║');
    console.log('║   "I\'m Skippy the Magnificent. You\'re welcome." ║');
    console.log('╚══════════════════════════════════════════════════╝');
    console.log('');

    // Phase 1: Load cache (crash recovery)
    const cachedItems = cacheAdapter.load();
    if (cachedItems.length > 0) {
        const loaded = aggregator.loadFromCache(cachedItems);
        console.log(`[Boot] Recovered ${loaded} items from cache`);
    }

    // Phase 2: Start scheduler (begins polling)
    scheduler.start();

    // Phase 3: Start HTTP server
    app.listen(PORT, () => {
        console.log(`[Server] Dashboard live at http://localhost:${PORT}`);
        console.log(`[Server] SSE endpoint at http://localhost:${PORT}/api/stream`);
        console.log(`[Server] Status API at http://localhost:${PORT}/api/status`);
        console.log('');
    });
}

// ==================== STATIC FILES ====================
app.use(express.static(path.join(__dirname), {
    extensions: ['html'],
    index: 'index.html'
}));

// ==================== API ROUTES ====================

// SSE stream — real-time intel push
app.get('/api/stream', (req, res) => {
    sseAdapter.addClient(res);

    // Send current state immediately so new clients aren't blank
    const state = aggregator.getDashboardState();
    const payload = JSON.stringify(state);
    res.write(`event: intel-update\ndata: ${payload}\n\n`);
});

// Force poll — wired to REFRESH INTEL button
app.post('/api/refresh', async (req, res) => {
    try {
        const newItems = await scheduler.forcePoll();
        res.json({
            success: true,
            newItems,
            timestamp: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Dashboard state snapshot (REST fallback)
app.get('/api/intel', (req, res) => {
    const state = aggregator.getDashboardState();
    res.json(state);
});

// System status
app.get('/api/status', (req, res) => {
    res.json({
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        scheduler: scheduler.getStatus(),
        aggregator: {
            totalItems: aggregator.stats.totalItems,
            lastUpdate: aggregator.stats.lastUpdate,
            updateCount: aggregator.stats.updateCount
        },
        sse: {
            connectedClients: sseAdapter.getClientCount()
        },
        feeds: rssAdapter.getFeedHealth()
    });
});

// Source health details
app.get('/api/health', (req, res) => {
    res.json({
        status: 'operational',
        timestamp: new Date().toISOString(),
        sources: aggregator.stats.sourceHealth,
        feeds: rssAdapter.getFeedHealth(),
        scheduler: scheduler.getStatus()
    });
});

// ==================== GRACEFUL SHUTDOWN ====================
process.on('SIGINT', async () => {
    console.log('\n[Server] Shutting down gracefully...');
    scheduler.stop();
    // Final cache save
    const state = aggregator.getDashboardState();
    await cacheAdapter.push(state);
    console.log('[Server] Cache saved. Goodbye.');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    scheduler.stop();
    const state = aggregator.getDashboardState();
    await cacheAdapter.push(state);
    process.exit(0);
});

// ==================== LAUNCH ====================
boot().catch(err => {
    console.error('[Boot] Fatal error:', err);
    process.exit(1);
});
