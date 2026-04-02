// ============================================================
// ADAPTER (Inbound) — Static Fallback Adapter
// Reads from existing data.js as a baseline data source
// ============================================================

const DataSourcePort = require('../../ports/DataSourcePort');
const path = require('path');
const fs = require('fs');

class StaticAdapter extends DataSourcePort {
    constructor() {
        super('static', { pollIntervalMs: 0 }); // Only fetched once at startup
        this.dataPath = path.join(__dirname, '../../data.js');
        this.fetched = false;
    }

    async fetch() {
        if (this.fetched) return []; // Only load once

        try {
            const content = fs.readFileSync(this.dataPath, 'utf-8');
            // Extract DASHBOARD_DATA from the JS file
            const match = content.match(/const\s+DASHBOARD_DATA\s*=\s*(\{[\s\S]*\});?\s*$/m);
            if (!match) {
                console.log('[Static] Could not parse DASHBOARD_DATA from data.js');
                return [];
            }

            // Eval is ugly but this is OUR file, not user input
            let data;
            try {
                data = new Function(`return ${match[1]}`)();
            } catch (e) {
                console.log('[Static] Failed to eval data.js:', e.message);
                return [];
            }

            const items = [];

            // Extract ticker items as breaking news
            if (data.ticker && Array.isArray(data.ticker)) {
                for (const t of data.ticker) {
                    items.push({
                        title: t.text || t,
                        summary: '',
                        url: '',
                        source: t.source || 'SCALPEL Static',
                        pubDate: new Date().toISOString()
                    });
                }
            }

            // Extract intercept feed items
            if (data.interceptFeed && Array.isArray(data.interceptFeed)) {
                for (const i of data.interceptFeed) {
                    items.push({
                        title: i.content || i.text || '',
                        summary: `${i.type || 'SIGINT'} intercept at ${i.time || 'unknown time'}`,
                        url: '',
                        source: 'SCALPEL SIGINT',
                        pubDate: new Date().toISOString()
                    });
                }
            }

            this.fetched = true;
            this.lastFetch = new Date().toISOString();
            this.isHealthy = true;
            console.log(`[Static] Loaded ${items.length} baseline items from data.js`);
            return items;
        } catch (err) {
            console.error('[Static] Error reading data.js:', err.message);
            this.errorCount++;
            this.isHealthy = false;
            return [];
        }
    }
}

module.exports = StaticAdapter;
