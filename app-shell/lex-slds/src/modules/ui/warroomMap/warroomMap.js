import { LightningElement, api } from 'lwc';
import { US_GEO, project } from 'data/warroomGeo';
import { WARROOM_METROS, TONE_LEGEND, TONE_ORDER, CHANNELS, getHeadlineForRecord } from 'data/warroom';

/**
 * ui-warroom-map. The US bubble map at the top of the Overview tab.
 *
 * Three levels of detail, driven by zoom. Zoomed out you get one bubble
 * per metro, sized so its area is proportional to how many records sit
 * inside it. Past `CARD_ZOOM_START` the bubbles cross-fade into one mini
 * card per record. Past `DETAIL_ZOOM_START` each card's placeholder bars
 * clear out and the actual conversation takes their place: channel, who,
 * and the last thing said. `MAX_ZOOM` stops the range at the size where
 * that is readable, rather than going on until two cards fill the frame.
 * Hovering a card raises a detail popover at any zoom.
 * This mirrors the emotion map in the bea wallboard prototype, adapted
 * to SLDS tokens and to records rather than emotions.
 *
 * The map lives in one fixed 640x400 viewBox that CSS scales to the
 * column width, so unlike the other d3 charts in this app there is no
 * imperative render pass, no `lwc:dom="manual"`, and no resize observer.
 * Geometry is computed once per data change and the template walks the
 * result.
 *
 * The map draws in two layers. Geography and cards sit in the scaled
 * world, because a card has to grow with the zoom before its type is
 * readable. Bubbles sit outside it and are placed by hand, because a pin
 * and its label should hold their size and only move: scaled along with
 * the country, a metro label at 3x read as a headline lying across it.
 *
 * Zoom and pan are the exception to the no-imperative-render rule. Most
 * of a pan re-renders nothing: the transforms, the two cross-fade
 * opacities, and the pointer-events switch are written straight onto the
 * DOM in `_applyView`, because routing a wheel event through reactive
 * state would rebuild the scene per tick.
 *
 * What the cards cost is bounded by the frame rather than by how many
 * records there are. Only the ones near the viewport are in the DOM, and
 * only past the zoom where the type is legible do they carry their
 * conversation. See `_syncCards`.
 *
 * Everything else visual is a CSS class rather than an inline fill,
 * which is what lets the map follow light and dark mode.
 */

// --- Bubbles ---------------------------------------------------------------

// Radius scales with the square root of the volume so that area, not
// radius, carries the number. Doubling the conversations grows the bubble
// by about 40% across, which is what the eye reads as twice as much. The
// scale is relative to the busiest metro rather than absolute, so the
// spread stays legible whatever the numbers are retuned to.
const MIN_RADIUS = 4;
const MAX_RADIUS = 17;
const PEAK_VOLUME = Math.max(...WARROOM_METROS.map((metro) => metro.volume));
const RING_GAP = 4;
const LABEL_GAP = 11;
const LABEL_GAP_ABOVE = 6;
// Metros quieter than this stay unlabeled, otherwise southern California
// and the northeast turn into a wall of overlapping text.
const MIN_LABELLED_VOLUME = 600;
// Below this radius a four-character count does not fit inside the
// bubble. Quieter metros carry their number in the tooltip instead.
const MIN_INSET_COUNT_RADIUS = 9.5;

/** Compact enough to sit inside a bubble: 3180 reads as 3.2k. */
function compactCount(value) {
    if (value < 1000) {
        return String(value);
    }
    return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`;
}

// --- Cards -----------------------------------------------------------------

// Card geometry is in viewBox units, so cards scale with the map and a
// layout that does not overlap at one zoom does not overlap at any. The
// card is large enough that its body can carry real type once zoomed,
// which is why the gap between cards is kept to almost nothing: a wide
// card with a hairline gutter reads as a dense field, where the earlier
// small card with a wide gutter read as scattered confetti.
const CARD_W = 24;
const CARD_H = 22;
const CARD_GAP = 1.5;
// All four corners rounded, which is what SLDS 2 asks of a container. At
// the zoom where the detail layer finishes fading in, 2 units lands near
// 0.625rem, between `--slds-g-radius-border-2` and `-3`. The tone strip
// is inset rather than full-bleed so it has nothing to do with the
// bottom radius. Identical for every card because each sits in its own
// translated group.
const CARD_BODY_PATH =
    'M0,2 A2,2 0 0 1 2,0 L22,0 A2,2 0 0 1 24,2 L24,20 A2,2 0 0 1 22,22 L2,22 A2,2 0 0 1 0,20 Z';
const CARD_HEADER_PATH = 'M0,2 A2,2 0 0 1 2,0 L22,0 A2,2 0 0 1 24,2 L24,5 L0,5 Z';
const CARD_PAD = 1.7;
const CARD_INNER_W = CARD_W - CARD_PAD * 2;

// The channel glyphs are drawn in a roughly 4-unit box, well over the
// cap height of the label they sit beside, which made the header read as
// an icon with some text after it. Half brings the glyph to about the
// label's own height so the two read as one line, and the offset centers
// it in the header band. The label starts just clear of the glyph's
// right edge (see CHANNEL_LABEL_X).
const ICON_SCALE = 0.5;
const CARD_ICON_TRANSFORM = `translate(1.56, 1.5) scale(${ICON_SCALE})`;
const CHANNEL_LABEL_X = 4.1;

// Golden angle, so cards spiralling out from a metro land in a sunflower
// pack rather than in visible arms.
const GOLDEN_ANGLE = 2.39996;
// In a sunflower the n-th point sits at radius c*sqrt(n), which means
// every point owns pi*c^2 of area. Solving that against one card's
// footprint is what keeps the field dense: set c to the card's own width
// instead and each card claims three times the room it needs, which is
// what made the earlier layout read as scattered. The 1.12 is slack, so
// the first candidate usually clears and the search does not spiral far
// out looking for a gap.
const CARD_SPACING =
    1.12 * Math.sqrt(((CARD_W + CARD_GAP) * (CARD_H + CARD_GAP)) / Math.PI);
// A card in the last metro laid out has to spiral past everything the
// earlier ones claimed, so the ceiling has to clear the whole field, not
// one metro's worth. Running out drops the card on its metro center,
// under its neighbours.
const MAX_CARD_STEPS = 1600;

// Rough advance width per character as a fraction of font size, used to
// pre-truncate strings. SVG has no text-overflow, and measuring 63 cards
// of live text would cost a layout pass each. Erring wide costs a little
// unused space; erring narrow spills text past the card edge.
const CHAR_RATIO = 0.56;

// --- Zoom ------------------------------------------------------------------

// Cards are laid out at a fixed fraction of their drawn footprint and
// never rescale on their own. An earlier version grew each metro's
// cluster as the zoom crossed into the detail band, which meant every
// wheel tick moved every card relative to the map beneath it: the card
// you were pointing at slid out from under the cursor while you zoomed
// at it. Zoom is now a single affine transform over the whole scene, so
// the point you point at is the point you get. Anything that has to
// change with the zoom does it through opacity, which moves nothing.
//
// The fraction is what keeps the field dense while the cards are still
// placeholders. Being uniform, it preserves the packing the collision
// layout solved for.
const CARD_WORLD_SCALE = 0.52;

// The collision layout runs in map units, which is where a card actually
// lands, rather than in the card's own units. Laying out in card units
// and contracting the result by the scale above made the search believe
// the map was full at a few hundred cards while the rendered field
// covered a fifth of it, so the overflow piled up on the metro centers.
const CARD_W_MAP = CARD_W * CARD_WORLD_SCALE;
const CARD_H_MAP = CARD_H * CARD_WORLD_SCALE;
const CARD_GAP_MAP = CARD_GAP * CARD_WORLD_SCALE;
const CARD_SPACING_MAP = CARD_SPACING * CARD_WORLD_SCALE;

// How far past the frame the card list reaches. Cards are rebuilt only
// when the view leaves the window they were built for, so a slow drag
// re-renders a few times instead of once a frame. Wider costs nodes,
// narrower costs rebuilds.
const CULL_MARGIN = 0.25;

// A card's on-screen size is zoom * CARD_WORLD_SCALE, in multiples of
// its drawn footprint. The zoom thresholds are written as the on-screen
// size they belong at and converted, because "the card is twice the size
// it was drawn" is something you can check by eye and "zoom is 4.23" is
// not.
const atCardSize = (size) => size / CARD_WORLD_SCALE;

const MIN_ZOOM = 1;
// Far enough in for body copy to land around the normal 13px reading size,
// and no further. Four card-sizes left the preview copy near 10px on a
// typical Overview frame, which was technically present but not legible.
const MAX_ZOOM = atCardSize(5);
const ZOOM_STEP = 1.45;
// The quiet gap that ends a scroll gesture. A trackpad flick arrives as a
// burst a frame or two apart and keeps coming while momentum decays, so
// anything above a few frames reads as the same gesture. Used by the
// detent the map holds at either end of the zoom range: see handleWheel.
const WHEEL_GESTURE_GAP = 220;
// Bubbles hold until the first, are fully cards by the second.
const CARD_ZOOM_START = atCardSize(1.05);
const CARD_ZOOM_FULL = atCardSize(1.6);
// Past this the cards take the clicks and the bubbles stop taking them.
const CARD_HANDOVER = 0.5;
// The card body starts as placeholder bars and becomes the actual
// conversation only once the body type is large enough to read. Keeping
// the skeleton longer avoids showing faint 7px copy midway through zoom.
const DETAIL_ZOOM_START = atCardSize(3);
const DETAIL_ZOOM_FULL = atCardSize(4.2);
// The bars and the conversation hand off inside that window rather than
// cross-fading through it. Fading both at the same rate left them near half
// opacity together through the middle, which read as text printed over
// smudges. The bars instead clear out early, while the type is still too
// small to read and losing the placeholder costs nothing, and the text then
// comes up on its own and fast. The pair only ever meets at zero, so the
// body is blank for a hair of the zoom range and never muddy.
const SKELETON_FADE_END = 0.18;
const DETAIL_FADE_START = 0.18;
const DETAIL_FADE_END = 0.5;

const TOOLTIP_W = 240;
// The thread holds its height for the whole exchange, so the popover is
// this tall from the moment it opens and can be kept off the bottom
// edge without measuring it. Sized for the tallest case, which is a
// record carrying two topic badges that wrap onto their own row.
const TOOLTIP_H = 264;

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Characters that fit across `width` viewBox units at `fontSize`. */
function budget(width, fontSize) {
    return Math.floor(width / (fontSize * CHAR_RATIO));
}

function truncate(text, width, fontSize) {
    const max = budget(width, fontSize);
    return text.length > max ? `${text.slice(0, Math.max(1, max - 1)).trimEnd()}…` : text;
}

/** Greedy word wrap to at most `lines` lines, ellipsing the overflow. */
function wrap(text, width, fontSize, lines) {
    const max = budget(width, fontSize);
    const words = text.split(' ');
    const out = [];
    let current = '';

    words.forEach((word) => {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= max) {
            current = candidate;
            return;
        }
        if (current) {
            out.push(current);
        }
        current = word;
    });
    if (current) {
        out.push(current);
    }

    if (out.length > lines) {
        out.length = lines;
        out[lines - 1] = truncate(`${out[lines - 1]} …`, width, fontSize);
    }
    return out;
}

function hashOf(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i += 1) {
        hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
    }
    return hash;
}

/**
 * Splits a record's tone into a primary and a neighbouring secondary.
 * A tone is a rollup of many scored touches, so both the popover and the
 * card's footer strip show the mix rather than the single label. Derived
 * from the id, not from Math.random, so the split does not reshuffle
 * every time you hover the same card.
 */
function toneSplit(record) {
    const hash = hashOf(record.id);
    const index = TONE_ORDER.indexOf(record.tone);
    const hotter = index > 0 ? index - 1 : index + 1;
    const cooler = index < TONE_ORDER.length - 1 ? index + 1 : index - 1;
    const secondary = TONE_ORDER[hash % 2 === 0 ? hotter : cooler];
    const primaryPct = 52 + (hash % 24);

    return [
        { tone: record.tone, pct: primaryPct },
        { tone: secondary, pct: 100 - primaryPct }
    ];
}

/**
 * The same split, laid out as the card's footer strip. Inset to the
 * card's own padding rather than run full-bleed, so it reads as a measure
 * inside the container and stays clear of the rounded bottom corners.
 */
function footerStrip(record) {
    let x = CARD_PAD;
    return toneSplit(record).map((block) => {
        const width = (CARD_INNER_W * block.pct) / 100;
        const segment = {
            key: block.tone,
            x: Number(x.toFixed(2)),
            width: Number(width.toFixed(2)),
            segmentClass: `warroom-map__card-strip warroom-map__card-strip_${block.tone}`
        };
        x += width;
        return segment;
    });
}

// Body type sizes, in viewBox units, mirroring the sizes the stylesheet
// paints with. Only the ones that gate wrapping live here; the rest are
// laid out in the template. At the zoom where the detail layer finishes
// fading in these land between 8 and 10 CSS pixels.
const FONT_NAME = 1.8;
const FONT_SUBJECT = 1.55;
const FONT_BODY = 1.4;
const FONT_BUBBLE = 1.3;
const FONT_SPEAKER = 1.15;
const LINE_H = 1.9;

const AGO_LABELS = ['2m ago', '14m ago', '38m ago', '1h ago', '3h ago', 'Yesterday'];

function agoFor(record) {
    return record.live ? 'Live now' : AGO_LABELS[hashOf(record.id) % AGO_LABELS.length];
}

// Body copy for each channel. Every pool is written to the width the
// card gives it, two lines of roughly 26 characters for a thread, 20 for
// a chat bubble, 19 for a transcript turn, so nothing has to be clipped.
// A card picks its line by record hash and keeps it across renders.

const THREAD_PREVIEWS = [
    'Sharing the rollout plan from last week.',
    'Security answers your team asked for.',
    'Pilot scope, sized for one team to start.',
    'Confirming numbers for the 200-seat tier.',
    'Three references in your space, intros ready.',
    'Breaking down what the pricing page covers.',
    'Quick recap and what happens next.',
    'Comparison against the vendor you named.',
    'Migration timeline you asked about.',
    'What changes for your admins on day one.',
    'Answering the two questions from Tuesday.',
    'The ROI model, filled in with your numbers.',
    'Holding your slot until Friday.',
    'Short note before your renewal date.',
    'One number that matters for your quarter.',
    'Case study from a team your size.'
];

const CHAT_OPENERS = [
    'Does this work with our CRM?',
    'What does onboarding look like?',
    'Can you price a smaller team?',
    'We are mid-renewal, can we start?',
    'Who runs security review here?',
    'How fast can a pilot run?',
    'Is there a nonprofit rate?',
    'Can we export our data out?',
    'What happens after the pilot?',
    'Do you support SSO on this tier?',
    'Can my admin see a sandbox?',
    'How many seats to get started?'
];

const CALL_TURNS = [
    ['We are comparing two vendors.', 'Sending the comparison now.'],
    ['Budget is approved this quarter.', 'Looping in our security lead.'],
    ['Could we pilot with one team?', 'Yes, a two-week pilot works.'],
    ['Timing is tight for a Q3 rollout.', 'We can stage it across releases.'],
    ['Who else have you done this with?', 'Sending three references today.'],
    ['Send pricing for 200 seats.', 'Pricing goes out this afternoon.'],
    ['Our renewal lands in March.', 'I will hold the terms until then.'],
    ['Legal needs the DPA first.', 'Sending it over within the hour.'],
    ['Can you walk my team through it?', 'Booking a 30 minute session.'],
    ['We are mid ERP migration.', 'Then I will check back after it lands.'],
    ['Procurement wants a second quote.', 'I can put one together today.'],
    ['Who owns support after launch?', 'A named CSM, from day one.']
];

// What comes back on a thread we opened. Chat and phone already carry
// both sides; an outbound email only carries ours.
const REPLY_LINES = [
    'Forwarding this to my team now.',
    'Helpful, thank you.',
    'Let me check with finance.',
    'Can we get that in writing?',
    'Who should I loop in here?',
    'What is the timeline on that?',
    'Sending two dates that work.',
    'We will review it this week.'
];

const CHAT_REPLY = 'Let me look into this…';

/**
 * The exchange a hover plays out, as two turns. Drawn from the same
 * pools by the same hash the card uses, so the popover is the card's own
 * conversation rather than a second one invented for the hover.
 *
 * Chat and phone open with the prospect. A thread is outbound, so it
 * opens with us and the reply comes back the other way.
 */
function chatScript(record) {
    const hash = hashOf(record.id);

    if (record.channel === 'chat') {
        return [
            { who: 'them', text: CHAT_OPENERS[hash % CHAT_OPENERS.length] },
            { who: 'agent', text: CHAT_REPLY }
        ];
    }
    if (record.channel === 'phone') {
        const [theirs, ours] = CALL_TURNS[hash % CALL_TURNS.length];
        return [
            { who: 'them', text: theirs },
            { who: 'agent', text: ours }
        ];
    }
    return [
        { who: 'agent', text: THREAD_PREVIEWS[hash % THREAD_PREVIEWS.length] },
        { who: 'them', text: REPLY_LINES[hash % REPLY_LINES.length] }
    ];
}

/**
 * The hover plays the exchange rather than printing it: a beat on the
 * typing indicator, the message, the same again for the reply, and then
 * the indicator comes back up because the thread is still open. Two
 * seconds end to end, inside how long a pointer rests on a card.
 *
 * `typing` is which turn's speaker has the indicator, or null. The last
 * beat points back at the first speaker, who is whoever did not just
 * send.
 */
const CHAT_BEATS = [
    { at: 0, shown: 0, typing: 0 },
    { at: 420, shown: 1, typing: null },
    { at: 780, shown: 1, typing: 1 },
    { at: 1520, shown: 2, typing: null },
    { at: 1960, shown: 2, typing: 0 }
];

/** Email and social threads: subject line over a two-line preview. */
function threadBody(preview) {
    return {
        previewLines: wrap(preview, CARD_INNER_W, FONT_BODY, 2).map((text, index) => ({
            key: `p${index}`,
            text,
            y: 13.4 + index * LINE_H
        }))
    };
}

/**
 * Chat: the prospect's last message, then the agent's reply, so the card
 * reads as a two-sided conversation even at thumbnail size.
 */
function chatBody(preview) {
    const inWidth = 17;
    const inLines = wrap(preview, inWidth - 2.2, FONT_BUBBLE, 2);
    const inHeight = 1.4 + inLines.length * 1.7;

    // The reply is one fixed line, so the bubble is sized to hug it
    // rather than the other way round.
    const reply = CHAT_REPLY;
    const outWidth = Math.min(
        CARD_INNER_W,
        reply.length * CHAR_RATIO * FONT_BUBBLE + 2.2
    );
    const outX = CARD_W - CARD_PAD - outWidth;
    const outY = 9.4 + inHeight + 1.1;

    return {
        inBubble: {
            y: 9.4,
            width: inWidth,
            height: inHeight,
            lines: inLines.map((text, index) => ({
                key: `i${index}`,
                text,
                y: 9.4 + 1.9 + index * 1.7
            }))
        },
        outBubble: {
            x: Number(outX.toFixed(2)),
            y: outY,
            width: Number(outWidth.toFixed(2)),
            height: 3.1,
            textX: Number((outX + outWidth / 2).toFixed(2)),
            lines: [{ key: 'o0', text: reply, y: outY + 1.9 }]
        }
    };
}

// Speaker labels sit in their own gutter so the two turns line up.
const SPEAKER_W = 5.2;
const TRANSCRIPT_X = 7.2;
const TRANSCRIPT_W = CARD_W - CARD_PAD - TRANSCRIPT_X;

/**
 * Phone: a two-turn transcript, starting in the slot a thread uses for
 * its subject. A waveform was decoration, saying only that a call
 * happened, which the channel header had already said. The transcript
 * does the job the subject and preview do on an email, which is tell you
 * where the conversation got to. Call length moves down to the footer so
 * both turns get their two lines.
 */
function callBody(record, hash) {
    const seconds = 40 + (hash % 500);
    const [prospectText, agentText] = CALL_TURNS[hash % CALL_TURNS.length];

    const build = (key, label, text, top) => ({
        key,
        label: truncate(label, SPEAKER_W, FONT_SPEAKER),
        y: top,
        lines: wrap(text, TRANSCRIPT_W, FONT_BODY, 2).map((line, index) => ({
            key: `${key}${index}`,
            text: line,
            y: top + index * LINE_H
        }))
    });

    const prospect = build('p', record.name.split(' ')[0], prospectText, 11.1);
    const agent = build('a', 'Agent', agentText, 11.1 + prospect.lines.length * LINE_H + 0.5);

    return {
        duration: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
        turns: [prospect, agent]
    };
}

// Collision cells are exactly one card's footprint, so a candidate can
// only clash with something in its own cell or one of the eight around
// it. Testing against every card already placed made the layout pass
// quadratic, which was a few hundred milliseconds of the first paint
// once the sample grew into the hundreds.
const CELL_W = CARD_W_MAP + CARD_GAP_MAP;
const CELL_H = CARD_H_MAP + CARD_GAP_MAP;

function makeSpotGrid() {
    const cells = new Map();
    const keyOf = (x, y) => `${Math.floor(x / CELL_W)},${Math.floor(y / CELL_H)}`;

    return {
        clash(x, y) {
            const col = Math.floor(x / CELL_W);
            const row = Math.floor(y / CELL_H);
            for (let c = col - 1; c <= col + 1; c += 1) {
                for (let r = row - 1; r <= row + 1; r += 1) {
                    const bucket = cells.get(`${c},${r}`);
                    if (!bucket) {
                        continue;
                    }
                    for (let i = 0; i < bucket.length; i += 1) {
                        if (
                            Math.abs(bucket[i].x - x) < CELL_W &&
                            Math.abs(bucket[i].y - y) < CELL_H
                        ) {
                            return true;
                        }
                    }
                }
            }
            return false;
        },
        add(x, y) {
            const key = keyOf(x, y);
            const bucket = cells.get(key);
            if (bucket) {
                bucket.push({ x, y });
            } else {
                cells.set(key, [{ x, y }]);
            }
        }
    };
}

export default class WarroomMap extends LightningElement {
    geo = US_GEO;
    legend = TONE_LEGEND.map((item) => ({
        ...item,
        swatchClass: `warroom-map__legend-swatch warroom-map__legend-swatch_${item.id}`
    }));
    cardBodyPath = CARD_BODY_PATH;
    cardHeaderPath = CARD_HEADER_PATH;
    cardIconTransform = CARD_ICON_TRANSFORM;
    channelLabelX = CHANNEL_LABEL_X;
    // The tone-mix strip along the bottom of a card. Parked: the hover
    // popover already breaks the mix out, and the header tint carries the
    // tone on the card itself. `footerStrip` still runs, so flipping this
    // back is all it takes.
    showCardStrip = false;
    // The scroll-to-zoom hint under the legend keys. Parked: flip it back
    // on if the gesture needs advertising again.
    showLegendNote = false;
    // Constant, and deliberately so. See CARD_WORLD_SCALE.
    clusterTransform = `scale(${CARD_WORLD_SCALE})`;

    bubbles = [];
    cardGroups = [];
    // Whether the cards in the DOM carry their conversation. Off, a card
    // is only its body, its bars and its footer.
    detailOn = false;
    tooltip = null;
    tooltipStyle = '';
    zoomedIn = false;

    _records = [];
    _byId = new Map();
    _selectedMetro = null;

    // Every card's place on the map, solved once. What reaches the DOM is
    // whichever slice of this the frame is looking at.
    _layout = [];
    _window = null;
    _plainCards = new Map();
    _detailCards = new Map();
    _frame = 0;

    // The hover conversation, and the timers playing it out.
    _chatBase = null;
    _chatScript = [];
    _chatTimers = [];

    // Deliberately not reactive. See the class comment.
    _zoom = MIN_ZOOM;
    _panX = 0;
    _panY = 0;
    _dragging = false;
    _dragX = 0;
    _dragY = 0;
    _dragScale = 1;
    // Wheel gesture bookkeeping for the end-of-range detent. See
    // handleWheel.
    _lastWheelAt = 0;
    _zoomDetent = false;

    @api
    get records() {
        return this._records;
    }
    set records(value) {
        this._records = Array.isArray(value) ? value : [];
        this._byId = new Map(this._records.map((record) => [record.id, record]));
        this._plainCards.clear();
        this._detailCards.clear();
        this._window = null;
        this._buildBubbles();
        this._layoutCards();
        this._syncCards();
    }

    @api
    get selectedMetro() {
        return this._selectedMetro;
    }
    set selectedMetro(value) {
        this._selectedMetro = value || null;
        this._buildBubbles();
    }

    renderedCallback() {
        this._applyView();
    }

    disconnectedCallback() {
        if (this._frame) {
            cancelAnimationFrame(this._frame);
            this._frame = 0;
        }
        this._stopChat();
    }

    get mapLabel() {
        const total = this.bubbles.reduce((sum, bubble) => sum + bubble.volume, 0);
        return `Outbound activity map, ${total.toLocaleString()} conversations across ${this.bubbles.length} metros`;
    }

    get zoomOutDisabled() {
        return this._zoom <= MIN_ZOOM;
    }

    get zoomInDisabled() {
        return this._zoom >= MAX_ZOOM;
    }

    // --- Bubbles -------------------------------------------------------

    /**
     * The bubble takes the tone most of its records share, so the color
     * describes the bulk of the metro rather than its single hottest
     * record. Ties go to the hotter tone.
     */
    _dominantTone(records) {
        const counts = new Map();
        records.forEach((record) => counts.set(record.tone, (counts.get(record.tone) || 0) + 1));

        return TONE_ORDER.reduce((best, tone) => {
            const count = counts.get(tone) || 0;
            return count > (counts.get(best) || 0) ? tone : best;
        }, TONE_ORDER[TONE_ORDER.length - 1]);
    }

    _groupByMetro() {
        const byMetro = new Map();
        this._records.forEach((record) => {
            const bucket = byMetro.get(record.metro);
            if (bucket) {
                bucket.push(record);
            } else {
                byMetro.set(record.metro, [record]);
            }
        });
        return byMetro;
    }

    _buildBubbles() {
        const byMetro = this._groupByMetro();

        this.bubbles = WARROOM_METROS.map((metro) => {
            const records = byMetro.get(metro.id);
            const point = records && records.length ? project(metro.lng, metro.lat) : null;
            if (!point) {
                return null;
            }

            // Size and label come off the metro's conversation volume.
            // The records are the sample you can drill into, and they are
            // far fewer, so using them here would draw a quiet map over a
            // busy one.
            const volume = metro.volume;
            const liveCount = records.filter((record) => record.live).length;
            const tone = this._dominantTone(records);
            const selected = metro.id === this._selectedMetro;
            const radius =
                MIN_RADIUS + (MAX_RADIUS - MIN_RADIUS) * Math.sqrt(volume / PEAK_VOLUME);

            const classes = ['warroom-map__bubble', `warroom-map__bubble_${tone}`];
            if (selected) {
                classes.push('warroom-map__bubble_selected');
            }

            const liveSuffix = liveCount ? ', live right now' : '';
            return {
                id: metro.id,
                label: metro.label,
                volume,
                count: compactCount(volume),
                // World coordinates, not a transform: the pin layer is
                // unscaled, so `_applyView` maps these through the
                // current zoom and pan on every frame.
                x: Number(point.x.toFixed(1)),
                y: Number(point.y.toFixed(1)),
                radius,
                ringRadius: radius + RING_GAP,
                labelY: metro.labelAbove ? -(radius + LABEL_GAP_ABOVE) : radius + LABEL_GAP,
                pulses: liveCount > 0,
                selected,
                showCount: radius >= MIN_INSET_COUNT_RADIUS,
                showLabel: volume >= MIN_LABELLED_VOLUME || selected,
                groupClass: classes.join(' '),
                buttonLabel: `${metro.label}, ${volume.toLocaleString()} conversations${liveSuffix}`
            };
        })
            .filter(Boolean)
            // Draw the big ones first so a small neighbour is never buried
            // under a bubble it overlaps.
            .sort((a, b) => b.volume - a.volume);
    }

    // --- Cards ---------------------------------------------------------

    /**
     * Walk a sunflower spiral out from the metro center until the card
     * clears everything already placed. Densest metros are laid out
     * first so they claim the space nearest their own center and the
     * sparse ones fill in around them.
     *
     * Collision is checked against every card, not only against the same
     * metro's, which is what keeps the Bay Area's from growing over Los
     * Angeles. Cards therefore sit near their metro rather than exactly
     * on it: at this zoom the question has already narrowed to "who is in
     * here", so the tradeoff runs the other way than it does for the
     * bubbles.
     */
    _findCardSpot(center, grid) {
        for (let step = 0; step < MAX_CARD_STEPS; step += 1) {
            const angle = step * GOLDEN_ANGLE;
            const radius = CARD_SPACING_MAP * Math.sqrt(step);
            const x = clamp(
                center.x + radius * Math.cos(angle),
                CARD_W_MAP,
                US_GEO.width - CARD_W_MAP
            );
            const y = clamp(
                center.y + radius * Math.sin(angle),
                CARD_H_MAP,
                US_GEO.height - CARD_H_MAP
            );
            if (!grid.clash(x, y)) {
                grid.add(x, y);
                return { x, y };
            }
        }
        return { x: center.x, y: center.y };
    }

    /**
     * Solves where every card sits, once, and keeps the answer. Nothing
     * here reaches the DOM: `_syncCards` decides what does.
     *
     * Cards are grouped by metro, and each group is positioned at its
     * metro center with its cards offset from there rather than placed in
     * absolute map coordinates. That is what lets the group draw at a
     * fraction of the laid-out size as one unit (see CARD_WORLD_SCALE).
     */
    _layoutCards() {
        const byMetro = this._groupByMetro();
        const grid = makeSpotGrid();
        const layout = [];

        const metros = WARROOM_METROS.filter((metro) => byMetro.has(metro.id)).sort(
            (a, b) => byMetro.get(b.id).length - byMetro.get(a.id).length
        );

        metros.forEach((metro) => {
            const center = project(metro.lng, metro.lat);
            if (!center) {
                return;
            }
            const groupTranslate = `translate(${center.x.toFixed(1)}, ${center.y.toFixed(1)})`;
            byMetro.get(metro.id).forEach((record) => {
                const spot = this._findCardSpot(center, grid);
                // The spot is a card center in map units, and the group
                // above already sits on the metro and scales down, so
                // undo both to get the offset the card draws at.
                const offsetX = (spot.x - center.x) / CARD_WORLD_SCALE - CARD_W / 2;
                const offsetY = (spot.y - center.y) / CARD_WORLD_SCALE - CARD_H / 2;
                layout.push({
                    record,
                    metroId: metro.id,
                    metroLabel: metro.label,
                    groupTranslate,
                    x: spot.x,
                    y: spot.y,
                    translate: `translate(${offsetX.toFixed(1)}, ${offsetY.toFixed(1)})`
                });
            });
        });

        this._layout = layout;
    }

    /** The map region the frame is currently showing, in map units. */
    _viewRect() {
        return {
            x: -this._panX / this._zoom,
            y: -this._panY / this._zoom,
            w: US_GEO.width / this._zoom,
            h: US_GEO.height / this._zoom
        };
    }

    /**
     * Puts the cards the frame can see into the DOM, and nothing else.
     *
     * Every card at once was a five-figure count of SVG nodes sitting
     * there at all times, most of them off-screen or behind bubbles, and
     * the zoom writes custom properties on the svg root, so each wheel
     * tick invalidated style for all of them. Culling to the frame is
     * what makes the cost track what you can see rather than how many
     * records exist. The conversation layer is built only once the type
     * is large enough to read, which is the half of a card that carries
     * most of its nodes.
     */
    _syncCards() {
        if (this._zoom < CARD_ZOOM_START) {
            if (this.cardGroups.length) {
                this.cardGroups = [];
                this._window = null;
            }
            return;
        }

        const view = this._viewRect();
        const detail = this._zoom >= DETAIL_ZOOM_START;
        const held = this._window;
        const settled =
            detail === this.detailOn &&
            held &&
            view.x >= held.x &&
            view.y >= held.y &&
            view.x + view.w <= held.x + held.w &&
            view.y + view.h <= held.y + held.h;
        if (settled) {
            return;
        }

        const padX = view.w * CULL_MARGIN;
        const padY = view.h * CULL_MARGIN;
        const win = {
            x: view.x - padX,
            y: view.y - padY,
            w: view.w + padX * 2,
            h: view.h + padY * 2
        };
        const halfW = CARD_W_MAP / 2;
        const halfH = CARD_H_MAP / 2;

        const groups = new Map();
        this._layout.forEach((item) => {
            if (item.x + halfW < win.x || item.x - halfW > win.x + win.w) {
                return;
            }
            if (item.y + halfH < win.y || item.y - halfH > win.y + win.h) {
                return;
            }
            let group = groups.get(item.metroId);
            if (!group) {
                group = { id: item.metroId, translate: item.groupTranslate, cards: [] };
                groups.set(item.metroId, group);
            }
            group.cards.push(this._cardFor(item, detail));
        });

        this.detailOn = detail;
        this.cardGroups = [...groups.values()];
        this._window = win;
    }

    /**
     * Word wrapping a conversation is the expensive part of a card, so a
     * card built once is kept. Panning back over a metro you have already
     * been through costs a map lookup.
     */
    _cardFor(item, detail) {
        const cache = detail ? this._detailCards : this._plainCards;
        const held = cache.get(item.record.id);
        if (held) {
            return held;
        }

        const record = item.record;
        const card = {
            ...(detail ? this._cardContent(record) : null),
            id: record.id,
            translate: item.translate,
            groupClass: `warroom-map__card warroom-map__card_${record.tone}`,
            live: record.live,
            strip: footerStrip(record),
            buttonLabel: `${record.name}, ${record.typeLabel}, ${item.metroLabel}`
        };
        cache.set(record.id, card);
        return card;
    }

    /**
     * The card's zoomed-in face. Built ahead of the render rather than in
     * a getter because it involves word wrapping, and the template walks
     * it on every card on screen.
     */
    _cardContent(record) {
        const channel = CHANNELS[record.channel] || CHANNELS.email;
        const subject = getHeadlineForRecord(record.id);
        const hash = hashOf(record.id);

        const isChat = record.channel === 'chat';
        const isCall = record.channel === 'phone';
        let body;
        if (isChat) {
            body = chatBody(CHAT_OPENERS[hash % CHAT_OPENERS.length]);
        } else if (isCall) {
            body = callBody(record, hash);
        } else {
            body = threadBody(THREAD_PREVIEWS[hash % THREAD_PREVIEWS.length]);
        }

        // A call has no subject line, so its length rides the footer
        // instead of taking a body line of its own.
        const ago = agoFor(record);

        return {
            ...body,
            isChat,
            isCall,
            isThread: !isChat && !isCall,
            channelLabel: channel.label,
            channelIcon: channel.icon,
            name: truncate(record.name, CARD_INNER_W, FONT_NAME),
            subject: truncate(subject, CARD_INNER_W, FONT_SUBJECT),
            ago: isCall ? `${body.duration} call · ${ago}` : ago
        };
    }

    // --- Zoom and pan --------------------------------------------------

    /**
     * Coalesces the view write to one a frame. A trackpad delivers wheel
     * and pointer events faster than the screen refreshes, and every one
     * of them used to walk the DOM and set the custom properties that
     * drive the cross-fade.
     */
    _scheduleView() {
        if (this._frame) {
            return;
        }
        this._frame = requestAnimationFrame(() => {
            this._frame = 0;
            this._syncCards();
            this._applyView();
        });
    }

    /**
     * Writes the viewport transform and the bubble/card cross-fade
     * straight to the DOM. Called on every frame of a zoom or a drag, so
     * it must not touch reactive state.
     */
    _applyView() {
        const svg = this.template.querySelector('.warroom-map__svg');
        if (!svg) {
            return;
        }

        const pan = `translate(${this._panX.toFixed(2)} ${this._panY.toFixed(2)})`;
        const world = `${pan} scale(${this._zoom.toFixed(3)})`;
        this.template.querySelectorAll('.warroom-map__world').forEach((group) => {
            group.setAttribute('transform', world);
        });

        // Pins carry the same pan and the same projected position, but
        // none of the scale, so they stay glued to their city at the size
        // they were drawn.
        this.template.querySelectorAll('.warroom-map__bubble').forEach((pin) => {
            const x = this._panX + Number(pin.dataset.x) * this._zoom;
            const y = this._panY + Number(pin.dataset.y) * this._zoom;
            pin.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        });

        const cardT = clamp((this._zoom - CARD_ZOOM_START) / (CARD_ZOOM_FULL - CARD_ZOOM_START), 0, 1);
        const detailT = clamp(
            (this._zoom - DETAIL_ZOOM_START) / (DETAIL_ZOOM_FULL - DETAIL_ZOOM_START),
            0,
            1
        );
        const skeletonT = clamp(detailT / SKELETON_FADE_END, 0, 1);
        const textT = clamp(
            (detailT - DETAIL_FADE_START) / (DETAIL_FADE_END - DETAIL_FADE_START),
            0,
            1
        );

        // Written on the two layers rather than on the svg, so changing
        // them invalidates the style of the subtree that reads them and
        // not of every node on the map.
        const pins = this.template.querySelector('.warroom-map__bubbles');
        const cards = this.template.querySelector('.warroom-map__cards');
        pins.style.setProperty('--warroom-bubble-opacity', String(1 - cardT));
        cards.style.setProperty('--warroom-card-opacity', String(cardT));
        cards.style.setProperty('--warroom-skeleton-opacity', String(1 - skeletonT));
        cards.style.setProperty('--warroom-detail-opacity', String(textT));

        svg.classList.toggle('warroom-map__svg_cards', cardT > CARD_HANDOVER);
        svg.classList.toggle('warroom-map__svg_pannable', this._zoom > MIN_ZOOM);
    }

    /** Keeps the projected map covering the frame at every zoom level. */
    _clampPan() {
        const minX = US_GEO.width * (1 - this._zoom);
        const minY = US_GEO.height * (1 - this._zoom);
        this._panX = clamp(this._panX, minX, 0);
        this._panY = clamp(this._panY, minY, 0);
    }

    /** Zooms about a point given in viewBox units, so it stays put. */
    _zoomAbout(x, y, nextZoom) {
        const zoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
        if (zoom === this._zoom) {
            return;
        }
        const worldX = (x - this._panX) / this._zoom;
        const worldY = (y - this._panY) / this._zoom;
        this._zoom = zoom;
        this._panX = x - worldX * zoom;
        this._panY = y - worldY * zoom;
        this._clampPan();
        this._afterZoom();
    }

    _afterZoom() {
        this._scheduleView();
        this._hideTooltip();
        const zoomed = this._zoom > MIN_ZOOM;
        if (zoomed !== this.zoomedIn) {
            this.zoomedIn = zoomed;
        }
    }

    /**
     * The svg's own scale, matching `preserveAspectRatio="xMidYMid meet"`:
     * the drawing is fitted inside the box, so the looser axis is the one
     * that ends up with a gutter.
     */
    _fitScale(rect) {
        return Math.min(rect.width / US_GEO.width, rect.height / US_GEO.height) || 1;
    }

    /**
     * Pointer position in viewBox units. The drawing is centered in the
     * box, so the gutter on the looser axis comes off the pointer before
     * the scale does.
     */
    _toViewBox(event) {
        const svg = this.template.querySelector('.warroom-map__svg');
        const rect = svg.getBoundingClientRect();
        const scale = this._fitScale(rect);
        const offsetX = (rect.width - US_GEO.width * scale) / 2;
        const offsetY = (rect.height - US_GEO.height * scale) / 2;
        return {
            x: (event.clientX - rect.left - offsetX) / scale,
            y: (event.clientY - rect.top - offsetY) / scale
        };
    }

    handleWheel(event) {
        // Firefox reports the wheel in lines rather than pixels, where a
        // notch is about 3 instead of about 50.
        const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
        // Exponential, so a notch is the same proportional step wherever
        // you already are, and zooming out undoes zooming in exactly. The
        // linear factor this replaces collapsed to zero on a hard
        // trackpad flick and went negative past it.
        const next = this._zoom * Math.exp(-delta * 0.0016);

        // Same time origin as the event's own stamp, so the two are
        // interchangeable when a synthetic event arrives without one.
        const now = event.timeStamp || performance.now();
        const sameGesture = now - this._lastWheelAt < WHEEL_GESTURE_GAP;
        this._lastWheelAt = now;

        // At either end of the range the map has nothing left to do with
        // the wheel, so it lets the event through and the page scrolls
        // instead. Swallowing every scroll made the card a dead end: the
        // Overview content below it was unreachable from the map.
        const spent =
            (this._zoom <= MIN_ZOOM && next <= MIN_ZOOM) ||
            (this._zoom >= MAX_ZOOM && next >= MAX_ZOOM);
        if (spent) {
            // A detent at the end of the range. The flick that zooms the
            // map back out arrives as a burst that outlives the zoom, and
            // handing the rest of it to the page meant one gesture zoomed
            // out and kept going into the Overview, past the reset view
            // nobody got to see. The remainder of that gesture is dropped
            // and the page moves on the next one.
            if (this._zoomDetent && sameGesture) {
                event.preventDefault();
                return;
            }
            this._zoomDetent = false;
            return;
        }

        event.preventDefault();
        const point = this._toViewBox(event);
        this._zoomAbout(point.x, point.y, next);
        // Armed by the tick that lands on the end of the range, so the
        // detent only holds a gesture that spent itself zooming.
        this._zoomDetent = this._zoom <= MIN_ZOOM || this._zoom >= MAX_ZOOM;
    }

    handleZoomIn() {
        this._zoomAbout(US_GEO.width / 2, US_GEO.height / 2, this._zoom * ZOOM_STEP);
    }

    handleZoomOut() {
        this._zoomAbout(US_GEO.width / 2, US_GEO.height / 2, this._zoom / ZOOM_STEP);
    }

    handleResetZoom() {
        this._zoom = MIN_ZOOM;
        this._panX = 0;
        this._panY = 0;
        this._afterZoom();
    }

    handleMouseDown(event) {
        if (this._zoom <= MIN_ZOOM) {
            return;
        }
        this._dragging = true;
        this._dragX = event.clientX;
        this._dragY = event.clientY;
        // Measured once per drag. Reading it per move forced a layout on
        // every pointer event.
        const svg = this.template.querySelector('.warroom-map__svg');
        this._dragScale = this._fitScale(svg.getBoundingClientRect());
    }

    handleMouseMove(event) {
        if (!this._dragging) {
            return;
        }
        const scale = this._dragScale;
        this._panX += (event.clientX - this._dragX) / scale;
        this._panY += (event.clientY - this._dragY) / scale;
        this._dragX = event.clientX;
        this._dragY = event.clientY;
        this._clampPan();
        this._scheduleView();
    }

    handleMouseUp() {
        this._dragging = false;
    }

    handleMouseLeave() {
        this._dragging = false;
        this._hideTooltip();
    }

    // --- Selection and hover -------------------------------------------

    handleBubbleClick(event) {
        const metroId = event.currentTarget.dataset.id;
        if (!metroId) {
            return;
        }
        this.dispatchEvent(
            new CustomEvent('metroselect', {
                detail: { metroId },
                bubbles: true,
                composed: true
            })
        );
    }

    handleCardClick(event) {
        const recordId = event.currentTarget.dataset.id;
        if (!recordId || this._dragging) {
            return;
        }
        this._hideTooltip();
        this.dispatchEvent(
            new CustomEvent('recordselect', {
                detail: { recordId },
                bubbles: true,
                composed: true
            })
        );
    }

    handleCardEnter(event) {
        const record = this._byId.get(event.currentTarget.dataset.id);
        if (!record || this._dragging) {
            return;
        }

        this._stopChat();
        this._chatBase = {
            topic: getHeadlineForRecord(record.id),
            contact: record.org ? `${record.name} · ${record.org}` : record.name,
            channelLabel: (CHANNELS[record.channel] || CHANNELS.email).label,
            threadClass: `warroom-map__tt-thread warroom-map__tt-thread_${record.tone}`,
            typeLabel: record.typeLabel,
            scoreLabel: `Score: ${capitalize(record.tone)}`,
            scoreClass: `warroom-map__tt-badge warroom-map__tt-badge_${record.tone}`,
            live: record.live,
            // Why this record is being worked, and what has come up in the
            // thread. Without these the popover only ever explains where
            // the cadence has got to, which is the least interesting thing
            // about a conversation.
            sourceLabel: record.sourceLabel,
            tags: (record.signalLabels || []).map((label, index) => ({
                key: `g${index}`,
                label
            }))
        };
        this._chatScript = chatScript(record).map((turn, index) => ({
            ...turn,
            key: `t${index}`,
            rowClass: `warroom-map__tt-row warroom-map__tt-row_${turn.who}`,
            bubbleClass: `warroom-map__tt-msg warroom-map__tt-msg_${turn.who}`
        }));

        // The first beat is the typing indicator on its own, so the
        // popover opens mid-conversation rather than fully written.
        this._playBeat(CHAT_BEATS[0]);
        for (let i = 1; i < CHAT_BEATS.length; i += 1) {
            const beat = CHAT_BEATS[i];
            this._chatTimers.push(setTimeout(() => this._playBeat(beat), beat.at));
        }

        const host = this.template.querySelector('.warroom-map');
        const rect = host.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const flip = x + TOOLTIP_W + 24 > rect.width;
        const top = clamp(y - 12, 0, Math.max(0, rect.height - TOOLTIP_H));
        this.tooltipStyle = `left: ${flip ? x - TOOLTIP_W - 14 : x + 14}px; top: ${top}px;`;
    }

    handleCardLeave() {
        this._hideTooltip();
    }

    _playBeat(beat) {
        const typing = beat.typing === null ? null : this._chatScript[beat.typing];
        this.tooltip = {
            ...this._chatBase,
            turns: this._chatScript.slice(0, beat.shown),
            typing: typing
                ? { rowClass: `warroom-map__tt-row warroom-map__tt-row_${typing.who}` }
                : null
        };
    }

    _stopChat() {
        this._chatTimers.forEach(clearTimeout);
        this._chatTimers = [];
    }

    _hideTooltip() {
        this._stopChat();
        if (this.tooltip) {
            this.tooltip = null;
        }
    }
}
