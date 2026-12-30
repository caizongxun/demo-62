/* ==========================================================================
   MARLOWE & KENT LLP — Cross-Page Theme Persistence & Legal Intake Modules
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'marlowe_kent_theme';

  var PRACTICES = [
    {
      id: 'commercial-lit',
      div: 'disputes',
      divLabel: 'Disputes & Trial',
      title: 'Commercial & Contract Litigation',
      desc: 'Federal and state trial representation in partnership disputes, breach-of-contract actions, post-closing indemnity claims, and appellate briefs.',
      meta: 'Boston & SDNY Trial Bar'
    },
    {
      id: 'ma-corporate',
      div: 'transactions',
      divLabel: 'Corporate & M&A',
      title: 'Mergers, Acquisitions & Governance',
      desc: 'Buy-side and sell-side middle-market M&A, joint ventures, board fiduciary counsel, and commercial debt or equity financings.',
      meta: 'Mid-Market Transactions ($10M–$250M)'
    },
    {
      id: 'ip-secrets',
      div: 'ip',
      divLabel: 'IP & Employment',
      title: 'Intellectual Property & Trade Secrets',
      desc: 'Software licensing, technology transfer agreements, trademark enforcement, and emergency trade-secret misappropriation defense.',
      meta: 'Tech, Life Sciences & Industrial'
    },
    {
      id: 'exec-employment',
      div: 'ip',
      divLabel: 'IP & Employment',
      title: 'Executive Employment & Covenants',
      desc: 'C-suite employment agreements, equity separation packages, non-solicitation enforcement, and internal workplace investigations.',
      meta: 'Employers & Senior Executives'
    },
    {
      id: 'real-estate',
      div: 'transactions',
      divLabel: 'Corporate & M&A',
      title: 'Commercial Real Estate & Leasing',
      desc: 'Office, lab, and industrial lease negotiations, commercial acquisitions, zoning variance counsel, and lender workout structuring.',
      meta: 'Northeast Corridor Portfolios'
    },
    {
      id: 'regulatory',
      div: 'disputes',
      divLabel: 'Disputes & Trial',
      title: 'Regulatory Investigations & Compliance',
      desc: 'Subpoena response, state attorney general inquiries, internal compliance audits, and corporate crisis management.',
      meta: 'Confidential Internal Counsel'
    }
  ];

  var MATTER_MODELS = {
    contract:   { low: 4500,  high: 9500,  weeks: '1 – 3 weeks',  staff: '1 Partner + 1 Senior Associate', step: 'Redline Review & Risk Memorandum', label: 'Commercial Contract Review' },
    ma:         { low: 18000, high: 42000, weeks: '6 – 12 weeks', staff: '1 M&A Partner + 2 Associates',   step: 'LOI Review & Diligence Checklist', label: 'M&A / Financing Transaction' },
    litigation: { low: 15000, high: 35000, weeks: '4 – 8 weeks (Phase 1)', staff: '1 Trial Partner + 1 Litigator', step: 'Case Assessment & Demand / Answer Strategy', label: 'Commercial Dispute / Litigation' },
    ip:         { low: 7500,  high: 18000, weeks: '2 – 5 weeks',  staff: '1 IP Partner + 1 Specialist',    step: 'Asset Audit & Cease-and-Desist / Filing Review', label: 'IP / Trade Secret Protection' },
    employment: { low: 3500,  high: 8500,  weeks: '1 – 2 weeks',  staff: '1 Employment Partner',           step: 'Agreement Audit & Negotiation Strategy', label: 'Employment / Severance Advisory' }
  };

  var state = {
    div: 'all',
    matter: 'litigation',
    complexity: 'standard',
    feeModel: 'retainer',
    urgency: 'normal',
    lastScopeText: '',
    standalone: document.body.getAttribute('data-standalone') === 'true'
  };

  /* ---------------- Theme Switcher ---------------- */
  function applyTheme(theme) {
    if (theme !== 'chambers' && theme !== 'docket' && theme !== 'slate') theme = 'chambers';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-set') === theme ? 'true' : 'false');
    });
  }

  function initTheme() {
    var saved = 'chambers';
    try { saved = localStorage.getItem(THEME_KEY) || 'chambers'; } catch (e) {}
    applyTheme(saved);
    document.querySelectorAll('[data-theme-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTheme(btn.getAttribute('data-theme-set'));
      });
    });
  }

  /* ---------------- Mobile Drawer ---------------- */
  function initDrawer() {
    var openBtn = document.getElementById('mobileMenuBtn');
    var closeBtn = document.getElementById('drawerCloseBtn');
    var drawer = document.getElementById('mobileDrawer');
    if (!openBtn || !closeBtn || !drawer) return;

    function openD() { drawer.classList.add('is-open'); openBtn.setAttribute('aria-expanded', 'true'); closeBtn.focus(); }
    function closeD() { drawer.classList.remove('is-open'); openBtn.setAttribute('aria-expanded', 'false'); openBtn.focus(); }

    openBtn.addEventListener('click', openD);
    closeBtn.addEventListener('click', closeD);
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeD(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) closeD();
    });
  }

  /* ---------------- Standalone 3-View Switcher ---------------- */
  function switchStandaloneView(viewName) {
    document.querySelectorAll('.standalone-view').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-view') === viewName);
    });
    document.querySelectorAll('[data-switch-view]').forEach(function (btn) {
      if (btn.classList.contains('view-tab-btn')) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-switch-view') === viewName ? 'true' : 'false');
      }
    });
    var drawer = document.getElementById('mobileDrawer');
    if (drawer) drawer.classList.remove('is-open');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function initStandaloneNav() {
    if (!state.standalone) return;
    document.querySelectorAll('[data-switch-view]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var target = el.getAttribute('data-switch-view');
        var area = el.getAttribute('data-area-jump');
        if (area) {
          state.div = area;
          syncDivisionButtons();
          renderPractices();
        }
        switchStandaloneView(target);
      });
    });
  }

  /* ---------------- Practices Explorer (practices.html) ---------------- */
  function syncDivisionButtons() {
    document.querySelectorAll('[data-div-filter]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-div-filter') === state.div ? 'true' : 'false');
    });
  }

  function renderPractices() {
    var grid = document.getElementById('practicesGrid');
    var countEl = document.getElementById('practicesCount');
    if (!grid) return;

    var list = PRACTICES.filter(function (p) { return state.div === 'all' || p.div === state.div; });
    if (countEl) countEl.textContent = 'Showing ' + list.length + ' of ' + PRACTICES.length + ' practice groups';
    grid.innerHTML = '';

    list.forEach(function (p) {
      var card = document.createElement('article');
      card.className = 'card';
      card.innerHTML =
        '<div class="card-body">' +
        '<div class="eyebrow" style="margin-bottom:4px;">' + p.divLabel + '</div>' +
        '<h3 class="card-title">' + p.title + '</h3>' +
        '<p class="card-desc">' + p.desc + '</p>' +
        '<div class="metric-label" style="margin-bottom:10px;">' + p.meta + '</div>' +
        '</div>';

      var body = card.querySelector('.card-body');
      if (state.standalone) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-outline';
        btn.textContent = 'Initiate Matter Intake';
        btn.addEventListener('click', function () {
          var mInput = document.getElementById('intakeMatter');
          if (mInput) mInput.value = p.title;
          syncIntakeSummary();
          switchStandaloneView('intake');
        });
        body.appendChild(btn);
      } else {
        var a = document.createElement('a');
        a.href = 'intake.html?matter=' + encodeURIComponent(p.title);
        a.className = 'btn btn-outline';
        a.textContent = 'Initiate Matter Intake';
        body.appendChild(a);
      }
      grid.appendChild(card);
    });
  }

  function initPracticesExplorer() {
    if (!document.getElementById('practicesGrid')) return;
    var params = new URLSearchParams(window.location.search);
    var urlArea = params.get('area');
    if (urlArea === 'disputes' || urlArea === 'transactions' || urlArea === 'ip') {
      state.div = urlArea;
    }
    syncDivisionButtons();

    document.querySelectorAll('[data-div-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.div = btn.getAttribute('data-div-filter');
        syncDivisionButtons();
        renderPractices();
      });
    });
    renderPractices();
  }

  /* ---------------- Matter Scope & Retainer Estimator ---------------- */
  function computeMatterScope() {
    var figEl = document.getElementById('estRetainerRange');
    if (!figEl) return;

    var base = MATTER_MODELS[state.matter] || MATTER_MODELS.litigation;
    var compMult = state.complexity === 'multiparty' ? 1.45 : (state.complexity === 'expedited' ? 1.35 : 1.0);
    var feeMult = state.feeModel === 'fixed' ? 0.92 : (state.feeModel === 'ogc' ? 0.78 : 1.0);
    var urgMult = state.urgency === 'urgent' ? 1.15 : 1.0;

    var low = Math.round((base.low * compMult * feeMult * urgMult) / 250) * 250;
    var high = Math.round((base.high * compMult * feeMult * urgMult) / 250) * 250;
    var rangeStr = '$' + low.toLocaleString('en-US') + ' – $' + high.toLocaleString('en-US');

    figEl.textContent = rangeStr;
    document.getElementById('estTimeline').textContent = state.urgency === 'urgent' ? 'Expedited (<14 days initial filing/review)' : base.weeks;
    document.getElementById('estStaffing').textContent = base.staff;
    document.getElementById('estNextStep').textContent = base.step;

    state.lastScopeText = base.label + ' | Illustrative ' + rangeStr + ' (' + state.feeModel + ', non-binding)';

    var carryLink = document.getElementById('carryScopeBtn');
    if (carryLink && !state.standalone) {
      carryLink.href = 'intake.html?matter=' + encodeURIComponent(base.label) + '&scope=' + encodeURIComponent(state.lastScopeText);
    }
  }

  function initScopeEstimator() {
    if (!document.getElementById('estRetainerRange')) return;
    var matterSel = document.getElementById('estMatterType');
    if (matterSel) matterSel.addEventListener('change', function () { state.matter = matterSel.value; computeMatterScope(); });

    document.querySelectorAll('[data-complexity-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.complexity = btn.getAttribute('data-complexity-btn');
        document.querySelectorAll('[data-complexity-btn]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        computeMatterScope();
      });
    });

    var feeSel = document.getElementById('estFeeModel');
    if (feeSel) feeSel.addEventListener('change', function () { state.feeModel = feeSel.value; computeMatterScope(); });

    document.querySelectorAll('[data-urgency-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.urgency = btn.getAttribute('data-urgency-btn');
        document.querySelectorAll('[data-urgency-btn]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        computeMatterScope();
      });
    });

    var carryBtn = document.getElementById('carryScopeBtn');
    if (carryBtn && state.standalone) {
      carryBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var base = MATTER_MODELS[state.matter] || MATTER_MODELS.litigation;
        var mInput = document.getElementById('intakeMatter');
        var nInput = document.getElementById('intakeNotes');
        if (mInput) mInput.value = base.label;
        if (nInput) nInput.value = 'Scope Estimate Attached: ' + state.lastScopeText;
        syncIntakeSummary();
        switchStandaloneView('intake');
      });
    }
    computeMatterScope();
  }

  /* ---------------- Matter Readiness Checklist & Conflict Intake (intake.html) ---------------- */
  function updateDocReadiness() {
    var boxes = document.querySelectorAll('.doc-check');
    if (!boxes.length) return;
    var checked = 0;
    boxes.forEach(function (b) { if (b.checked) checked++; });
    var pct = Math.round((checked / boxes.length) * 100);
    var countEl = document.getElementById('docReadyCount');
    var barEl = document.getElementById('docReadyBar');
    if (countEl) countEl.textContent = checked + ' of ' + boxes.length + ' Matter Documents Ready';
    if (barEl) barEl.style.width = pct + '%';
    syncIntakeSummary();
  }

  function syncIntakeSummary() {
    var mEl = document.getElementById('summaryMatter');
    var dEl = document.getElementById('summaryDocs');
    var mInput = document.getElementById('intakeMatter');
    if (mEl && mInput) mEl.textContent = mInput.value || 'General Commercial Counsel';
    var boxes = document.querySelectorAll('.doc-check');
    var checked = 0;
    boxes.forEach(function (b) { if (b.checked) checked++; });
    if (dEl) dEl.textContent = checked + ' of ' + (boxes.length || 6) + ' pre-consultation documents assembled';
  }

  function initIntakePage() {
    if (!document.getElementById('intakeForm')) return;

    var params = new URLSearchParams(window.location.search);
    var matter = params.get('matter');
    var scope = params.get('scope');
    var mInput = document.getElementById('intakeMatter');
    var nInput = document.getElementById('intakeNotes');
    if (matter && mInput) mInput.value = matter;
    if (scope && nInput) nInput.value = 'Scope Estimate Attached: ' + scope;

    document.querySelectorAll('.doc-check').forEach(function (cb) {
      cb.addEventListener('change', updateDocReadiness);
    });
    if (mInput) mInput.addEventListener('input', syncIntakeSummary);
    updateDocReadiness();

    var form = document.getElementById('intakeForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = document.getElementById('clientName');
      var emailEl = document.getElementById('clientEmail');
      var partyEl = document.getElementById('counterpartyName');
      var errName = document.getElementById('errClientName');
      var errEmail = document.getElementById('errClientEmail');
      var errParty = document.getElementById('errCounterparty');
      var fb = document.getElementById('intakeFeedback');

      var ok = true;
      var nVal = nameEl.value.trim();
      var eVal = emailEl.value.trim();
      var pVal = partyEl.value.trim();

      if (nVal.length < 2) { errName.textContent = 'Please enter your full name.'; ok = false; }
      else errName.textContent = '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eVal)) { errEmail.textContent = 'Please enter a valid work email.'; ok = false; }
      else errEmail.textContent = '';

      if (pVal.length < 2) { errParty.textContent = 'Enter counterparty legal name (or "None / Internal") for conflict screening.'; ok = false; }
      else errParty.textContent = '';

      if (!ok) { fb.classList.remove('is-visible'); return; }

      var code = 'MK-' + String(Math.floor(1000 + Math.random() * 9000));
      document.getElementById('intakeFeedbackText').innerHTML =
        'Preliminary conflict-check inquiry logged for <strong>' + nVal.replace(/[<>&]/g, '') +
        '</strong> (Counterparty: ' + pVal.replace(/[<>&]/g, '') +
        '). Submitting this form does not create an attorney-client relationship. Intake Reference: ' +
        '<span class="ref-badge">' + code + '</span>';
      fb.classList.add('is-visible');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initDrawer();
    initStandaloneNav();
    initPracticesExplorer();
    initScopeEstimator();
    initIntakePage();
  });
})();
