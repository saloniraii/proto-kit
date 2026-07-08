#!/usr/bin/env node
//
// refresh-teams.js
//
// Builds teams-data.js by combining two sources:
//   1. orgchart/data/kholmes_subtree.json  → who belongs to each team
//      (team = subtree under an anchor federationId — the design leader)
//   2. GUS (org62)                          → country + city + timezone per person
//      (matched by name; GUS is the source of truth for geo/location)
//
// Usage:  node refresh-teams.js
// Prereq: sf org login web --instance-url https://org62.my.salesforce.com --alias gus
//

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Anchors: one or more federationId per cloud ─────────────────────────────
// Each cloud's roster = everyone in the subtree(s) below these anchors.
// To tweak: run `./orgchart/orgchart.py reports <fid>` to see a manager's team.
// Mark `verified: true` once you've confirmed the roster matches reality.

const CLOUD_ANCHORS = {
    'field-service': {
        anchors: ['arapp@salesforce.com'],                 // Adrian Rapp
        verified: true,
    },
    'sales': {
        anchors: ['mlenz@salesforce.com'],                 // Mike Lenz — VP UX, Sales Cloud
        verified: false,
    },
    'service': {
        anchors: ['nsheppard@salesforce.com'],             // Nasahn Sheppard — VP UX, Service Cloud
        verified: false,
    },
    'marketing': {
        // Saloni Borar heads both Commerce and Marketing. These 3 directors
        // own Marketing; the rest of her org is Commerce.
        anchors: [
            'spitkin@salesforce.com',                      // Scott Pitkin
            'achouksey@salesforce.com',                    // Abhishek Chouksey
            'mrabinowitz@salesforce.com',                  // Marc Rabinowitz
        ],
        verified: true,
    },
    'commerce': {
        anchors: ['sborar@salesforce.com'],                // Saloni Borar
        // …minus the Marketing subtrees above
        exclude: [
            'spitkin@salesforce.com',
            'achouksey@salesforce.com',
            'mrabinowitz@salesforce.com',
        ],
        verified: true,
    },
    'industries': {
        anchors: [
            'malhar.gupta@salesforce.com',                 // Malhar Gupta — VP Industries UX
            'kmcarthur@salesforce.com',                    // Kelly McArthur — Sr Director, UX
            'aadinarayan@salesforce.com',                  // Anandkumar Adinarayan — Sr Director, UI/UX
        ],
        verified: true,
    },
    'platform': {
        // Randy Sieffert — VP, Product Design, Platform.
        // His boss Jason Day (SVP UI/UX) also owns Data, Tableau (Edouard Picot),
        // Research, and several cross-cutting teams — too broad for "Platform".
        anchors: ['rsieffert@salesforce.com'],
        verified: true,
    },
    'data': {
        anchors: ['dteska@salesforce.com'],                // Danielle Teska — VP, Data/Integration/Automation
        verified: false,
    },
    'tableau': {
        anchors: ['epicot@salesforce.com'],                // Edouard Picot — VP, Product Design & UX (Tableau)
        verified: true,
    },
    'slack': {
        anchors: ['miguel.fernandez@salesforce.com'],      // Miguel Fernandez — VP, Product Design (Slack)
        verified: true,
    },
};

// Exclude people by title — we want designers/researchers, not EAs or PMs who
// happen to sit inside a design VP's org.
const EXCLUDE_TITLE_PATTERNS = [
    /executive assist/i,
    /chief of staff/i,
    /program manager/i,
    /product manager(?! ,? ux)/i,
    /engineering(?! design)/i,
    /software engineering/i,
];

// Include by title — if set, members must match at least one (otherwise all
// non-excluded people in the subtree are kept). Good default for design orgs.
const INCLUDE_TITLE_PATTERNS = [
    /ux/i, /user interface/i, /user experience/i,
    /design/i, /research/i, /content/i,
];

// Include the anchor (manager) themselves in the roster?
const INCLUDE_ANCHOR = true;

const ORG_DATA_PATH = path.join(__dirname, 'orgchart', 'data', 'kholmes_subtree.json');
const OUTPUT_FILE = path.join(__dirname, 'teams-data.js');
const SF_ORG = 'gus';

// ── Country name → ISO 2-letter code ────────────────────────────────────────
const COUNTRY_CODES = {
    'United States of America': 'US', 'United States': 'US', 'USA': 'US',
    'Israel': 'IL', 'India': 'IN', 'United Kingdom': 'GB', 'Australia': 'AU',
    'Germany': 'DE', 'France': 'FR', 'Canada': 'CA', 'Japan': 'JP',
    'Brazil': 'BR', 'Ireland': 'IE', 'Netherlands': 'NL', 'Singapore': 'SG',
    'Spain': 'ES', 'Italy': 'IT', 'Poland': 'PL', 'Argentina': 'AR',
    'Mexico': 'MX', 'Sweden': 'SE', 'Norway': 'NO', 'Denmark': 'DK',
    'Finland': 'FI', 'New Zealand': 'NZ', 'South Korea': 'KR', 'China': 'CN',
    'Portugal': 'PT', 'Belgium': 'BE', 'Czech Republic': 'CZ', 'Austria': 'AT',
    'Switzerland': 'CH', 'Romania': 'RO', 'Bulgaria': 'BG', 'Colombia': 'CO',
    'Costa Rica': 'CR', 'Philippines': 'PH',
};

// City → IANA timezone (best-effort for the cities we see most).
// Fallback: country-capital timezone.
const CITY_TZ = {
    'San Francisco': 'America/Los_Angeles',
    'Seattle':       'America/Los_Angeles',
    'Los Angeles':   'America/Los_Angeles',
    'San Diego':     'America/Los_Angeles',
    'Portland':      'America/Los_Angeles',
    'New York':      'America/New_York',
    'Boston':        'America/New_York',
    'Indianapolis':  'America/Indiana/Indianapolis',
    'Atlanta':       'America/New_York',
    'Chicago':       'America/Chicago',
    'Austin':        'America/Chicago',
    'Dallas':        'America/Chicago',
    'Denver':        'America/Denver',
    'Tel Aviv':      'Asia/Jerusalem',
    'Jerusalem':     'Asia/Jerusalem',
    'Hyderabad':     'Asia/Kolkata',
    'Bengaluru':     'Asia/Kolkata',
    'Bangalore':     'Asia/Kolkata',
    'Mumbai':        'Asia/Kolkata',
    'New Delhi':     'Asia/Kolkata',
    'Pune':          'Asia/Kolkata',
    'London':        'Europe/London',
    'Edinburgh':     'Europe/London',
    'Dublin':        'Europe/Dublin',
    'Paris':         'Europe/Paris',
    'Berlin':        'Europe/Berlin',
    'Munich':        'Europe/Berlin',
    'Madrid':        'Europe/Madrid',
    'Amsterdam':     'Europe/Amsterdam',
    'Sydney':        'Australia/Sydney',
    'Melbourne':     'Australia/Melbourne',
    'Tokyo':         'Asia/Tokyo',
    'Singapore':     'Asia/Singapore',
    'Toronto':       'America/Toronto',
    'Vancouver':     'America/Vancouver',
    'Montreal':      'America/Toronto',
    'Sao Paulo':     'America/Sao_Paulo',
    'São Paulo':     'America/Sao_Paulo',
};
const COUNTRY_TZ_FALLBACK = {
    US: 'America/New_York',  IL: 'Asia/Jerusalem', IN: 'Asia/Kolkata',
    GB: 'Europe/London',     IE: 'Europe/Dublin',  DE: 'Europe/Berlin',
    FR: 'Europe/Paris',      CA: 'America/Toronto', AU: 'Australia/Sydney',
    JP: 'Asia/Tokyo',        SG: 'Asia/Singapore', BR: 'America/Sao_Paulo',
    ES: 'Europe/Madrid',     NL: 'Europe/Amsterdam',
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function countryCode(fullName) {
    if (!fullName) return null;
    return COUNTRY_CODES[fullName] || fullName.substring(0, 2).toUpperCase();
}

function timezoneFor(city, country) {
    if (city && CITY_TZ[city]) return CITY_TZ[city];
    if (country && COUNTRY_TZ_FALLBACK[country]) return COUNTRY_TZ_FALLBACK[country];
    return null;
}

function classifyRole(node) {
    // Direct reports > 0 = manager. Cleanly matches reporting structure.
    return (node.directReports && node.directReports.length > 0) ? 'manager' : 'ic';
}

function normalizeName(name) {
    if (!name) return '';
    // Strip pronouns: "Rohit Sinha (he/him/his)" → "Rohit Sinha"
    return name.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase();
}

function titleCase(name) {
    if (!name) return name;
    if (name !== name.toUpperCase() && name !== name.toLowerCase()) return name;
    return name.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

// ── Walk the orgchart subtree ────────────────────────────────────────────────

function findNode(node, fid) {
    if (node.federationId === fid) return node;
    for (const c of node.directReports || []) {
        const hit = findNode(c, fid);
        if (hit) return hit;
    }
    return null;
}

function collectSubtree(node, includeRoot = true) {
    const out = [];
    (function walk(n, isRoot) {
        if (!isRoot || includeRoot) out.push(n);
        for (const c of n.directReports || []) walk(c, false);
    })(node, true);
    return out;
}

function shouldKeep(person) {
    const t = person.title || '';
    if (EXCLUDE_TITLE_PATTERNS.some(rx => rx.test(t))) return false;
    if (INCLUDE_TITLE_PATTERNS.length === 0) return true;
    return INCLUDE_TITLE_PATTERNS.some(rx => rx.test(t));
}

// ── GUS geo query (by name) ──────────────────────────────────────────────────

function escapeSoql(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function fetchGeoForNames(names) {
    // Build all name variants we might see in GUS: exact, UPPERCASE, lowercase.
    // GUS stores some records in all caps (e.g., "AMEYA NABAR") so we need to
    // query for both and match back case-insensitively.
    const variants = new Set();
    for (const n of names) {
        variants.add(n);
        variants.add(n.toUpperCase());
        variants.add(n.toLowerCase());
    }

    const chunks = [];
    const allVariants = [...variants];
    for (let i = 0; i < allVariants.length; i += 80) chunks.push(allVariants.slice(i, i + 80));

    // Map lowercased-normalized-name → record
    const byNorm = new Map();
    for (const chunk of chunks) {
        const list = chunk.map(n => `'${escapeSoql(n)}'`).join(',');
        const soql =
            'SELECT headcount_name__r.Name, headcount_name__r.Country, ' +
            'headcount_name__r.City, headcount_name__r.Title ' +
            'FROM Headcount__c ' +
            `WHERE Status__c = 'Filled' AND headcount_name__r.Name IN (${list})`;

        const cmd = `sf data query --query "${soql.replace(/"/g, '\\"')}" --target-org ${SF_ORG} --json`;
        let records = [];
        try {
            const raw = execSync(cmd, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] });
            const data = JSON.parse(raw);
            records = data.result?.records || [];
        } catch (err) {
            const msg = err.stdout || err.message;
            console.error(`  GUS query error: ${String(msg).slice(0, 200)}`);
            continue;
        }
        for (const r of records) {
            const u = r.Headcount_Name__r || {};
            if (!u.Name) continue;
            const key = normalizeName(u.Name);
            if (!byNorm.has(key)) {
                byNorm.set(key, {
                    country: u.Country || null,
                    city: u.City || null,
                    gusTitle: u.Title || null,
                });
            }
        }
    }

    // Re-key by the original orgchart name (using normalized match)
    const byName = new Map();
    for (const n of names) {
        const g = byNorm.get(normalizeName(n));
        if (g) byName.set(n, g);
    }
    return byName;
}

// ── Main ─────────────────────────────────────────────────────────────────────

console.log('Loading orgchart data...');
const orgRoot = JSON.parse(fs.readFileSync(ORG_DATA_PATH, 'utf-8'));

// 1. Build rosters from orgchart subtrees
console.log('\nBuilding rosters from orgchart anchors:');
const rosters = {}; // cloud → [{name,title,role}]
const allNames = new Set();

for (const [cloud, { anchors, exclude = [], verified }] of Object.entries(CLOUD_ANCHORS)) {
    // Collect all fids to exclude (anchor + entire subtree of each exclude entry).
    const excludedFids = new Set();
    for (const fid of exclude) {
        const node = findNode(orgRoot, fid);
        if (!node) { console.error(`  ⚠ ${cloud}: exclude anchor ${fid} not found`); continue; }
        for (const p of collectSubtree(node, true)) excludedFids.add(p.federationId);
    }

    const members = new Map(); // name → node (dedupe across anchors)
    for (const fid of anchors) {
        const node = findNode(orgRoot, fid);
        if (!node) { console.error(`  ⚠ ${cloud}: anchor ${fid} not found`); continue; }
        const subtree = collectSubtree(node, INCLUDE_ANCHOR);
        for (const p of subtree) {
            if (excludedFids.has(p.federationId)) continue;
            if (!shouldKeep(p)) continue;
            const name = titleCase(`${p.firstName || ''} ${p.lastName || ''}`.trim());
            if (!members.has(name)) members.set(name, p);
        }
    }
    rosters[cloud] = [...members.values()].map(p => ({
        name: titleCase(`${p.firstName || ''} ${p.lastName || ''}`.trim()),
        email: p.federationId || null,
        title: p.title || null,
        role: classifyRole(p),
    }));
    for (const m of rosters[cloud]) allNames.add(m.name);
    const tag = verified ? '✓' : '⋯';
    const excludeNote = exclude.length ? ` minus ${exclude.length} subtree(s)` : '';
    console.log(`  ${tag} ${cloud}: ${rosters[cloud].length} people (anchors: ${anchors.join(', ')}${excludeNote})`);
}

// 2. Enrich with GUS geo (one bulk query by name)
console.log(`\nFetching geo from GUS for ${allNames.size} unique names...`);
const geo = fetchGeoForNames([...allNames]);
console.log(`  Matched ${geo.size}/${allNames.size} names in GUS`);

// 3. Merge
const teams = {};
const missingGeo = {};
for (const [cloud, members] of Object.entries(rosters)) {
    // Preserve existing photo and slackId assignments across runs; they're
    // populated by separate scripts (populate-avatars.js, populate-slack-ids.js)
    // and shouldn't be clobbered when the roster is rebuilt. teams-data.js is
    // a browser-global assignment (`var TEAMS_DATA = {...}`), so we parse it
    // out with a regex rather than `require()` it as a CommonJS module.
    const existingPhotos = new Map();
    const existingSlackIds = new Map();
    try {
        if (fs.existsSync(OUTPUT_FILE)) {
            const prevSrc = fs.readFileSync(OUTPUT_FILE, 'utf-8');
            const match = prevSrc.match(/var\s+TEAMS_DATA\s*=\s*(\{[\s\S]*\});/);
            if (match) {
                const prevTeams = JSON.parse(match[1]);
                for (const list of Object.values(prevTeams)) {
                    for (const p of list) {
                        if (p.photo) existingPhotos.set(p.name, p.photo);
                        if (p.slackId) existingSlackIds.set(p.email || p.name, p.slackId);
                    }
                }
            }
        }
    } catch (e) { console.warn('  ⚠ Could not read previous teams-data.js:', e.message); }

    teams[cloud] = members
        .map(m => {
            const g = geo.get(m.name) || {};
            const country = countryCode(g.country);
            return {
                name: m.name,
                email: m.email,
                slackId: existingSlackIds.get(m.email) || existingSlackIds.get(m.name) || null,
                country,
                city: g.city || null,
                timezone: timezoneFor(g.city, country),
                title: m.title,          // from orgchart (source of truth for role)
                gusTitle: g.gusTitle || null,
                role: m.role,
                photo: existingPhotos.get(m.name) || null,
            };
        })
        .sort((a, b) => {
            // managers first, then IC, alphabetical within each
            if (a.role !== b.role) return a.role === 'manager' ? -1 : 1;
            return a.name.localeCompare(b.name);
        });
    const missing = teams[cloud].filter(m => !m.country).map(m => m.name);
    if (missing.length) missingGeo[cloud] = missing;
}

// 4. Write
const js =
    '// Auto-generated by refresh-teams.js — do not edit manually\n' +
    `// Last updated: ${new Date().toISOString()}\n` +
    '// Source: orgchart/data/kholmes_subtree.json (rosters) + GUS (geo/tz)\n' +
    'var TEAMS_DATA = ' + JSON.stringify(teams, null, 2) + ';\n';
fs.writeFileSync(OUTPUT_FILE, js);

console.log(`\nWrote ${OUTPUT_FILE}`);
for (const [cloud, members] of Object.entries(teams)) {
    const mgrs = members.filter(m => m.role === 'manager').length;
    const ics = members.length - mgrs;
    console.log(`  ${cloud.padEnd(15)} ${members.length} total  (${mgrs} mgr, ${ics} ic)`);
}
if (Object.keys(missingGeo).length) {
    console.log('\n⚠ Missing GUS geo data for:');
    for (const [cloud, names] of Object.entries(missingGeo)) {
        console.log(`  ${cloud}: ${names.join(', ')}`);
    }
}
console.log('\nDone.');
