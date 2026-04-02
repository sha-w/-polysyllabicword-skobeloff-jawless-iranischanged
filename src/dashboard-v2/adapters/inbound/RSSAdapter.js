// ============================================================
// ADAPTER (Inbound) — RSS Feed Adapter
// Fetches and normalizes RSS feeds into IntelItems
// ============================================================

const DataSourcePort = require('../../ports/DataSourcePort');
const Parser = require('rss-parser');

const FEED_CONFIG = [
    // === TIER 1: Major Wire Services & Broadcast ===
    {
        name: 'BBC Middle East',
        url: 'https://feeds.bbci.co.uk/news/world/middle_east/rss.xml',
        pollMs: 10 * 60 * 1000
    },
    {
        name: 'Al Jazeera',
        url: 'https://www.aljazeera.com/xml/rss/all.xml',
        pollMs: 10 * 60 * 1000
    },
    {
        name: 'NYT Middle East',
        url: 'https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml',
        pollMs: 15 * 60 * 1000
    },
    {
        name: 'Reuters World',
        url: 'https://news.google.com/rss/search?q=site:reuters.com+iran+OR+hormuz+OR+IRGC&hl=en-US&gl=US&ceid=US:en',
        pollMs: 12 * 60 * 1000
    },
    // === TIER 2: Regional & Specialized ===
    {
        name: 'Iran International',
        url: 'https://news.google.com/rss/search?q=site:iranintl.com+iran&hl=en-US&gl=US&ceid=US:en',
        pollMs: 10 * 60 * 1000
    },
    {
        name: 'Google News Iran',
        url: 'https://news.google.com/rss/search?q=iran+strait+hormuz+military&hl=en-US&gl=US&ceid=US:en',
        pollMs: 8 * 60 * 1000
    },
    {
        name: 'Google News Hormuz',
        url: 'https://news.google.com/rss/search?q=%22strait+of+hormuz%22+OR+%22persian+gulf%22+OR+%22CENTCOM%22&hl=en-US&gl=US&ceid=US:en',
        pollMs: 8 * 60 * 1000
    },
    // === TIER 3: Defense & Military Analysis ===
    {
        name: 'CENTCOM News',
        url: 'https://news.google.com/rss/search?q=site:centcom.mil+OR+%22US+Central+Command%22&hl=en-US&gl=US&ceid=US:en',
        pollMs: 15 * 60 * 1000
    },
    {
        name: 'Defense News',
        url: 'https://news.google.com/rss/search?q=site:defensenews.com+iran+OR+centcom+OR+carrier&hl=en-US&gl=US&ceid=US:en',
        pollMs: 20 * 60 * 1000
    },
    {
        name: 'Defense One',
        url: 'https://news.google.com/rss/search?q=site:defenseone.com+iran+OR+middle+east+OR+centcom&hl=en-US&gl=US&ceid=US:en',
        pollMs: 20 * 60 * 1000
    },
    {
        name: 'The War Zone',
        url: 'https://news.google.com/rss/search?q=site:thedrive.com/the-war-zone+iran+OR+hormuz+OR+carrier&hl=en-US&gl=US&ceid=US:en',
        pollMs: 20 * 60 * 1000
    },
    // === TIER 4: Think Tank & Strategic Analysis ===
    {
        name: 'CSIS Analysis',
        url: 'https://news.google.com/rss/search?q=site:csis.org+iran+OR+%22middle+east%22+OR+%22persian+gulf%22&hl=en-US&gl=US&ceid=US:en',
        pollMs: 30 * 60 * 1000
    }
];

class RSSAdapter extends DataSourcePort {
    constructor() {
        super('rss', { pollIntervalMs: 10 * 60 * 1000 });
        this.parser = new Parser({
            timeout: 15000,
            headers: {
                'User-Agent': 'SCALPEL-Intel-Dashboard/2.0 (OSINT Aggregator)',
                'Accept': 'application/rss+xml, application/xml, text/xml'
            }
        });
        this.feedResults = new Map(); // feedName → lastItems
    }

    async fetch() {
        const allItems = [];
        const results = await Promise.allSettled(
            FEED_CONFIG.map(feed => this._fetchFeed(feed))
        );

        for (let i = 0; i < results.length; i++) {
            const result = results[i];
            const feedName = FEED_CONFIG[i].name;
            if (result.status === 'fulfilled') {
                allItems.push(...result.value);
                this.feedResults.set(feedName, {
                    status: 'ok',
                    count: result.value.length,
                    time: new Date().toISOString()
                });
            } else {
                console.error(`[RSS] ${feedName} failed:`, result.reason?.message || result.reason);
                this.feedResults.set(feedName, {
                    status: 'error',
                    error: result.reason?.message || 'Unknown error',
                    time: new Date().toISOString()
                });
            }
        }

        this.lastFetch = new Date().toISOString();
        this.isHealthy = allItems.length > 0;
        if (!this.isHealthy) this.errorCount++;
        else this.errorCount = Math.max(0, this.errorCount - 1);

        console.log(`[RSS] Fetched ${allItems.length} items from ${FEED_CONFIG.length} feeds`);
        return allItems;
    }

    async _fetchFeed(feed) {
        const parsed = await this.parser.parseURL(feed.url);
        return (parsed.items || []).slice(0, 15).map(item => ({
            title: this._cleanTitle(item.title || ''),
            summary: this._cleanSummary(item.contentSnippet || item.content || item.description || ''),
            url: item.link || '',
            source: feed.name,
            pubDate: item.pubDate || item.isoDate || new Date().toISOString()
        }));
    }

    _cleanTitle(title) {
        // Remove source suffixes that Google News adds
        return title.replace(/\s*-\s*[A-Z][A-Za-z\s]+$/, '').trim();
    }

    _cleanSummary(text) {
        // Strip HTML tags, limit length
        return text.replace(/<[^>]*>/g, '').trim().slice(0, 500);
    }

    getFeedHealth() {
        const health = {};
        for (const [name, result] of this.feedResults) {
            health[name] = result;
        }
        return health;
    }
}

module.exports = RSSAdapter;
