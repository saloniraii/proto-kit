/**
 * Warroom fixtures: the people plotted on the Overview bubble map, the
 * live signal feed beside it, the per-person spotlight bodies, and the
 * visitors currently on the site.
 *
 * Ported from the browser-hub v5 prototype's Warroom card, with three
 * deliberate differences:
 *
 *   1. The map plots records, not companies. A lead, a contact, and a
 *      person account are the things an outbound agent actually works,
 *      so those are the things on the map.
 *   2. Records roll up to a metro. One bubble per metro sized by how
 *      many records sit inside it, rather than one dot per record
 *      nudged off its true position to escape its neighbours.
 *   3. The prototype showed one shared spotlight for every account.
 *      Here each record resolves to one of several distinct situations,
 *      and the conversation is addressed to the selected person rather
 *      than to a name borrowed from the fixture.
 *
 * Nothing here ticks. Timestamps are frozen strings and the "live" feel
 * comes entirely from the pulse animation on the map.
 */

// ---------------------------------------------------------------------------
// Metros
// ---------------------------------------------------------------------------

/**
 * Bubbles are placed per metro, so a record carries a `metro` key rather
 * than its own coordinates. Plotting each record at its true position
 * would stack fourteen dots inside the two pixels the Bay Area occupies
 * at country scale.
 *
 * `volume` is how many conversations the agent has running in the metro,
 * and it is what the bubble is sized and labelled by. The records below
 * are a readable sample of that volume, not the whole of it: a fleet
 * working fifteen thousand conversations is the point of the view, and
 * fifteen thousand cards is not something anyone can zoom into. Any
 * surface that shows both has to say which it is showing.
 */
export const WARROOM_METROS = [
    // The Bay Area labels above so its label does not run alongside the
    // one Los Angeles is also pushed above, just down the coast.
    { id: 'bay', label: 'SF Bay Area', lng: -122.31, lat: 37.68, labelAbove: true, volume: 3180 },
    { id: 'nyc', label: 'New York', lng: -73.98, lat: 40.75, volume: 2740 },
    { id: 'sea', label: 'Seattle', lng: -122.33, lat: 47.61, volume: 1460 },
    // Los Angeles labels above too. San Diego sits close enough below it
    // that a label under the bubble lands across San Diego's.
    { id: 'la', label: 'Los Angeles', lng: -118.24, lat: 34.05, labelAbove: true, volume: 1320 },
    { id: 'chi', label: 'Chicago', lng: -87.65, lat: 41.88, volume: 1180 },
    { id: 'atx', label: 'Austin', lng: -97.74, lat: 30.27, volume: 960 },
    // Boston labels above its bubble, otherwise the text lands across
    // the much larger New York bubble sitting just below it.
    { id: 'bos', label: 'Boston', lng: -71.06, lat: 42.36, labelAbove: true, volume: 890 },
    { id: 'den', label: 'Denver', lng: -104.99, lat: 39.74, volume: 720 },
    { id: 'atl', label: 'Atlanta', lng: -84.39, lat: 33.75, volume: 680 },
    { id: 'dfw', label: 'Dallas', lng: -96.8, lat: 32.78, volume: 640 },
    { id: 'sd', label: 'San Diego', lng: -117.16, lat: 32.72, volume: 410 },
    { id: 'mia', label: 'Miami', lng: -80.19, lat: 25.76, volume: 380 },
    { id: 'slc', label: 'Salt Lake City', lng: -111.89, lat: 40.76, volume: 260 },
    { id: 'phx', label: 'Phoenix', lng: -112.07, lat: 33.45, volume: 240 },
    { id: 'msp', label: 'Minneapolis', lng: -93.27, lat: 44.98, volume: 190 }
];

/** Metro id to conversation volume, for surfaces that only hold an id. */
export const METRO_VOLUMES = WARROOM_METROS.reduce((map, metro) => {
    map[metro.id] = metro.volume;
    return map;
}, {});

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

export const RECORD_TYPE_LABELS = {
    lead: 'Lead',
    contact: 'Contact',
    person: 'Person Account'
};

/**
 * Two independent signals, because they answer different questions.
 *
 * `tone` is how warm the record is, and drives the bubble color:
 *   hot     deal in flight
 *   active  cadence firing
 *   warm    early cadence
 *   cold    not enrolled
 *
 * `live` is whether a message is going back and forth right now, and is
 * the only thing that makes a bubble pulse. A cadence can be firing
 * without anyone talking, so most active records sit static. Only
 * enrolled records can be live, so this is always a subset of hot and
 * active.
 *
 * `channel` is where the current thread is running, and drives the card
 * header and body layout once the map is zoomed in far enough to show
 * conversations. Live records skew to chat and phone, because those are
 * the channels a person is actually sitting in.
 *
 * Person accounts are individuals with no employer behind them, so they
 * carry a `title` and no `org`.
 */
const AUTHORED_RECORDS = [
    // SF Bay Area, the hero region.
    { id: 'r1', name: 'Michelle Jones', type: 'contact', org: 'Workday', title: 'VP Operations', metro: 'bay', tone: 'hot', live: true, channel: 'chat', value: '$3.1M' },
    { id: 'r2', name: 'Daniel Okoye', type: 'lead', org: 'Ramp', title: 'Director of Finance Systems', metro: 'bay', tone: 'active', channel: 'email', value: '$980K' },
    { id: 'r3', name: 'Priya Raman', type: 'contact', org: 'Brex', title: 'VP Finance', metro: 'bay', tone: 'active', live: true, channel: 'phone', value: '$1.4M' },
    { id: 'r4', name: 'Alex Moreau', type: 'lead', org: 'Notion', title: 'Controller', metro: 'bay', tone: 'warm', channel: 'email', value: '$620K' },
    { id: 'r5', name: 'Sofia Marchetti', type: 'lead', org: 'Linear', title: 'Head of RevOps', metro: 'bay', tone: 'warm', channel: 'email', value: '$210K' },
    { id: 'r6', name: 'Grant Whitfield', type: 'contact', org: 'Airbnb', title: 'Director of Procurement', metro: 'bay', tone: 'active', channel: 'chat', value: '$2.6M' },
    { id: 'r7', name: 'Dana Kessler', type: 'lead', org: 'Figma', title: 'Finance Manager', metro: 'bay', tone: 'warm', channel: 'email', value: '$420K' },
    { id: 'r8', name: 'Owen Baptiste', type: 'person', title: 'Independent CFO consultant', metro: 'bay', tone: 'cold', channel: 'email', value: '$48K' },
    { id: 'r9', name: 'Naomi Frazier', type: 'contact', org: 'Coinbase', title: 'Head of Treasury', metro: 'bay', tone: 'active', channel: 'phone', value: '$1.9M' },
    { id: 'r10', name: 'Victor Lindqvist', type: 'contact', org: 'Shopify', title: 'VP Business Operations', metro: 'bay', tone: 'hot', channel: 'email', value: '$2.4M' },
    { id: 'r11', name: 'Renee Castillo', type: 'lead', org: 'Intuit', title: 'Senior Manager, FP&A', metro: 'bay', tone: 'active', channel: 'email', value: '$1.6M' },
    { id: 'r12', name: 'Theo Nakamura', type: 'lead', org: 'Gusto', title: 'Procurement Lead', metro: 'bay', tone: 'cold', channel: 'email', value: '$340K' },
    { id: 'r13', name: 'Amara Diallo', type: 'contact', org: 'Databricks', title: 'Director of Finance', metro: 'bay', tone: 'hot', channel: 'chat', value: '$2.2M' },
    { id: 'r14', name: 'Colin Reeves', type: 'person', title: 'Fractional CFO', metro: 'bay', tone: 'active', channel: 'phone', value: '$62K' },

    // New York.
    { id: 'r15', name: 'Elena Vasquez', type: 'contact', org: 'Stripe', title: 'VP Finance', metro: 'nyc', tone: 'active', live: true, channel: 'chat', value: '$2.9M' },
    { id: 'r16', name: 'Marcus Hale', type: 'contact', org: 'Plaid', title: 'Head of Partnerships', metro: 'nyc', tone: 'hot', channel: 'email', value: '$1.5M' },
    { id: 'r17', name: 'Jordan Feld', type: 'lead', org: 'Asana', title: 'Director of IT', metro: 'nyc', tone: 'warm', channel: 'email', value: '$470K' },
    { id: 'r18', name: 'Hannah Brooks', type: 'lead', org: 'Peloton', title: 'Controller', metro: 'nyc', tone: 'hot', channel: 'phone', value: '$1.1M' },
    { id: 'r19', name: 'Desmond Clarke', type: 'contact', org: 'Datadog', title: 'VP Revenue Operations', metro: 'nyc', tone: 'hot', channel: 'email', value: '$1.8M' },
    { id: 'r20', name: 'Ingrid Solheim', type: 'lead', org: 'Squarespace', title: 'Finance Director', metro: 'nyc', tone: 'active', channel: 'email', value: '$740K' },
    { id: 'r21', name: 'Paul Achebe', type: 'person', title: 'Independent advisor', metro: 'nyc', tone: 'cold', channel: 'email', value: '$36K' },
    { id: 'r22', name: 'Riya Kapoor', type: 'contact', org: 'Betterment', title: 'Head of Operations', metro: 'nyc', tone: 'active', channel: 'chat', value: '$890K' },
    { id: 'r23', name: 'Tomas Herrera', type: 'lead', org: 'Oscar Health', title: 'Procurement Manager', metro: 'nyc', tone: 'hot', channel: 'phone', value: '$1.3M' },
    { id: 'r24', name: 'Meredith Lowe', type: 'lead', org: 'Etsy', title: 'Senior Finance Manager', metro: 'nyc', tone: 'warm', channel: 'email', value: '$510K' },
    { id: 'r25', name: 'Gabriel Stern', type: 'contact', org: 'Bloomberg', title: 'Director, Vendor Management', metro: 'nyc', tone: 'cold', channel: 'email', value: '$390K' },

    // Seattle.
    { id: 'r26', name: 'Anika Berg', type: 'lead', org: 'Twilio', title: 'RevOps Lead', metro: 'sea', tone: 'warm', channel: 'email', value: '$820K' },
    { id: 'r27', name: 'Colin Marsh', type: 'contact', org: 'Smartsheet', title: 'VP Finance', metro: 'sea', tone: 'active', live: true, channel: 'chat', value: '$1.2M' },
    { id: 'r28', name: 'Yuki Tanaka', type: 'lead', org: 'Zillow', title: 'Finance Manager', metro: 'sea', tone: 'warm', channel: 'email', value: '$460K' },
    { id: 'r29', name: 'Rachel Odum', type: 'contact', org: 'Remitly', title: 'Head of Procurement', metro: 'sea', tone: 'active', channel: 'phone', value: '$680K' },
    { id: 'r30', name: 'Bennett Shaw', type: 'person', title: 'Sole proprietor, Shaw Advisory', metro: 'sea', tone: 'cold', channel: 'email', value: '$29K' },
    { id: 'r31', name: 'Lucia Ferrari', type: 'lead', org: 'Outreach', title: 'Director of Sales Ops', metro: 'sea', tone: 'warm', channel: 'chat', value: '$390K' },

    // Los Angeles.
    { id: 'r32', name: 'Hector Alvarez', type: 'lead', org: 'Snowflake', title: 'Analytics Director', metro: 'la', tone: 'warm', channel: 'email', value: '$1.1M' },
    { id: 'r33', name: 'Simone Wright', type: 'contact', org: 'Riot Games', title: 'Finance Ops Lead', metro: 'la', tone: 'active', channel: 'chat', value: '$720K' },
    { id: 'r34', name: 'Devon Pryce', type: 'person', title: 'Independent producer', metro: 'la', tone: 'cold', channel: 'email', value: '$24K' },
    { id: 'r35', name: 'Aisha Rahman', type: 'lead', org: 'Ring', title: 'Procurement Specialist', metro: 'la', tone: 'warm', channel: 'email', value: '$310K' },
    { id: 'r36', name: 'Karl Stenberg', type: 'contact', org: 'Fair', title: 'Controller', metro: 'la', tone: 'cold', channel: 'phone', value: '$180K' },

    // Chicago.
    { id: 'r37', name: 'Nadia Petrov', type: 'contact', org: 'Expensify', title: 'VP Finance', metro: 'chi', tone: 'active', channel: 'phone', value: '$640K' },
    { id: 'r38', name: 'Terrence Blake', type: 'lead', org: 'Grubhub', title: 'Director of Operations', metro: 'chi', tone: 'active', channel: 'email', value: '$580K' },
    { id: 'r39', name: 'Holly Whitman', type: 'lead', org: 'Cameo', title: 'Finance Lead', metro: 'chi', tone: 'warm', channel: 'chat', value: '$220K' },
    { id: 'r40', name: 'Julian Osei', type: 'person', title: 'Franchise owner', metro: 'chi', tone: 'cold', channel: 'email', value: '$41K' },

    // Austin.
    { id: 'r41', name: 'Camila Duarte', type: 'contact', org: 'Indeed', title: 'VP Revenue Operations', metro: 'atx', tone: 'hot', live: true, channel: 'chat', value: '$1.7M' },
    { id: 'r42', name: 'Ryan Kowalski', type: 'lead', org: 'Bumble', title: 'Finance Director', metro: 'atx', tone: 'hot', channel: 'phone', value: '$920K' },
    { id: 'r43', name: 'Selena Ortiz', type: 'lead', org: 'Self Financial', title: 'Controller', metro: 'atx', tone: 'active', channel: 'email', value: '$430K' },
    { id: 'r44', name: 'Peter Nnamdi', type: 'contact', org: 'Dell', title: 'Category Manager', metro: 'atx', tone: 'warm', channel: 'email', value: '$2.1M' },

    // Boston.
    { id: 'r45', name: 'Fiona Gallagher', type: 'lead', org: 'MongoDB', title: 'IT Director', metro: 'bos', tone: 'cold', channel: 'email', value: '$310K' },
    { id: 'r46', name: 'Andre Batiste', type: 'contact', org: 'Wayfair', title: 'Procurement Lead', metro: 'bos', tone: 'cold', channel: 'email', value: '$550K' },
    { id: 'r47', name: 'Clara Nyberg', type: 'lead', org: 'Toast', title: 'Finance Manager', metro: 'bos', tone: 'warm', channel: 'chat', value: '$380K' },

    // Denver.
    { id: 'r48', name: 'Miles Carrington', type: 'contact', org: 'Datadog', title: 'RevOps Manager', metro: 'den', tone: 'warm', channel: 'email', value: '$740K' },
    { id: 'r49', name: 'Priyanka Shah', type: 'lead', org: 'Guild', title: 'Finance Lead', metro: 'den', tone: 'warm', channel: 'chat', value: '$290K' },
    { id: 'r50', name: 'Wesley Dorn', type: 'contact', org: 'Palantir', title: 'Director of Operations', metro: 'den', tone: 'active', channel: 'phone', value: '$1.4M' },

    // Atlanta.
    { id: 'r51', name: 'Yolanda Pierce', type: 'lead', org: 'Mailchimp', title: 'Operations Director', metro: 'atl', tone: 'cold', channel: 'email', value: '$260K' },
    { id: 'r52', name: 'Samir Haddad', type: 'contact', org: 'Calendly', title: 'Finance Manager', metro: 'atl', tone: 'cold', channel: 'email', value: '$190K' },
    { id: 'r53', name: 'Brenda Kowalczyk', type: 'person', title: 'Independent consultant', metro: 'atl', tone: 'cold', channel: 'email', value: '$22K' },

    // Dallas.
    { id: 'r54', name: 'Trevor Lund', type: 'contact', org: 'HubSpot', title: 'VP Sales Operations', metro: 'dfw', tone: 'active', channel: 'phone', value: '$540K' },
    { id: 'r55', name: 'Imani Wells', type: 'lead', org: 'Toyota North America', title: 'Procurement Analyst', metro: 'dfw', tone: 'active', channel: 'email', value: '$3.4M' },
    { id: 'r56', name: 'Grady Sutton', type: 'lead', org: 'AT&T', title: 'Director, Vendor Strategy', metro: 'dfw', tone: 'hot', channel: 'chat', value: '$2.8M' },

    // Smaller metros.
    { id: 'r57', name: 'Noor Haddadi', type: 'lead', org: 'Hotwire', title: 'Finance Manager', metro: 'sd', tone: 'warm', channel: 'email', value: '$180K' },
    { id: 'r58', name: 'Emmett Rourke', type: 'person', title: 'Sole proprietor', metro: 'sd', tone: 'cold', channel: 'email', value: '$18K' },
    { id: 'r59', name: 'Valentina Rossi', type: 'lead', org: 'Canva', title: 'Marketing Operations', metro: 'mia', tone: 'cold', channel: 'email', value: '$210K' },
    { id: 'r60', name: 'Andre Guerrero', type: 'contact', org: 'Chewy', title: 'Procurement Lead', metro: 'mia', tone: 'cold', channel: 'chat', value: '$470K' },
    { id: 'r61', name: 'Stephanie Voss', type: 'lead', org: 'Chime', title: 'Controller', metro: 'slc', tone: 'cold', channel: 'email', value: '$210K' },
    { id: 'r62', name: 'Malik Turner', type: 'contact', org: 'Carvana', title: 'Finance Ops Manager', metro: 'phx', tone: 'warm', channel: 'phone', value: '$630K' },
    { id: 'r63', name: 'Greta Lindholm', type: 'contact', org: 'Target', title: 'Category Director', metro: 'msp', tone: 'active', channel: 'email', value: '$2.7M' }
];

// ---------------------------------------------------------------------------
// Sample expansion
// ---------------------------------------------------------------------------

/**
 * A metro running 720 conversations that opens onto three cards reads as
 * a bug, so the authored records above are padded out to a sample large
 * enough to look like the number on the bubble. Still a sample, and the
 * roster says so, but a zoomed-in metro now fills with conversations
 * instead of showing a handful floating in empty land.
 *
 * The padding is deterministic. A record's identity comes from its
 * position in the pools below, so a card says the same thing on every
 * render and across reloads.
 */
const SAMPLE_DIVISOR = 20;
const SAMPLE_CAP = 120;

const FIRST_NAMES = [
    'Adaeze', 'Bruno', 'Celia', 'Devin', 'Esme', 'Farid', 'Greta', 'Hugo',
    'Ines', 'Jonah', 'Kirra', 'Lorenzo', 'Maya', 'Nils', 'Odette', 'Pavel',
    'Quinn', 'Rosa', 'Soren', 'Tessa', 'Ugo', 'Vera', 'Wren', 'Xiomara',
    'Yusuf', 'Zara', 'Aditi', 'Bram', 'Cleo', 'Dmitri', 'Eliza', 'Frank'
];

const LAST_NAMES = [
    'Abara', 'Bellini', 'Chaudhry', 'Delacroix', 'Ebert', 'Falk', 'Grimaldi',
    'Hollis', 'Ivanov', 'Jager', 'Kaur', 'Lindgren', 'Moreno', 'Njoku',
    'Oyelaran', 'Prasad', 'Quintero', 'Rasmussen', 'Sorensen', 'Thackeray',
    'Ueda', 'Varga', 'Whitlock', 'Ximenes', 'Yarrow', 'Zeman', 'Bhatt'
];

const ORGS = [
    'Netlify', 'Segment', 'Airtable', 'Retool', 'Vanta', 'Rippling', 'Deel',
    'Amplitude', 'Zapier', 'Miro', 'Loom', 'Webflow', 'Instacart', 'DoorDash',
    'Affirm', 'Klaviyo', 'Gitlab', 'Cloudflare', 'Okta', 'Braze', 'Benchling',
    'Verkada', 'Samsara', 'Anaplan', 'Chainalysis'
];

const ORG_TITLES = [
    'Finance Manager', 'Director of Operations', 'RevOps Lead', 'Controller',
    'VP Finance', 'Procurement Manager', 'Head of Business Systems',
    'Senior Manager, FP&A', 'Director of IT', 'Category Manager',
    'VP Revenue Operations', 'Head of Treasury'
];

const SOLO_TITLES = [
    'Fractional CFO', 'Independent consultant', 'Sole proprietor',
    'Franchise owner', 'Independent advisor'
];

/**
 * Tone, channel and live are cycled from the metro's own authored records
 * rather than a global pattern. A shared pattern would hand every metro
 * the same mix, and the bubble takes its color from the mix, so the map
 * would go one flat color.
 */
function padMetro(metro, authored, startIndex) {
    const target = Math.min(SAMPLE_CAP, Math.round(metro.volume / SAMPLE_DIVISOR));
    const extra = [];

    for (let i = authored.length; i < target; i += 1) {
        const n = startIndex + extra.length;
        const seed = authored[i % authored.length];
        const type = seed.type;
        const amount = 40 + ((n * 137) % 3400);

        extra.push({
            id: `g${n}`,
            // Strides are coprime with the pool lengths, so first and last
            // names do not fall into a repeating pair.
            name: `${FIRST_NAMES[(n * 7) % FIRST_NAMES.length]} ${
                LAST_NAMES[(n * 11) % LAST_NAMES.length]
            }`,
            type,
            org: type === 'person' ? undefined : ORGS[(n * 13) % ORGS.length],
            title:
                type === 'person'
                    ? SOLO_TITLES[n % SOLO_TITLES.length]
                    : ORG_TITLES[(n * 5) % ORG_TITLES.length],
            metro: metro.id,
            tone: seed.tone,
            live: Boolean(seed.live),
            channel: seed.channel,
            value: amount >= 1000 ? `$${(amount / 1000).toFixed(1)}M` : `$${amount}K`
        });
    }

    return extra;
}

const SAMPLED_RECORDS = (() => {
    const all = [...AUTHORED_RECORDS];
    WARROOM_METROS.forEach((metro) => {
        const authored = AUTHORED_RECORDS.filter((record) => record.metro === metro.id);
        if (!authored.length) {
            return;
        }
        all.push(...padMetro(metro, authored, all.length));
    });
    return all;
})();

/**
 * Channel presentation. The icon is a path drawn inside a 4x4 box, sized
 * for the card header at map scale.
 */
export const CHANNELS = {
    email: {
        label: 'Email',
        icon: 'M0.3 0.9h3.4v2.4H0.3z M0.3 0.9l1.7 1.4 1.7-1.4'
    },
    chat: {
        label: 'Live Chat',
        icon: 'M0.4 0.7h3.2a0.45 0.45 0 0 1 0.45 0.45v1.5a0.45 0.45 0 0 1-0.45 0.45H1.9l-1 0.75V3.1H0.4a0.45 0.45 0 0 1-0.45-0.45V1.15A0.45 0.45 0 0 1 0.4 0.7z'
    },
    phone: {
        label: 'Phone',
        icon: 'M0.7 0.8a0.35 0.35 0 0 1 0.35-0.25h0.6l0.4 1-0.5 0.4a2.6 2.6 0 0 0 1.1 1.1l0.4-0.5 1 0.4v0.6a0.35 0.35 0 0 1-0.35 0.35A3.3 3.3 0 0 1 0.7 0.8z'
    }
};

/**
 * One word each. What the tones mean is in the `tone` note above.
 *
 * Three keys, not four. The legend reads as a temperature scale, and
 * `active` sat in the middle of it describing a different thing. The map's
 * own Active key is the pulse, and it is keyed off `live` rather than
 * tone, so it lives in the template beside these.
 */
export const TONE_LEGEND = [
    { id: 'hot', label: 'Hot' },
    { id: 'warm', label: 'Warm' },
    { id: 'cold', label: 'Cold' }
];

/** Hottest first. Used to break ties when a metro has no clear majority. */
export const TONE_ORDER = ['hot', 'active', 'warm', 'cold'];

// ---------------------------------------------------------------------------
// Origin and topic
// ---------------------------------------------------------------------------

/**
 * Why the record is in front of an agent at all. This is separate from
 * tone and from cadence step: a record can be halfway through a sequence
 * and still be here because someone filled in a webinar form, and the
 * seller reading the panel wants to know which.
 *
 * `{city}` in a detail line is replaced with the record's metro label.
 */
export const RECORD_SOURCES = {
    campaign: {
        label: 'Marketing campaign',
        detail: 'Registered for the Q3 spend-controls webinar'
    },
    region: {
        label: 'Region targeting',
        detail: 'Matched the {city} territory rule'
    },
    hubspot: {
        label: 'HubSpot sync',
        detail: 'Arrived on the nightly HubSpot sync'
    },
    prospecting: {
        label: 'Found by prospecting',
        detail: 'Surfaced by the Prospector agent against the Enterprise ICP'
    },
    inbound: {
        label: 'Inbound request',
        detail: 'Asked to be contacted from the pricing page'
    }
};

/**
 * What has come up in the thread. A record carries zero, one or two of
 * these, and the first one that maps to a spotlight body decides which
 * situation the panel describes, so a record tagged with a pricing
 * question reads as a pricing question everywhere it appears.
 */
export const SIGNAL_TAGS = {
    pricing: 'Pricing question',
    competitor: 'Competitor mention',
    security: 'Security review',
    timing: 'Timing objection',
    expansion: 'Expansion intent',
    champion: 'Champion identified'
};

/**
 * Origin and topics are drawn per tone rather than globally. A cold
 * record almost always arrived in bulk from a sync or a territory rule,
 * and a hot one almost always raised something worth talking about, so a
 * flat draw across every record would put a pricing question on records
 * nobody has spoken to.
 */
const TONE_SOURCES = {
    hot: ['campaign', 'inbound', 'prospecting', 'campaign'],
    active: ['campaign', 'prospecting', 'region', 'inbound'],
    warm: ['campaign', 'region', 'hubspot', 'prospecting'],
    cold: ['hubspot', 'region', 'hubspot', 'campaign']
};

const TONE_SIGNALS = {
    hot: [['pricing', 'competitor'], ['expansion', 'champion'], [], ['competitor'], ['pricing']],
    active: [['pricing'], ['competitor'], ['champion'], ['security'], [], ['expansion']],
    warm: [['timing'], ['pricing'], [], ['security']],
    cold: [[], [], ['timing']]
};

/** Stable across renders and reloads, so a card never changes its mind. */
function hashOf(id) {
    let hash = 0;
    for (let i = 0; i < id.length; i += 1) {
        hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
    }
    return hash;
}

/**
 * Origin and topics are stamped onto every record once, here, rather
 * than resolved at each call site. Different bit ranges of the same hash
 * feed the two draws so a record's origin does not predict its topics.
 */
const WARROOM_RECORDS = SAMPLED_RECORDS.map((record) => {
    const hash = hashOf(record.id);
    const sources = TONE_SOURCES[record.tone] || TONE_SOURCES.cold;
    const signals = TONE_SIGNALS[record.tone] || TONE_SIGNALS.cold;
    return {
        ...record,
        source: record.source || sources[hash % sources.length],
        signals: record.signals || signals[(hash >>> 5) % signals.length]
    };
});

// ---------------------------------------------------------------------------
// Live signal feed
// ---------------------------------------------------------------------------

const SIGNAL_EVENTS = [
    {
        id: 'sg1',
        timestamp: '3s ago',
        recordId: 'r10',
        signalText: 'clicked the pricing page after Email 2',
        stamp: 'Warm_Inbound · Intent: High',
        agent: 'Orchestrator',
        responseText: 'responded with tailored pricing matrix',
        latencyMs: 380,
        isFresh: true
    },
    {
        id: 'sg2',
        timestamp: '12s ago',
        recordId: 'r11',
        signalText: 'opened Email 2',
        stamp: 'Engagement: High',
        agent: 'Writer',
        responseText: 'queued Email 3 with personalization update',
        latencyMs: 240
    },
    {
        id: 'sg3',
        timestamp: '34s ago',
        recordId: 'r3',
        signalText: 'booked demo via calendar link',
        stamp: 'Meeting_Booked · Intent: Very_High',
        agent: 'Orchestrator',
        responseText: 'prep brief sent to AE, agenda drafted',
        latencyMs: 520
    },
    {
        id: 'sg4',
        timestamp: '47s ago',
        recordId: 'r24',
        signalText: "replied 'not right now'",
        stamp: 'Objection: Timing',
        agent: 'Coach',
        responseText: 'paused cadence, scheduled 30-day nurture re-entry',
        latencyMs: 890
    },
    {
        id: 'sg5',
        timestamp: '1m ago',
        recordId: 'r9',
        signalText: 'replied to LinkedIn message from champion',
        stamp: 'Warm_Inbound · Champion_Reply',
        agent: 'Dialer',
        responseText: 'moved to fast-track Enterprise sequence',
        latencyMs: 640
    },
    {
        id: 'sg6',
        timestamp: '2m ago',
        recordId: 'r15',
        signalText: 'forwarded Email 1 to VP Finance',
        stamp: 'Signal: Champion_Elevation',
        agent: 'Prospector',
        responseText: 'built VP Finance persona brief, updated Champion field',
        latencyMs: 1120
    },
    {
        id: 'sg7',
        timestamp: '3m ago',
        recordId: 'r2',
        signalText: 'visited pricing page 3x this week',
        stamp: 'Intent: Buying_Signal',
        agent: 'Orchestrator',
        responseText: 'escalated to AE queue with buying-signal context',
        latencyMs: 460
    },
    {
        id: 'sg8',
        timestamp: '5m ago',
        recordId: 'r4',
        signalText: 'unsubscribed from sequence',
        stamp: 'Opt_Out · Compliance',
        agent: 'Coach',
        responseText: 'removed from all cadences, logged compliance record',
        latencyMs: 180
    },
    {
        id: 'sg9',
        timestamp: '8m ago',
        signalText: 'matched ICP score 96, fresh intent surge',
        stamp: 'New_Target · Enterprise_Q4',
        agent: 'Prospector',
        responseText: 'enrolled in Enterprise-Q4 sequence, personalization queued',
        latencyMs: 320
    }
];

// ---------------------------------------------------------------------------
// Spotlight bodies
// ---------------------------------------------------------------------------

/**
 * Each body describes a distinct situation a record can be in. The
 * person's own identity is layered on top by `getSpotlightForRecord`, so
 * a body can be shared by several records without the panel reading as
 * boilerplate. `{first}` in a conversation body is replaced with the
 * selected person's first name.
 *
 * Agent tone: info is working normally, danger needs attention, success
 * has finished its part.
 *
 * `transcript` is the live thread the Agent Activity tab replays. A turn is:
 *   who     'them' (the person) or 'agent'
 *   gap     seconds since the previous turn, used to date the thread
 *           backwards from now so the last line always reads as just now
 *   text    the message
 *   options optional list of named choices, rendered as a bolded name and
 *           a line of detail, for answers that offer more than one thing
 *   sources optional citation the agent grounded its answer in
 *   ms      optional response time, shown in place of the byline
 */
const SPOTLIGHT_BODIES = {
    recovery: {
        subjects: [
            'Cadence out of compliance',
            'Day 5 call was skipped',
            'Sequence flagged, recovery queued',
            'Four dials, no connect'
        ],
        cadence: { current: 5, total: 7, label: 'Step 5 of 7' },
        agents: [
            {
                id: 'a1',
                name: 'Writer',
                tone: 'info',
                status: 'Recovery message drafted, awaiting Coach review',
                age: '12m'
            },
            {
                id: 'a2',
                name: 'Dialer',
                tone: 'danger',
                status: 'Day 5 call was skipped 47m ago',
                stalled: true,
                age: '47m'
            },
            { id: 'a3', name: 'Orchestrator', tone: 'success', status: 'Flagged the gap, queued a recovery touch', age: '12m' }
        ],
        activity: [
            { id: 't1', age: '6d', kind: 'email', text: 'Sent Email 1, opened, no reply' },
            { id: 't2', age: '6d', kind: 'email', text: 'Sent Email 2, opened, no reply' },
            { id: 't3', age: '4d', kind: 'call', text: 'Made 4 dials, 0 connects' },
            { id: 't4', age: '3d', kind: 'email', text: 'Sent Email 3, opened' },
            { id: 't5', age: '47m', kind: 'missed', text: 'Missed mandatory Day 5 call, sequence flagged' },
            { id: 't6', age: '12m', kind: 'linkedin', text: 'Drafted recovery-touch LinkedIn message' }
        ],
        conversation: {
            channel: 'LinkedIn message',
            author: 'writer-r08',
            status: 'in Coach review',
            direction: 'outbound',
            body: 'Hi {first},\n\nSaw your recent post on legal AI in HRIS. That is the exact stack change I have been talking through with peers at Notion and Coinbase.\n\nWe missed our Tuesday check-in, my mistake, and I would love to reset. Would Thursday at 10am PT work for a 20-minute reset on the pilot?'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'Sorry I missed the call on Tuesday. Things got away from me.'
            },
            {
                who: 'agent',
                gap: 41,
                text: 'No problem at all. Everything is where we left it. You were working out whether the HRIS connector could handle your contractor population.',
                ms: 612
            },
            {
                who: 'them',
                gap: 55,
                text: 'That is the one. Contractors sit on a separate payroll for us. Does that break it?'
            },
            {
                who: 'agent',
                gap: 38,
                text: 'No. Contractors sync as their own worker type, so they stay out of headcount reporting but still flow into access reviews.',
                sources: 'HRIS Connector Reference',
                ms: 704
            },
            {
                who: 'them',
                gap: 62,
                text: 'Good. Can we pick this back up Thursday?'
            },
            {
                who: 'agent',
                gap: 29,
                text: 'Thursday at 10am PT is open. Invite sent, with a one-page recap so you do not have to reread the thread.',
                ms: 588
            }
        ]
    },

    fastTrack: {
        subjects: [
            'Demo booked, AE handoff pending',
            'Meeting set for Thursday',
            'Sequence complete, prep brief sent',
            'Case study forwarded internally'
        ],
        cadence: { current: 7, total: 7, label: 'Sequence complete' },
        agents: [
            { id: 'a1', name: 'Orchestrator', tone: 'success', status: 'Prep brief and agenda sent to the AE', age: '34s' },
            { id: 'a2', name: 'Coach', tone: 'info', status: 'Building objection guide from the last 3 replies', age: '4m' },
            { id: 'a3', name: 'Writer', tone: 'info', status: 'Confirmation email queued for 9am tomorrow', age: '6m' }
        ],
        activity: [
            { id: 't1', age: '9d', kind: 'email', text: 'Sent Email 1, opened twice' },
            { id: 't2', age: '5d', kind: 'call', text: 'Connected on the second dial, 6 minute call' },
            { id: 't3', age: '2d', kind: 'email', text: 'Sent case study, forwarded internally' },
            { id: 't4', age: '34s', kind: 'email', text: 'Demo booked for Thursday via calendar link' }
        ],
        conversation: {
            channel: 'Email',
            author: 'writer-r12',
            status: 'scheduled to send',
            direction: 'outbound',
            body: 'Hi {first},\n\nLocked in for Thursday at 11am ET. I will bring the migration timeline you asked about plus the two reference customers in your segment.\n\nIf anyone else on your side should join, send me their address and I will add them.'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'Thursday at 11 works. Who is joining from your side?'
            },
            {
                who: 'agent',
                gap: 33,
                text: 'Your account executive, plus a solutions engineer if you want the migration walked through live rather than on slides.',
                ms: 549
            },
            {
                who: 'them',
                gap: 48,
                text: 'Bring the engineer. Can you send the reference customers beforehand?'
            },
            {
                who: 'agent',
                gap: 36,
                text: 'Two that match you closely:',
                options: [
                    {
                        key: 'ref-1',
                        name: 'Brightline Logistics',
                        text: '1,400 seats, migrated off the same stack in nine weeks.'
                    },
                    {
                        key: 'ref-2',
                        name: 'Halcyon Retail Group',
                        text: '900 seats, multi-entity, kept their existing approval rules.'
                    }
                ],
                sources: 'Customer Reference Library',
                ms: 821
            },
            {
                who: 'them',
                gap: 51,
                text: 'Perfect. Send both.'
            },
            {
                who: 'agent',
                gap: 24,
                text: 'On their way, and the prep brief is with your account executive now.',
                ms: 470
            }
        ]
    },

    champion: {
        subjects: [
            'Champion elevated the thread',
            'Forwarded to the economic buyer',
            'Email 4 rewritten for the new buyer',
            'ROI model landed with the champion'
        ],
        cadence: { current: 4, total: 7, label: 'Step 4 of 7' },
        agents: [
            { id: 'a1', name: 'Prospector', tone: 'success', status: 'Built a persona brief for the economic buyer', age: '2m' },
            { id: 'a2', name: 'Writer', tone: 'info', status: 'Rewriting Email 4 for the new economic buyer', age: '2m' },
            { id: 'a3', name: 'Coach', tone: 'info', status: 'Watching for a reply before the next touch', age: '18m' }
        ],
        activity: [
            { id: 't1', age: '11d', kind: 'email', text: 'Sent Email 1, opened' },
            { id: 't2', age: '7d', kind: 'linkedin', text: 'Connection accepted by the champion' },
            { id: 't3', age: '3d', kind: 'email', text: 'Sent Email 3 with the ROI model' },
            { id: 't4', age: '2m', kind: 'email', text: 'Champion forwarded Email 1 up the chain' }
        ],
        conversation: {
            channel: 'Email',
            author: 'writer-r04',
            status: 'draft',
            direction: 'outbound',
            body: 'Hi {first},\n\nYour team forwarded our note on consolidating spend controls. Rather than repeat what they already have, here is the one number that matters for your quarter: the average customer in your segment closes the month 4 days faster.\n\nWorth 20 minutes?'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'I forwarded your note to our CFO. She will want the numbers, not the pitch.'
            },
            {
                who: 'agent',
                gap: 37,
                text: 'Understood. The one number for her quarter: teams at your headcount close the month four days faster after consolidating spend controls.',
                ms: 645
            },
            {
                who: 'them',
                gap: 44,
                text: 'Where does four days come from?'
            },
            {
                who: 'agent',
                gap: 31,
                text: 'Median across 40 customers between 800 and 2,000 seats, measured two quarters after rollout. The spread is two to seven days.',
                sources: 'Segment Benchmark Report, Q2',
                ms: 758
            },
            {
                who: 'them',
                gap: 58,
                text: 'Send it over, I will add it to her Monday packet.'
            },
            {
                who: 'agent',
                gap: 26,
                text: 'Sent to her directly with you copied, and the methodology page is included so nobody has to take the number on faith.',
                ms: 533
            }
        ]
    },

    objection: {
        subjects: [
            'Timing objection, cadence paused',
            'Held for an ERP migration',
            'Not right now, re-entry in 30 days',
            'Objection classified as timing'
        ],
        cadence: { current: 3, total: 7, label: 'Paused at step 3' },
        agents: [
            { id: 'a1', name: 'Coach', tone: 'success', status: 'Classified the objection as timing, not fit', age: '47s' },
            { id: 'a2', name: 'Orchestrator', tone: 'info', status: 'Scheduled a 30-day nurture re-entry', age: '47s' },
            { id: 'a3', name: 'Writer', tone: 'info', status: 'Holding all outbound until the re-entry date', age: '47s' }
        ],
        activity: [
            { id: 't1', age: '8d', kind: 'email', text: 'Sent Email 1, opened' },
            { id: 't2', age: '5d', kind: 'call', text: 'Left a voicemail, no callback' },
            { id: 't3', age: '2d', kind: 'email', text: 'Sent Email 2 with the pricing overview' },
            { id: 't4', age: '47s', kind: 'missed', text: "Replied 'not right now', cadence paused" }
        ],
        conversation: {
            channel: 'Email',
            author: '{first}',
            status: 'received',
            direction: 'inbound',
            body: 'Thanks for the follow up. Not right now, we are mid-way through an ERP migration and cannot look at anything new until it lands. Try me again after the new year.'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'Thanks for the follow up. Not right now.'
            },
            {
                who: 'agent',
                gap: 29,
                text: 'Understood. Can I ask what is in front of it, so I know when it is worth coming back?',
                ms: 498
            },
            {
                who: 'them',
                gap: 66,
                text: 'We are mid-way through an ERP migration. Nothing new until it lands.'
            },
            {
                who: 'agent',
                gap: 34,
                text: 'That is the right order anyway. The integration reads from the new ERP, so building it now would mean building it twice.',
                ms: 671
            },
            {
                who: 'them',
                gap: 47,
                text: 'Appreciated. Try me after the new year.'
            },
            {
                who: 'agent',
                gap: 22,
                text: 'Everything is paused. One check-in in the new year, nothing before it.',
                ms: 442
            }
        ]
    },

    pricing: {
        subjects: [
            'Asked what this costs',
            'Pricing question on the 200-seat tier',
            'Wants the discount schedule',
            'Comparing our tiers'
        ],
        cadence: { current: 4, total: 7, label: 'Step 4 of 7' },
        agents: [
            { id: 'a1', name: 'Writer', tone: 'info', status: 'Drafting a note with the tier they asked about', age: '3m' },
            { id: 'a2', name: 'Coach', tone: 'success', status: 'Read the question as buying intent, not shopping', age: '3m' },
            { id: 'a3', name: 'Orchestrator', tone: 'info', status: 'Holding the next cadence step until pricing goes out', age: '9m' }
        ],
        activity: [
            { id: 't1', age: '6d', kind: 'email', text: 'Sent Email 1, opened' },
            { id: 't2', age: '4d', kind: 'email', text: 'Sent Email 2 with the platform overview' },
            { id: 't3', age: '2d', kind: 'email', text: 'Visited the pricing page three times in a day' },
            { id: 't4', age: '9m', kind: 'email', text: 'Replied asking what the 200-seat tier runs' }
        ],
        conversation: {
            channel: 'Email',
            author: 'writer-r21',
            status: 'draft',
            direction: 'outbound',
            body: 'Hi {first},\n\nAt 200 seats you land in the tier that includes the approval workflows, so the number is per seat per year with the platform fee already inside it. I have put the full schedule in the attachment rather than quote one line out of context.\n\nHappy to walk through what changes at 350 seats if that is closer to where you are heading.'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'What does the 200-seat tier run?'
            },
            {
                who: 'agent',
                gap: 35,
                text: 'At 200 seats you are in the tier that includes approval workflows. It is priced per seat per year with the platform fee already inside it, so there is no second line item.',
                sources: 'Pricing Schedule, FY26',
                ms: 694
            },
            {
                who: 'them',
                gap: 52,
                text: 'Do we have a better option if we grow past 300?'
            },
            {
                who: 'agent',
                gap: 40,
                text: 'Yes, two options cover that:',
                options: [
                    {
                        key: 'growth-350',
                        name: 'Growth 350',
                        text: 'Per-seat price drops 12% and adds multi-entity approvals.'
                    },
                    {
                        key: 'enterprise-500',
                        name: 'Enterprise 500',
                        text: 'Flat platform rate, unlimited entities, dedicated review queue.'
                    }
                ],
                sources: 'Pricing Schedule, FY26',
                ms: 903
            },
            {
                who: 'them',
                gap: 61,
                text: 'How does that compare with Northwind Flow, which costs less on similar specs?'
            },
            {
                who: 'agent',
                gap: 18,
                text: 'Most certainly, we would be glad to help with this. A seller will join now who can put the two side by side properly.',
                ms: 829
            }
        ]
    },

    competitor: {
        subjects: [
            'Mentioned they are looking at a competitor',
            'Comparing two vendors',
            'Asked how we differ from their shortlist',
            'Competitive bake-off in progress'
        ],
        cadence: { current: 5, total: 7, label: 'Step 5 of 7' },
        agents: [
            { id: 'a1', name: 'Coach', tone: 'success', status: 'Pulled the battlecard for the vendor they named', age: '1m' },
            { id: 'a2', name: 'Writer', tone: 'info', status: 'Drafting a side-by-side on the two gaps that matter', age: '1m' },
            { id: 'a3', name: 'Orchestrator', tone: 'danger', status: 'Recommending a seller join before the next touch', stalled: true, age: '1m' }
        ],
        activity: [
            { id: 't1', age: '12d', kind: 'email', text: 'Sent Email 1, opened twice' },
            { id: 't2', age: '6d', kind: 'call', text: 'Connected on the third dial, 9 minute call' },
            { id: 't3', age: '3d', kind: 'email', text: 'Sent the migration overview' },
            { id: 't4', age: '1m', kind: 'email', text: 'Replied that they are evaluating one other vendor' }
        ],
        conversation: {
            channel: 'Email',
            author: 'writer-r17',
            status: 'in Coach review',
            direction: 'outbound',
            body: 'Hi {first},\n\nGood to know you are looking at both. Rather than send a feature grid, here are the two places teams your size tell us the difference shows up: approval routing across entities, and how long a mid-quarter policy change takes to land.\n\nIf it helps, I can put you with a customer who ran the same comparison last year.'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'We are evaluating one other vendor alongside you.'
            },
            {
                who: 'agent',
                gap: 31,
                text: 'Good to know. Rather than a feature grid, here are the two places teams your size tell us the difference actually shows up:',
                options: [
                    {
                        key: 'routing',
                        name: 'Approval routing',
                        text: 'Ours routes on entity rules. Theirs needs a rule written per entity.'
                    },
                    {
                        key: 'policy',
                        name: 'Mid-quarter policy changes',
                        text: 'Ours land the same day. Theirs queue to the next sync window.'
                    }
                ],
                sources: 'Competitive Brief, Northwind Flow',
                ms: 867
            },
            {
                who: 'them',
                gap: 57,
                text: 'Their quote came in noticeably lower than yours.'
            },
            {
                who: 'agent',
                gap: 20,
                text: 'I would rather not guess at their number. A seller will join now who can put the two quotes side by side properly.',
                ms: 774
            }
        ]
    },

    security: {
        subjects: [
            'Security review requested',
            'Asked for the SOC 2 report',
            'Sent through to their IT reviewer',
            'Vendor questionnaire in progress'
        ],
        cadence: { current: 4, total: 7, label: 'Step 4 of 7' },
        agents: [
            { id: 'a1', name: 'Orchestrator', tone: 'success', status: 'Sent the trust pack and the current SOC 2 report', age: '22m' },
            { id: 'a2', name: 'Coach', tone: 'info', status: 'Watching for the questionnaire to come back', age: '22m' },
            { id: 'a3', name: 'Writer', tone: 'info', status: 'Holding outbound while the review runs', age: '22m' }
        ],
        activity: [
            { id: 't1', age: '9d', kind: 'email', text: 'Sent Email 1, opened' },
            { id: 't2', age: '4d', kind: 'email', text: 'Sent Email 2, forwarded to IT' },
            { id: 't3', age: '22m', kind: 'email', text: 'IT reviewer asked for the SOC 2 report' }
        ],
        conversation: {
            channel: 'Email',
            author: 'orchestrator-r09',
            status: 'sent',
            direction: 'outbound',
            body: 'Hi {first},\n\nTrust pack attached, including the current SOC 2 Type II and the sub-processor list. The data residency answer your reviewer flagged is on page four.\n\nIf they would rather work from their own questionnaire, send it over and I will turn it around inside two business days.'
        },
        transcript: [
            {
                who: 'them',
                gap: 0,
                text: 'Our IT reviewer needs the SOC 2 before this goes any further.'
            },
            {
                who: 'agent',
                gap: 28,
                text: 'Trust pack sent, including the current SOC 2 Type II and the full sub-processor list.',
                sources: 'Trust Center',
                ms: 583
            },
            {
                who: 'them',
                gap: 49,
                text: 'They also flagged data residency.'
            },
            {
                who: 'agent',
                gap: 33,
                text: 'Page four covers it. Data stays in the region you pick at provisioning and does not leave it, including for backups.',
                sources: 'Trust Center',
                ms: 716
            },
            {
                who: 'them',
                gap: 54,
                text: 'And if they would rather use their own questionnaire?'
            },
            {
                who: 'agent',
                gap: 21,
                text: 'Send it over. Turnaround is two business days, and I will flag anything that needs a human answer rather than leave it blank.',
                ms: 502
            }
        ]
    },

    coldStart: {
        subjects: [
            'Not enrolled, research in progress',
            'ICP score below the threshold',
            'Two new decision makers found',
            'Waiting on enrollment approval'
        ],
        cadence: { current: 0, total: 7, label: 'Not started' },
        agents: [
            { id: 'a1', name: 'Prospector', tone: 'info', status: 'Scoring the record against the Enterprise ICP', age: '1h' },
            { id: 'a2', name: 'Coach', tone: 'info', status: 'Waiting on a score above 80 to recommend enrollment', age: '1h' }
        ],
        activity: [
            { id: 't1', age: '3w', kind: 'email', text: 'Last touched during the Q2 campaign, no reply' },
            { id: 't2', age: '1h', kind: 'linkedin', text: 'Two new decision makers found on LinkedIn' }
        ],
        conversation: {
            channel: 'Internal note',
            author: 'prospector-r02',
            status: 'not sent',
            direction: 'none',
            body: 'No outbound is running for this record. Enrollment is blocked until the ICP score clears 80 or a seller requests an override.'
        },
        // Nothing to replay. No outbound is running, so there is no thread.
        transcript: []
    }
};

/**
 * Which bodies each tone can draw from when the record has raised
 * nothing in particular. Picking by index inside the tone keeps the
 * assignment stable across renders while still giving the map variety
 * when you click through a metro's roster.
 */
const TONE_BODIES = {
    hot: ['recovery', 'fastTrack'],
    active: ['champion', 'fastTrack', 'recovery'],
    warm: ['objection', 'champion'],
    cold: ['coldStart']
};

/**
 * A topic beats the tone. If a record has asked what it costs, that is
 * the situation, whatever step of the cadence it happens to be on, and
 * the panel should say so rather than describe the sequence mechanics
 * around it. Signals with no body of their own fall through to the tone.
 */
const SIGNAL_BODIES = {
    pricing: 'pricing',
    competitor: 'competitor',
    security: 'security',
    timing: 'objection',
    expansion: 'fastTrack',
    champion: 'champion'
};

function bodyFor(record, index) {
    const signals = record.signals || [];
    for (let i = 0; i < signals.length; i += 1) {
        const key = SIGNAL_BODIES[signals[i]];
        if (key) {
            return SPOTLIGHT_BODIES[key];
        }
    }
    const choices = TONE_BODIES[record.tone] || TONE_BODIES.cold;
    return SPOTLIGHT_BODIES[choices[index % choices.length]];
}

/**
 * A body's subject line is picked off the record's id rather than its
 * position, so two records that landed on the same body still read
 * differently. With hundreds of cards on screen at once, five subjects
 * shared between them all made the map look like placeholder text.
 * Every variant describes the same situation the body does, so the
 * subject on the card still matches the panel behind it.
 */
function subjectFor(body, id) {
    return body.subjects[hashOf(id) % body.subjects.length];
}

// ---------------------------------------------------------------------------
// People on the site
// ---------------------------------------------------------------------------

export const INTENT_LANES = [
    { id: 'target', label: 'Target Account' },
    { id: 'buying', label: 'High Buying Intent' },
    { id: 'research', label: 'High Research Intent' },
    { id: 'ad', label: 'Ad Clickthroughs' },
    { id: 'pipeline', label: 'Open Pipeline' }
];

export const SOURCE_LANES = [
    { id: 'marketing', label: 'Marketing Sourced' },
    { id: 'prospecting', label: 'Found by Prospecting' }
];

/** Extra records each lane is hiding, shown as a footer pill. */
export const LANE_MORE_COUNTS = {
    target: 9,
    buying: 4,
    research: 3,
    ad: 7,
    pipeline: 6,
    marketing: 14,
    prospecting: 11
};

const LIVE_VISITORS = [
    { id: 'v-tg-1', intent: 'target', source: 'prospecting', name: 'George Perry', company: 'Vantage Freight', agoLabel: '1 sec', industry: 'Logistics', employees: 'Unknown', path: '/', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-tg-2', intent: 'target', source: 'marketing', name: 'Evelyn Cooper', company: 'Zutec', agoLabel: '16 secs', industry: 'Internet Software', employees: '11-50', path: '/resources/ebooks', preview: 'hero-light', status: 'viewing' },
    { id: 'v-tg-3', intent: 'target', source: 'prospecting', name: 'Paula Lewis', company: 'Skyspace LA', agoLabel: '26 secs', industry: 'Real Estate', employees: '51-250', path: '/', preview: 'product-shot', status: 'idle' },

    { id: 'v-bi-1', intent: 'buying', source: 'prospecting', name: 'Marilyn Campbell', company: 'Proformex', agoLabel: '1 sec', industry: 'Professional Services', employees: '51-250', path: '/solutions/enterprise', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-bi-2', intent: 'buying', source: 'marketing', name: 'Ann Greene', company: 'Zscaler', agoLabel: '11 secs', industry: 'Consumer Services', employees: '1K-5K', path: '/product/credit-card', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-bi-3', intent: 'buying', source: 'marketing', name: 'Jonathan Cruz', company: 'Lucas Select', agoLabel: '14 secs', industry: 'Retail', employees: '5K-10K', path: '/pricing', preview: 'pricing', status: 'active' },

    { id: 'v-ri-1', intent: 'research', source: 'marketing', name: 'John Wallace', company: 'OmegaFi', agoLabel: '1 sec', industry: 'Internet Software', employees: '51-250', path: '/product/credit-card', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-ri-2', intent: 'research', source: 'marketing', name: 'Lori Hall', company: 'Paylocity', agoLabel: '11 secs', industry: 'Internet Software', employees: '1K-5K', path: '/platform/agent-ai', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-ri-3', intent: 'research', source: 'prospecting', name: 'Mary Romero', company: 'Infosys', agoLabel: '21 secs', industry: 'IT Services', employees: '10K-50K', path: '/pricing', preview: 'pricing', status: 'viewing' },

    { id: 'v-ad-1', intent: 'ad', source: 'marketing', name: 'Charles Watkins', company: 'Elmwood Resorts', agoLabel: '1 sec', industry: 'Hospitality', employees: 'Unknown', path: '/platform/agent-ai', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-ad-2', intent: 'ad', source: 'marketing', name: 'Rebecca Edwards', company: 'Plug and Play', agoLabel: '26 secs', industry: 'Professional Services', employees: '251-1K', path: '/pricing', preview: 'pricing', status: 'viewing' },
    { id: 'v-ad-3', intent: 'ad', source: 'marketing', name: 'Ruth Ellis', company: 'Capgemini', agoLabel: '32 secs', industry: 'IT Services', employees: '10K-50K', path: '/platform/agent-ai', preview: 'hero-dark', status: 'idle' },

    { id: 'v-pi-1', intent: 'pipeline', source: 'prospecting', name: 'Gloria Hall', company: 'Tacton', agoLabel: '1 sec', industry: 'Internet Software', employees: '51-250', path: '/product/bill-pay', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-pi-2', intent: 'pipeline', source: 'prospecting', name: 'Joan Richards', company: 'Wartsila', agoLabel: '16 secs', industry: 'Gas Utilities', employees: '10K-50K', path: '/', preview: 'hero-dark', status: 'viewing' },
    { id: 'v-pi-3', intent: 'pipeline', source: 'marketing', name: 'Rebecca Boyd', company: 'BrightHaus', agoLabel: '22 secs', industry: 'Utilities', employees: '1K-5K', path: '/product/expense', preview: 'product-shot', status: 'viewing' }
];

// ---------------------------------------------------------------------------
// Accessors
// ---------------------------------------------------------------------------

const METRO_LABELS = new Map(WARROOM_METROS.map((metro) => [metro.id, metro.label]));

// Headline and spotlight both resolve a record by id and then by its
// position, and the map asks once per card. Linear scans were fine at
// sixty records and are not at several hundred.
const RECORD_INDEX = new Map(WARROOM_RECORDS.map((record, index) => [record.id, index]));

/** Records carry their metro label already resolved, for display. */
export function getWarroomRecords() {
    return WARROOM_RECORDS.map((record) => ({
        ...record,
        live: Boolean(record.live),
        typeLabel: RECORD_TYPE_LABELS[record.type],
        metroLabel: METRO_LABELS.get(record.metro) || '',
        sourceLabel: RECORD_SOURCES[record.source].label,
        signalLabels: record.signals.map((key) => SIGNAL_TAGS[key])
    }));
}

export function getRecordById(id) {
    const index = RECORD_INDEX.get(id);
    return index === undefined ? null : { ...WARROOM_RECORDS[index] };
}

/**
 * The one-line situation for a record, resolved the same way the full
 * spotlight resolves it. The map's hover card shows this so that what
 * you read on hover is what you get when you click through.
 */
export function getHeadlineForRecord(id) {
    const index = RECORD_INDEX.get(id);
    if (index === undefined) {
        return '';
    }
    const record = WARROOM_RECORDS[index];
    return subjectFor(bodyFor(record, index), record.id);
}

export function getSignalEvents() {
    return SIGNAL_EVENTS.map((e) => ({ ...e }));
}

export function getVisitors() {
    return LIVE_VISITORS.map((v) => ({ ...v }));
}

/**
 * Build the spotlight for a record: pick a body from its tone, then
 * overlay the person's identity and address the conversation to them.
 * Returns a deep-enough copy that callers can mutate the result (for
 * example to append an escalation to the activity list) without touching
 * the fixtures.
 */
/**
 * The four attributes the Monitor detail panel leads with. Score follows
 * tone, fit follows the size of the opportunity, and verification is
 * drawn off the id so the panel is not a wall of green ticks.
 */
const SCORE_LABELS = { hot: 'Hot 🔥', active: 'Active', warm: 'Warm', cold: 'Cold' };

function fitFor(value) {
    const amount = parseFloat(value.replace(/[^0-9.]/g, ''));
    const millions = value.endsWith('M') ? amount : amount / 1000;
    if (millions >= 2) {
        return 'A+ 🚀';
    }
    if (millions >= 1) {
        return 'A';
    }
    return millions >= 0.4 ? 'B' : 'C';
}

export function getSpotlightForRecord(id) {
    const index = RECORD_INDEX.get(id);
    if (index === undefined) {
        return null;
    }
    const record = WARROOM_RECORDS[index];
    const body = bodyFor(record, index);
    const first = record.name.split(' ')[0];
    const talking = body.conversation;
    const hash = hashOf(record.id);
    const city = METRO_LABELS.get(record.metro) || '';
    const source = RECORD_SOURCES[record.source];

    let to = `${record.name}, ${record.title}`;
    if (talking.direction === 'inbound') {
        to = `Inbound from ${record.name}, ${record.title}`;
    } else if (talking.direction === 'none') {
        to = 'No active conversation';
    }

    return {
        recordId: record.id,
        name: record.name,
        typeLabel: RECORD_TYPE_LABELS[record.type],
        org: record.org || null,
        title: record.title,
        metro: record.metro,
        city,
        value: record.value,
        tone: record.tone,
        live: Boolean(record.live),
        signalScore: SCORE_LABELS[record.tone],
        fit: fitFor(record.value),
        emailVerified: hash % 5 !== 0,
        phoneVerified: (hash >>> 4) % 3 !== 0,
        source: record.source,
        sourceLabel: source.label,
        sourceDetail: source.detail.replace('{city}', city),
        signals: [...record.signals],
        signalLabels: record.signals.map((key) => SIGNAL_TAGS[key]),
        headline: subjectFor(body, record.id),
        cadence: { ...body.cadence },
        agents: body.agents.map((a) => ({ ...a })),
        activity: body.activity.map((a) => ({ ...a })),
        conversation: {
            channel: talking.channel,
            author: talking.author.replace('{first}', first),
            status: talking.status,
            to,
            body: talking.body.replace('{first}', first)
        },
        transcript: (body.transcript || []).map((turn) => ({
            ...turn,
            text: turn.text.replace('{first}', first),
            options: turn.options ? turn.options.map((o) => ({ ...o })) : null
        }))
    };
}

/*
   Editing this file reloads the page instead of hot-swapping the module.

   Everything below the fixtures is derived once at module scope, and the
   Warroom components read those derivations when they construct. A hot
   swap replaces the module without reconstructing the components, which
   leaves the page holding values from a module body that no longer
   exists.

   `invalidate()` is the usual way to ask for this, but it only bubbles
   until it finds an ancestor that accepts, and every LWC component that
   imports these fixtures accepts its own updates. So the reload has to
   be explicit. It costs the map's zoom and the panel's open record, and
   buys a page that always matches the file.
*/
if (import.meta.hot) {
    import.meta.hot.accept(() => {
        window.location.reload();
    });
}
