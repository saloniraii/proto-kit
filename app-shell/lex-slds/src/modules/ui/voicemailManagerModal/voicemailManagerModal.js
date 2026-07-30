import LightningModal from 'lightning/modal';
import {
    subscribe,
    recordItem,
    uploadItem,
    removeItem,
    moveItem,
    setDefault,
} from '../../../store/voicemailStore';

/** Pick a MediaRecorder MIME type the current browser can produce. */
function pickRecorderMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    return types.find((t) => {
        try {
            return MediaRecorder.isTypeSupported(t);
        } catch {
            return false;
        }
    }) || '';
}

/** Seconds -> m:ss. */
function fmtDur(seconds) {
    const s = Math.max(0, Math.round(seconds || 0));
    const mm = Math.floor(s / 60);
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
}

const SOURCE_LABELS = { recorded: 'Recorded', uploaded: 'Uploaded', builtin: 'Built-in' };

/**
 * Voicemail manager: manage the greetings callers hear and the pre-recorded drop
 * messages the rep leaves on outbound calls. Both lists support record, upload,
 * set-default, reorder (priority) and delete, backed by the voicemail store so
 * the in-call VM-drop picker and softphone settings stay in sync.
 */
export default class VoicemailManagerModal extends LightningModal {
    activeSection = 'greetings'; // 'greetings' | 'drops'
    greetings = [];
    drops = [];

    recording = false;
    recElapsed = '0:00';
    recError = '';
    recBars = []; // live audio level bars shown while recording

    pendingRecording = false; // true once a take is captured and awaiting a name
    pendingName = ''; // editable name for the captured take

    dragOverId = null; // row currently under the dragged item (for the drop indicator)
    _dragId = null; // id of the row being dragged (non-reactive)

    playingId = null; // id of the row currently previewing audio
    _audio = null; // non-reactive HTMLAudioElement for real playback
    _playTimer = null; // non-reactive fallback timer for seeded items

    // Non-reactive recorder refs.
    _recorder = null;
    _recStream = null;
    _chunks = [];
    _recTimer = null;
    _recStart = 0;
    _unsub = null;

    // Non-reactive Web Audio refs for the live level meter.
    _audioCtx = null;
    _analyser = null;
    _freqBuf = null;
    _rafId = null;

    // Non-reactive pending-take refs.
    _pendingUrl = null;
    _pendingDuration = '0:00';

    connectedCallback() {
        this._unsub = subscribe((vm) => {
            this.greetings = vm.greetings;
            this.drops = vm.drops;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
        this._teardownRecorder();
        this._discardPending();
        this._stopPlayback();
    }

    /* ---- section toggle ---- */
    get isGreetings() {
        return this.activeSection === 'greetings';
    }
    get isDrops() {
        return this.activeSection === 'drops';
    }
    get greetingsVariant() {
        return this.isGreetings ? 'brand' : 'neutral';
    }
    get dropsVariant() {
        return this.isDrops ? 'brand' : 'neutral';
    }

    get sectionHint() {
        return this.isGreetings
            ? 'Greetings callers hear when they reach your voicemail. Drag to set priority; the default plays first.'
            : 'Pre-recorded messages you can drop on an outbound call. Drag to reorder; the default appears first in the in-call picker.';
    }

    get _activeList() {
        return this.isGreetings ? 'greetings' : 'drops';
    }

    get rows() {
        const list = this.isGreetings ? this.greetings : this.drops;
        const n = list.length;
        return list.map((item, idx) => {
            const src = item.source && item.source !== 'builtin' ? ` \u00b7 ${SOURCE_LABELS[item.source] || ''}` : '';
            const rowClass =
                'vmm-row slds-grid slds-grid_vertical-align-center slds-p-vertical_xx-small' +
                (item.id === this.dragOverId ? ' vmm-row--dragover' : '');
            const isPlaying = item.id === this.playingId;
            return {
                ...item,
                isFirst: idx === 0,
                isLast: idx === n - 1,
                metaLabel: `${item.duration}${src}`,
                rowClass,
                isPlaying,
                playIcon: isPlaying ? 'utility:pause' : 'utility:play',
                playTitle: isPlaying ? 'Stop' : 'Play',
            };
        });
    }

    get hasRows() {
        return this.rows.length > 0;
    }

    get recordLabel() {
        return this.recording ? `Stop (${this.recElapsed})` : 'Record';
    }
    get recordVariant() {
        return this.recording ? 'destructive' : 'neutral';
    }
    get recordIcon() {
        return this.recording ? 'utility:stop' : 'utility:record';
    }

    handleSection(e) {
        if (this.recording) this._stopRecording();
        this._stopPlayback();
        this._discardPending();
        this.activeSection = e.currentTarget.dataset.section;
    }

    handleSetDefault(e) {
        setDefault(this._activeList, e.currentTarget.dataset.id);
    }
    handleDelete(e) {
        const id = e.currentTarget.dataset.id;
        if (this.playingId === id) this._stopPlayback();
        removeItem(this._activeList, id);
    }

    /* ---- preview playback ---- */
    handlePlay(e) {
        const id = e.currentTarget.dataset.id;
        if (this.playingId === id) {
            this._stopPlayback();
            return;
        }
        this._stopPlayback();
        const item = (this.isGreetings ? this.greetings : this.drops).find((i) => i.id === id);
        this.playingId = id;
        if (item?.audioUrl) {
            try {
                this._audio = new Audio(item.audioUrl);
                this._audio.onended = () => this._stopPlayback();
                this._audio.onerror = () => this._simulatePlayback(item);
                const p = this._audio.play();
                if (p && typeof p.catch === 'function') p.catch(() => this._simulatePlayback(item));
            } catch {
                this._simulatePlayback(item);
            }
        } else {
            // Seeded/built-in items have no real audio; simulate the preview.
            this._simulatePlayback(item);
        }
    }

    _simulatePlayback(item) {
        if (this._audio) {
            try {
                this._audio.pause();
            } catch {
                /* ignore */
            }
            this._audio = null;
        }
        const secs = this._durSeconds(item?.duration) || 3;
        this._playTimer = window.setTimeout(() => this._stopPlayback(), Math.min(secs, 8) * 1000);
    }

    _stopPlayback() {
        if (this._audio) {
            try {
                this._audio.pause();
            } catch {
                /* ignore */
            }
            this._audio = null;
        }
        if (this._playTimer) {
            window.clearTimeout(this._playTimer);
            this._playTimer = null;
        }
        this.playingId = null;
    }

    _durSeconds(dur) {
        if (!dur || typeof dur !== 'string') return 0;
        const [m, s] = dur.split(':').map((n) => parseInt(n, 10) || 0);
        return m * 60 + s;
    }

    /* ---- drag-and-drop reorder ---- */
    handleDragStart(e) {
        this._dragId = e.currentTarget.dataset.id;
        if (e.dataTransfer) {
            e.dataTransfer.effectAllowed = 'move';
            try {
                e.dataTransfer.setData('text/plain', this._dragId);
            } catch {
                /* some browsers restrict setData; the instance ref still works */
            }
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
        const overId = e.currentTarget.dataset.id;
        if (overId !== this.dragOverId) this.dragOverId = overId;
    }

    handleDrop(e) {
        e.preventDefault();
        const toId = e.currentTarget.dataset.id;
        const fromId = this._dragId || e.dataTransfer?.getData('text/plain');
        if (fromId && toId && fromId !== toId) {
            moveItem(this._activeList, fromId, toId);
        }
        this._dragId = null;
        this.dragOverId = null;
    }

    handleDragEnd() {
        this._dragId = null;
        this.dragOverId = null;
    }

    /* ---- upload ---- */
    async handleUpload(e) {
        this.recError = '';
        const files = e.detail?.files || e.target.files;
        const file = files && files.length ? files[0] : null;
        if (!file) return;
        const url = URL.createObjectURL(file);
        const duration = await this._durationFrom(url);
        const label = file.name.replace(/\.[^.]+$/, '') || 'Uploaded recording';
        uploadItem(this._activeList, { label, duration, audioUrl: url });
        // Allow re-uploading the same file name later.
        if (e.target) e.target.value = null;
    }

    _durationFrom(url) {
        return new Promise((resolve) => {
            try {
                const audio = new Audio();
                audio.preload = 'metadata';
                audio.onloadedmetadata = () => resolve(fmtDur(audio.duration));
                audio.onerror = () => resolve('0:00');
                audio.src = url;
            } catch {
                resolve('0:00');
            }
        });
    }

    /* ---- record ---- */
    async handleToggleRecord() {
        if (this.recording) {
            this._stopRecording();
            return;
        }
        this.recError = '';
        this._discardPending();
        if (typeof MediaRecorder === 'undefined') {
            this.recError = 'Recording is not supported in this browser.';
            return;
        }
        try {
            this._recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch {
            this.recError = 'Microphone permission is required to record.';
            return;
        }
        const mime = pickRecorderMime();
        try {
            this._recorder = mime
                ? new MediaRecorder(this._recStream, { mimeType: mime })
                : new MediaRecorder(this._recStream);
        } catch {
            this._recorder = new MediaRecorder(this._recStream);
        }
        this._chunks = [];
        this._recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size) this._chunks.push(ev.data);
        };
        this._recorder.onstop = () => this._finishRecording();
        this._recStart = Date.now();
        this._recorder.start();
        this.recording = true;
        this.recElapsed = '0:00';
        this._startMeter();
        this._recTimer = window.setInterval(() => {
            this.recElapsed = fmtDur((Date.now() - this._recStart) / 1000);
        }, 250);
    }

    _stopRecording() {
        window.clearInterval(this._recTimer);
        this._recTimer = null;
        this.recording = false;
        this._stopMeter();
        try {
            if (this._recorder && this._recorder.state !== 'inactive') this._recorder.stop();
        } catch {
            /* ignore */
        }
    }

    _finishRecording() {
        const secs = (Date.now() - this._recStart) / 1000;
        const type = this._chunks[0]?.type || 'audio/webm';
        const blob = new Blob(this._chunks, { type });
        this._pendingUrl = URL.createObjectURL(blob);
        this._pendingDuration = fmtDur(secs);
        const count = (this.isGreetings ? this.greetings : this.drops).length + 1;
        this.pendingName = this.isGreetings ? `New greeting ${count}` : `New drop message ${count}`;
        this.pendingRecording = true;
        this._releaseStream();
        this._chunks = [];
        this._recorder = null;
    }

    /* ---- live level meter (Web Audio) ---- */
    _startMeter() {
        this.recBars = new Array(9).fill(0).map((_, i) => ({ id: i, style: 'height: 12%' }));
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx || !this._recStream) return;
            this._audioCtx = new Ctx();
            const source = this._audioCtx.createMediaStreamSource(this._recStream);
            this._analyser = this._audioCtx.createAnalyser();
            this._analyser.fftSize = 64;
            this._freqBuf = new Uint8Array(this._analyser.frequencyBinCount);
            source.connect(this._analyser);
            this._tickMeter();
        } catch {
            /* meter is decorative; ignore failures */
        }
    }

    _tickMeter() {
        if (!this._analyser || !this._freqBuf) return;
        this._analyser.getByteFrequencyData(this._freqBuf);
        const bins = 9;
        const per = Math.max(1, Math.floor(this._freqBuf.length / bins));
        const bars = [];
        for (let i = 0; i < bins; i += 1) {
            let sum = 0;
            for (let j = 0; j < per; j += 1) sum += this._freqBuf[i * per + j] || 0;
            const avg = sum / per / 255; // 0..1
            const h = Math.min(100, Math.max(12, Math.round(avg * 140)));
            bars.push({ id: i, style: `height: ${h}%` });
        }
        this.recBars = bars;
        this._rafId = window.requestAnimationFrame(() => this._tickMeter());
    }

    _stopMeter() {
        if (this._rafId) window.cancelAnimationFrame(this._rafId);
        this._rafId = null;
        this._analyser = null;
        this._freqBuf = null;
        if (this._audioCtx) {
            try {
                this._audioCtx.close();
            } catch {
                /* ignore */
            }
            this._audioCtx = null;
        }
        this.recBars = [];
    }

    /* ---- name + save the captured take ---- */
    handlePendingNameChange(e) {
        this.pendingName = e.detail?.value ?? e.target.value ?? '';
    }

    handleSaveRecording() {
        const input = this.template.querySelector('.vmm-name__input');
        const typed = input && typeof input.value === 'string' ? input.value : this.pendingName;
        const fallback = this.isGreetings ? 'New greeting' : 'New drop message';
        const label = (typed || '').trim() || fallback;
        recordItem(this._activeList, {
            label,
            duration: this._pendingDuration,
            audioUrl: this._pendingUrl,
        });
        // Ownership of the URL passed to the store; don't revoke it here.
        this._pendingUrl = null;
        this._resetPendingState();
    }

    handleDiscardRecording() {
        this._discardPending();
    }

    /** Clear the pending take and revoke its (unsaved) object URL. */
    _discardPending() {
        if (this._pendingUrl) {
            try {
                URL.revokeObjectURL(this._pendingUrl);
            } catch {
                /* ignore */
            }
            this._pendingUrl = null;
        }
        this._resetPendingState();
    }

    _resetPendingState() {
        this.pendingRecording = false;
        this.pendingName = '';
        this._pendingDuration = '0:00';
    }

    _releaseStream() {
        if (this._recStream) {
            this._recStream.getTracks().forEach((t) => t.stop());
            this._recStream = null;
        }
    }

    _teardownRecorder() {
        window.clearInterval(this._recTimer);
        this._recTimer = null;
        this._stopMeter();
        try {
            if (this._recorder && this._recorder.state !== 'inactive') this._recorder.stop();
        } catch {
            /* ignore */
        }
        this._releaseStream();
        this._recorder = null;
        this.recording = false;
    }

    handleDone() {
        this.close();
    }
}
