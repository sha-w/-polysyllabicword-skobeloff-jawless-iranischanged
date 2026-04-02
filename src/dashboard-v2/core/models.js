// ============================================================
// CORE DOMAIN — Models (v2.0)
// The heart of the hexagon. Zero dependencies on adapters.
// Enhanced: time-decay, source credibility, fuzzy dedup
// ============================================================

/**
 * Intelligence Item — the atomic unit of intel
 * @typedef {Object} IntelItem
 * @property {string} id - Unique hash of source+title
 * @property {string} title - Headline
 * @property {string} summary - Brief description
 * @property {string} url - Source URL
 * @property {string} source - Source name (Reuters, BBC, etc.)
 * @property {string} sourceAdapter - Which adapter produced it
 * @property {string} category - OSINT, SIGINT, HUMINT, GEOINT, NEWS
 * @property {string} threatLevel - CRITICAL, HIGH, MODERATE, LOW, INFO
 * @property {number} relevanceScore - 0-100
 * @property {string} pubDate - ISO timestamp
 * @property {string} fetchedAt - ISO timestamp of when we fetched it
 * @property {string[]} keywords - Matched keywords
 * @property {boolean} isBreaking - Flagged as breaking news
 */

const crypto = require('crypto');

// Keywords that drive relevance scoring
const RELEVANCE_KEYWORDS = {
    critical: [
        'iran strike', 'hormuz closed', 'nuclear', 'khamenei dead',
        'khamenei killed', 'war declared', 'true promise', 'operation epic fury',
        'roar of the lion', 'ballistic missile launch', 'carrier strike group',
        'strait of hormuz blocked', 'oil embargo', 'retaliation'
    ],
    high: [
        'iran', 'irgc', 'hormuz', 'persian gulf', 'centcom', 'tehran',
        'hezbollah', 'houthi', 'israel strike', 'f-35', 'b-2',
        'khamenei', 'raisi', 'iranian navy', 'quds force', 'proxy',
        'missile defense', 'patriot', 'thaad', 'iron dome',
        'crude oil price', 'tanker seized', 'drone strike'
    ],
    moderate: [
        'middle east', 'gulf', 'saudi', 'uae', 'oman', 'bahrain',
        'qatar', 'iraq', 'syria', 'yemen', 'red sea', 'suez',
        'opec', 'brent crude', 'oil price', 'sanctions',
        'military', 'pentagon', 'defense', 'nato', 'coalition'
    ],
    low: [
        'diplomacy', 'negotiations', 'un security council', 'iaea',
        'humanitarian', 'refugee', 'ceasefire', 'peace talks'
    ]
};

// Source credibility weighting — higher = more impactful scoring
const SOURCE_CREDIBILITY = {
    'CENTCOM News': 1.5,
    'Reuters World': 1.5,
    'BBC Middle East': 1.4,
    'NYT Middle East': 1.4,
    'Al Jazeera': 1.3,
    'Iran International': 1.3,
    'Defense News': 1.3,
    'Defense One': 1.3,
    'The War Zone': 1.2,
    'CSIS Analysis': 1.3,
    'Google News Iran': 1.0,
    'Google News Hormuz': 1.0,
    'SCALPEL Static': 0.8,
    'SCALPEL SIGINT': 0.8
};

// Category classification keywords
const CATEGORY_KEYWORDS = {
    SIGINT: ['intercept', 'signal', 'radar', 'emission', 'frequency', 'comms', 'electronic warfare'],
    HUMINT: ['source says', 'according to officials', 'insider', 'defector', 'informant'],
    GEOINT: ['satellite', 'imagery', 'coordinates', 'map', 'terrain', 'overhead'],
    OSINT: ['social media', 'osint', 'open source', 'telegram', 'twitter'],
    NEWS: ['reuters', 'bbc', 'associated press', 'al jazeera', 'breaking']
};

function generateId(source, title) {
    return crypto.createHash('md5').update(`${source}:${title}`).digest('hex').slice(0, 12);
}

function scoreRelevance(title, summary, sourceName, pubDate) {
    const text = `${title} ${summary}`.toLowerCase();
    let score = 0;
    const matched = [];

    for (const kw of RELEVANCE_KEYWORDS.critical) {
        if (text.includes(kw)) { score += 25; matched.push(kw); }
    }
    for (const kw of RELEVANCE_KEYWORDS.high) {
        if (text.includes(kw)) { score += 10; matched.push(kw); }
    }
    for (const kw of RELEVANCE_KEYWORDS.moderate) {
        if (text.includes(kw)) { score += 4; matched.push(kw); }
    }
    for (const kw of RELEVANCE_KEYWORDS.low) {
        if (text.includes(kw)) { score += 1; matched.push(kw); }
    }

    // Source credibility multiplier
    const credibility = SOURCE_CREDIBILITY[sourceName] || 1.0;
    score = Math.round(score * credibility);

    // Time decay: penalize old articles
    if (pubDate) {
        const ageHours = (Date.now() - new Date(pubDate).getTime()) / (1000 * 60 * 60);
        if (ageHours > 48) {
            score = Math.max(0, score - Math.round((ageHours - 48) * 5));
        } else if (ageHours > 12) {
            score = Math.max(0, score - Math.round((ageHours - 12) * 2));
        }
    }

    return { score: Math.min(score, 100), keywords: [...new Set(matched)] };
}

/**
 * Fuzzy title similarity — Levenshtein-based dedup helper
 * Returns similarity ratio 0-1 (1 = identical)
 */
function titleSimilarity(a, b) {
    a = a.toLowerCase().trim();
    b = b.toLowerCase().trim();
    if (a === b) return 1;
    if (a.length === 0 || b.length === 0) return 0;

    // Quick length check — if lengths differ by >50%, can't be similar enough
    if (Math.abs(a.length - b.length) / Math.max(a.length, b.length) > 0.5) return 0;

    // Simplified Levenshtein for performance
    const maxLen = Math.max(a.length, b.length);
    if (maxLen > 200) {
        // For long strings, do word-level comparison
        const wordsA = new Set(a.split(/\s+/));
        const wordsB = new Set(b.split(/\s+/));
        const intersection = new Set([...wordsA].filter(w => wordsB.has(w)));
        return intersection.size / Math.max(wordsA.size, wordsB.size);
    }

    // Character-level Levenshtein
    const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
    for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return 1 - (matrix[a.length][b.length] / maxLen);
}

function classifyCategory(title, summary, sourceName) {
    const text = `${title} ${summary} ${sourceName}`.toLowerCase();
    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        for (const kw of keywords) {
            if (text.includes(kw)) return cat;
        }
    }
    return 'NEWS';
}

function assessThreatLevel(relevanceScore) {
    if (relevanceScore >= 80) return 'CRITICAL';
    if (relevanceScore >= 50) return 'HIGH';
    if (relevanceScore >= 25) return 'MODERATE';
    if (relevanceScore >= 10) return 'LOW';
    return 'INFO';
}

function isBreakingNews(title, pubDate) {
    const text = title.toLowerCase();
    const ageMs = Date.now() - new Date(pubDate).getTime();
    const ageHours = ageMs / (1000 * 60 * 60);
    const breakingTerms = ['breaking', 'just in', 'alert', 'urgent', 'flash'];
    return breakingTerms.some(t => text.includes(t)) || (ageHours < 1);
}

function createIntelItem(raw) {
    const { score, keywords } = scoreRelevance(raw.title || '', raw.summary || '', raw.source || '', raw.pubDate);
    const category = classifyCategory(raw.title || '', raw.summary || '', raw.source || '');
    const threatLevel = assessThreatLevel(score);
    const breaking = isBreakingNews(raw.title || '', raw.pubDate || new Date().toISOString());

    return {
        id: generateId(raw.source || 'unknown', raw.title || ''),
        title: raw.title || 'Untitled',
        summary: raw.summary || '',
        url: raw.url || '',
        source: raw.source || 'Unknown',
        sourceAdapter: raw.sourceAdapter || 'unknown',
        category,
        threatLevel,
        relevanceScore: score,
        pubDate: raw.pubDate || new Date().toISOString(),
        fetchedAt: new Date().toISOString(),
        keywords,
        isBreaking: breaking
    };
}

module.exports = {
    RELEVANCE_KEYWORDS,
    CATEGORY_KEYWORDS,
    SOURCE_CREDIBILITY,
    generateId,
    scoreRelevance,
    classifyCategory,
    assessThreatLevel,
    isBreakingNews,
    createIntelItem,
    titleSimilarity
};
