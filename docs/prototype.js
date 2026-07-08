  // View nav
  const tabs = document.querySelectorAll('.nav-tab');
  const views = document.querySelectorAll('.view');
  const myProjectsToolbar = document.getElementById('my-projects-toolbar');
  const myProjectsFab = document.getElementById('my-projects-fab');
  const myProjectsGrid = document.getElementById('my-projects-grid');
  const myProjectsEmpty = document.getElementById('my-projects-empty');
  const workTypeButtons = document.querySelectorAll('.np-work-type');
  const releaseWrap = document.getElementById('np-release-wrap');
  const releaseInput = document.getElementById('np-release-number');
  const myProjects = [];

  // ── Visibility state ────────────────────────────────────────────────
  let currentVisibility = 'private';
  let visibilityOverridden = false;

  const visHints = {
    'private-vision':      "Vision projects start private so you can explore freely",
    'private-experiment':   "Experiments start private \u2014 tinker without pressure",
    'private-release-wf':   "Early-stage release work starts private until it takes shape",
    'private-default':      "Projects start private until you\u2019re ready to share",
    'private-manual':       "You\u2019ve chosen to keep this private",
    'public-release':       "Release work is visible to help the team stay connected",
    'public-manual':        "You\u2019ve chosen to share this \u2014 nice!"
  };

  function getSmartDefault(workType, fidelity) {
    if (!workType) return 'private';
    if (workType === 'vision') return 'private';
    if (workType === 'experiment') return 'private';
    if (workType === 'release') {
      if (fidelity === 'Wireframe' || !fidelity) return 'private';
      return 'public';
    }
    return 'private';
  }

  function getVisHintKey(vis, workType, fidelity) {
    if (visibilityOverridden) return vis + '-manual';
    if (!workType) return 'private-default';
    if (workType === 'vision') return 'private-vision';
    if (workType === 'experiment') return 'private-experiment';
    if (workType === 'release') {
      if (vis === 'private') return 'private-release-wf';
      return 'public-release';
    }
    return 'private-default';
  }

  function getSelectedFidelity() {
    const sel = document.querySelector('[data-select-group="fidelity"] .selected .np-card-name');
    return sel ? sel.textContent : null;
  }

  function setVisibility(vis) {
    currentVisibility = vis;
    const toggle = document.getElementById('np-vis-toggle');
    const icon = document.getElementById('np-vis-icon');
    const label = document.getElementById('np-vis-label');
    const hint = document.getElementById('np-vis-hint');
    const visEl = document.getElementById('np-visibility');

    toggle.classList.toggle('private', vis === 'private');
    toggle.classList.toggle('public', vis === 'public');
    icon.innerHTML = vis === 'private' ? '<svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor"><path d="M208,88H176V56a48,48,0,0,0-96,0V88H48A16,16,0,0,0,32,104V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104A16,16,0,0,0,208,88Z" opacity="0.2"/><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208Z"/></svg>' : '<svg width="14" height="14" viewBox="0 0 256 256" fill="currentColor"><path d="M216,128A88,88,0,1,1,128,40,88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88.1,88.1,0,0,1-88-88,87.11,87.11,0,0,1,3.74-25.47l2.26.84V112a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8v-8h28.68A8,8,0,0,0,136,99.32l16-16H128V72a8,8,0,0,0-8-8H96V40.37A88.11,88.11,0,0,1,128,40h1.85c-.29.31-.57.63-.85,1l-16,20a8,8,0,0,0,6.24,13h36.13L140.68,92.68A8,8,0,0,0,144,104h32v24a8,8,0,0,0,8,8h31.07A87.46,87.46,0,0,1,216,128,88.1,88.1,0,0,1,128,216Z"/></svg>';
    label.textContent = vis === 'private' ? 'Private' : 'Public';

    const workType = getSelectedWorkType();
    const fidelity = getSelectedFidelity();
    const hintKey = getVisHintKey(vis, workType, fidelity);
    hint.textContent = visHints[hintKey] || visHints['private-default'];

    visEl.classList.toggle('visible', !!workType);

    updateContextBarVisibility(vis);
  }

  function recalcVisibility() {
    if (visibilityOverridden) return;
    const workType = getSelectedWorkType();
    const fidelity = getSelectedFidelity();
    setVisibility(getSmartDefault(workType, fidelity));
  }

  function updateContextBarVisibility(vis) {
    const chip = document.getElementById('cb-vis-chip');
    if (!chip) return;
    chip.classList.toggle('private', vis === 'private');
    chip.classList.toggle('public', vis === 'public');
    chip.innerHTML = vis === 'private' ? '<svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor"><path d="M208,88H176V56a48,48,0,0,0-96,0V88H48A16,16,0,0,0,32,104V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104A16,16,0,0,0,208,88Z" opacity="0.2"/><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208Z"/></svg> Only you' : '<svg width="11" height="11" viewBox="0 0 256 256" fill="currentColor"><path d="M216,128A88,88,0,1,1,128,40,88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88.1,88.1,0,0,1-88-88,87.11,87.11,0,0,1,3.74-25.47l2.26.84V112a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8v-8h28.68A8,8,0,0,0,136,99.32l16-16H128V72a8,8,0,0,0-8-8H96V40.37A88.11,88.11,0,0,1,128,40h1.85c-.29.31-.57.63-.85,1l-16,20a8,8,0,0,0,6.24,13h36.13L140.68,92.68A8,8,0,0,0,144,104h32v24a8,8,0,0,0,8,8h31.07A87.46,87.46,0,0,1,216,128,88.1,88.1,0,0,1,128,216Z"/></svg> Public';

    const section = document.getElementById('view-context-bar');
    if (section) {
      section.classList.toggle('vis-private', vis === 'private');
    }

    const stubDesc = document.getElementById('cb-proto-stub-desc');
    if (stubDesc) {
      const prefix = vis === 'private'
        ? 'Only you can see it right now.'
        : 'This prototype is visible to your team.';
      stubDesc.innerHTML = `Your prototype was just generated from your project setup. ${prefix} Return to the workspace to keep building \u2014 then type <strong>\u201CUpdate Prototype\u201D</strong> when you\u2019re ready to see the fully realized version here.`;
    }

    updateContextBarV2mom();
  }

  function updateContextBarV2mom() {
    const cbChip = document.getElementById('cb-v2mom-chip');
    const cbLabel = document.getElementById('cb-v2mom-chip-label');
    const osTag = document.getElementById('os-v2mom-tag');
    const osLabel = document.getElementById('os-v2mom-tag-label');
    const v2mom = typeof getV2momData === 'function' ? getV2momData() : null;
    if (v2mom && v2mom.method) {
      if (cbChip) {
        cbLabel.textContent = 'V2MOM ' + v2mom.method;
        cbChip.href = v2mom.url || '#';
        cbChip.classList.add('visible');
      }
      if (osTag) {
        osLabel.textContent = 'V2MOM ' + v2mom.method;
        osTag.href = v2mom.url || '#';
        osTag.style.display = '';
      }
    } else {
      if (cbChip) cbChip.classList.remove('visible');
      if (osTag) osTag.style.display = 'none';
    }
  }

  function normalizeEvenRelease(value) {
    const digitsOnly = String(value == null ? '' : value).replace(/\D/g, '');
    let parsed = digitsOnly ? parseInt(digitsOnly, 10) : 264;
    if (Number.isNaN(parsed)) parsed = 264;
    if (parsed % 2 !== 0) parsed += 1;
    return parsed;
  }

  function getSelectedWorkType() {
    const selected = document.querySelector('.np-work-type.selected');
    return selected ? selected.dataset.workType : null;
  }

  function setWorkType(type) {
    workTypeButtons.forEach(btn => btn.classList.toggle('selected', btn.dataset.workType === type));
    const isRelease = type === 'release';
    releaseWrap.classList.toggle('visible', isRelease);
    if (isRelease && !releaseInput.value.trim()) {
      releaseInput.value = '264';
    }
    recalcVisibility();
  }

  function renderMyProjects() {
    myProjectsGrid.innerHTML = '';

    myProjects.forEach(project => {
      const card = document.createElement('div');
      card.className = 'g-card';
      card.dataset.navigate = 'context-bar';
      card.innerHTML = `
        <div class="g-card-thumb th-violet">
          ${project.isPrivate ? '<div class="g-card-lock"><svg width="12" height="12" viewBox="0 0 256 256" fill="currentColor"><path d="M208,88H176V56a48,48,0,0,0-96,0V88H48A16,16,0,0,0,32,104V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V104A16,16,0,0,0,208,88Z" opacity="0.2"/><path d="M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208Z"/></svg></div>' : ''}
          <div class="thumb-wireframe">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="3" stroke="#c4b5f0" stroke-width="1.5"/><path d="M7 17V10M12 17V7M17 17V12" stroke="#c4b5f0" stroke-width="2" stroke-linecap="round"/></svg>
          </div>
        </div>
        <div class="g-card-body">
          <div class="g-card-title">${project.name}</div>
          <div class="g-card-tags">
            ${project.workTag ? `<span class="g-tag">${project.workTag}</span>` : '<span class="g-tag">Created now</span>'}
            ${project.releaseTag ? `<span class="g-tag">${project.releaseTag}</span>` : ''}
            <span class="g-tag t-exploring">Exploring</span>
            ${project.isPrivate ? '<span class="g-tag">Private</span>' : ''}
          </div>
          <div class="g-card-footer">
            <div class="g-card-av" style="background:#8b5cf6"></div>
            <div class="sk sm inline" style="width:72px"></div>
            <div style="flex:1"></div>
            <div class="sk sm inline" style="width:50px"></div>
          </div>
        </div>
      `;
      card.addEventListener('click', e => {
        e.preventDefault();
        switchView('context-bar');
      });
      myProjectsGrid.appendChild(card);
    });

    myProjectsToolbar.style.display = myProjects.length ? '' : 'none';
    myProjectsFab.style.display = myProjects.length ? '' : 'none';
    myProjectsEmpty.style.display = myProjects.length ? 'none' : '';
  }

  function addMyProjectFromForm() {
    const input = document.getElementById('np-desc');
    const rawName = input && input.value ? input.value.trim() : '';
    const projectName = rawName || `Untitled Project ${myProjects.length + 1}`;
    const workType = getSelectedWorkType();
    const workTag = workType ? workType.charAt(0).toUpperCase() + workType.slice(1) : null;
    const releaseTag = workType === 'release'
      ? `Release ${normalizeEvenRelease(releaseInput.value)}`
      : null;
    if (workType === 'release') releaseInput.value = String(normalizeEvenRelease(releaseInput.value));
    const isPrivate = currentVisibility === 'private';
    const v2mom = getV2momData();
    myProjects.unshift({ name: projectName, workTag, releaseTag, isPrivate, v2mom });
    renderMyProjects();
  }

  function switchView(id, opts) {
    tabs.forEach(t => t.classList.remove('active'));
    views.forEach(v => v.classList.remove('active'));
    const tab = document.querySelector(`[data-view="${id}"]`);
    const view = document.getElementById(`view-${id}`);
    if (tab) tab.classList.add('active');
    if (view) view.classList.add('active');
    // Navigation to context-bar from outside the workspace always shows the full/public state
    if (id === 'context-bar' && !(opts && opts.keepProtoState)) {
      setProtoState('full');
      currentVisibility = 'public';
      updateContextBarVisibility('public');
    }
    const buildBanner = document.querySelector('.np-fork');
    if (id === 'new-project' && !(opts && opts.keepFork)) {
      document.getElementById('np-fork-banner').classList.remove('visible');
      if (buildBanner) buildBanner.style.display = '';
    }
    if (id === 'new-project' && opts && opts.keepFork) {
      if (buildBanner) buildBanner.style.display = 'none';
    }
    if (id === 'gallery' && opts && (opts.galleryFilter != null || opts.gallerySearch != null)) {
      setTimeout(() => {
        if (opts.galleryFilter != null) {
          activeFilter = opts.galleryFilter;
          document.querySelectorAll('.g-pill').forEach(p => {
            p.classList.toggle('active', p.textContent.trim() === opts.galleryFilter);
          });
        } else if (opts.gallerySearch != null) {
          activeFilter = 'All';
          document.querySelectorAll('.g-pill').forEach(p => {
            p.classList.toggle('active', p.textContent.trim() === 'All');
          });
        }
        if (opts.gallerySearch != null) {
          const searchEl = document.querySelector('#view-gallery .g-search');
          if (searchEl) { searchEl.value = opts.gallerySearch; }
        }
        filterGallery();
      }, 0);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  tabs.forEach(t => t.addEventListener('click', () => switchView(t.dataset.view)));
  document.querySelector('.nav-new-btn').addEventListener('click', () => switchView('new-project'));
  document.querySelectorAll('[data-navigate]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const opts = {};
      if (el.dataset.galleryFilter != null) opts.galleryFilter = el.dataset.galleryFilter;
      if (el.dataset.gallerySearch != null) opts.gallerySearch = el.dataset.gallerySearch;
      switchView(el.dataset.navigate, Object.keys(opts).length ? opts : undefined);
    });
  });

  // Avatar popover
  const navAvatarBtn = document.getElementById('nav-avatar-btn');
  const navAvatarPopover = document.getElementById('nav-avatar-popover');
  if (navAvatarBtn && navAvatarPopover) {
    navAvatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = navAvatarPopover.classList.toggle('visible');
      navAvatarBtn.setAttribute('aria-expanded', isOpen);
    });
    document.addEventListener('click', (e) => {
      if (!navAvatarPopover.contains(e.target) && !navAvatarBtn.contains(e.target)) {
        navAvatarPopover.classList.remove('visible');
        navAvatarBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Card select
  document.querySelectorAll('[data-select]').forEach(c => {
    c.addEventListener('click', () => {
      c.closest('[data-select-group]').querySelectorAll('[data-select]').forEach(x => x.classList.remove('selected'));
      c.classList.add('selected');
    });
  });

  // Persona toggle (new project)
  // Persona pills — toggle selection; Field Service Technician triggers overlap callout
  const npConnCallout = document.getElementById('np-conn-callout');
  document.querySelectorAll('.np-persona').forEach(p => {
    p.addEventListener('click', () => {
      p.classList.toggle('selected');
      const fstSelected = !!document.getElementById('np-persona-fst').classList.contains('selected');
      npConnCallout.classList.toggle('visible', fstSelected);
    });
  });

  workTypeButtons.forEach(btn => {
    btn.addEventListener('click', () => setWorkType(btn.dataset.workType));
  });

  document.querySelectorAll('[data-select-group="fidelity"] [data-select]').forEach(c => {
    c.addEventListener('click', () => setTimeout(recalcVisibility, 0));
  });

  document.getElementById('np-vis-toggle').addEventListener('click', () => {
    visibilityOverridden = true;
    setVisibility(currentVisibility === 'private' ? 'public' : 'private');
  });

  // V2MOM optional step
  const v2momWrap = document.getElementById('np-v2mom');
  const v2momUrlInput = document.getElementById('np-v2mom-url');
  const v2momMethodInput = document.getElementById('np-v2mom-method');
  const v2momToggleBtn = document.getElementById('np-v2mom-toggle');
  const v2momToggleLabel = document.getElementById('np-v2mom-toggle-label');

  const v2momMethods = {
    '1.1': { name: 'Prototype hosting', desc: 'Build secure hosting infrastructure for prototypes in Lightning' },
    '1.2': { name: 'Realistic data', desc: 'Generate realistic customer data for service agent prototypes' },
    '1.3': { name: 'Design system integration', desc: 'Integrate design system components and tokens into prototypes' },
    '1.4': { name: 'Simulation engine', desc: 'Build scenario triggers and time simulation for prototypes' },
    '1.5': { name: 'Lightning shell', desc: 'Redesign the work order triage experience for service agents in Lightning' },
    '1.6': { name: 'Slack shell', desc: 'Explore a deal alert system for sales reps in Slack' },
    '1.7': { name: 'Mobile shell', desc: 'Prototype a field service mobile experience for technicians' },
    '1.8': { name: 'Standalone shell', desc: 'Build a standalone cross-product vision prototype' },
    '2.1': { name: 'Guided project creation', desc: 'Design the guided project creation wizard for Accelerator Home' },
    '2.2': { name: 'Smart defaults', desc: 'Build smart default suggestions from project descriptions' },
    '2.3': { name: 'Tool scaffolding', desc: 'Generate scaffolding for Cursor, Claude Code, and Figma Make' },
    '2.4': { name: 'Import context', desc: 'Import PRDs, research briefs, and Figma files into projects' },
    '2.5': { name: 'Related work & connection', desc: 'Surface related work and connect designers across teams' },
    '2.6': { name: 'Build on existing work', desc: 'Fork and adapt existing prototypes for new scenarios' },
    '3.1': { name: 'Prototype page', desc: 'Redesign the work order triage experience for service agents in Lightning' },
    '3.2': { name: 'Perspective switching', desc: 'Build persona switching for service agents and dispatchers' },
    '3.3': { name: 'Scenario triggers', desc: 'Activate business events like escalated cases in real time' },
    '3.4': { name: 'Time simulation', desc: 'Build time progression from Day 0 through Day 100' },
    '3.5': { name: 'Version navigation', desc: 'Navigate through prototype version history' },
    '3.6': { name: 'Presentation mode', desc: 'Build distraction-free fullscreen viewing for stakeholder reviews' },
    '3.7': { name: 'Provenance signal', desc: 'Design trust indicators for prototype rigor and visibility' },
    '4.1': { name: 'Searchable catalog', desc: 'Build search and filter for the prototype gallery' },
    '4.2': { name: 'Spotlight & featured', desc: 'Curate and surface notable prototypes in the gallery' },
    '4.3': { name: 'Follow & notifications', desc: 'Build follow and notification system for prototypes' },
    '4.4': { name: 'Discoverability', desc: 'Make prototypes findable from the moment they are created' },
    '4.5': { name: 'Community contributions', desc: 'Build a space for sharing examples and inspiration' },
    '5.1': { name: 'Auto-generation', desc: 'Auto-generate design stories from build artifacts and AI logs' },
    '5.2': { name: 'Decision rationale', desc: 'Surface design decision reasoning and trade-offs' },
    '5.3': { name: 'Feedback aggregation', desc: 'Collect user testing and stakeholder feedback in one place' },
    '5.4': { name: 'Version snapshots', desc: 'Capture static snapshots of previous prototype versions' },
    '5.5': { name: 'Three audiences', desc: 'Serve engineering, new team members, and leadership with one artifact' },
    '6.1': { name: 'Research integration', desc: 'Connect prototypes to usertesting.com and R&I tools' },
    '6.2': { name: 'AI evaluation', desc: 'Structure prototypes for AI-powered heuristic evaluation' },
    '6.3': { name: 'Stakeholder feedback', desc: 'Route structured feedback through Slack channels' },
    '6.4': { name: 'Confidence tracking', desc: 'Track validation progress and confidence metrics' },
    '7.1': { name: 'Pilot cohort', desc: 'Onboard the initial group of designers to test the platform' },
    '7.2': { name: 'Toolset rollout', desc: 'Plan the Experience Foundry platform rollout' },
    '7.3': { name: 'Weekly Spotlight', desc: 'Build weekly communications highlighting recent prototypes' },
    '7.4': { name: 'DVS milestone', desc: 'Prepare the April 23 DVS progress share' },
    '7.5': { name: 'Rollout criteria', desc: 'Define gates for expanding from pilot to broader adoption' }
  };

  document.getElementById('np-v2mom-toggle').addEventListener('click', () => {
    v2momWrap.classList.toggle('expanded');
    if (v2momWrap.classList.contains('expanded')) {
      setTimeout(() => v2momUrlInput.focus(), 50);
    }
  });

  function updateV2momToggle() {
    const method = v2momMethodInput.value.trim();
    const entry = method ? v2momMethods[method] : null;
    if (method && entry) {
      v2momToggleLabel.textContent = 'V2MOM ' + method + ' \u2014 ' + entry.name;
      v2momToggleBtn.classList.add('linked');
    } else if (method) {
      v2momToggleLabel.textContent = 'V2MOM ' + method;
      v2momToggleBtn.classList.add('linked');
    } else {
      v2momToggleLabel.textContent = 'Link V2MOM';
      v2momToggleBtn.classList.remove('linked');
    }
  }

  let v2momDebounce;
  v2momMethodInput.addEventListener('input', () => {
    clearTimeout(v2momDebounce);
    const method = v2momMethodInput.value.trim();
    const entry = method ? v2momMethods[method] : null;
    if (!entry) { updateV2momToggle(); return; }
    v2momToggleBtn.classList.add('loading');
    v2momToggleBtn.classList.remove('linked');
    v2momToggleLabel.textContent = 'Fetching V2MOM ' + method + '\u2026';
    v2momDebounce = setTimeout(() => {
      v2momToggleLabel.textContent = 'Parsing method details\u2026';
      setTimeout(() => {
        v2momToggleBtn.classList.remove('loading');
        updateV2momToggle();
        descInput.value = entry.desc;
        descInput.dispatchEvent(new Event('input'));
      }, 700);
    }, 900);
  });
  v2momUrlInput.addEventListener('input', updateV2momToggle);

  function getV2momData() {
    const url = v2momUrlInput.value.trim();
    const method = v2momMethodInput.value.trim();
    if (!url && !method) return null;
    return { url: url || null, method: method || null };
  }

  document.getElementById('cb-vis-chip').addEventListener('click', () => {
    const next = currentVisibility === 'private' ? 'public' : 'private';
    currentVisibility = next;
    updateContextBarVisibility(next);
  });

  document.getElementById('cb-pb-make-public').addEventListener('click', () => {
    currentVisibility = 'public';
    updateContextBarVisibility('public');
  });

  releaseInput.addEventListener('input', () => {
    releaseInput.value = releaseInput.value.replace(/\D/g, '');
  });

  releaseInput.addEventListener('blur', () => {
    if (getSelectedWorkType() !== 'release') return;
    releaseInput.value = String(normalizeEvenRelease(releaseInput.value));
  });

  // Gallery filter
  const galleryCards = document.querySelectorAll('.g-grid .g-card');
  const gallerySearch = document.querySelector('.g-search');
  let activeFilter = 'All';

  function filterGallery() {
    const query = gallerySearch.value.trim().toLowerCase();
    galleryCards.forEach(card => {
      const title = card.querySelector('.g-card-title').textContent.toLowerCase();
      const tags = Array.from(card.querySelectorAll('.g-tag')).map(t => t.textContent.toLowerCase());
      const matchesFilter = activeFilter === 'All' || tags.some(t => t.startsWith(activeFilter.toLowerCase()));
      const matchesSearch = !query || title.includes(query) || tags.some(t => t.includes(query));
      card.style.display = matchesFilter && matchesSearch ? '' : 'none';
    });
  }

  document.querySelectorAll('.g-pill').forEach(p => {
    p.addEventListener('click', () => {
      document.querySelectorAll('.g-pill').forEach(x => x.classList.remove('active'));
      p.classList.add('active');
      activeFilter = p.textContent.trim();
      filterGallery();
    });
  });

  gallerySearch.addEventListener('input', filterGallery);

  // Spotlight carousel
  (function() {
    const spotlight = document.getElementById('g-spotlight');
    const slides = spotlight.querySelectorAll('.g-spot-card');
    const dots = spotlight.querySelectorAll('.g-spot-dot');
    let currentSlide = 0;

    function goToSlide(idx) {
      slides[currentSlide].classList.remove('spot-active');
      dots[currentSlide].classList.remove('active');
      currentSlide = (idx + slides.length) % slides.length;
      slides[currentSlide].classList.add('spot-active');
      dots[currentSlide].classList.add('active');
    }

    document.getElementById('spot-prev').addEventListener('click', () => goToSlide(currentSlide - 1));
    document.getElementById('spot-next').addEventListener('click', () => goToSlide(currentSlide + 1));
    dots.forEach(d => d.addEventListener('click', () => goToSlide(+d.dataset.spot)));

    document.getElementById('g-spotlight-toggle').addEventListener('click', () => {
      spotlight.classList.toggle('collapsed');
    });
  })();

  // Context bar — personas
  const personas = [
    { id: 'SA', name: 'Service Agent', color: '#8b5cf6', tab: 'Home',
      panel1: 'My Open Work Orders', panel2: 'Recent Activity',
      cases: [
        { t: 'Payment processing failure', p: '#ef4444' },
        { t: 'SSO redirect loop — Globex Inc', p: '#f59e0b' },
        { t: 'Bulk export request — Initech', p: '#8b5cf6' }
      ]},
    { id: 'FM', name: 'Field Manager', color: '#ec4899', tab: 'Home',
      panel1: 'Team Queue', panel2: 'Agent Status',
      cases: [
        { t: 'Austin region — at capacity', p: '#ef4444' },
        { t: 'Billing escalations trending ↑', p: '#f59e0b' },
        { t: 'New agent onboarding — Day 3', p: '#059669' }
      ]},
    { id: 'OM', name: 'Operations Manager', color: '#6366f1', tab: 'Dashboard',
      panel1: 'Queue Health', panel2: 'SLA at Risk',
      cases: [
        { t: 'West region — 12 over SLA', p: '#ef4444' },
        { t: 'Billing queue — avg 6.2 min', p: '#f59e0b' },
        { t: 'Tech tier — backlog clearing', p: '#22c55e' }
      ]}
  ];
  let pi = 0;

  function setPersona(idx) {
    pi = idx;
    const p = personas[pi];
    document.getElementById('p-av').style.background = p.color;
    document.getElementById('p-name').textContent = p.name;
    document.getElementById('panel-1-title').textContent = p.panel1;
    document.getElementById('panel-2-title').textContent = p.panel2;
    p.cases.forEach((c, i) => {
      const el = document.getElementById(`ct-${i+1}`);
      const dot = document.getElementById(`cd-${i+1}`);
      if (el) el.textContent = c.t;
      if (dot) dot.style.background = c.p;
    });
  }

  const scenarioMenu = document.getElementById('cb-scenario-menu');
  const personaBtn = document.getElementById('persona-btn');

  personaBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    scenarioMenu.classList.toggle('visible');
  });

  document.querySelectorAll('.cb-scenario-item[data-scenario]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.cb-scenario-item[data-scenario]').forEach(s => s.classList.remove('active-scenario'));
      item.classList.add('active-scenario');
      scenarioMenu.classList.remove('visible');
    });
  });

  document.querySelectorAll('.cb-scenario-item[data-persona]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const color = item.dataset.color;
      const name = item.querySelector('.cb-scenario-name').textContent;
      const idx = personas.findIndex(p => p.name === name);
      if (idx >= 0) setPersona(idx);
      scenarioMenu.classList.remove('visible');
    });
  });

  // Time scrubber
  const dots = document.querySelectorAll('.cb-dot');
  const da = Array.from(dots);
  const playBtn = document.getElementById('time-play');
  const tFill = document.getElementById('t-fill');
  const tVal = document.getElementById('t-val');
  const toast = document.getElementById('sim-toast');
  const toastDot = document.getElementById('sim-toast-dot');
  const toastText = document.getElementById('sim-toast-text');
  const toastSub = document.getElementById('sim-toast-sub');
  const bellIcon = document.querySelectorAll('.cb-sb-icon')[4];
  const caseRows = document.querySelectorAll('.cb-panel:first-child .cb-list-row');
  const wcards = document.querySelectorAll('.cb-wcard');

  function goToStep(idx) {
    da.forEach(x => x.classList.remove('active'));
    da[idx].classList.add('active');
    tVal.textContent = da[idx].dataset.time;
    tFill.style.width = da[idx].style.left;
  }

  dots.forEach((d, i) => {
    d.addEventListener('click', () => {
      goToStep(i);
      runStepEffects(i);
    });
  });

  function showToast(text, sub, color, duration) {
    toastDot.style.background = color;
    toastText.textContent = text;
    toastSub.textContent = sub;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration || 2200);
  }

  function flashRow(idx) {
    if (caseRows[idx]) {
      caseRows[idx].classList.remove('row-flash', 'row-new');
      void caseRows[idx].offsetWidth;
      caseRows[idx].classList.add('row-flash');
    }
  }

  function slideInRow(idx) {
    if (caseRows[idx]) {
      caseRows[idx].classList.remove('row-new', 'row-flash');
      void caseRows[idx].offsetWidth;
      caseRows[idx].classList.add('row-new');
    }
  }

  function pulseCard(idx) {
    if (wcards[idx]) {
      wcards[idx].classList.remove('card-pulse');
      void wcards[idx].offsetWidth;
      wcards[idx].classList.add('card-pulse');
    }
  }

  const kpiEls = [document.getElementById('kpi-1'), document.getElementById('kpi-2'), document.getElementById('kpi-3'), document.getElementById('kpi-4')];

  function countUp(el, from, to, suffix) {
    if (!el) return;
    const duration = 500;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      el.textContent = Math.round(from + (to - from) * ease) + (suffix || '');
    };
    const animate = (now) => { step(now); if ((performance.now() - start) < duration) requestAnimationFrame(animate); else el.textContent = to + (suffix || ''); };
    requestAnimationFrame(animate);
    el.classList.remove('kpi-flash');
    void el.offsetWidth;
    el.classList.add('kpi-flash');
  }

  function setKpis(v1, v2, v3, v4) {
    if (kpiEls[0]) kpiEls[0].textContent = v1 + '%';
    if (kpiEls[1]) kpiEls[1].textContent = v2;
    if (kpiEls[2]) kpiEls[2].textContent = v3 + '%';
    if (kpiEls[3]) kpiEls[3].textContent = v4;
  }

  const cbFrame = document.querySelector('#view-context-bar .cb-frame');
  const contentArea = cbFrame ? cbFrame.querySelector('.cb-content-area') : null;
  const tabItems = cbFrame ? cbFrame.querySelectorAll('.cb-tab-item') : [];
  const panelBtns = cbFrame ? cbFrame.querySelectorAll('.cb-panel-btn') : [];

  function simScroll(to, duration) {
    if (!contentArea) return;
    const from = contentArea.scrollTop;
    const start = performance.now();
    const d = duration || 600;
    (function frame(now) {
      const t = Math.min((now - start) / d, 1);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      contentArea.scrollTop = from + (to - from) * ease;
      if (t < 1) requestAnimationFrame(frame);
    })(performance.now());
  }

  function simTabSwitch(idx, revertMs) {
    tabItems.forEach(t => t.classList.remove('active', 'sim-active'));
    if (tabItems[idx]) tabItems[idx].classList.add('active', 'sim-active');
    if (revertMs) {
      setTimeout(() => {
        tabItems.forEach(t => t.classList.remove('active', 'sim-active'));
        if (tabItems[0]) tabItems[0].classList.add('active');
      }, revertMs);
    }
  }

  function simBtnTap(el) {
    if (!el) return;
    el.classList.remove('sim-tap');
    void el.offsetWidth;
    el.classList.add('sim-tap');
    setTimeout(() => el.classList.remove('sim-tap'), 400);
  }

  function simCardTap(idx) {
    if (wcards[idx]) simBtnTap(wcards[idx]);
  }

  function tickKpis(f1, t1, f2, t2, f3, t3, f4, t4) {
    countUp(kpiEls[0], f1, t1, '%');
    countUp(kpiEls[1], f2, t2, '');
    countUp(kpiEls[2], f3, t3, '%');
    countUp(kpiEls[3], f4, t4, '');
  }

  const simSteps = [
    () => {
      bellIcon.classList.remove('has-badge');
      toast.classList.remove('show');
      document.getElementById('ct-1').textContent = 'Payment processing failure';
      document.getElementById('cd-1').style.background = '#ef4444';
      document.getElementById('ct-2').textContent = 'SSO redirect loop — Globex Inc';
      document.getElementById('cd-2').style.background = '#f59e0b';
      document.getElementById('ct-3').textContent = 'Bulk export request — Initech';
      document.getElementById('cd-3').style.background = '#8b5cf6';
      setKpis(87, 23, 94, 12);
      simScroll(0, 400);
      simTabSwitch(0);
    },
    () => {
      showToast('New work order assigned', 'P1 — VPN auth failure, Acme Corp', '#ef4444', 2600);
      setTimeout(() => bellIcon.classList.add('has-badge'), 400);
      setTimeout(() => tickKpis(87, 85, 23, 24, 94, 93, 12, 13), 600);
      setTimeout(() => {
        document.getElementById('ct-1').textContent = 'VPN auth failure — Acme Corp';
        document.getElementById('cd-1').style.background = '#ef4444';
        slideInRow(0);
      }, 900);
      setTimeout(() => pulseCard(0), 1200);
      setTimeout(() => simScroll(80, 600), 1500);
      setTimeout(() => flashRow(1), 1800);
      setTimeout(() => simBtnTap(panelBtns[0]), 2200);
    },
    () => {
      showToast('Priority updated', 'SSO work order escalated to P1', '#f59e0b', 2600);
      setTimeout(() => simTabSwitch(1, 1800), 200);
      setTimeout(() => tickKpis(85, 82, 24, 25, 93, 91, 13, 14), 500);
      setTimeout(() => simScroll(0, 500), 600);
      setTimeout(() => {
        document.getElementById('cd-2').style.background = '#ef4444';
        document.getElementById('ct-2').textContent = 'SSO redirect loop — ESCALATED';
        flashRow(1);
      }, 900);
      setTimeout(() => simCardTap(1), 1200);
      setTimeout(() => {
        document.getElementById('ct-3').textContent = 'Bulk export — resolved ✓';
        document.getElementById('cd-3').style.background = '#059669';
        flashRow(2);
      }, 1600);
      setTimeout(() => simScroll(120, 600), 1900);
      setTimeout(() => pulseCard(2), 2200);
    },
    () => {
      showToast('Queue cleared', '3 work orders resolved today', '#059669', 2600);
      setTimeout(() => bellIcon.classList.remove('has-badge'), 300);
      setTimeout(() => {
        document.getElementById('cd-1').style.background = '#059669';
        document.getElementById('ct-1').textContent = 'VPN auth failure — resolved ✓';
        flashRow(0);
      }, 500);
      setTimeout(() => tickKpis(82, 92, 25, 25, 91, 96, 14, 8), 700);
      setTimeout(() => simScroll(0, 500), 900);
      setTimeout(() => {
        document.getElementById('cd-2').style.background = '#059669';
        document.getElementById('ct-2').textContent = 'SSO redirect — resolved ✓';
        flashRow(1);
      }, 1200);
      setTimeout(() => simBtnTap(panelBtns[1]), 1500);
      setTimeout(() => flashRow(2), 1800);
      setTimeout(() => { simCardTap(0); simCardTap(2); }, 2100);
      setTimeout(() => simScroll(60, 600), 2400);
    }
  ];

  function runStepEffects(idx) {
    if (simSteps[idx]) simSteps[idx]();
  }

  let playing = false, pTimer, pStep = 0;
  function stopPlaying() {
    clearTimeout(pTimer);
    playBtn.textContent = '▶';
    playBtn.classList.remove('playing');
    playing = false;
  }
  playBtn.addEventListener('click', function() {
    if (playing) { stopPlaying(); return; }
    playing = true;
    this.textContent = '⏸';
    this.classList.add('playing');
    pStep = 0;
    goToStep(0);
    runStepEffects(0);
    pStep = 1;
    function scheduleNext() {
      if (pStep >= da.length) { stopPlaying(); return; }
      pTimer = setTimeout(() => {
        if (!playing) return;
        goToStep(pStep);
        runStepEffects(pStep);
        pStep++;
        scheduleNext();
      }, 3000);
    }
    scheduleNext();
  });



  // Fullscreen
  const bar = document.querySelector('.cb-bar');
  const trigger = document.getElementById('fs-trigger');
  let fsBarTimeout;

  function enterFs() {
    document.body.classList.add('fullscreen');
    window.scrollTo({ top: 0 });
  }

  function exitFs() {
    document.body.classList.remove('fullscreen');
    bar.classList.remove('bar-visible');
  }

  document.getElementById('fs-enter').addEventListener('click', enterFs);
  document.getElementById('fs-exit').addEventListener('click', exitFs);
  document.querySelector('.cb-frame').addEventListener('click', enterFs);

  function showBar() {
    clearTimeout(fsBarTimeout);
    bar.classList.add('bar-visible');
  }

  function scheduleHideBar() {
    clearTimeout(fsBarTimeout);
    fsBarTimeout = setTimeout(() => {
      bar.classList.remove('bar-visible');
    }, 600);
  }

  trigger.addEventListener('mouseenter', showBar);
  bar.addEventListener('mouseenter', showBar);
  bar.addEventListener('mouseleave', scheduleHideBar);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.body.classList.contains('fullscreen')) exitFs();
  });

  // Create Project interstitial
  const interstitial = document.getElementById('interstitial');
  const interBarFill = document.getElementById('inter-bar-fill');
  const interSteps = [
    document.getElementById('is-1'),
    document.getElementById('is-2'),
    document.getElementById('is-3'),
    document.getElementById('is-4'),
    document.getElementById('is-5')
  ];

  const npOverlapOverlay = document.getElementById('np-overlap-overlay');

  // ── Prototype page state ─────────────────────────────────────────────
  let protoState = 'full'; // 'sparse' | 'full'

  function setProtoState(state) {
    protoState = state;
    const section = document.getElementById('view-context-bar');
    section.classList.toggle('proto-sparse', state === 'sparse');
    updateContextBarVisibility(currentVisibility);
  }

  function launchInterstitial() {
    addMyProjectFromForm();
    const selectedTool = document.querySelector('[data-select-group="tool"] .selected .np-tool-name');
    const toolName = selectedTool ? selectedTool.textContent : 'Cursor';

    const ruleFile = toolName === 'Claude Code' ? 'Writing CLAUDE.md'
                   : toolName === 'Figma Make' ? 'Configuring Figma project'
                   : 'Writing .cursorrules';
    document.getElementById('is-4-label').textContent = ruleFile;

    const scaffold = toolName === 'Figma Make' ? 'Setting up Figma workspace'
                   : 'Generating project scaffold';
    document.getElementById('is-1-label').textContent = scaffold;

    document.getElementById('inter-title').textContent =
      `Setting up your ${toolName} workspace...`;

    interSteps.forEach(s => s.classList.remove('done'));
    interBarFill.style.width = '0%';
    interstitial.classList.add('active');

    const stepDelay = 600;
    interSteps.forEach((step, i) => {
      setTimeout(() => {
        step.classList.add('done');
        interBarFill.style.width = `${((i + 1) / interSteps.length) * 100}%`;
      }, stepDelay * (i + 1));
    });

    setTimeout(() => {
      populateWorkspace(toolName);
      interstitial.classList.remove('active');
      document.getElementById('ws-overlay').classList.add('active');
    }, stepDelay * interSteps.length + 800);
  }

  // Create Project button — check for overlap before launching
  document.getElementById('np-create-btn').addEventListener('click', () => {
    const fstSelected = !!document.getElementById('np-persona-fst').classList.contains('selected');
    if (fstSelected) {
      npOverlapOverlay.classList.add('visible');
    } else {
      launchInterstitial();
    }
  });

  // Overlap modal actions
  document.getElementById('np-om-proceed').addEventListener('click', () => {
    npOverlapOverlay.classList.remove('visible');
    launchInterstitial();
  });

  document.getElementById('np-om-review').addEventListener('click', () => {
    npOverlapOverlay.classList.remove('visible');
  });

  document.getElementById('np-om-dismiss').addEventListener('click', () => {
    npOverlapOverlay.classList.remove('visible');
  });

  npOverlapOverlay.addEventListener('click', (e) => {
    if (e.target === npOverlapOverlay) npOverlapOverlay.classList.remove('visible');
  });

  document.getElementById('ws-close').addEventListener('click', () => {
    document.getElementById('ws-overlay').classList.remove('active');
  });

  // ── Time skip ────────────────────────────────────────────────────────
  function advanceWorkspaceState() {
    // New files in the tree
    const treeComponents = document.querySelector('.ws-tree-item.indent-1.folder');
    if (treeComponents && !document.getElementById('ws-tree-wocard')) {
      const newFiles = [
        { id: 'ws-tree-wocard',   name: 'WorkOrderCard.tsx', active: true },
        { id: 'ws-tree-qfilter',  name: 'QueueFilter.tsx',   active: false },
        { id: 'ws-tree-sortutil', name: 'sortUtils.ts',      active: false },
      ];
      newFiles.forEach(f => {
        const el = document.createElement('div');
        el.className = 'ws-tree-item indent-2' + (f.active ? ' active' : '');
        el.id = f.id;
        el.innerHTML = `<span class="ws-tree-icon">◇</span> ${f.name}`;
        treeComponents.after(el);
      });
      // Deactivate old active tree item
      document.querySelectorAll('.ws-tree-item.active').forEach(i => {
        if (i.id !== 'ws-tree-wocard') i.classList.remove('active');
      });
    }

    // Update tab bar
    const tabName = document.getElementById('ws-tab-name');
    if (tabName) tabName.textContent = 'WorkOrderCard.tsx';
    const tabIcon = document.querySelector('#ws-tab-rules .ws-tab-icon');
    if (tabIcon) tabIcon.textContent = '◇';

    // Replace editor content with a full component
    document.getElementById('ws-editor').innerHTML = `
      <div class="ws-line"><span class="ws-ln"> 1</span><span class="ws-code"><span class="kw">import</span> <span class="tx">React</span><span class="kw">, {</span> <span class="tx">useState, useCallback</span> <span class="kw">}</span> <span class="kw">from</span> <span class="st">'react'</span><span class="tx">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 2</span><span class="ws-code"><span class="kw">import</span> <span class="tx">{ Badge, Icon, Button, Tooltip }</span> <span class="kw">from</span> <span class="st">'@salesforce/design-system-react'</span><span class="tx">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 3</span><span class="ws-code"><span class="kw">import</span> <span class="tx">{ formatRelativeTime, priorityColor }</span> <span class="kw">from</span> <span class="st">'../data/sortUtils'</span><span class="tx">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 4</span><span class="ws-code"><span class="kw">import type</span> <span class="tx">{ WorkOrder }</span> <span class="kw">from</span> <span class="st">'../types'</span><span class="tx">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 5</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln"> 6</span><span class="ws-code"><span class="kw">interface</span> <span class="tx">WorkOrderCardProps</span> <span class="kw">{</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 7</span><span class="ws-code">  <span class="tx">order</span><span class="kw">:</span> <span class="tx">WorkOrder</span><span class="kw">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 8</span><span class="ws-code">  <span class="tx">onSelect</span><span class="kw">: (</span><span class="tx">id</span><span class="kw">:</span> <span class="tx">string</span><span class="kw">) =&gt;</span> <span class="tx">void</span><span class="kw">;</span></span></div>
      <div class="ws-line"><span class="ws-ln"> 9</span><span class="ws-code">  <span class="tx">onEscalate</span><span class="kw">?:</span> <span class="tx">(id</span><span class="kw">:</span> <span class="tx">string</span><span class="kw">) =&gt;</span> <span class="tx">void</span><span class="kw">;</span></span></div>
      <div class="ws-line"><span class="ws-ln">10</span><span class="ws-code"><span class="kw">}</span></span></div>
      <div class="ws-line"><span class="ws-ln">11</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln">12</span><span class="ws-code"><span class="cm">// WorkOrderCard — collapsed by default per agent feedback</span></span></div>
      <div class="ws-line"><span class="ws-ln">13</span><span class="ws-code"><span class="kw">export function</span> <span class="tx">WorkOrderCard</span><span class="kw">({</span> <span class="tx">order, onSelect, onEscalate</span> <span class="kw">}: WorkOrderCardProps) {</span></span></div>
      <div class="ws-line"><span class="ws-ln">14</span><span class="ws-code">  <span class="kw">const</span> <span class="tx">[expanded, setExpanded]</span> <span class="kw">= useState(</span><span class="tx">false</span><span class="kw">);</span></span></div>
      <div class="ws-line"><span class="ws-ln">15</span><span class="ws-code">  <span class="kw">const</span> <span class="tx">[actionsVisible, setActionsVisible]</span> <span class="kw">= useState(</span><span class="tx">false</span><span class="kw">);</span></span></div>
      <div class="ws-line"><span class="ws-ln">16</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln">17</span><span class="ws-code">  <span class="kw">const</span> <span class="tx">handleEscalate</span> <span class="kw">= useCallback((</span><span class="tx">e</span><span class="kw">:</span> <span class="tx">React.MouseEvent</span><span class="kw">) =&gt; {</span></span></div>
      <div class="ws-line"><span class="ws-ln">18</span><span class="ws-code">    <span class="tx">e</span><span class="kw">.</span><span class="tx">stopPropagation</span><span class="kw">();</span></span></div>
      <div class="ws-line"><span class="ws-ln">19</span><span class="ws-code">    <span class="tx">onEscalate</span><span class="kw">?.(</span><span class="tx">order.id</span><span class="kw">);</span></span></div>
      <div class="ws-line"><span class="ws-ln">20</span><span class="ws-code">  <span class="kw">}, [</span><span class="tx">order.id, onEscalate</span><span class="kw">]);</span></span></div>
      <div class="ws-line"><span class="ws-ln">21</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln">22</span><span class="ws-code">  <span class="kw">return</span> <span class="tx">(</span></span></div>
      <div class="ws-line"><span class="ws-ln">23</span><span class="ws-code">    <span class="kw">&lt;div</span></span></div>
      <div class="ws-line"><span class="ws-ln">24</span><span class="ws-code">      <span class="tx">className</span><span class="kw">=</span><span class="st">\`slds-card work-order-card \${order.priority === 'P1' ? 'is-urgent' : ''}\`</span></span></div>
      <div class="ws-line"><span class="ws-ln">25</span><span class="ws-code">      <span class="tx">onMouseEnter</span><span class="kw">={() =&gt;</span> <span class="tx">setActionsVisible</span><span class="kw">(</span><span class="tx">true</span><span class="kw">)}</span></span></div>
      <div class="ws-line"><span class="ws-ln">26</span><span class="ws-code">      <span class="tx">onMouseLeave</span><span class="kw">={() =&gt;</span> <span class="tx">setActionsVisible</span><span class="kw">(</span><span class="tx">false</span><span class="kw">)}</span></span></div>
      <div class="ws-line"><span class="ws-ln">27</span><span class="ws-code">      <span class="tx">onClick</span><span class="kw">={() =&gt;</span> <span class="tx">onSelect</span><span class="kw">(</span><span class="tx">order.id</span><span class="kw">)}</span></span></div>
      <div class="ws-line"><span class="ws-ln">28</span><span class="ws-code">    <span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">29</span><span class="ws-code">      <span class="kw">&lt;div</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"card-header"</span><span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">30</span><span class="ws-code">        <span class="kw">&lt;Badge</span> <span class="tx">label</span><span class="kw">=</span><span class="st">{order.priority}</span> <span class="tx">color</span><span class="kw">=</span><span class="st">{priorityColor(order.priority)}</span> <span class="kw">/&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">31</span><span class="ws-code">        <span class="kw">&lt;span</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"order-title"</span><span class="kw">&gt;{</span><span class="tx">order.title</span><span class="kw">}&lt;/span&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">32</span><span class="ws-code">        <span class="kw">&lt;span</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"order-time"</span><span class="kw">&gt;{</span><span class="tx">formatRelativeTime</span><span class="kw">(</span><span class="tx">order.createdAt</span><span class="kw">)}&lt;/span&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">33</span><span class="ws-code">        <span class="kw">&lt;Icon</span></span></div>
      <div class="ws-line"><span class="ws-ln">34</span><span class="ws-code">          <span class="tx">name</span><span class="kw">=</span><span class="st">{expanded ? "chevronup" : "chevrondown"}</span></span></div>
      <div class="ws-line"><span class="ws-ln">35</span><span class="ws-code">          <span class="tx">onClick</span><span class="kw">={(e) =&gt; {</span> <span class="tx">e</span><span class="kw">.</span><span class="tx">stopPropagation</span><span class="kw">();</span> <span class="tx">setExpanded</span><span class="kw">(!</span><span class="tx">expanded</span><span class="kw">); }}</span></span></div>
      <div class="ws-line"><span class="ws-ln">36</span><span class="ws-code">        <span class="kw">/&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">37</span><span class="ws-code">      <span class="kw">&lt;/div&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">38</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln">39</span><span class="ws-code">      <span class="kw">{</span><span class="tx">expanded</span> <span class="kw">&amp;&amp; (</span></span></div>
      <div class="ws-line"><span class="ws-ln">40</span><span class="ws-code">        <span class="kw">&lt;div</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"card-detail"</span><span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">41</span><span class="ws-code">          <span class="kw">&lt;p</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"detail-desc"</span><span class="kw">&gt;{</span><span class="tx">order.description</span><span class="kw">}&lt;/p&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">42</span><span class="ws-code">          <span class="kw">&lt;div</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"detail-meta"</span><span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">43</span><span class="ws-code">            <span class="kw">&lt;span&gt;</span><span class="tx">Customer: </span><span class="kw">{</span><span class="tx">order.customer</span><span class="kw">}&lt;/span&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">44</span><span class="ws-code">            <span class="kw">&lt;span&gt;</span><span class="tx">Assigned: </span><span class="kw">{</span><span class="tx">order.assignee</span><span class="kw">}&lt;/span&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">45</span><span class="ws-code">            <span class="kw">&lt;span&gt;</span><span class="tx">SLA: </span><span class="kw">{</span><span class="tx">order.slaDeadline</span><span class="kw">}&lt;/span&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">46</span><span class="ws-code">          <span class="kw">&lt;/div&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">47</span><span class="ws-code">        <span class="kw">&lt;/div&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">48</span><span class="ws-code">      <span class="kw">)}</span></span></div>
      <div class="ws-line"><span class="ws-ln">49</span><span class="ws-code"></span></div>
      <div class="ws-line"><span class="ws-ln">50</span><span class="ws-code">      <span class="kw">{</span><span class="tx">actionsVisible</span> <span class="kw">&amp;&amp; (</span></span></div>
      <div class="ws-line"><span class="ws-ln">51</span><span class="ws-code">        <span class="kw">&lt;div</span> <span class="tx">className</span><span class="kw">=</span><span class="st">"card-actions"</span><span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">52</span><span class="ws-code">          <span class="kw">&lt;Button</span> <span class="tx">label</span><span class="kw">=</span><span class="st">"Assign"</span> <span class="tx">variant</span><span class="kw">=</span><span class="st">"neutral"</span> <span class="tx">onClick</span><span class="kw">={(e) =&gt;</span> <span class="tx">e</span><span class="kw">.</span><span class="tx">stopPropagation</span><span class="kw">()} /&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">53</span><span class="ws-code">          <span class="kw">&lt;Tooltip</span> <span class="tx">content</span><span class="kw">=</span><span class="st">"Escalate to supervisor"</span><span class="kw">&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">54</span><span class="ws-code">            <span class="kw">&lt;Button</span> <span class="tx">label</span><span class="kw">=</span><span class="st">"Escalate"</span> <span class="tx">variant</span><span class="kw">=</span><span class="st">"destructive"</span> <span class="tx">onClick</span><span class="kw">=</span><span class="st">{handleEscalate}</span> <span class="kw">/&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">55</span><span class="ws-code">          <span class="kw">&lt;/Tooltip&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">56</span><span class="ws-code">        <span class="kw">&lt;/div&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">57</span><span class="ws-code">      <span class="kw">)}</span></span></div>
      <div class="ws-line"><span class="ws-ln">58</span><span class="ws-code">    <span class="kw">&lt;/div&gt;</span></span></div>
      <div class="ws-line"><span class="ws-ln">59</span><span class="ws-code">  <span class="kw">);</span></span></div>
      <div class="ws-line"><span class="ws-ln">60</span><span class="ws-code"><span class="kw">}</span></span></div>
    `;

    // Update terminal with richer history
    document.getElementById('ws-term-content').innerHTML = `
      <div><span class="term-dim">$</span> <span class="term-purple">xsf</span> init <span class="term-green">--tool cursor</span></div>
      <div><span class="term-green">✓</span> Project scaffold created</div>
      <div><span class="term-green">✓</span> .cursorrules written (35 lines)</div>
      <div></div>
      <div><span class="term-dim">$</span> npm run dev</div>
      <div><span class="term-dim">  ➜ Local:   http://localhost:5173/</span></div>
      <div><span class="term-dim">  ➜ Network: http://192.168.1.4:5173/</span></div>
      <div></div>
      <div><span class="term-green">✓</span> WorkOrderCard.tsx compiled</div>
      <div><span class="term-green">✓</span> QueueFilter.tsx compiled</div>
      <div><span style="color:#fbbf24">⚠</span> sortUtils.ts — unused export <span class="term-dim">(line 14)</span></div>
      <div><span class="term-green">✓</span> Fixed — removed unused export</div>
      <div></div>
      <div><span class="term-dim">$</span> <span class="term-cursor"></span></div>
    `;

    // Populate chat with a full conversation thread
    const msgs = document.getElementById('ws-chat-messages');
    msgs.innerHTML = `
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Workspace ready. I've scaffolded the project — SLDS tokens, personas, and source docs are loaded. What would you like to build first?</div>
      </div>
      <div class="ws-time-divider">2 hours ago</div>
      <div class="ws-msg user">Build the work order card component. Should expand on tap to show details.</div>
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Done — <strong>WorkOrderCard.tsx</strong> scaffolded with expand/collapse. Defaulted to collapsed so the queue stays dense. Change anytime.</div>
      </div>
      <div class="ws-msg user">Good call. Add a filter bar above the queue — priority and status.</div>
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Added <strong>QueueFilter.tsx</strong> — Priority (P1–P3) and Status (Open, In Progress, Escalated). Wired to the queue, filters apply instantly.</div>
      </div>
      <div class="ws-msg user">Cards should also show hover actions — assign and escalate.</div>
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Added hover action tray to <strong>WorkOrderCard</strong>. Assign is neutral, Escalate is destructive with a tooltip. Both stop propagation so the card doesn't open when you click them.</div>
      </div>
      <div class="ws-msg user">Show relative timestamps on each card too. "2 min ago" etc.</div>
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Done — added <strong>formatRelativeTime()</strong> in <strong>sortUtils.ts</strong> and wired it to <span style="font-family:monospace;font-size:11px">order.createdAt</span>. Displays as "just now", "X min ago", or "Xh ago".</div>
      </div>
      <div class="ws-msg user">P1 cards should feel more urgent visually.</div>
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        <div class="ws-msg-text">Added <span style="font-family:monospace;font-size:11px">is-urgent</span> class to P1 cards — left border accent in red, slight background tint. Stays within SLDS token system, WCAG AA contrast confirmed.</div>
      </div>
      <div class="ws-time-divider">Just now</div>
    `;
    msgs.scrollTop = msgs.scrollHeight;
  }

  document.getElementById('ws-term-tab-terminal').addEventListener('click', () => {
    const sbob = document.getElementById('sbob-overlay');
    sbob.classList.add('active');
    setTimeout(() => {
      sbob.classList.remove('active');
      advanceWorkspaceState();
    }, 2400);
  });

  document.getElementById('sbob-overlay').addEventListener('click', () => {
    const sbob = document.getElementById('sbob-overlay');
    sbob.classList.remove('active');
    advanceWorkspaceState();
  });

  // Prototype → Editor: open workspace with optional file context
  let pendingEditFile = null;
  let pendingEditDesc = null;

  function openWorkspaceWithContext(toolName, file, description) {
    const overlay = document.getElementById('ws-overlay');
    const msgs = document.getElementById('ws-chat-messages');

    document.getElementById('ws-titlebar-text').textContent =
      document.getElementById('ws-project-name').textContent + ' — ' + toolName;

    if (file) {
      document.querySelectorAll('.ws-tree-item').forEach(i => i.classList.remove('active'));
      const match = Array.from(document.querySelectorAll('.ws-tree-item')).find(
        i => i.textContent.trim() === file
      );
      if (match) match.classList.add('active');

      const tabName = document.getElementById('ws-tab-name');
      if (tabName) tabName.textContent = file;

      msgs.innerHTML = `
        <div class="ws-msg agent">
          <div class="ws-msg-label">Agent</div>
          <div class="ws-msg-text">Opening <strong>${file}</strong> in ${toolName} — ${description}. What would you like to change?</div>
        </div>
      `;
    } else {
      const returnMsg = protoState === 'sparse'
        ? `Back from your prototype — it's scaffolded but not filled out yet. Keep building here, then type <strong>"Update Prototype"</strong> when you're ready to see the fully realized version.`
        : `Back from the prototype viewer. Opening ${toolName} — what would you like to change?`;
      const hintsHtml = `
        <div class="ws-chat-hints" id="ws-chat-hints">
          <div class="ws-chat-hints-label">Try saying</div>
          <button class="ws-chat-hint" data-prompt="Create prototype page">
            <span class="ws-chat-hint-icon">✦</span>
            <span class="ws-chat-hint-body">
              <span class="ws-chat-hint-name">Create prototype page</span>
              <span class="ws-chat-hint-desc">Generates a starter prototype from your project setup</span>
            </span>
          </button>
          <button class="ws-chat-hint" data-prompt="Update prototype">
            <span class="ws-chat-hint-icon">↻</span>
            <span class="ws-chat-hint-body">
              <span class="ws-chat-hint-name">Update prototype</span>
              <span class="ws-chat-hint-desc">Pushes your latest work into a fully realized version</span>
            </span>
          </button>
        </div>`;
      msgs.innerHTML = `
        <div class="ws-msg agent">
          <div class="ws-msg-label">Agent</div>
          <div class="ws-msg-text">${returnMsg}</div>
          ${hintsHtml}
        </div>
      `;
      bindChatHints();
    }

    if (document.body.classList.contains('fullscreen')) {
      document.body.classList.remove('fullscreen');
      document.querySelector('.cb-bar').classList.remove('bar-visible');
    }

    overlay.classList.add('active');
  }

  // Edit dropdown
  const editToggle = document.getElementById('cb-edit-toggle');
  const editDropdown = document.getElementById('cb-edit-dropdown');

  editToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = editDropdown.classList.toggle('visible');
    editToggle.classList.toggle('open', isOpen);
    pendingEditFile = null;
    pendingEditDesc = null;
  });

  document.querySelectorAll('.cb-edit-option').forEach(opt => {
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      editDropdown.classList.remove('visible');
      editToggle.classList.remove('open');
      openWorkspaceWithContext(opt.dataset.tool, pendingEditFile, pendingEditDesc);
      pendingEditFile = null;
      pendingEditDesc = null;
    });
  });

  // Actions dropdown
  const actionsToggle = document.getElementById('cb-actions-toggle');
  const actionsMenu = document.getElementById('cb-actions-menu');

  actionsToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = actionsMenu.classList.toggle('visible');
    actionsToggle.classList.toggle('open', isOpen);
  });

  document.getElementById('cb-feedback-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    actionsMenu.classList.remove('visible');
    actionsToggle.classList.remove('open');
    document.getElementById('fb-overlay').classList.add('active');
  });

  document.getElementById('cb-validate-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    actionsMenu.classList.remove('visible');
    actionsToggle.classList.remove('open');
    document.getElementById('val-overlay').classList.add('active');
  });

  document.getElementById('fb-close').addEventListener('click', () => {
    document.getElementById('fb-overlay').classList.remove('active');
  });

  document.getElementById('fb-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.remove('active');
    }
  });

  document.getElementById('fb-send').addEventListener('click', () => {
    document.getElementById('fb-overlay').classList.remove('active');
  });

  document.getElementById('val-close').addEventListener('click', () => {
    document.getElementById('val-overlay').classList.remove('active');
  });

  document.getElementById('val-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
      e.currentTarget.classList.remove('active');
    }
  });

  document.getElementById('val-submit').addEventListener('click', () => {
    document.getElementById('val-overlay').classList.remove('active');
  });

  document.querySelectorAll('.val-priority-opt').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.val-priority-opt').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });

  document.addEventListener('click', () => {
    editDropdown.classList.remove('visible');
    editToggle.classList.remove('open');
    actionsMenu.classList.remove('visible');
    actionsToggle.classList.remove('open');
    scenarioMenu.classList.remove('visible');
  });

  // Contextual edit on prototype regions
  document.querySelectorAll('.cb-editable').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      pendingEditFile = el.dataset.wsFile;
      pendingEditDesc = el.dataset.wsDesc;
      editDropdown.classList.add('visible');
      editToggle.classList.add('open');
    });
  });

  // Agent chat
  const chatMessages = document.getElementById('ws-chat-messages');
  const chatInput = document.getElementById('ws-chat-input');

  const chatResponses = [
    {
      match: /create prototype page/i,
      reply: `Generating your prototype page from the current scaffold \u2014 this will be a starting point you can build on. It\u2019s set to <strong>private</strong>, so only you can see it while you\u2019re iterating.`,
      link: { label: 'Open Prototype Page →', action: 'context-bar', protoState: 'sparse' }
    },
    {
      match: /update prototype/i,
      reply: `Done — I've pushed the latest changes to your prototype. It's fully built out now.`,
      link: { label: 'View Updated Prototype →', action: 'context-bar', protoState: 'full' }
    },
    {
      match: /add|case|detail|component|build/i,
      reply: `On it. I'll create the component using SLDS patterns from your design tokens. Check the editor — I've started scaffolding it.`,
      link: null
    },
    {
      match: /persona|switch|agent|manager/i,
      reply: `I've loaded the alternate persona scenario. The prototype now reflects the Field Manager perspective.`,
      link: { label: 'Preview persona switch →', action: 'context-bar', protoState: 'full' }
    }
  ];

  const defaultReply = {
    reply: `Understood. I'll work on that using the project context from your .cursorrules. Give me a moment...`,
    link: null
  };

  function addChatMsg(text, type, link) {
    const msg = document.createElement('div');
    msg.className = `ws-msg ${type}`;
    if (type === 'agent') {
      msg.innerHTML = `<div class="ws-msg-label">Agent</div><div class="ws-msg-text">${text}</div>`;
      if (link) {
        const a = document.createElement('div');
        a.className = 'ws-msg-link';
        a.textContent = link.label;
        a.addEventListener('click', () => {
          if (link.protoState) setProtoState(link.protoState);
          document.getElementById('ws-overlay').classList.remove('active');
          switchView(link.action, link.protoState ? { keepProtoState: true } : undefined);
        });
        msg.appendChild(a);
      }
    } else {
      msg.textContent = text;
    }
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return msg;
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'ws-typing';
    el.id = 'ws-typing';
    el.innerHTML = '<div class="ws-typing-dot"></div><div class="ws-typing-dot"></div><div class="ws-typing-dot"></div>';
    chatMessages.appendChild(el);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function removeTyping() {
    const t = document.getElementById('ws-typing');
    if (t) t.remove();
  }

  function bindChatHints() {
    document.querySelectorAll('.ws-chat-hint').forEach(btn => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-prompt');
        const hints = document.getElementById('ws-chat-hints');
        if (hints) hints.style.display = 'none';

        addChatMsg(prompt, 'user');
        const matched = chatResponses.find(r => r.match.test(prompt)) || defaultReply;
        showTyping();
        setTimeout(() => {
          removeTyping();
          addChatMsg(matched.reply, 'agent', matched.link);
        }, 1200);
      });
    });
  }
  bindChatHints();

  chatInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const val = chatInput.value.trim();
    if (!val) return;

    addChatMsg(val, 'user');
    chatInput.value = '';

    const matched = chatResponses.find(r => r.match.test(val)) || defaultReply;

    showTyping();
    setTimeout(() => {
      removeTyping();
      addChatMsg(matched.reply, 'agent', matched.link);
    }, 1200);
  });

  function populateWorkspace(toolName) {
    const selectedShell = document.querySelector('[data-select-group="shell"] .selected');
    const shellLabel = selectedShell ? selectedShell.querySelector('.np-card-name').textContent : 'Lightning';
    const selectedFidelity = document.querySelector('[data-select-group="fidelity"] .selected');
    const fidelityLabel = selectedFidelity ? selectedFidelity.querySelector('.np-card-name').textContent : 'Mid-fidelity';
    const selPersonas = Array.from(document.querySelectorAll('.np-persona.selected'));
    const p1 = selPersonas[0] ? selPersonas[0].textContent.trim() : 'Service Agent';
    const p2 = selPersonas[1] ? selPersonas[1].textContent.trim() : 'Field Manager';

    const descVal = descInput.value.trim().toLowerCase();
    const matchedPreset = findPreset(descVal);
    const chips = matchedPreset ? matchedPreset.chips : [];
    const cloud = chips[0] || 'Field Service';

    const slug = descVal
      ? descVal.replace(/[^a-z0-9 ]/g, '').split(/\s+/).slice(0, 4).join('-')
      : 'service-agent-workspace';

    const configFile = toolName === 'Claude Code' ? 'CLAUDE.md'
                     : toolName === 'Figma Make' ? 'figma.config.json'
                     : '.cursorrules';

    const toolFlag = toolName === 'Claude Code' ? 'claude'
                   : toolName === 'Figma Make' ? 'figma'
                   : 'cursor';

    document.getElementById('ws-titlebar-text').textContent = `${slug} — ${toolName}`;
    document.getElementById('ws-project-name').textContent = slug;
    document.getElementById('ws-tab-name').textContent = configFile;
    document.getElementById('ws-tree-rules').querySelector('.ws-tree-icon').innerHTML =
      toolName === 'Claude Code' ? '<svg width="12" height="12" viewBox="0 0 256 256" fill="currentColor"><path d="M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24Z" opacity="0.2"/><path d="M208,24H72A32,32,0,0,0,40,56V224a8,8,0,0,0,8,8H192a8,8,0,0,0,0-16H56a16,16,0,0,1,16-16H208a8,8,0,0,0,8-8V32A8,8,0,0,0,208,24Zm-8,160H72a31.82,31.82,0,0,0-16,4.29V56A16,16,0,0,1,72,40H200Z"/></svg>' : toolName === 'Figma Make' ? '<svg width="12" height="12" viewBox="0 0 256 256" fill="currentColor"><path d="M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,57,46.78,104,104.27,104A104.21,104.21,0,0,0,232,128,103.43,103.43,0,0,0,200.77,53.89ZM128,216c-48.6,0-88-39.94-88-89a88.06,88.06,0,0,1,80-87.57V120a16,16,0,0,0,16,16h80.87A88.13,88.13,0,0,1,128,216Z" opacity="0.2"/><path d="M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,57,46.78,104,104.27,104A104.21,104.21,0,0,0,232,128,103.43,103.43,0,0,0,200.77,53.89ZM128,216c-48.6,0-88-39.94-88-89a88.06,88.06,0,0,1,80-87.57V120a16,16,0,0,0,16,16h80.87A88.13,88.13,0,0,1,128,216Zm87.82-96H136V40.18A88.28,88.28,0,0,1,215.82,120Z"/></svg>' : '<svg width="12" height="12" viewBox="0 0 256 256" fill="currentColor"><path d="M216,128A88,88,0,1,1,128,40,88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88.1,88.1,0,0,1-88-88,87.11,87.11,0,0,1,3.74-25.47l2.26.84V112a8,8,0,0,0,8,8h40a8,8,0,0,0,8-8v-8h28.68A8,8,0,0,0,136,99.32l16-16H128V72a8,8,0,0,0-8-8H96V40.37A88.11,88.11,0,0,1,128,40h1.85c-.29.31-.57.63-.85,1l-16,20a8,8,0,0,0,6.24,13h36.13L140.68,92.68A8,8,0,0,0,144,104h32v24a8,8,0,0,0,8,8h31.07A87.46,87.46,0,0,1,216,128,88.1,88.1,0,0,1,128,216Z"/></svg>';
    document.getElementById('ws-tree-rules').lastChild.textContent = ' ' + configFile;

    const heading = toolName === 'Claude Code'
      ? `# CLAUDE.md — auto-generated by XF Launchpad`
      : toolName === 'Figma Make'
      ? `// figma.config.json — auto-generated by XF Launchpad`
      : `# .cursorrules — auto-generated by XF Launchpad`;

    document.querySelector('#ws-editor .ws-line:first-child .ws-code').innerHTML =
      `<span class="cm">${heading}</span>`;

    document.getElementById('ws-ed-shell').textContent = shellLabel;
    document.getElementById('ws-ed-fidelity').textContent = fidelityLabel;
    document.getElementById('ws-ed-cloud').textContent = cloud;
    document.getElementById('ws-ed-p1').textContent = p1;
    document.getElementById('ws-ed-p2').textContent = p2;

    const termEl = document.getElementById('ws-term-content');
    termEl.innerHTML = `
      <div><span class="term-dim">$</span> <span class="term-purple">xsf</span> init <span class="term-green">--tool ${toolFlag}</span></div>
      <div><span class="term-green">✓</span> Project scaffold created</div>
      <div><span class="term-green">✓</span> Design tokens loaded (SLDS)</div>
      <div><span class="term-green">✓</span> ${selPersonas.length || 2} personas seeded</div>
      <div><span class="term-green">✓</span> ${configFile} written (35 lines)</div>
      <div><span class="term-green">✓</span> 3 source documents indexed</div>
      <div></div>
      <div><span class="term-dim">$</span> <span class="term-cursor"></span></div>
    `;

    chatMessages.innerHTML = `
      <div class="ws-msg agent">
        <div class="ws-msg-label">Agent</div>
        Workspace ready. I've scaffolded the project using your Launchpad config — SLDS tokens, personas, and source docs are loaded. What would you like to build first?
        <div class="ws-chat-hints" id="ws-chat-hints">
          <div class="ws-chat-hints-label">Try saying</div>
          <button class="ws-chat-hint" data-prompt="Create prototype page">
            <span class="ws-chat-hint-icon">✦</span>
            <span class="ws-chat-hint-body">
              <span class="ws-chat-hint-name">Create prototype page</span>
              <span class="ws-chat-hint-desc">Generates a starter prototype from your project setup</span>
            </span>
          </button>
          <button class="ws-chat-hint" data-prompt="Update prototype">
            <span class="ws-chat-hint-icon">↻</span>
            <span class="ws-chat-hint-body">
              <span class="ws-chat-hint-name">Update prototype</span>
              <span class="ws-chat-hint-desc">Pushes your latest work into a fully realized version</span>
            </span>
          </button>
        </div>
      </div>
    `;
    bindChatHints();
  }

  // Fork
  const forkBanner = document.getElementById('np-fork-banner');
  const forkSource = document.getElementById('np-fork-source');

  function forkProject(projectName) {
    switchView('new-project', { keepFork: true });

    forkSource.textContent = projectName;
    forkBanner.classList.add('visible');

    const descField = document.getElementById('np-desc');
    if (projectName === 'Operations Workspace') {
      descField.value = 'redesign the work order triage experience for service agents in lightning';
      descField.dispatchEvent(new Event('input'));
    } else {
      descField.value = '';
      clearPreset();
    }
  }

  document.getElementById('np-fork-close').addEventListener('click', () => {
    forkBanner.classList.remove('visible');
    const buildBanner = document.querySelector('.np-fork');
    if (buildBanner) buildBanner.style.display = '';
  });

  document.getElementById('cb-fork-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    actionsMenu.classList.remove('visible');
    actionsToggle.classList.remove('open');
    forkProject('Operations Workspace');
  });

  document.getElementById('os-fork-btn').addEventListener('click', () => {
    forkProject(document.getElementById('os-fork-btn').dataset.fork);
  });

  // Origin Story sidebar navigation
  const osSidebarLinks = document.querySelectorAll('.os-sidebar-link');
  const osSections = Array.from(osSidebarLinks).map(link => {
    const id = link.dataset.anchor;
    return { link, el: document.getElementById(id) };
  }).filter(s => s.el);

  osSidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      const target = document.getElementById(link.dataset.anchor);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  window.addEventListener('scroll', () => {
    if (!document.getElementById('view-origin-story').classList.contains('active')) return;
    let current = osSections[0];
    for (const s of osSections) {
      if (s.el.getBoundingClientRect().top <= 100) current = s;
    }
    osSidebarLinks.forEach(l => l.classList.remove('active'));
    if (current) current.link.classList.add('active');
  });

  // ── Story Mode ────────────────────────────────────────────────────────
  (function() {
    const storyBar = document.getElementById('story-bar');
    const storyCaption = document.getElementById('story-caption');
    const storyFill = document.getElementById('story-fill');
    const storyCounter = document.getElementById('story-counter');
    const storyDotsWrap = document.getElementById('story-dots');
    const storyPP = document.getElementById('story-pp');
    const osMain = document.querySelector('#view-origin-story .os-main');

    const fbStatVals = document.querySelectorAll('#os-feedback .os-fb-stat-val');
    const goalRows = document.querySelectorAll('#os-goals > div > div');
    const inspoCards = document.querySelectorAll('.os-inspo');
    const verCards = document.querySelectorAll('.os-ver');
    const decisionCards = document.querySelectorAll('.os-decision');
    const contribRows = document.querySelectorAll('.os-contrib');

    function storyCountUp(el, to, suffix) {
      if (!el) return;
      const from = 0;
      const dur = 800;
      const start = performance.now();
      (function frame(now) {
        const t = Math.min((now - start) / dur, 1);
        const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        el.textContent = Math.round(from + (to - from) * ease) + (suffix || '');
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = to + (suffix || '');
      })(performance.now());
    }

    const scenes = [
      {
        id: 'os-intro',
        caption: 'Operations Workspace — a validated prototype for Release 262',
        duration: 5000,
        enter() {
          const prog = document.querySelectorAll('.os-progress-step');
          prog.forEach((s, i) => { s.style.opacity = '0'; s.style.transform = 'translateY(8px)'; });
          prog.forEach((s, i) => {
            setTimeout(() => { s.style.transition = 'all 0.4s ease'; s.style.opacity = '1'; s.style.transform = 'translateY(0)'; }, 400 + i * 300);
          });
        },
        exit() {
          document.querySelectorAll('.os-progress-step').forEach(s => { s.style.transition = ''; s.style.opacity = ''; s.style.transform = ''; });
        }
      },
      {
        id: 'os-problem',
        caption: 'The problem: agents juggle 8+ tabs to triage a single work order',
        duration: 5000,
        enter() {
          const skels = document.querySelectorAll('#os-problem .sk');
          skels.forEach((s, i) => { s.style.opacity = '0'; s.style.transform = 'translateX(-12px)'; });
          skels.forEach((s, i) => {
            setTimeout(() => { s.style.transition = 'all 0.4s ease'; s.style.opacity = '1'; s.style.transform = 'translateX(0)'; }, 300 + i * 200);
          });
        },
        exit() {
          document.querySelectorAll('#os-problem .sk').forEach(s => { s.style.transition = ''; s.style.opacity = ''; s.style.transform = ''; });
        }
      },
      {
        id: 'os-goals',
        caption: 'Three goals guided every design decision',
        duration: 5000,
        enter() {
          goalRows.forEach((r, i) => { r.style.opacity = '0'; r.style.transform = 'translateY(10px)'; });
          goalRows.forEach((r, i) => {
            setTimeout(() => { r.style.transition = 'all 0.5s ease'; r.style.opacity = '1'; r.style.transform = 'translateY(0)'; }, 400 + i * 600);
          });
        },
        exit() {
          goalRows.forEach(r => { r.style.transition = ''; r.style.opacity = ''; r.style.transform = ''; });
        }
      },
      {
        id: 'os-inspiration',
        caption: 'Inspired by mobile-first triage patterns and field research',
        duration: 5500,
        enter() {
          inspoCards.forEach((c, i) => { c.style.opacity = '0'; c.style.transform = 'scale(0.95)'; });
          inspoCards.forEach((c, i) => {
            setTimeout(() => { c.style.transition = 'all 0.4s ease'; c.style.opacity = '1'; c.style.transform = 'scale(1)'; }, 300 + i * 500);
          });
        },
        exit() {
          inspoCards.forEach(c => { c.style.transition = ''; c.style.opacity = ''; c.style.transform = ''; });
        }
      },
      {
        id: 'os-explorations',
        caption: 'Three iterations — from compressed list to card stack with peek',
        duration: 6500,
        enter() {
          verCards.forEach((c, i) => {
            c.style.opacity = '0'; c.style.transform = 'translateY(16px)';
            setTimeout(() => {
              c.style.transition = 'all 0.5s ease';
              c.style.opacity = '1'; c.style.transform = 'translateY(0)';
              const badge = c.querySelector('.os-badge');
              if (badge) { badge.style.transition = 'all 0.3s ease 0.2s'; badge.style.transform = 'scale(1.15)'; setTimeout(() => { badge.style.transform = 'scale(1)'; }, 400); }
            }, 400 + i * 800);
          });
        },
        exit() {
          verCards.forEach(c => { c.style.transition = ''; c.style.opacity = ''; c.style.transform = ''; const b = c.querySelector('.os-badge'); if (b) { b.style.transition = ''; b.style.transform = ''; } });
        }
      },
      {
        id: 'os-decisions',
        caption: 'Four key decisions shaped the final design',
        duration: 6000,
        enter() {
          decisionCards.forEach((c, i) => {
            c.style.opacity = '0'; c.style.transform = 'translateX(-12px)';
            setTimeout(() => {
              c.style.transition = 'all 0.4s ease';
              c.style.opacity = '1'; c.style.transform = 'translateX(0)';
            }, 300 + i * 600);
          });
        },
        exit() {
          decisionCards.forEach(c => { c.style.transition = ''; c.style.opacity = ''; c.style.transform = ''; });
        }
      },
      {
        id: 'os-feedback',
        caption: '5 of 6 agents triaged faster. 73% used peek on first try.',
        duration: 6500,
        enter() {
          const vals = [
            { el: fbStatVals[0], to: 5, suffix: '/6' },
            { el: fbStatVals[1], to: 73, suffix: '%' },
            { el: fbStatVals[2], to: 62, suffix: '%' },
            { el: fbStatVals[3], to: 3, suffix: '' },
            { el: fbStatVals[4], to: 8, suffix: '' },
            { el: fbStatVals[5], to: 50, suffix: '+' }
          ];
          vals.forEach((v, i) => {
            if (!v.el) return;
            v.el.style.opacity = '0';
            setTimeout(() => {
              v.el.style.transition = 'opacity 0.3s';
              v.el.style.opacity = '1';
              storyCountUp(v.el, v.to, v.suffix);
            }, 400 + i * 350);
          });
        },
        exit() {
          if (fbStatVals[0]) fbStatVals[0].textContent = '5/6';
          if (fbStatVals[1]) fbStatVals[1].textContent = '73%';
          if (fbStatVals[2]) fbStatVals[2].textContent = '62%';
          if (fbStatVals[3]) fbStatVals[3].textContent = '3';
          if (fbStatVals[4]) fbStatVals[4].textContent = '8';
          if (fbStatVals[5]) fbStatVals[5].textContent = '50+';
          fbStatVals.forEach(v => { if (v) { v.style.transition = ''; v.style.opacity = ''; } });
        }
      },
      {
        id: 'os-contributors',
        caption: 'Built by Sarah Chen, Marcus Webb, Priya Patel, and David Kim',
        duration: 5000,
        enter() {
          contribRows.forEach((r, i) => {
            r.style.opacity = '0'; r.style.transform = 'translateY(8px)';
            setTimeout(() => {
              r.style.transition = 'all 0.4s ease';
              r.style.opacity = '1'; r.style.transform = 'translateY(0)';
            }, 300 + i * 400);
          });
        },
        exit() {
          contribRows.forEach(r => { r.style.transition = ''; r.style.opacity = ''; r.style.transform = ''; });
        }
      }
    ];

    let storyPlaying = false, storyPaused = false, storyIdx = 0, storyTimer = null;
    const storyDotEls = [];

    function buildDots() {
      storyDotsWrap.innerHTML = '';
      storyDotEls.length = 0;
      scenes.forEach((s, i) => {
        const d = document.createElement('div');
        d.className = 'story-dot';
        d.addEventListener('click', () => { if (storyPlaying) jumpToScene(i); });
        storyDotsWrap.appendChild(d);
        storyDotEls.push(d);
      });
    }

    function updateDots() {
      storyDotEls.forEach((d, i) => {
        d.classList.toggle('active', i === storyIdx);
        d.classList.toggle('done', i < storyIdx);
      });
    }

    let currentFocusEl = null;

    function focusSlide(id) {
      if (currentFocusEl) currentFocusEl.classList.remove('story-focus');
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('story-focus');
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = 'storySlideIn 0.5s ease forwards';
        currentFocusEl = el;
      }
    }

    function clearFocus() {
      if (currentFocusEl) {
        currentFocusEl.classList.remove('story-focus');
        currentFocusEl.style.animation = '';
        currentFocusEl = null;
      }
    }

    function updateCaption(text) {
      storyCaption.style.animation = 'none';
      void storyCaption.offsetWidth;
      storyCaption.textContent = text;
      storyCaption.style.animation = 'storyFadeCaption 0.5s ease';
    }

    function enterScene(idx) {
      const scene = scenes[idx];
      if (!scene) return;
      storyIdx = idx;
      updateCaption(scene.caption);
      storyCounter.textContent = (idx + 1) + ' / ' + scenes.length;
      storyFill.style.width = ((idx + 1) / scenes.length * 100) + '%';
      updateDots();
      updateSkipButtons();
      focusSlide(scene.id);
      if (scene.enter) scene.enter();
    }

    function exitScene(idx) {
      const scene = scenes[idx];
      if (scene && scene.exit) scene.exit();
      clearFocus();
    }

    function jumpToScene(idx) {
      clearTimeout(storyTimer);
      exitScene(storyIdx);
      enterScene(idx);
      if (!storyPaused) scheduleNext();
    }

    function scheduleNext() {
      const scene = scenes[storyIdx];
      if (!scene) return;
      storyTimer = setTimeout(() => {
        if (!storyPlaying || storyPaused) return;
        exitScene(storyIdx);
        if (storyIdx + 1 >= scenes.length) {
          exitStory();
          return;
        }
        enterScene(storyIdx + 1);
        scheduleNext();
      }, scene.duration);
    }

    function enterStory() {
      buildDots();
      storyPlaying = true;
      storyPaused = false;
      storyIdx = 0;
      document.body.classList.add('story-active', 'story-playing');
      setTimeout(() => {
        document.body.classList.add('story-slides-ready');
        requestAnimationFrame(() => {
          enterScene(0);
          scheduleNext();
        });
      }, 550);
    }

    function exitStory() {
      clearTimeout(storyTimer);
      exitScene(storyIdx);
      storyPlaying = false;
      storyPaused = false;
      document.body.classList.remove('story-slides-ready', 'story-playing');
      requestAnimationFrame(() => {
        document.body.classList.remove('story-active');
      });
      storyFill.style.width = '0%';
    }

    function togglePause() {
      if (!storyPlaying) return;
      if (storyPaused) {
        storyPaused = false;
        document.body.classList.add('story-playing');
        scheduleNext();
      } else {
        storyPaused = true;
        clearTimeout(storyTimer);
        document.body.classList.remove('story-playing');
      }
    }

    const storyPrev = document.getElementById('story-prev');
    const storyNext = document.getElementById('story-next');

    function updateSkipButtons() {
      storyPrev.disabled = storyIdx <= 0;
      storyNext.disabled = storyIdx >= scenes.length - 1;
    }

    document.getElementById('os-story-btn').addEventListener('click', enterStory);
    document.getElementById('story-close').addEventListener('click', exitStory);
    storyPP.addEventListener('click', togglePause);
    storyPrev.addEventListener('click', () => { if (storyIdx > 0) jumpToScene(storyIdx - 1); });
    storyNext.addEventListener('click', () => { if (storyIdx + 1 < scenes.length) jumpToScene(storyIdx + 1); });

    document.addEventListener('keydown', e => {
      if (!storyPlaying) return;
      if (e.key === 'Escape') { exitStory(); e.preventDefault(); }
      if (e.key === 'ArrowRight' && storyIdx + 1 < scenes.length) { jumpToScene(storyIdx + 1); e.preventDefault(); }
      if (e.key === 'ArrowLeft' && storyIdx > 0) { jumpToScene(storyIdx - 1); e.preventDefault(); }
      if (e.key === ' ') { togglePause(); e.preventDefault(); }
    });
  })();

  document.querySelectorAll('.g-card-fork').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      forkProject(btn.dataset.fork);
    });
  });

  // Cycling placeholder examples
  const phExamples = [
    'Redesign the work order triage experience for service agents in Lightning',
    'Explore a deal alert system for sales reps in Slack',
    'Build a mobile-first field inspection flow for technicians',
    'Create an AI-powered lead scoring dashboard for sales managers',
    'Design an onboarding checklist for new service agents',
    'Prototype a customer health score widget for account pages',
    'Reimagine the opportunity close flow for inside sales reps',
  ];
  let phIdx = 0;
  let phInterval;

  function cyclePlaceholder() {
    const input = document.getElementById('np-desc');
    if (input.value || document.activeElement === input) return;
    input.classList.add('ph-fade');
    setTimeout(() => {
      phIdx = (phIdx + 1) % phExamples.length;
      input.placeholder = phExamples[phIdx];
      input.classList.remove('ph-fade');
    }, 300);
  }

  function startPlaceholderCycle() {
    if (!phInterval) phInterval = setInterval(cyclePlaceholder, 3500);
  }

  function stopPlaceholderCycle() {
    clearInterval(phInterval);
    phInterval = null;
  }

  startPlaceholderCycle();

  document.getElementById('np-desc').addEventListener('focus', stopPlaceholderCycle);
  document.getElementById('np-desc').addEventListener('blur', () => {
    if (!document.getElementById('np-desc').value) startPlaceholderCycle();
  });

  // Smart description field
  const descInput = document.getElementById('np-desc');
  const chipsEl = document.getElementById('np-chips');
  const shellCards = document.querySelectorAll('[data-select-group="shell"] [data-select]');
  const fidelityCards = document.querySelectorAll('[data-select-group="fidelity"] [data-select]');
  const personaPills = document.querySelectorAll('.np-persona');
  const shellNames = ['Slack', 'Lightning', 'Mobile', 'Standalone'];
  const fidelityNames = ['Wireframe', 'Mid-fidelity', 'Production'];
  const personaNames = ['Service Agent', 'Field Manager', 'Admin', 'Sales Rep', 'Executive'];

  const toolCards = document.querySelectorAll('[data-select-group="tool"] [data-select]');

  const presets = [
    {
      keywords: ['work order', 'triage', 'service agent', 'lightning', 'service cloud'],
      full: 'redesign the work order triage experience for service agents in lightning',
      chips: ['Field Service', 'Lightning', 'Work Order Management', 'Service Agent'],
      shell: 1, fidelity: 1, personas: [0, 1], tool: 0, workType: 'release', releaseNumber: 264
    },
    {
      keywords: ['sales', 'deal', 'slack', 'alert', 'sales rep'],
      full: 'explore a deal alert system for sales reps in slack',
      chips: ['Sales Cloud', 'Slack', 'Notifications', 'Sales Rep'],
      shell: 0, fidelity: 0, personas: [3, 4], tool: 1, workType: 'experiment'
    }
  ];

  function findPreset(val) {
    let best = null, bestScore = 0;
    for (const p of presets) {
      const score = p.keywords.filter(kw => val.includes(kw)).length;
      if (score > bestScore) { bestScore = score; best = p; }
    }
    return best;
  }

  let lastPreset = null;

  function applyPreset(cfg) {
    chipsEl.innerHTML = '';
    cfg.chips.forEach((label, i) => {
      const chip = document.createElement('span');
      chip.className = 'np-chip';
      chip.textContent = label;
      chipsEl.appendChild(chip);
      setTimeout(() => chip.classList.add('visible'), 80 + i * 120);
    });

    const delay = cfg.chips.length * 120 + 200;

    setTimeout(() => {
      setWorkType(cfg.workType || null);
      if (cfg.workType === 'release' && cfg.releaseNumber != null) {
        releaseInput.value = String(normalizeEvenRelease(cfg.releaseNumber));
      }
      const selectedWork = document.querySelector('.np-work-type.selected');
      if (selectedWork) triggerShimmer(selectedWork);
    }, delay - 120);

    setTimeout(() => {
      shellCards.forEach(c => c.classList.remove('selected'));
      shellCards[cfg.shell].classList.add('selected');
      triggerShimmer(shellCards[cfg.shell]);
    }, delay);

    setTimeout(() => {
      fidelityCards.forEach(c => c.classList.remove('selected'));
      fidelityCards[cfg.fidelity].classList.add('selected');
      triggerShimmer(fidelityCards[cfg.fidelity]);
      visibilityOverridden = false;
      recalcVisibility();
    }, delay + 250);

    setTimeout(() => {
      personaPills.forEach(p => p.classList.remove('selected'));
      cfg.personas.forEach(idx => personaPills[idx].classList.add('selected'));
      triggerShimmer(personaPills[cfg.personas[0]]);
    }, delay + 500);

    setTimeout(() => {
      toolCards.forEach(c => c.classList.remove('selected'));
      toolCards[cfg.tool].classList.add('selected');
      triggerShimmer(toolCards[cfg.tool]);
    }, delay + 750);
  }

  function triggerShimmer(el) {
    const step = el.closest('.np-step');
    if (step) {
      step.classList.remove('shimmer-once');
      void step.offsetWidth;
      step.classList.add('shimmer-once');
    }
  }

  function clearPreset() {
    chipsEl.innerHTML = '';
    lastPreset = null;
    shellCards.forEach(c => c.classList.remove('selected'));
    fidelityCards.forEach(c => c.classList.remove('selected'));
    personaPills.forEach(p => p.classList.remove('selected'));
    toolCards.forEach(c => c.classList.remove('selected'));
    visibilityOverridden = false;
    setWorkType(null);
  }

  let debounceTimer;
  descInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const val = descInput.value.trim().toLowerCase();
    if (!val) { clearPreset(); return; }
    debounceTimer = setTimeout(() => {
      const match = findPreset(val);
      if (match && match.full !== lastPreset) {
        lastPreset = match.full;
        applyPreset(match);
      } else if (!match) {
        clearPreset();
      }
    }, 300);
  });

  setWorkType(getSelectedWorkType());
  renderMyProjects();

  /* ══════════════════════════════════════════════════════
     FOLLOW SYSTEM
  ══════════════════════════════════════════════════════ */
  (function() {
    const LS_FOLLOWED = 'xsf-followed';
    const LS_NOTIFS   = 'xsf-notifications';

    // ── State ─────────────────────────────────────────
    function getFollowed() {
      try { return new Set(JSON.parse(localStorage.getItem(LS_FOLLOWED) || '[]')); }
      catch { return new Set(); }
    }
    function saveFollowed(set) {
      localStorage.setItem(LS_FOLLOWED, JSON.stringify([...set]));
    }
    function getNotifs() {
      try { return JSON.parse(localStorage.getItem(LS_NOTIFS) || 'null'); }
      catch { return null; }
    }
    function saveNotifs(arr) {
      localStorage.setItem(LS_NOTIFS, JSON.stringify(arr));
    }

    // Initialize state if first visit
    if (getNotifs() === null) {
      saveNotifs([]);
      saveFollowed(new Set());
    }

    let followed = getFollowed();
    let notifs   = getNotifs();

    // ── Helpers ────────────────────────────────────────
    function unreadCount() {
      return notifs.filter(n => !n.read).length;
    }

    const NOTIF_ICONS = {
      follow: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M128,56C48,56,16,128,16,128s32,72,112,72,112-72,112-72S208,56,128,56Zm0,112a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z" opacity="0.2"/><path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.29A169.47,169.47,0,0,1,24.57,128,169.47,169.47,0,0,1,48.07,97.29C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.29A169.47,169.47,0,0,1,231.43,128C223.72,141.72,184.34,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z"/></svg>',
      status: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>',
      fork: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M216,64V168l-40-40H104V64Z" opacity="0.2"/><path d="M224,64a32,32,0,1,0-40,31v17H80V95.09a32,32,0,1,0-16,0V160.91a32,32,0,1,0,16,0V128h96v32.91a32,32,0,1,0,16,0V95.09A32.06,32.06,0,0,0,224,64ZM56,64A16,16,0,1,1,72,80,16,16,0,0,1,56,64ZM88,192a16,16,0,1,1-16-16A16,16,0,0,1,88,192Zm112,0a16,16,0,1,1-16-16A16,16,0,0,1,200,192ZM192,80a16,16,0,1,1,16-16A16,16,0,0,1,192,80Z"/></svg>',
      comment: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M224,64V192a8,8,0,0,1-8,8H82.5L45.15,230.11A8,8,0,0,1,32,224V64a8,8,0,0,1,8-8H216A8,8,0,0,1,224,64Z" opacity="0.2"/><path d="M216,48H40A16,16,0,0,0,24,64V224a15.84,15.84,0,0,0,9.25,14.5A16.05,16.05,0,0,0,40,240a15.89,15.89,0,0,0,10.25-3.78l.09-.07L83,208H216a16,16,0,0,0,16-16V64A16,16,0,0,0,216,48Zm0,144H80a8,8,0,0,0-5.23,1.95L40,224V64H216Z"/></svg>',
      update: '<svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor"><path d="M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M232,128a104,104,0,0,1-208,0c0-36.52,20.49-68.87,32.3-83.4a8,8,0,0,1,12.34-.27L88.46,68.28A88,88,0,0,1,216,128,88.11,88.11,0,0,1,128,216a87.48,87.48,0,0,1-61.36-24.88,8,8,0,0,1,11.2-11.42A72,72,0,1,0,128,56a71.69,71.69,0,0,0-50.06,20.28L57.71,55.36C48.23,67.51,40,89.62,40,128a88,88,0,0,0,176,0Z"/></svg>'
    };

    function notifType(n) {
      if (n.type && NOTIF_ICONS[n.type]) return n.type;
      if (n.text && n.text.includes('following')) return 'follow';
      if (n.text && n.text.includes('status')) return 'status';
      if (n.text && n.text.includes('forked')) return 'fork';
      if (n.text && n.text.includes('comment')) return 'comment';
      return 'follow';
    }

    function addNotif(proto, type, html) {
      const n = { id: 'n' + Date.now(), proto, type, text: html, time: 'Just now', read: false };
      notifs.unshift(n);
      saveNotifs(notifs);
    }

    function relativeTimeAgo(ms) {
      const s = Math.floor((Date.now() - ms) / 1000);
      if (s < 60)  return 'Just now';
      if (s < 3600) return Math.floor(s/60) + 'm ago';
      if (s < 86400) return Math.floor(s/3600) + 'h ago';
      return Math.floor(s/86400) + 'd ago';
    }

    // ── Badge ──────────────────────────────────────────
    const bellBadge = document.getElementById('nav-bell-badge');
    function refreshBadge() {
      const count = unreadCount();
      bellBadge.textContent = count > 9 ? '9+' : count;
      bellBadge.classList.toggle('hidden', count === 0);
    }

    // ── Render notification list ───────────────────────
    const notifList   = document.getElementById('notif-list');
    const notifFooter = document.getElementById('notif-footer');

    function renderNotifs() {
      notifList.innerHTML = '';
      if (notifs.length === 0) {
        notifList.innerHTML = '<div class="notif-empty">No notifications yet.<br>Follow a prototype to get started.</div>';
        notifFooter.textContent = '';
        return;
      }
      notifs.forEach(n => {
        const item = document.createElement('div');
        item.className = 'notif-item' + (n.read ? '' : ' unread');
        item.innerHTML = `
          <div class="notif-dot"></div>
          <div class="notif-icon t-${notifType(n)}">${NOTIF_ICONS[notifType(n)]}</div>
          <div class="notif-body">
            <div class="notif-text">${n.text}</div>
            <div class="notif-time">${n.time}</div>
          </div>`;
        item.addEventListener('click', () => {
          n.read = true;
          saveNotifs(notifs);
          item.classList.remove('unread');
          refreshBadge();
        });
        notifList.appendChild(item);
      });
      const followedProtos = [...followed];
      notifFooter.textContent = followedProtos.length
        ? `Following ${followedProtos.length} prototype${followedProtos.length > 1 ? 's' : ''}`
        : 'Follow a prototype to get notified about changes';
    }

    // ── Bell panel open/close ─────────────────────────
    const bellBtn    = document.getElementById('nav-bell-btn');
    const notifPanel = document.getElementById('notif-panel');

    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = notifPanel.classList.toggle('visible');
      if (isOpen) renderNotifs();
    });
    document.addEventListener('click', (e) => {
      if (!notifPanel.contains(e.target) && !bellBtn.contains(e.target)) {
        notifPanel.classList.remove('visible');
      }
    });
    document.getElementById('notif-mark-all').addEventListener('click', () => {
      notifs.forEach(n => n.read = true);
      saveNotifs(notifs);
      renderNotifs();
      refreshBadge();
    });

    // ── Inject follow pill on gallery cards ───────────
    function injectCardFollowButtons() {
      document.querySelectorAll('.g-grid .g-card').forEach(card => {
        const forkBtn = card.querySelector('.g-card-fork');
        if (!forkBtn || card.querySelector('.g-card-follow-pill')) return;
        const proto = forkBtn.dataset.fork;
        if (!proto) return;

        const pill = document.createElement('button');
        pill.className = 'g-card-follow-pill' + (followed.has(proto) ? ' following' : '');
        pill.dataset.followProto = proto;
        pill.textContent = followed.has(proto) ? 'Following' : '+ Follow';
        pill.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleFollow(proto);
        });
        card.querySelector('.g-card-thumb').appendChild(pill);
      });
    }

    // ── Sync all card follow pills ─────────────────────
    function syncCardButtons() {
      document.querySelectorAll('.g-card-follow-pill').forEach(pill => {
        const proto = pill.dataset.followProto;
        const isFollowing = followed.has(proto);
        pill.classList.toggle('following', isFollowing);
        pill.textContent = isFollowing ? 'Following' : '+ Follow';
      });
    }

    // ── Context bar follow button ─────────────────────
    const cbFollowBtn   = document.getElementById('cb-follow-btn');
    const cbFollowLabel = document.getElementById('cb-follow-label');

    function syncCbFollowBtn() {
      if (!cbFollowBtn) return;
      const proto = cbFollowBtn.dataset.proto;
      const isFollowing = followed.has(proto);
      cbFollowBtn.classList.toggle('following', isFollowing);
      cbFollowLabel.textContent = isFollowing ? 'Following' : 'Follow';
    }

    cbFollowBtn && cbFollowBtn.addEventListener('click', () => {
      toggleFollow(cbFollowBtn.dataset.proto);
    });

    // ── Core toggle ───────────────────────────────────
    function toggleFollow(proto) {
      if (followed.has(proto)) {
        followed.delete(proto);
        saveFollowed(followed);
        syncCardButtons();
        syncCbFollowBtn();
        refreshGalleryFollowingFilter();
        refreshBadge();
      } else {
        followed.add(proto);
        saveFollowed(followed);
        // Generate a follow notification
        addNotif(proto, 'follow', `You're now following <strong>${proto}</strong>`);
        syncCardButtons();
        syncCbFollowBtn();
        refreshGalleryFollowingFilter();
        refreshBadge();
        // Flash the bell
        bellBadge.style.transform = 'scale(1.4)';
        setTimeout(() => bellBadge.style.transform = '', 250);
      }
    }

    // ── Following gallery filter ──────────────────────
    const pillFollowing = document.getElementById('pill-following');

    function refreshGalleryFollowingFilter() {
      if (!pillFollowing || !pillFollowing.classList.contains('active')) return;
      // Re-run filter if Following is currently active
      document.querySelectorAll('.g-grid .g-card').forEach(card => {
        const forkBtn = card.querySelector('.g-card-fork');
        const proto = forkBtn ? forkBtn.dataset.fork : null;
        card.style.display = (proto && followed.has(proto)) ? '' : 'none';
      });
    }

    // Patch existing filterGallery to handle Following pill
    if (pillFollowing) {
      pillFollowing.addEventListener('click', () => {
        document.querySelectorAll('.g-pill').forEach(p => p.classList.remove('active'));
        pillFollowing.classList.add('active');
        // Temporarily set activeFilter so the default filter function skips tag check
        // Instead we apply our own logic
        document.querySelectorAll('.g-grid .g-card').forEach(card => {
          const forkBtn = card.querySelector('.g-card-fork');
          const proto = forkBtn ? forkBtn.dataset.fork : null;
          card.style.display = (proto && followed.has(proto)) ? '' : 'none';
        });
      });
    }

    // ── Init ──────────────────────────────────────────
    injectCardFollowButtons();
    syncCbFollowBtn();
    refreshBadge();

  })();

  // Deep-link: handle ?view=, ?visibility=, ?state= query params (runs after all init)
  (() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get('view');
    if (!viewParam) return;
    const vis = params.get('visibility');
    const state = params.get('state');
    if (viewParam === 'context-bar' && (vis || state)) {
      currentVisibility = vis || 'public';
      visibilityOverridden = true;
      switchView('context-bar', { keepProtoState: true });
      setProtoState(state || 'full');
    } else {
      switchView(viewParam);
    }
  })();
