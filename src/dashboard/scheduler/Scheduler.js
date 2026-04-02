// ============================================================
// SCHEDULER — Smart Auto-Poll Orchestrator
// Manages polling cycles with adaptive intervals
// ============================================================

class Scheduler {
    constructor(aggregator, inboundAdapters, outboundAdapters) {
        this.aggregator = aggregator;
        this.inbound = inboundAdapters;   // DataSourcePort[]
        this.outbound = outboundAdapters; // OutputPort[]
        this.running = false;
        this.timers = [];
        this.pollCount = 0;
        this.lastPollTime = null;
    }

    /**
     * Start the scheduler — begins polling all adapters
     */
    start() {
        if (this.running) return;
        this.running = true;
        console.log(`[Scheduler] Starting with ${this.inbound.length} inbound, ${this.outbound.length} outbound adapters`);

        // Initial fetch from all sources immediately
        this._pollAll();

        // Set up recurring polls per adapter
        for (const adapter of this.inbound) {
            const interval = adapter.getPollInterval();
            console.log(`[Scheduler] ${adapter.name}: polling every ${(interval / 60000).toFixed(1)} min`);
            const timer = setInterval(() => this._pollAdapter(adapter), interval);
            this.timers.push(timer);
        }

        // Prune stale items every 6 hours
        this.timers.push(setInterval(() => {
            const pruned = this.aggregator.prune(72);
            if (pruned > 0) console.log(`[Scheduler] Pruned ${pruned} stale items`);
        }, 6 * 60 * 60 * 1000));

        // Heartbeat for SSE connections every 30s
        this.timers.push(setInterval(() => {
            for (const out of this.outbound) {
                if (typeof out.heartbeat === 'function') out.heartbeat();
            }
        }, 30000));
    }

    /**
     * Stop all polling
     */
    stop() {
        this.running = false;
        for (const t of this.timers) clearInterval(t);
        this.timers = [];
        console.log('[Scheduler] Stopped');
    }

    /**
     * Force an immediate poll of all sources (triggered by REFRESH button)
     */
    async forcePoll() {
        console.log('[Scheduler] Force poll triggered');
        return this._pollAll();
    }

    /**
     * Poll all inbound adapters
     */
    async _pollAll() {
        const startTime = Date.now();
        let totalNew = 0;

        const results = await Promise.allSettled(
            this.inbound.map(adapter => this._pollAdapter(adapter))
        );

        for (const r of results) {
            if (r.status === 'fulfilled') totalNew += r.value;
        }

        this.pollCount++;
        this.lastPollTime = new Date().toISOString();
        const elapsed = Date.now() - startTime;

        console.log(`[Scheduler] Poll #${this.pollCount} complete: ${totalNew} new items in ${elapsed}ms`);

        // Only push to outputs if there are new items (or first poll)
        if (totalNew > 0 || this.pollCount === 1) {
            await this._pushToOutputs();
        }

        return totalNew;
    }

    /**
     * Poll a single adapter
     */
    async _pollAdapter(adapter) {
        try {
            const items = await adapter.fetch();
            const newCount = this.aggregator.ingest(items, adapter.name);
            if (newCount > 0) {
                console.log(`[Scheduler] ${adapter.name}: ${newCount} new items`);
                await this._pushToOutputs();
            }
            return newCount;
        } catch (err) {
            console.error(`[Scheduler] ${adapter.name} poll failed:`, err.message);
            this.aggregator.recordError(adapter.name, err);
            return 0;
        }
    }

    /**
     * Push current state to all outbound adapters
     */
    async _pushToOutputs() {
        const state = this.aggregator.getDashboardState();
        await Promise.allSettled(
            this.outbound.map(out => out.push(state))
        );
    }

    /**
     * Get scheduler status
     */
    getStatus() {
        return {
            running: this.running,
            pollCount: this.pollCount,
            lastPollTime: this.lastPollTime,
            adapters: this.inbound.map(a => ({
                name: a.name,
                healthy: a.isHealthy,
                lastFetch: a.lastFetch,
                errors: a.errorCount,
                nextPollMs: a.getPollInterval()
            }))
        };
    }
}

module.exports = Scheduler;
