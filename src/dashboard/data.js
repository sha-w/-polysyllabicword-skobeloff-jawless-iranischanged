// ============================================================
// SCALPEL Intelligence Dashboard — Data Module
// All intelligence from IIA-002-EPICFURY dossier
// ============================================================

const DASHBOARD_DATA = {

    // HVT (High-Value Targets)
    hvts: [
        {
            id: 1,
            name: "Ali Khamenei",
            role: "Supreme Leader of Iran",
            status: "Reported Dead",
            statusClass: "dead",
            confidence: "Moderate",
            confidenceClass: "moderate",
            sourceGrade: "B-3 / C-3",
            sources: "Trump (TruthSocial), Netanyahu, Israeli Ch12, Fox News (Sr. DoD official), CBS (multiple Israeli officials)",
            notes: "Compound described as 'charred ruin' via satellite imagery. No visual proof-of-life from Iran."
        },
        {
            id: 2,
            name: "Amir Nasirzadeh",
            role: "Defense Minister",
            status: "Reported Dead",
            statusClass: "dead",
            confidence: "Low-Moderate",
            confidenceClass: "low",
            sourceGrade: "B-3",
            sources: "Reuters (3 Iranian sources), Al Arabiya, Egypt Today",
            notes: "Multiple independent Iranian sources converging on same assessment."
        },
        {
            id: 3,
            name: "Mohammad Pakpour",
            role: "IRGC Commander",
            status: "Reported Dead",
            statusClass: "dead",
            confidence: "Low-Moderate",
            confidenceClass: "low",
            sourceGrade: "B-3",
            sources: "Reuters (3 Iranian sources), JPost, NDTV, Gulf News",
            notes: "Assumed IRGC command after predecessor Hossein Salami killed June 2025."
        },
        {
            id: 4,
            name: "Ali Shamkhani",
            role: "Defense Council Secretary",
            status: "Reported Dead",
            statusClass: "dead",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-3",
            sources: "Iran International, MEE, JPost",
            notes: "Senior advisor to Supreme Leader. Fewer independent source confirmations."
        },
        {
            id: 5,
            name: "Intelligence Chief",
            role: "Iranian Intelligence Chief (name unreported)",
            status: "Believed Dead",
            statusClass: "believed-dead",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-4",
            sources: "Understanding War, Narinjara, Gulf News",
            notes: "Name of target not yet publicly confirmed."
        },
        {
            id: 6,
            name: "Gholam Ali Rashid",
            role: "Head, Khatam al-Anbia Central HQ",
            status: "Reportedly Targeted",
            statusClass: "targeted",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-4",
            sources: "Iran International, MEE",
            notes: "Central HQ coordinates large-scale military/economic projects."
        },
        {
            id: 7,
            name: "Amir Ali Hajizadeh",
            role: "Head, IRGC Air Defense",
            status: "Reportedly Targeted",
            statusClass: "targeted",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-4",
            sources: "MEE, Iran International",
            notes: "Controls Iran's air defense and missile response capabilities."
        },
        {
            id: 8,
            name: "Esmail Qaani",
            role: "Head, IRGC Quds Force",
            status: "Reportedly Targeted",
            statusClass: "targeted",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-4",
            sources: "MEE",
            notes: "Commands Iranian extraterritorial operations and proxy networks."
        },
        {
            id: 9,
            name: "Fereydoun Abbasi",
            role: "Nuclear Engineer / IRGC Member",
            status: "Reported Dead",
            statusClass: "dead",
            confidence: "Low",
            confidenceClass: "low",
            sourceGrade: "C-4",
            sources: "MEE",
            notes: "Key figure in Iran's nuclear weaponization program."
        }
    ],

    // Order of Battle — Naval
    oobNaval: [
        {
            icon: "🛳️",
            name: "USS Gerald R. Ford CSG",
            type: "Nuclear Carrier Strike Group",
            stats: [
                { label: "Location", value: "Eastern Mediterranean (off Israel)" },
                { label: "Role", value: "Defensive shield / Air ops" },
                { label: "Arrived", value: "Feb 26-27, 2026" },
                { label: "Air Wing", value: "CVW-8" },
                { label: "Aircraft", value: "F/A-18E/F, EA-18G, E-2D" },
                { label: "Status", value: "✅ Operational" }
            ]
        },
        {
            icon: "🛳️",
            name: "USS Abraham Lincoln CSG",
            type: "Nuclear Carrier Strike Group",
            stats: [
                { label: "Location", value: "Arabian Sea" },
                { label: "Role", value: "Offensive strike / Power projection" },
                { label: "Rerouted from", value: "Asia-Pacific" },
                { label: "Key Asset", value: "VMFA-314 (F-35C)" },
                { label: "Ops", value: "Launching strike packages" },
                { label: "Status", value: "✅ Operational" }
            ]
        },
        {
            icon: "🚢",
            name: "Surface Combatants",
            type: "Arleigh Burke-class DDGs",
            stats: [
                { label: "Count", value: "8+ confirmed" },
                { label: "Weapon", value: "BGM-109 Tomahawk LACM" },
                { label: "Special", value: "Black RAM coating (new)" },
                { label: "Coverage", value: "Mediterranean + Arabian Sea" },
                { label: "Role", value: "Long-range precision strike" },
                { label: "Status", value: "✅ Active" }
            ]
        }
    ],

    // Order of Battle — Air
    oobAir: [
        {
            icon: "✈️",
            name: "F-35A Lightning II",
            type: "5th Gen Stealth Multirole",
            stats: [
                { label: "Quantity", value: "Part of 120+ total" },
                { label: "Mission", value: "Strike / SEAD" },
                { label: "Gen", value: "5th Generation" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "✈️",
            name: "F-22 Raptor",
            type: "5th Gen Air Superiority",
            stats: [
                { label: "Quantity", value: "Part of 120+ total" },
                { label: "Mission", value: "Air superiority / Escort" },
                { label: "Gen", value: "5th Generation" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "✈️",
            name: "F-15E Strike Eagle",
            type: "4th Gen Strike Fighter",
            stats: [
                { label: "Quantity", value: "Part of 120+ total" },
                { label: "Mission", value: "Precision strike" },
                { label: "Gen", value: "4th Generation" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "💣",
            name: "B-2 Spirit",
            type: "Stealth Strategic Bomber",
            stats: [
                { label: "Quantity", value: "Unknown (historically 3-7)" },
                { label: "Weapon", value: "GBU-57 MOP (30,000 lb)" },
                { label: "Mission", value: "Deep bunker busting" },
                { label: "Targets", value: "Subterranean nuclear/C2" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "🤖",
            name: "\"Lucas\" Attack Drones",
            type: "One-Way Attack UAS",
            stats: [
                { label: "Unit", value: "Task Force Scorpion" },
                { label: "Note", value: "FIRST combat deployment" },
                { label: "Type", value: "Kamikaze/loitering" },
                { label: "Status", value: "✅ Deployed" }
            ]
        }
    ],

    // Order of Battle — ISR/Support
    oobISR: [
        {
            icon: "📡",
            name: "E-3 Sentry (AWACS)",
            type: "Airborne Early Warning & Control",
            stats: [
                { label: "Commitment", value: "37% of total USAF fleet" },
                { label: "Mission", value: "Battlespace awareness" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "📡",
            name: "RC-135 Rivet Joint",
            type: "SIGINT Collection Platform",
            stats: [
                { label: "Commitment", value: "36% of total fleet" },
                { label: "Mission", value: "Signals intelligence" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "⛽",
            name: "KC-135 / KC-46 Tankers",
            type: "Aerial Refueling Fleet",
            stats: [
                { label: "Count", value: "123 aircraft" },
                { label: "Commitment", value: "40% of total fleet" },
                { label: "Mission", value: "Sustained air ops" },
                { label: "Status", value: "✅ Active" }
            ]
        },
        {
            icon: "☢️",
            name: "WC-135 Constant Phoenix",
            type: "Nuclear Detection Aircraft",
            stats: [
                { label: "Deployed to", value: "Europe" },
                { label: "Mission", value: "Post-strike radiation monitoring" },
                { label: "Significance", value: "Nuclear facility BDA" },
                { label: "Status", value: "✅ Deployed" }
            ]
        },
        {
            icon: "🦅",
            name: "EA-18G Growler",
            type: "Electronic Warfare",
            stats: [
                { label: "Unit", value: "CVW-8 (Ford)" },
                { label: "Mission", value: "SEAD / Electronic warfare" },
                { label: "Status", value: "✅ Active" }
            ]
        }
    ],

    // Retaliation targets
    retaliation: [
        { target: "Israeli military sites", country: "🇮🇱 Israel", type: "Ballistic/cruise", outcome: "1 killed, 121 injured (21 in Tel Aviv)", casualties: "1 KIA / 121 WIA", grade: "A-2", gradeClass: "grade-a" },
        { target: "US Navy 5th Fleet HQ", country: "🇧🇭 Bahrain", type: "Ballistic", outcome: "Intercepted; air-raid sirens activated; stray hit apartment block", casualties: "Unknown", grade: "B-2", gradeClass: "grade-b" },
        { target: "Al Udeid Air Base", country: "🇶🇦 Qatar", type: "Ballistic", outcome: "FP-132 radar destroyed (Iranian claim); intercepted", casualties: "None confirmed", grade: "C-3", gradeClass: "grade-c" },
        { target: "Ali al-Salem Air Base", country: "🇰🇼 Kuwait", type: "Drone/missile", outcome: "Stray drone hit Kuwait Intl Airport", casualties: "4 injured (airport)", grade: "B-3", gradeClass: "grade-b" },
        { target: "Al Dhafra Air Base", country: "🇦🇪 UAE", type: "Ballistic", outcome: "Multiple missiles intercepted; Dubai airports halted", casualties: "4 injured (Dubai airport)", grade: "B-2", gradeClass: "grade-b" },
        { target: "US base, Erbil", country: "🇮🇶 Iraq", type: "Ballistic", outcome: "Explosions reported near base", casualties: "None confirmed", grade: "B-3", gradeClass: "grade-b" },
        { target: "Muafak Salti Air Base", country: "🇯🇴 Jordan", type: "Ballistic", outcome: "Jordan downed 2 ballistic missiles", casualties: "None", grade: "B-2", gradeClass: "grade-b" },
        { target: "CENTCOM installations (all)", country: "Multiple", type: "Mixed", outcome: "CENTCOM: Zero casualties, minimal damage, operational", casualties: "0 U.S. KIA", grade: "A-1", gradeClass: "grade-a" }
    ],

    // Intelligence Gaps
    gaps: [
        { id: "GAP-001", desc: "Khamenei proof-of-death/life — no GEOINT confirmation", priority: "P0", priorityClass: "p0", status: "OPEN", statusClass: "open", collection: "GEOINT (satellite/drone), SIGINT (comms), HUMINT (insider)" },
        { id: "GAP-002", desc: "Governance succession — who controls what remains of the state?", priority: "P0", priorityClass: "p0", status: "OPEN", statusClass: "open", collection: "HUMINT (internal regime dynamics), OSINT (state media)" },
        { id: "GAP-003", desc: "Regular Army (Artesh) loyalty — active cooperation or opportunistic neutrality?", priority: "P0", priorityClass: "p0", status: "OPEN", statusClass: "open", collection: "HUMINT, SIGINT (military comms)" },
        { id: "GAP-004", desc: "True Promise 4 Waves 3/4 — missile types and capability", priority: "P1", priorityClass: "p1", status: "PARTIAL", statusClass: "partial", collection: "SIGINT, MASINT (missile telemetry)" },
        { id: "GAP-005", desc: "Strait of Hormuz — will Iran formally close it?", priority: "P1", priorityClass: "p1", status: "PARTIAL", statusClass: "partial", collection: "OSINT (maritime tracking), SIGINT (naval comms)" },
        { id: "GAP-006", desc: "Nuclear facility re-targeting in Epic Fury — which sites, what damage?", priority: "P1", priorityClass: "p1", status: "OPEN", statusClass: "open", collection: "GEOINT (satellite BDA), MASINT (radiation via WC-135)" },
        { id: "GAP-007", desc: "IRGC command continuity — who is alive and directing operations?", priority: "P0", priorityClass: "p0", status: "OPEN", statusClass: "open", collection: "SIGINT, HUMINT" },
        { id: "GAP-008", desc: "Coalition ground force posture — additional deployments staging?", priority: "P2", priorityClass: "p2", status: "PARTIAL", statusClass: "partial", collection: "OSINT (military movement tracking)" },
        { id: "GAP-009", desc: "Civilian casualty trajectory — Minab school strike verification", priority: "P1", priorityClass: "p1", status: "OPEN", statusClass: "open", collection: "OSINT (independent media), HUMINT" },
        { id: "GAP-010", desc: "Diplomatic endgame — UN Trusteeship model viability", priority: "P2", priorityClass: "p2", status: "OPEN", statusClass: "open", collection: "POLINT (diplomatic channel analysis)" }
    ],

    // Timeline events
    timeline: [
        { time: "JUN 2025", title: "Operation Midnight Hammer", desc: "B-2 Spirit bombers drop 14 GBU-57 MOPs on Fordow and Natanz. Tomahawk strikes on Isfahan. First combat use of Massive Ordnance Penetrator.", source: "Air & Space Forces, CBS, Al Jazeera", type: "critical" },
        { time: "LATE 2025", title: "Iranian Protest Crackdown Intensifies", desc: "Regime suppresses anti-government protests; 3,117 killed (Iran gov't figure) to 36,500+ (HROs). Domestic legitimacy collapses.", source: "Wikipedia, Human Rights Orgs", type: "major" },
        { time: "JAN 2026", title: "USS Abraham Lincoln Redirected", desc: "Lincoln CSG redirected from Asia-Pacific to Arabian Sea as tensions with Iran escalate. F-35C from Lincoln destroys Iranian drone with 'unclear intent' on Feb 3.", source: "Forbes, CSIS, Military Times", type: "major" },
        { time: "FEB 2026", title: "IAEA Reports Iran Blocking Inspectors", desc: "Iran refuses inspector access to nuclear facilities bombed in June 2025. Cannot verify enrichment suspension or uranium stockpile size. Satellite imagery shows active rebuilding.", source: "Washington Post, IAEA, Dawn", type: "major" },
        { time: "FEB 26-27", title: "USS Gerald R. Ford Arrives Off Israel", desc: "Ford CSG repositions from Caribbean/Mediterranean to Eastern Med, providing defensive shield. Nuclear-powered carrier within range of all regional flashpoints.", source: "Army Recognition, Yeni Safak, Military.com", type: "major" },
        { time: "FEB 28 — 01:15 EST", title: "⚡ OPERATION EPIC FURY / ROAR OF THE LION COMMENCES", desc: "Coalition forces initiate strikes at 09:15 Tehran time. Daytime launch — deliberate decapitation maneuver. Trump announces via TruthSocial. Israel declares national state of emergency. ~900 U.S. strikes + ~500 Israeli targets in first 12 hours.", source: "CENTCOM, PBS, CSIS, Times of Israel", type: "critical" },
        { time: "FEB 28 — HOURS LATER", title: "🚀 OPERATION TRUE PROMISE 4 — Iran Retaliates", desc: "Iran launches ballistic missiles and drones at Israel + U.S. bases in 8 countries. 1 Israeli killed, 121 injured. Zero U.S. casualties. CENTCOM reports minimal damage.", source: "Guardian, CBS, PBS, Iran International", type: "critical" },
        { time: "FEB 28", title: "Khamenei Declared Dead (Unconfirmed)", desc: "Trump: 'one of the most evil people in History.' Netanyahu: 'many signs he is no longer alive.' Israeli officials claim body recovered. Iranian FM denies but provides zero visual proof.", source: "Guardian, Time, CBS, Fox News, MEE", type: "critical" },
        { time: "FEB 28", title: "Strait of Hormuz Disrupted", desc: "Unverified radio transmission from Iranian vessel declares Strait closed. Shipping companies suspend/reroute. No formal government-level closure declaration. 20-25% of global crude transit at risk.", source: "Energy Connects, Argus Media, Lloyd's List", type: "major" },
        { time: "FEB 28", title: "Minab School Strike Reported", desc: "Strike on girls' school in Minab, Hormozgan province. At least 85 killed, 63+ injured. Iran labels it 'crime against humanity.' Verification pending.", source: "Guardian, Iran UN Ambassador", type: "critical" },
        { time: "MAR 1, 2026", title: "True Promise 4 — Waves 3 & 4", desc: "Iran launches additional waves using reportedly 'more advanced missiles.' Campaign declared to continue until 'absolute defeat of enemy.'", source: "IRNA, Bernama", type: "major" }
    ],

    // OSINT Sources & Deep Links
    sources: [
        {
            name: "SignalCockpit",
            type: "dashboard",
            category: "dashboard",
            desc: "Real-time monitoring of Iran escalation signals across aviation, maritime, OSINT, and markets. Multi-signal aggregation dashboard.",
            url: "https://signalcockpit.com/",
            meta: "Independent OSINT Platform"
        },
        {
            name: "IranMonitor.org",
            type: "dashboard",
            category: "dashboard",
            desc: "Open Source Intelligence dashboard tracking Iran in real-time: news sentiment, X/Twitter feeds, flight radar, prediction markets, and internet connectivity.",
            url: "https://www.iranmonitor.org/",
            meta: "Data Sources: NewsAPI, X/Twitter, Polymarket, AirNav Radar, MarineTraffic, IODA, OONI"
        },
        {
            name: "CNN — Congress War Powers Vote",
            type: "news",
            category: "news",
            desc: "Congress to vote on Trump's war powers in aftermath of Iran strikes. Democrats + 3 Republicans (Massie, Paul, Davidson) demand formal authorization. 'Illegal war' — Rep. Khanna. House/Senate votes expected midweek. Article II vs. War Powers Act showdown.",
            url: "https://www.cnn.com/2026/02/28/politics/iran-strikes-congress-war-powers-trump",
            meta: "CNN Politics — Sarah Ferris — Feb 28, 2026"
        },
        {
            name: "Sal Mercogliano — War Risk Insurance",
            type: "analyst",
            category: "analyst",
            desc: "Ships holding outside Strait of Hormuz due to WAR RISK INSURANCE — not Iranian military threats. Shipping companies can't get coverage. 20% of global crude at stake. Insurance markets, not navies, are the real bottleneck.",
            url: "https://x.com/mercoglianos/status/2027895397730193897",
            meta: "@mercoglianos — Maritime Analyst — Feb 28, 2026"
        },
        {
            name: "Sal Mercogliano — Hormuz Update & Sealift",
            type: "analyst",
            category: "analyst",
            desc: "Full video update on Strait of Hormuz. Covers US/UK navigation warnings, consumer price impacts, and movement of US Military Sealift Command & Afloat Prepositioning assets into theater.",
            url: "https://x.com/mercoglianos/status/2027822154989863022",
            meta: "@mercoglianos — Maritime Analyst — Feb 28, 2026"
        },
        {
            name: "CENTCOM — Task Force Scorpion Strike",
            type: "official",
            category: "official",
            desc: "HISTORIC FIRST: Task Force Scorpion deploys one-way attack drones (modeled after Shaheds) in combat for the first time during Operation Epic Fury. 'American-made retribution.'",
            url: "https://x.com/centcom/status/2027828397087334407",
            meta: "@CENTCOM — U.S. Central Command — Feb 28, 2026 1:28 PM"
        },
        {
            name: "Iranian-American Celebrations — Los Angeles",
            type: "social",
            category: "social",
            desc: "Iranian-Americans marching through Los Angeles in celebration, carrying massive Iranian flag alongside US and Israeli flags. Widespread diaspora support for regime change.",
            url: "https://x.com/i/status/2027870539931652304",
            meta: "@Elex_Michaelson — Fox 11 LA — Feb 28, 2026 4:16 PM"
        },
        {
            name: "Ahmadinejad Claims Mossad Infiltration",
            type: "social",
            category: "social",
            desc: "Former President Ahmadinejad claims Iran's Secret Service unit meant to target Mossad was actually LED by a Mossad operative, plus 20+ other agents embedded. Extraordinary counterintelligence failure if true.",
            url: "https://x.com/i/status/2027891473715266040",
            meta: "@Osint613 — Open Source Intel — Feb 28, 2026 5:39 PM"
        }
    ]
};
