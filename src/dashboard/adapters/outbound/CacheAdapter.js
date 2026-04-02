// ============================================================
// ADAPTER (Outbound) — Cache Adapter
// Persists aggregator state to local JSON for crash recovery
// ============================================================

const OutputPort = require('../../ports/OutputPort');
const fs = require('fs');
const path = require('path');

class CacheAdapter extends OutputPort {
    constructor(cachePath) {
        super('cache');
        this.cachePath = cachePath || path.join(__dirname, '../../.cache/intel-cache.json');
        this._ensureDir();
    }

    _ensureDir() {
        const dir = path.dirname(this.cachePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    }

    /**
     * Persist state to disk
     */
    async push(dashboardState) {
        try {
            const cacheData = {
                version: 2,
                savedAt: new Date().toISOString(),
                itemCount: dashboardState.feed ? dashboardState.feed.length : 0,
                items: dashboardState.feed || [],
                sourceHealth: dashboardState.sourceHealth || {},
                stats: dashboardState.stats || {}
            };
            fs.writeFileSync(this.cachePath, JSON.stringify(cacheData, null, 2), 'utf-8');
        } catch (err) {
            console.error('[Cache] Failed to write cache:', err.message);
        }
    }

    /**
     * Load cached items (for startup recovery)
     */
    load() {
        try {
            if (!fs.existsSync(this.cachePath)) return [];
            const raw = fs.readFileSync(this.cachePath, 'utf-8');
            const data = JSON.parse(raw);
            if (data.version !== 2) return [];
            console.log(`[Cache] Loaded ${data.itemCount} items from cache (saved ${data.savedAt})`);
            return data.items || [];
        } catch (err) {
            console.error('[Cache] Failed to read cache:', err.message);
            return [];
        }
    }
}

module.exports = CacheAdapter;
