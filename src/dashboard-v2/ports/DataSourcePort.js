// ============================================================
// PORT — DataSourcePort (Inbound)
// Interface that all data source adapters must implement
// ============================================================

class DataSourcePort {
    constructor(name, config = {}) {
        if (new.target === DataSourcePort) {
            throw new Error('DataSourcePort is abstract — implement it, genius.');
        }
        this.name = name;
        this.config = config;
        this.lastFetch = null;
        this.errorCount = 0;
        this.isHealthy = true;
    }

    /**
     * Fetch intelligence items from this source
     * @returns {Promise<Array<{title, summary, url, source, pubDate}>>}
     */
    async fetch() {
        throw new Error(`${this.name}.fetch() not implemented`);
    }

    /**
     * Get the recommended poll interval in ms
     * Adapters can implement smart backoff
     */
    getPollInterval() {
        // Default: 10 minutes, backoff on errors
        const base = this.config.pollIntervalMs || 10 * 60 * 1000;
        if (this.errorCount > 3) return base * 3;  // Triple on repeated errors
        if (this.errorCount > 0) return base * 1.5; // 1.5x on single error
        return base;
    }

    /**
     * Health check
     */
    getHealth() {
        return {
            name: this.name,
            isHealthy: this.isHealthy,
            lastFetch: this.lastFetch,
            errorCount: this.errorCount
        };
    }
}

module.exports = DataSourcePort;
