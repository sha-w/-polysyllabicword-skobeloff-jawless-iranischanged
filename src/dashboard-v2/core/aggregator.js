// ============================================================
// CORE DOMAIN — Aggregator (v2.0)
// Business logic: merge, dedupe, score, prioritize
// Enhanced: fuzzy title dedup via Levenshtein similarity
// ============================================================

const { createIntelItem, titleSimilarity } = require('./models');

class Aggregator {
    constructor() {
        this.items = new Map(); // id → IntelItem
        this.tickerItems = [];  // Breaking news for ticker
        this.stats = {
            totalItems: 0,
            lastUpdate: null,
            sourceHealth: {},   // adapter → { lastSuccess, lastError, itemCount }
            updateCount: 0,
            dedupSkipped: 0     // Track fuzzy dedup hits
        };
    }

    /**
     * Ingest raw items from an adapter, returns count of new items
     */
    ingest(rawItems, adapterName) {
        let newCount = 0;
        const now = new Date().toISOString();

        for (const raw of rawItems) {
            raw.sourceAdapter = adapterName;
            const item = createIntelItem(raw);

            if (!this.items.has(item.id)) {
                // Fuzzy dedup: check if a similar title already exists
                const isDupe = this._isFuzzyDuplicate(item.title);
                if (isDupe) {
                    this.stats.dedupSkipped++;
                    continue;
                }

                this.items.set(item.id, item);
                newCount++;

                // If it's breaking and recent, add to ticker
                if (item.isBreaking) {
                    this.tickerItems.unshift(item);
                    if (this.tickerItems.length > 20) this.tickerItems.pop();
                }
            } else {
                // Update existing item if newer
                const existing = this.items.get(item.id);
                if (new Date(item.pubDate) > new Date(existing.pubDate)) {
                    this.items.set(item.id, { ...item, fetchedAt: now });
                }
            }
        }

        // Update source health
        this.stats.sourceHealth[adapterName] = {
            lastSuccess: now,
            lastError: null,
            itemCount: rawItems.length,
            newItems: newCount
        };

        if (newCount > 0) {
            this.stats.lastUpdate = now;
            this.stats.updateCount++;
        }

        this.stats.totalItems = this.items.size;
        return newCount;
    }

    /**
     * Check if a title is a fuzzy duplicate of an existing item
     * Uses Levenshtein-based similarity > 0.7 threshold
     */
    _isFuzzyDuplicate(title) {
        for (const [, existing] of this.items) {
            if (titleSimilarity(title, existing.title) > 0.7) {
                return true;
            }
        }
        return false;
    }

    /**
     * Record adapter failure
     */
    recordError(adapterName, error) {
        if (!this.stats.sourceHealth[adapterName]) {
            this.stats.sourceHealth[adapterName] = { lastSuccess: null, lastError: null, itemCount: 0, newItems: 0 };
        }
        this.stats.sourceHealth[adapterName].lastError = {
            time: new Date().toISOString(),
            message: error.message || String(error)
        };
    }

    /**
     * Get all items sorted by relevance then date
     */
    getItems({ limit = 100, minScore = 0, category = null } = {}) {
        let items = Array.from(this.items.values());

        if (minScore > 0) items = items.filter(i => i.relevanceScore >= minScore);
        if (category) items = items.filter(i => i.category === category);

        items.sort((a, b) => {
            // Breaking first, then by relevance, then by date
            if (a.isBreaking !== b.isBreaking) return b.isBreaking ? 1 : -1;
            if (a.relevanceScore !== b.relevanceScore) return b.relevanceScore - a.relevanceScore;
            return new Date(b.pubDate) - new Date(a.pubDate);
        });

        return items.slice(0, limit);
    }

    /**
     * Get items suitable for the breaking ticker
     */
    getTickerItems(limit = 10) {
        return this.tickerItems.slice(0, limit);
    }

    /**
     * Get dashboard state — the full snapshot for SSE push
     */
    getDashboardState() {
        const items = this.getItems({ limit: 200 });
        const criticalItems = items.filter(i => i.threatLevel === 'CRITICAL');
        const highItems = items.filter(i => i.threatLevel === 'HIGH');
        const breakingItems = this.getTickerItems(10);

        // Group by category for the feed sections
        const byCategory = {};
        for (const item of items) {
            if (!byCategory[item.category]) byCategory[item.category] = [];
            byCategory[item.category].push(item);
        }

        return {
            timestamp: new Date().toISOString(),
            stats: { ...this.stats },
            summary: {
                totalItems: items.length,
                criticalCount: criticalItems.length,
                highCount: highItems.length,
                breakingCount: breakingItems.length,
                categories: Object.keys(byCategory).map(k => ({ name: k, count: byCategory[k].length }))
            },
            ticker: breakingItems.map(i => ({
                source: i.source.toUpperCase(),
                text: i.title,
                url: i.url
            })),
            feed: items.slice(0, 50).map(i => ({
                id: i.id,
                title: i.title,
                summary: i.summary,
                url: i.url,
                source: i.source,
                category: i.category,
                threatLevel: i.threatLevel,
                relevanceScore: i.relevanceScore,
                pubDate: i.pubDate,
                keywords: i.keywords,
                isBreaking: i.isBreaking
            })),
            byCategory,
            sourceHealth: this.stats.sourceHealth
        };
    }

    /**
     * Prune items older than maxAgeHours
     */
    prune(maxAgeHours = 72) {
        const cutoff = Date.now() - (maxAgeHours * 60 * 60 * 1000);
        let pruned = 0;
        for (const [id, item] of this.items) {
            if (new Date(item.pubDate).getTime() < cutoff) {
                this.items.delete(id);
                pruned++;
            }
        }
        this.stats.totalItems = this.items.size;
        return pruned;
    }

    /**
     * Load state from cache
     */
    loadFromCache(cachedItems) {
        if (!Array.isArray(cachedItems)) return 0;
        let loaded = 0;
        for (const item of cachedItems) {
            if (item.id && !this.items.has(item.id)) {
                this.items.set(item.id, item);
                loaded++;
            }
        }
        this.stats.totalItems = this.items.size;
        return loaded;
    }

    /**
     * Export all items for caching
     */
    exportForCache() {
        return Array.from(this.items.values());
    }
}

module.exports = Aggregator;
