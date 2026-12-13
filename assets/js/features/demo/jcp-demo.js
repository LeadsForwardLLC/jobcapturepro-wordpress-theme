/* =========================================================
   JobCapturePro Demo JS (Clean, Organized, Stable)
   Cache-bust: 2026-10-09 onboarding-hub identity
   - Keeps all features currently used
   - Preserves global functions called by HTML onclick
   - Fixes broken handlers / stray code / flow issues
========================================================= */

/* =========================
   Personalization (Survey)
========================= */
const DEFAULT_DEMO_IDENTITY = {
  firstName: 'Alex',
  lastName: 'Rivera',
  businessName: 'Business Name',
  email: 'alex@example.com',
  niche: 'plumbing',
  roleLabel: 'Field Tech',
};

let demoUser = {
  firstName: DEFAULT_DEMO_IDENTITY.firstName,
  lastName: DEFAULT_DEMO_IDENTITY.lastName,
  businessName: DEFAULT_DEMO_IDENTITY.businessName,
  niche: DEFAULT_DEMO_IDENTITY.niche,
  email: DEFAULT_DEMO_IDENTITY.email,
};

/** Display-only placeholder — never treat as a captured lead. */
function isPlaceholderDemoEmail(email) {
  return String(email || '').trim().toLowerCase() === DEFAULT_DEMO_IDENTITY.email.toLowerCase();
}

function isPlaceholderDemoBusiness(name) {
  const biz = String(name || '').trim().toLowerCase();
  return !biz || biz === 'your business' || biz === DEFAULT_DEMO_IDENTITY.businessName.toLowerCase();
}

function isPlaceholderDemoPerson(firstName, lastName) {
  const first = String(firstName || '').trim().toLowerCase();
  const last = String(lastName || '').trim().toLowerCase();
  return first === DEFAULT_DEMO_IDENTITY.firstName.toLowerCase()
    && last === DEFAULT_DEMO_IDENTITY.lastName.toLowerCase();
}

/**
 * A custom first name is a real person. Drop a leftover default surname and
 * the placeholder email so handoff does not submit them with that name.
 */
function clearPlaceholderIdentityForCustomFirstName(record, firstName) {
  if (!record || typeof record !== 'object') return record;
  const next = String(firstName || '').trim();
  record.firstName = next;
  if (!next || next.toLowerCase() === DEFAULT_DEMO_IDENTITY.firstName.toLowerCase()) {
    return record;
  }
  const last = String(record.lastName || '').trim().toLowerCase();
  if (last === DEFAULT_DEMO_IDENTITY.lastName.toLowerCase()) {
    record.lastName = '';
  }
  if (isPlaceholderDemoEmail(record.email)) {
    record.email = '';
  }
  return record;
}

const baseUrl = window.JCP_CONFIG && window.JCP_CONFIG.baseUrl
  ? window.JCP_CONFIG.baseUrl
  : window.location.origin;
const assetBase = window.JCP_ASSET_BASE || '';

/** Append stored paid attribution onto an internal marketing URL. */
function jcpAppendAttributionToUrl(href, extraParams) {
  try {
    const u = new URL(href, window.location.origin);
    const attr =
      window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
        ? window.JCPLeadAttribution.getPayload() || {}
        : {};
    const keys = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'fbclid',
      'lp_variant',
      'contact_id',
    ];
    keys.forEach((key) => {
      if (u.searchParams.get(key)) return;
      const fromExtra = extraParams && extraParams[key] != null ? String(extraParams[key]).trim() : '';
      const fromAttr = attr[key] != null ? String(attr[key]).trim() : '';
      const val = fromExtra || fromAttr;
      if (val) u.searchParams.set(key, val);
    });
    if (extraParams && typeof extraParams === 'object') {
      Object.keys(extraParams).forEach((key) => {
        if (keys.includes(key)) return;
        const val = extraParams[key] != null ? String(extraParams[key]).trim() : '';
        if (val && !u.searchParams.get(key)) u.searchParams.set(key, val);
      });
    }
    return u.pathname + u.search + u.hash;
  } catch (e) {
    return href;
  }
}

/** Build app onboarding URL; merges handoff params. Never fabricates acquisition UTMs. */
function jcpBuildOnboardingUrl(extraParams) {
  const fallback =
    'https://app.jobcapturepro.com/onboarding?sessionId=75ad8454-312e-4224-95b7-8f48f5cd0277&step=1';
  const base =
    typeof window.JCP_ONBOARDING === 'object' && window.JCP_ONBOARDING && window.JCP_ONBOARDING.url
      ? window.JCP_ONBOARDING.url
      : fallback;
  try {
    const u = base.startsWith('http') ? new URL(base) : new URL(base, window.location.origin);
    // Apply non-acquisition defaults (jcp_surface) from PHP if present — never fake UTMs.
    const defs =
      typeof window.JCP_ONBOARDING === 'object' &&
      window.JCP_ONBOARDING &&
      window.JCP_ONBOARDING.utmDefaults &&
      typeof window.JCP_ONBOARDING.utmDefaults === 'object'
        ? window.JCP_ONBOARDING.utmDefaults
        : {};
    Object.keys(defs).forEach((key) => {
      const val = defs[key];
      if (val === undefined || val === null || String(val).trim() === '') return;
      if (key.indexOf('utm_') === 0) return; // never apply acquisition UTM defaults
      u.searchParams.set(key, String(val));
    });
    // Strip legacy fabricated acquisition UTMs if present on the base URL.
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => {
      const cur = u.searchParams.get(k) || '';
      if (
        (k === 'utm_source' && cur === 'jobcapturepro.com') ||
        (k === 'utm_medium' && cur === 'website') ||
        (k === 'utm_campaign' && cur === 'onboarding')
      ) {
        u.searchParams.delete(k);
      }
    });
    const legacyContent = u.searchParams.get('utm_content') || '';
    if (legacyContent && /_trial$|^nav_|^home_|^pricing$|^demo_|^sitewide_/.test(legacyContent)) {
      if (!u.searchParams.get('jcp_surface')) u.searchParams.set('jcp_surface', legacyContent);
      u.searchParams.delete('utm_content');
    }
    // Paid / current-touch attribution.
    try {
      const attr =
        window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
          ? window.JCPLeadAttribution.getPayload() || {}
          : {};
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'lp_variant', 'qa_trace_id'].forEach(
        (key) => {
          const val = attr[key];
          if (val != null && String(val).trim() !== '' && String(val).indexOf('jobcapturepro.com') === -1) {
            u.searchParams.set(key, String(val).trim());
          }
        }
      );
    } catch (eAttr) {}
    if (extraParams && typeof extraParams === 'object') {
      Object.keys(extraParams).forEach((key) => {
        const val = extraParams[key];
        if (val === undefined || val === null || String(val).trim() === '') return;
        if (key === 'utm_content' && /_trial$|^nav_|^pricing$|^demo_/.test(String(val))) {
          u.searchParams.set('jcp_surface', String(val));
          return;
        }
        u.searchParams.set(key, String(val));
      });
    }
    if (window.JCPOnboardingHandoff && typeof window.JCPOnboardingHandoff.decorateHref === 'function') {
      return window.JCPOnboardingHandoff.decorateHref(u.toString(), extraParams || {}) || u.toString();
    }
    return u.toString();
  } catch (e) {
    return base;
  }
}

/** Query params for handoff after demo (session + PII the app can prefill). Surface → jcp_surface. */
function jcpDemoOnboardingHandoffQuery(utmContent) {
  const extra = {
    demo_session: getDemoSessionId(),
    jcp_surface: utmContent || 'demo_handoff'
  };
  try {
    const email = demoUser && typeof demoUser.email === 'string' ? demoUser.email.trim() : '';
    const emailIsPlaceholder = !email || isPlaceholderDemoEmail(email);
    if (email && !emailIsPlaceholder) {
      extra.email = email;
    }
    const fn = (demoUser.firstName || '').trim();
    const ln = (demoUser.lastName || '').trim();
    const nameIsPlaceholder = emailIsPlaceholder && isPlaceholderDemoPerson(fn, ln);
    if (!nameIsPlaceholder) {
      if (fn) extra.first_name = fn;
      if (ln) extra.last_name = ln;
    }
    const fullName = nameIsPlaceholder ? '' : [fn, ln].filter(Boolean).join(' ').trim();
    if (fullName) {
      extra.full_name = fullName;
      extra.fullName = fullName;
      extra.name = fullName;
    }
    const company = (demoUser.businessName || '').trim();
    if (!isPlaceholderDemoBusiness(company)) {
      extra.company = company;
      extra.organization_name = company;
      extra.organizationName = company;
    }
    const phone = (demoUser.phone || '').trim();
    if (phone) {
      extra.phone = phone;
      extra.mobile = phone;
      extra.mobile_phone = phone;
    }
    const industry = (demoUser.niche || '').trim();
    if (industry) {
      extra.business_type = industry;
      extra.industry = industry;
      extra.service_industry = industry;
      extra.serviceIndustry = industry;

      // Step 2 expects a select value like "plumbing" or "cleaning-services".
      const allowed = new Set([
        'hvac',
        'plumbing',
        'cleaning-services',
        'pool-service',
        'roofing',
        'solar',
        'carpet-cleaning',
        'foundation-repair',
        'dumpster-rental',
        'tree-service',
        'deck-builder',
        'home-inspection',
        'home-windows',
      ]);
      const slug = industry
        .toLowerCase()
        .replace(/['"]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (allowed.has(industry)) {
        extra.industryId = industry;
        extra.industry_id = industry;
      } else if (allowed.has(slug)) {
        extra.industryId = slug;
        extra.industry_id = slug;
      }
    }
    // Preserve paid attribution into trial without overwriting demoUser fields.
    if (window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function') {
      const attr = window.JCPLeadAttribution.getPayload() || {};
      [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
        'utm_term',
        'fbclid',
        'lp_variant',
        'landing_page',
        'referrer',
        'contact_id',
      ].forEach((key) => {
        if (extra[key]) return;
        const val = attr[key];
        if (val != null && String(val).trim() !== '') {
          extra[key] = String(val).trim();
        }
      });
      // Prefer CRO utm_content from the CTA surface when present.
      if (utmContent) {
        extra.utm_content = utmContent;
      }
    }
  } catch (e) {}
  return extra;
}

/* =========================
   Demo Mode Configuration
   - isPrototype: true = clean app-only page, no tour, no Start Demo screen
   - isDemoMode: true = restricted demo, false = full prototype
   - Fallback: if #jcp-app has data-jcp-page="prototype", treat as prototype (fixes live when PHP global is missing)
========================= */
function _jcpIsPrototype() {
  if (window.JCP_IS_PROTOTYPE === true) return true;
  try {
    const app = document.getElementById('jcp-app');
    if (app && (app.dataset.jcpPage || '').toLowerCase() === 'prototype') return true;
    if (document.body && document.body.classList.contains('jcp-prototype-page')) return true;

    const path = (window.location.pathname || '').toLowerCase();
    if (path === '/prototype' || path === '/prototype/' || path === '/onboarding' || path === '/onboarding/') return true;
  } catch (e) {}
  return false;
}
const isPrototype = _jcpIsPrototype();
const isDemoMode = window.JCP_IS_DEMO_MODE === true;
function isOnboardingHub() {
  return window.JCP_IS_ONBOARDING_HUB === true;
}

const MOBILE_DEMO_MQ = '(max-width: 1024px)';

function isMobileViewport() {
  return window.matchMedia(MOBILE_DEMO_MQ).matches;
}

function isMobileDemoRun() {
  return isDemoMode && !isPrototype && isMobileViewport();
}

function isGuidedDemoRun() {
  return isDemoMode && !isPrototype;
}

// Features disabled in demo mode
const demoRestrictions = {
  // Soft limits: Profile is reachable; Log Out / Offline soft-block inside Profile.
  profileAccess: false,
  accountSettings: true,    // Settings access
  destructiveActions: true, // Delete, archive, etc.
  locationSwitcher: true,   // Location switching (visible but disabled)
};

/**
 * Show a tooltip when a restricted action is attempted in demo mode
 */
function showDemoRestrictionTooltip(element, message = 'This action is disabled in the demo') {
  if (!isDemoMode) return false;
  
  // Remove any existing tooltip
  const existing = document.querySelector('.demo-restriction-tooltip');
  if (existing) existing.remove();
  
  const tooltip = document.createElement('div');
  tooltip.className = 'demo-restriction-tooltip';
  tooltip.textContent = message;
  tooltip.style.cssText = `
    position: fixed;
    background: #1f2937;
    color: white;
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    z-index: 10000;
    pointer-events: none;
    animation: tooltipFade 0.2s ease;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  
  document.body.appendChild(tooltip);
  
  // Position near the element
  const rect = element.getBoundingClientRect();
  tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
  tooltip.style.left = `${rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2)}px`;
  
  // Auto-remove after delay
  setTimeout(() => {
    tooltip.style.opacity = '0';
    tooltip.style.transition = 'opacity 0.2s ease';
    setTimeout(() => tooltip.remove(), 200);
  }, 2000);
  
  return true;
}

/**
 * Apply demo mode restrictions to UI elements
 */
function applyDemoRestrictions() {
  if (!isDemoMode || isGuidedDemoRun()) return;
  
  // Add demo mode indicator
  const indicator = document.createElement('div');
  indicator.className = 'demo-mode-indicator';
  indicator.innerHTML = `
    <span class="demo-mode-badge">Demo Mode</span>
    <span class="demo-mode-hint">Some features are restricted</span>
  `;
  indicator.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
    color: white;
    padding: 10px 16px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 600;
    z-index: 9999;
    display: flex;
    flex-direction: column;
    gap: 2px;
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  `;
  document.body.appendChild(indicator);
  
  // Disable profile button everywhere (all tab bars)
  if (demoRestrictions.profileAccess) {
    document.querySelectorAll('[data-action="profile"]').forEach((profileBtn) => {
      profileBtn.classList.add('is-demo-disabled');
      profileBtn.style.opacity = '0.5';
      profileBtn.style.cursor = 'not-allowed';
      profileBtn.setAttribute('aria-disabled', 'true');
      profileBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showDemoRestrictionTooltip(profileBtn, 'Profile access is disabled in demo mode');
      }, true);
    });
  }

  // Location switcher: in demo mode chip stays visible and sheet can open; switching is no-op (handled in selectLocation / renderLocationList)
  if (demoRestrictions.locationSwitcher) {
    const locationSwitcher = document.getElementById('location-switcher') || document.querySelector('[data-action="switch-location"]');
    if (locationSwitcher) locationSwitcher.classList.add('is-demo-disabled');
  }

  // Archived tab: disabled in demo (setHomeTab shows tooltip on click)
  // Soft-disabled controls (visible; click shows a tooltip via softBlockDemoAction in each handler)
  if (isDemoMode) {
    ['tab-team', 'tab-archived', 'btnLogOut'].forEach((id) => {
      document.getElementById(id)?.classList.add('is-demo-disabled');
    });
    document.getElementById('toggleOfflineMode')?.closest('.profile-toggle')?.classList.add('is-demo-disabled');
  }
  
  // Add CSS for demo disabled state
  const style = document.createElement('style');
  style.textContent = `
    .is-demo-disabled {
      opacity: 0.5 !important;
      cursor: not-allowed !important;
      pointer-events: auto !important;
    }
    .is-demo-disabled * {
      pointer-events: none;
    }
    .demo-restriction-tooltip {
      animation: tooltipFade 0.2s ease;
    }
    @keyframes tooltipFade {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .demo-mode-indicator .demo-mode-badge {
      font-size: 13px;
      font-weight: 700;
    }
    .demo-mode-indicator .demo-mode-hint {
      font-size: 11px;
      opacity: 0.85;
    }
    @media (max-width: 768px) {
      .demo-mode-indicator {
        bottom: 80px !important;
        left: 12px !important;
        padding: 8px 12px !important;
      }
    }
  `;
  document.head.appendChild(style);
}

// In demo mode, hide location modals (interactive only on prototype)
if (isDemoMode) {
  const hide = document.createElement('style');
  hide.textContent = '#location-modal-overlay, #location-prompt-overlay { display: none !important; }';
  document.head.appendChild(hide);
}

const DEMO_INTAKE_COMPLETE_KEY = 'jcp_demo_intake_complete';
const DEMO_SESSION_KEY = 'jcp_demo_session_id';

function markDemoIntakeComplete() {
  try {
    sessionStorage.setItem(DEMO_INTAKE_COMPLETE_KEY, '1');
  } catch (e) {
    // no-op
  }
}

function getDemoSessionId() {
  try {
    let id = sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!id) {
      id = 'd_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem(DEMO_SESSION_KEY, id);
    }
    return id;
  } catch (e) {
    return 'd_' + Date.now();
  }
}

function getDemoContactPayload() {
  try {
    const user = JSON.parse(localStorage.getItem('demoUser') || 'null');
    if (!user || !user.email || isPlaceholderDemoEmail(user.email)) return {};
    const attribution = window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
      ? window.JCPLeadAttribution.getPayload()
      : {};
    const company = String(user.businessName || '').trim();
    const email = String(user.email).trim();
    const firstName = String(user.firstName || '').trim();
    const payload = {
      email,
      last_name: String(user.lastName || '').trim(),
      business_type: String(user.niche || '').trim(),
      demo_goals: Array.isArray(user.goals) ? user.goals : undefined,
      ...attribution,
    };
    if (firstName && firstName.toLowerCase() !== 'there') payload.first_name = firstName;
    if (!isPlaceholderDemoBusiness(company)) {
      payload.company = company;
    }
    const phone = String(user.phone || '').trim();
    if (phone) payload.phone = phone;
    return payload;
  } catch (e) {
    return {};
  }
}

function jcpDemoTrack(eventType, stepNumber, metadata, options) {
  jcpDemoPushDataLayerAlias(eventType, stepNumber, metadata);
  jcpDemoCapturePostHog(eventType, stepNumber, metadata);
  const url = window.JCP_DEMO_EVENT && window.JCP_DEMO_EVENT.rest_url;
  if (!url) return;
  try {
    const body = {
      session_id: getDemoSessionId(),
      event_type: eventType,
      step_number: stepNumber != null ? stepNumber : undefined,
      metadata: metadata || undefined,
      ...getDemoContactPayload(),
    };
    const payload = JSON.stringify(body);
    const keepalive = Boolean(options && options.keepalive);
    if (keepalive && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      try {
        const blob = new Blob([payload], { type: 'application/json' });
        if (navigator.sendBeacon(url, blob)) return;
      } catch (e) {}
    }
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive,
    }).catch(function() {});
  } catch (e) {}
}

/** Compact PostHog events for guided /demo/?mode=run (entry + key milestones). */
function jcpDemoCapturePostHog(eventType, stepNumber, metadata) {
  try {
    if (!window.JCPPostHog || typeof window.JCPPostHog.capture !== 'function') return;
    const map = {
      demo_run_started: 'demo_started',
      demo_publish_completed: 'demo_results_viewed',
      demo_outcomes_opened: 'demo_results_viewed',
      demo_converted: 'demo_trial_cta_clicked',
      cta_clicked: null,
    };
    let phName = map[eventType];
    if (eventType === 'cta_clicked' && metadata && metadata.cta === 'get_started_free') {
      phName = 'demo_trial_cta_clicked';
    }
    if (!phName) return;
    const attr =
      window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
        ? window.JCPLeadAttribution.getPayload() || {}
        : {};
    const props = {
      funnel_surface: 'demo',
      surface: 'demo_run',
      page_path: location.pathname,
      session_id: typeof getDemoSessionId === 'function' ? getDemoSessionId() : '',
      demo_variant: 'guided_v2',
      ...attr,
    };
    if (stepNumber != null) props.step_number = stepNumber;
    if (metadata && typeof metadata === 'object') {
      Object.keys(metadata).forEach(function (k) {
        if (k === 'email' || k === 'phone' || k === 'first_name' || k === 'last_name') return;
        props[k] = metadata[k];
      });
    }
    window.JCPPostHog.capture(phName, props);
  } catch (e) {}
}

/** CRO aliases for GTM (once per name/session). Do not map these to Meta Lead. */
function jcpDemoPushDataLayerAlias(eventType, stepNumber, metadata) {
  try {
    const aliasMap = {
      demo_run_started: 'DemoStarted',
      demo_photo_captured: 'DemoPhotoCaptured',
      demo_processing_started: 'DemoProcessingStarted',
      demo_publish_completed: 'DemoPublishViewed',
      demo_review_sent: 'DemoReviewViewed',
      demo_outcomes_opened: 'DemoResultsViewed',
      demo_completed: 'DemoCompleted',
      demo_replayed: 'DemoReplayClicked',
      demo_exited: 'DemoExited',
    };
    let alias = aliasMap[eventType] || null;
    if (eventType === 'demo_step_viewed') {
      const stepAliases = {
        2: 'DemoCreateCheckinStarted',
        3: 'DemoPhotoStep',
        5: 'DemoReviewViewed',
        6: 'DemoResultsViewed',
      };
      alias = stepAliases[stepNumber] || null;
    }
    if (eventType === 'cta_clicked') {
      const cta = metadata && metadata.cta;
      if (cta === 'get_started_free') alias = 'TrialCTAClicked';
      else if (cta === 'personalized_demo') alias = 'ExpertCTAClicked';
      else if (cta === 'replay_demo') alias = 'DemoReplayClicked';
      else if (cta === 'case_study') alias = 'CaseStudyCTAClicked';
      else if (cta === 'phone_save') alias = 'PhoneEntered';
    }
    if (eventType === 'case_study_cta') {
      alias = 'CaseStudyCTAClicked';
    }
    if (!alias) return;
    const key = 'jcp_dl_alias_' + alias;
    if (sessionStorage.getItem(key)) return;
    window.dataLayer = window.dataLayer || [];
    const attr =
      window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
        ? window.JCPLeadAttribution.getPayload() || {}
        : {};
    window.dataLayer.push({
      event: alias,
      business_type: (demoUser && demoUser.niche) || '',
      demo_variant: 'guided_v2',
      landing_page_variant: attr.lp_variant || '',
      utm_source: attr.utm_source || '',
      utm_medium: attr.utm_medium || '',
      utm_campaign: attr.utm_campaign || '',
      utm_content: attr.utm_content || '',
      utm_term: attr.utm_term || '',
    });
    sessionStorage.setItem(key, '1');
    if (alias === 'DemoResultsViewed') {
      const trialKey = 'jcp_dl_alias_TrialCTAViewed';
      if (!sessionStorage.getItem(trialKey)) {
        window.dataLayer.push({
          event: 'TrialCTAViewed',
          business_type: (demoUser && demoUser.niche) || '',
          demo_variant: 'guided_v2',
          landing_page_variant: attr.lp_variant || '',
        });
        sessionStorage.setItem(trialKey, '1');
      }
    }
  } catch (e) {
    // no-op
  }
}

function readStashedUrlPii() {
  try {
    const raw = sessionStorage.getItem('jcp_url_pii');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

// Optional URL params for email links: ?mode=run&name=Jane&business=ABC+Plumbing&niche=plumbing
// Email/name are read once, then stripped from the address bar before analytics.
function getDemoUserFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const stashed = readStashedUrlPii();
    const name = params.get('name') || params.get('first_name') || stashed.name || stashed.first_name || '';
    const lastName = params.get('last_name') || stashed.last_name || '';
    const business = params.get('business') || params.get('company');
    const niche = params.get('niche') || params.get('business_type');
    const email = params.get('email') || stashed.email || '';
    const piiKeys = ['email', 'first_name', 'last_name', 'name', 'full_name', 'fullName', 'phone', 'mobile', 'mobile_phone'];
    let dirty = false;
    piiKeys.forEach((key) => {
      if (params.has(key)) {
        params.delete(key);
        dirty = true;
      }
    });
    if (dirty) {
      const next = params.toString();
      history.replaceState(history.state, '', location.pathname + (next ? '?' + next : '') + location.hash);
    }
    if (name || lastName || business || niche || email) {
      return {
        firstName: decodeURIComponent(name || '').trim(),
        lastName: decodeURIComponent(lastName || '').trim(),
        businessName: decodeURIComponent(business || '').trim(),
        niche: decodeURIComponent(niche || '').trim(),
        email: decodeURIComponent(email || '').trim()
      };
    }
  } catch (e) {
    // ignore
  }
  return null;
}

try {
  // Marketing /onboarding/ hub uses fixed generic identity — never inherit demo localStorage/URL PII.
  if (window.JCP_IS_ONBOARDING_HUB === true) {
    demoUser = {
      firstName: DEFAULT_DEMO_IDENTITY.firstName,
      lastName: DEFAULT_DEMO_IDENTITY.lastName,
      businessName: DEFAULT_DEMO_IDENTITY.businessName,
      niche: DEFAULT_DEMO_IDENTITY.niche,
      email: DEFAULT_DEMO_IDENTITY.email,
    };
  } else {
    const fromUrl = getDemoUserFromUrl();
    if (fromUrl) {
      const capturedBusiness = fromUrl.businessName && !isPlaceholderDemoBusiness(fromUrl.businessName)
        ? fromUrl.businessName
        : '';
      const capturedEmail = fromUrl.email && !isPlaceholderDemoEmail(fromUrl.email)
        ? fromUrl.email
        : '';
      const hasCapturedPerson = !!(fromUrl.firstName || fromUrl.lastName);
      const hasCapturedIdentity = hasCapturedPerson || !!capturedBusiness || !!capturedEmail;
      demoUser = {
        firstName: hasCapturedPerson ? fromUrl.firstName : (hasCapturedIdentity ? '' : demoUser.firstName),
        lastName: hasCapturedPerson ? fromUrl.lastName : (hasCapturedIdentity ? '' : demoUser.lastName),
        businessName: capturedBusiness || demoUser.businessName,
        niche: fromUrl.niche || demoUser.niche,
        email: capturedEmail || (hasCapturedIdentity ? '' : demoUser.email)
      };
      try {
        localStorage.setItem('demoUser', JSON.stringify({
          firstName: fromUrl.firstName || '',
          lastName: fromUrl.lastName || '',
          businessName: capturedBusiness,
          niche: fromUrl.niche || demoUser.niche,
          email: capturedEmail
        }));
      } catch (e) {
        // ignore
      }
    } else {
      const stored = localStorage.getItem('demoUser');
      if (stored) {
        const parsed = JSON.parse(stored);
        const storedFirst = Object.prototype.hasOwnProperty.call(parsed, 'firstName')
          ? String(parsed.firstName || '').trim()
          : '';
        const storedLast = Object.prototype.hasOwnProperty.call(parsed, 'lastName')
          ? String(parsed.lastName || '').trim()
          : '';
        const hasPersonName = !!(storedFirst || storedLast);
        const storedBusiness = String(parsed.businessName || '').trim();
        const hasRealBusiness = !isPlaceholderDemoBusiness(storedBusiness);
        const storedEmail = String(parsed.email || '').trim();
        const hasRealEmail = storedEmail && !isPlaceholderDemoEmail(storedEmail);
        const hasRealIdentity = hasPersonName || hasRealBusiness || hasRealEmail;

        demoUser = {
          firstName: hasPersonName ? storedFirst : (hasRealIdentity ? '' : demoUser.firstName),
          lastName: hasPersonName ? storedLast : (hasRealIdentity ? '' : demoUser.lastName),
          businessName: hasRealBusiness ? storedBusiness : demoUser.businessName,
          niche: parsed.niche || demoUser.niche,
          email: hasRealEmail ? storedEmail : (hasRealIdentity ? '' : demoUser.email)
        };
      }
    }
  }
} catch (e) {
  console.warn('Demo personalization fallback used');
}

try { refreshDemoAssetsForNiche(); } catch (e) {}


/* ---------------------------
   Demo Assets (simulated job photos by niche — no live camera)
---------------------------- */
/** Single source of truth for the guided-demo sample job (all screens). */
const CANONICAL_SAMPLE_JOB = Object.freeze({
  street: '1242 Mason Rd',
  city: 'Austin',
  state: 'TX',
  zip: '78704',
  cityState: 'Austin, TX',
  fullAddress: '1242 Mason Rd, Austin TX 78704',
  lat: 30.2672,
  lng: -97.7431,
  customer: 'John Doe',
});

const DEFAULT_JOB_LOCATION = CANONICAL_SAMPLE_JOB.fullAddress;

function getCanonicalSampleJob() {
  return CANONICAL_SAMPLE_JOB;
}

function getCanonicalStreet() {
  return CANONICAL_SAMPLE_JOB.street;
}

function getCanonicalCityState() {
  return CANONICAL_SAMPLE_JOB.cityState;
}

function getCanonicalFullAddress() {
  return CANONICAL_SAMPLE_JOB.fullAddress;
}

/** Field-software names for CRM reassurance (override via window.JCP_DEMO_INTEGRATIONS). */
function getDemoIntegrationNames() {
  const fromConfig = window.JCP_DEMO_INTEGRATIONS;
  if (Array.isArray(fromConfig) && fromConfig.length) {
    return fromConfig.map((n) => String(n || '').trim()).filter(Boolean);
  }
  return ['Housecall Pro', 'Jobber', 'ServiceTitan', 'CompanyCam'];
}

function formatDemoIntegrationList(names) {
  const list = (names || []).filter(Boolean);
  if (list.length <= 1) return list[0] || 'your CRM';
  if (list.length === 2) return `${list[0]} or ${list[1]}`;
  return `${list.slice(0, -1).join(', ')} or ${list[list.length - 1]}`;
}

function getDemoIntegrationsReassuranceCopy() {
  const names = formatDemoIntegrationList(getDemoIntegrationNames());
  return `Already use ${names}? Keep your current workflow — JCP can pull in job data and photos automatically.`;
}

function applyDemoIntegrationsReassurance() {
  const el = document.getElementById('uploadIntegrationsNote');
  if (el) el.textContent = getDemoIntegrationsReassuranceCopy();
}

/** Lightweight prep overlay — only shown when init takes long enough to feel stalled. */
let demoPrepRevealTimer = null;
let demoPrepPending = false;

function getDemoPrepCopy() {
  const biz = String((demoUser && demoUser.businessName) || '').trim();
  const niche = String((demoUser && demoUser.niche) || '').trim();
  const nicheLabel = niche
    ? niche.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : '';
  const realBiz = !isPlaceholderDemoBusiness(biz);
  let sub = 'Getting your JobCapturePro demo ready.';
  if (nicheLabel && realBiz) {
    sub = `Loading a personalized ${nicheLabel} workflow for ${biz}.`;
  } else if (nicheLabel) {
    sub = `Loading your personalized ${nicheLabel} demo.`;
  }
  return { title: 'Preparing your demo…', sub };
}

function ensureDemoPrepOverlay() {
  let el = document.getElementById('jcpDemoPrep');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'jcpDemoPrep';
  el.className = 'jcp-demo-prep';
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML =
    '<div class="jcp-demo-prep__inner">' +
    '<div class="jcp-demo-prep__spinner" aria-hidden="true"></div>' +
    '<p class="jcp-demo-prep__title">Preparing your demo…</p>' +
    '<p class="jcp-demo-prep__sub" id="jcpDemoPrepSub"></p>' +
    '</div>';
  document.body.appendChild(el);
  return el;
}

function beginDemoPrepOverlay() {
  demoPrepPending = true;
  const el = ensureDemoPrepOverlay();
  const copy = getDemoPrepCopy();
  const title = el.querySelector('.jcp-demo-prep__title');
  const sub = el.querySelector('#jcpDemoPrepSub') || el.querySelector('.jcp-demo-prep__sub');
  if (title) title.textContent = copy.title;
  if (sub) sub.textContent = copy.sub;
  if (demoPrepRevealTimer) window.clearTimeout(demoPrepRevealTimer);
  // Avoid flash when boot is nearly instant.
  demoPrepRevealTimer = window.setTimeout(() => {
    if (!demoPrepPending) return;
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    el.classList.add('is-visible');
  }, 140);
}

function endDemoPrepOverlay() {
  demoPrepPending = false;
  if (demoPrepRevealTimer) {
    window.clearTimeout(demoPrepRevealTimer);
    demoPrepRevealTimer = null;
  }
  const el = document.getElementById('jcpDemoPrep');
  if (!el) return;
  el.classList.remove('is-visible');
  el.hidden = true;
  el.setAttribute('aria-hidden', 'true');
}

/** Local curated job-scene assets (theme campaign/jobs — never remote stock). */
const NICHE_PHOTO_PACKS = {
  plumbing: {
    label: 'Plumbing job',
    jobTitle: 'Water Heater Replacement',
    photos: [
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jcp-campaign-hvac-capture.jpg',
    ],
    descriptions: [
      `Water heater replacement at ${getCanonicalFullAddress()}. Installed a high-efficiency unit, verified venting, and tested T&P relief. Local, geotagged job proof ready for your website and Google.`,
      'Completed a full water heater swap-out: removed the failing tank, installed a new unit, reconnected lines, and confirmed there are no leaks.',
      'Installed a new water heater and confirmed stable hot-water delivery throughout the home. Connections tightened, valves tested, work area cleaned.',
    ],
  },
  hvac: {
    label: 'HVAC job',
    jobTitle: 'AC System Replacement',
    photos: [
      'CAMPAIGN:jcp-campaign-hvac-capture.jpg',
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
      'CAMPAIGN:jobs/default.webp',
    ],
    descriptions: [
      `HVAC install at ${getCanonicalFullAddress()}. New outdoor unit set, lineset connected, and system commissioned for cooling. Geotagged job proof ready to publish.`,
      'Completed an HVAC changeout: set the condenser, verified refrigerant charge, and confirmed airflow through the home.',
      'Finished HVAC service with before/after proof from the job site. System tested and left running clean.',
    ],
  },
  electrical: {
    label: 'Electrical job',
    jobTitle: 'Electrical Panel Upgrade',
    photos: [
      'CAMPAIGN:jobs/electrical.webp',
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
    ],
    descriptions: [
      `Electrical panel upgrade at ${getCanonicalFullAddress()}. New breaker layout, labeled circuits, and safety check completed.`,
      'Finished residential electrical work with clean terminations and tested outlets throughout the home.',
      'Completed electrical service with geotagged job proof ready for website and Google.',
    ],
  },
  roofing: {
    label: 'Roofing job',
    jobTitle: 'Asphalt Shingle Roof Replacement',
    photos: [
      'CAMPAIGN:jobs/roofing.webp',
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jobs/remodeling.webp',
    ],
    descriptions: [
      `Roof replacement at ${getCanonicalFullAddress()}. Tear-off complete, new underlayment and shingles installed, flashing sealed.`,
      'Finished roofing work with clean ridges and validated drainage paths around the home.',
      'Completed roofing service with geotagged proof ready to publish across your channels.',
    ],
  },
  outdoor: {
    label: 'Outdoor job',
    jobTitle: 'Landscape Installation',
    photos: [
      'CAMPAIGN:jobs/landscaping.webp',
      'CAMPAIGN:jobs/tree_service.webp',
      'CAMPAIGN:jobs/default.webp',
    ],
    descriptions: [
      `Outdoor project completed at ${getCanonicalFullAddress()}. Site cleaned, work documented, ready for homeowners nearby.`,
      'Finished outdoor service with clear before/after proof from the property.',
      'Completed outdoor work with geotagged job proof ready for website and Google.',
    ],
  },
  cleaning: {
    label: 'Cleaning job',
    jobTitle: 'Driveway Cleaning',
    photos: [
      'CAMPAIGN:jobs/power_washing.webp',
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
    ],
    descriptions: [
      `Deep clean completed at ${getCanonicalFullAddress()}. Surfaces detailed, floors finished, home left ready for the owner.`,
      'Finished cleaning service with clear job-site proof for your online presence.',
      'Completed cleaning work with geotagged proof ready to publish.',
    ],
  },
  remodeling: {
    label: 'Remodel job',
    jobTitle: 'Kitchen Remodel',
    photos: [
      'CAMPAIGN:jobs/remodeling.webp',
      'CAMPAIGN:jobs/painting.webp',
      'CAMPAIGN:jobs/default.webp',
    ],
    descriptions: [
      `Remodel work completed at ${getCanonicalFullAddress()}. Finished surfaces installed and site cleaned for handover.`,
      'Finished remodeling project with geotagged proof of the completed space.',
      'Completed remodel service with publish-ready job documentation.',
    ],
  },
  restoration: {
    label: 'Restoration job',
    jobTitle: 'Completed Service Job',
    photos: [
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jobs/power_washing.webp',
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
    ],
    descriptions: [
      `Restoration work completed at ${getCanonicalFullAddress()}. Affected areas treated, dried, and documented for the homeowner.`,
      'Finished restoration service with clear job-site proof.',
      'Completed restoration with geotagged documentation ready to publish.',
    ],
  },
  default: {
    label: 'Job site',
    jobTitle: 'Completed Service Job',
    photos: [
      'CAMPAIGN:jobs/default.webp',
      'CAMPAIGN:jcp-campaign-hvac-capture.jpg',
      'CAMPAIGN:jcp-campaign-job-proof.jpg',
    ],
    descriptions: [
      `Completed job at ${getCanonicalFullAddress()}. Work documented on site with geotagged proof ready for your website and Google.`,
      'Finished service with clear job-site photos ready to publish across connected channels.',
      'Completed work with publish-ready proof from the field.',
    ],
  },
};

function normalizeDemoNicheKey(raw) {
  const slug = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) return 'plumbing';

  const aliases = {
    'hvac-heating-cooling': 'hvac',
    'heating-cooling': 'hvac',
    'water-heaters': 'plumbing',
    'water-treatment': 'plumbing',
    'septic-sewer': 'plumbing',
    'cleaning-services': 'cleaning',
    'house-cleaning': 'cleaning',
    'carpet-cleaning': 'cleaning',
    'pressure-washing': 'cleaning',
    'window-cleaning': 'cleaning',
    'deck-builder': 'outdoor',
    'decks-patios': 'outdoor',
    landscaping: 'outdoor',
    'lawn-care': 'outdoor',
    'tree-service': 'outdoor',
    fencing: 'outdoor',
    'pool-service': 'outdoor',
    'pool-construction': 'outdoor',
    'junk-removal': 'cleaning',
    'dumpster-rental': 'cleaning',
    'general-contracting': 'remodeling',
    remodeling: 'remodeling',
    'kitchen-remodeling': 'remodeling',
    'bathroom-remodeling': 'remodeling',
    flooring: 'remodeling',
    painting: 'remodeling',
    'foundation-repair': 'restoration',
    'basement-waterproofing': 'restoration',
    'water-damage-restoration': 'restoration',
    'mold-remediation': 'restoration',
    'siding-exterior': 'roofing',
    gutters: 'roofing',
    'windows-doors': 'roofing',
    'home-windows': 'roofing',
    solar: 'electrical',
    generators: 'electrical',
  };

  if (NICHE_PHOTO_PACKS[slug]) return slug;
  if (aliases[slug]) return aliases[slug];
  if (slug.includes('hvac') || slug.includes('heat') || slug.includes('cool')) return 'hvac';
  if (slug.includes('plumb') || slug.includes('pipe') || slug.includes('drain')) return 'plumbing';
  if (slug.includes('electr') || slug.includes('solar') || slug.includes('wire')) return 'electrical';
  if (slug.includes('roof') || slug.includes('gutter') || slug.includes('siding')) return 'roofing';
  if (slug.includes('clean') || slug.includes('wash') || slug.includes('junk')) return 'cleaning';
  if (slug.includes('pool') || slug.includes('lawn') || slug.includes('tree') || slug.includes('land') || slug.includes('fence') || slug.includes('deck')) {
    return 'outdoor';
  }
  if (slug.includes('remodel') || slug.includes('kitchen') || slug.includes('bath') || slug.includes('floor') || slug.includes('paint')) {
    return 'remodeling';
  }
  if (slug.includes('restor') || slug.includes('mold') || slug.includes('foundation') || slug.includes('water-damage')) {
    return 'restoration';
  }
  return 'default';
}

function resolveDemoPhotoUrl(src) {
  const raw = String(src || '');
  if (raw.startsWith('CAMPAIGN:')) {
    const file = raw.slice('CAMPAIGN:'.length);
    if (assetBase) {
      return `${assetBase}/campaign/${file}`;
    }
    // Offline / missing boot: still stay on local theme assets, never remote stock.
    return `/wp-content/themes/jobcapturepro-core/assets/campaign/${file}`;
  }
  return raw;
}

function getDemoPhotoPack() {
  const key = normalizeDemoNicheKey(demoUser && demoUser.niche);
  const pack = NICHE_PHOTO_PACKS[key] || NICHE_PHOTO_PACKS.default;
  const nicheLabel = String(demoUser.niche || key)
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  const biz = (demoUser && demoUser.businessName || '').trim();
  const descriptions = pack.descriptions.map((text) => {
    if (!biz || text.includes(biz)) return text;
    return text.replace(DEFAULT_JOB_LOCATION, `${DEFAULT_JOB_LOCATION} (${biz})`);
  });
  return {
    key,
    nicheLabel,
    label: pack.label,
    jobTitle: pack.jobTitle,
    photos: pack.photos.map(resolveDemoPhotoUrl),
    descriptions,
  };
}

function getDemoJobTitle() {
  return getDemoPhotoPack().jobTitle || 'Completed Service Job';
}

let demoPhotos = NICHE_PHOTO_PACKS.plumbing.photos.slice();
let descriptions = NICHE_PHOTO_PACKS.plumbing.descriptions.slice();

function refreshDemoAssetsForNiche() {
  const pack = getDemoPhotoPack();
  demoPhotos = pack.photos;
  descriptions = pack.descriptions;
  const badge = typeof document !== 'undefined' ? document.getElementById('demoCameraJobBadge') : null;
  if (badge) {
    const biz = (demoUser.businessName || '').trim();
    badge.textContent = biz
      ? `${pack.jobTitle} · ${biz}`
      : `${pack.jobTitle} · ${DEFAULT_JOB_LOCATION.split(',')[0]}`;
  }
  const hint = typeof document !== 'undefined' ? document.getElementById('demoCameraHint') : null;
  if (hint) {
    hint.textContent = `Tap the shutter to capture this ${pack.label.toLowerCase()}`;
  }
}
/* ---------------------------
   State
---------------------------- */
const state = {
  currentScreen: 'login-screen',
  hasPublished: false,
  guideDisabled: false,
  isFinalStep: false,
  photoCount: 0,
  metrics: { checkins: 12, posts: 36, reviews: 48 },
  currentDescriptionIndex: 0,
  savedCheckins: [],
  archivedCheckins: [],
  homeActiveTab: 'my-jobs',
  activeCheckinIndex: null,
  activeCheckinFromArchived: false,
  comingFromProcessPhotos: false,
  map: null,
  mapMarkers: [],
  guideHidden: false,
  selectedTags: [],
  reviewMethodBackScreen: 'home-screen',
};

const EDIT_TAGS = [
  { id: 'plumbing', label: 'Plumbing' },
  { id: 'water-heater', label: 'Water Heater' },
  { id: 'hvac', label: 'HVAC' },
  { id: 'emergency', label: 'Emergency' },
  { id: 'same-day', label: 'Same-day' },
  { id: 'routine', label: 'Routine Service' },
];

const CHECKINS_STORAGE_KEY = 'jcp_checkins';
const ARCHIVED_STORAGE_KEY = 'jcp_archived_checkins';

function persistCheckins() {
  if (isDemoMode) return;
  try {
    localStorage.setItem(CHECKINS_STORAGE_KEY, JSON.stringify(state.savedCheckins));
    localStorage.setItem(ARCHIVED_STORAGE_KEY, JSON.stringify(state.archivedCheckins));
  } catch (e) {}
}

function loadCheckins() {
  if (isDemoMode) return;
  try {
    const saved = localStorage.getItem(CHECKINS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state.savedCheckins = Array.isArray(parsed) ? parsed : [];
    }
    const archived = localStorage.getItem(ARCHIVED_STORAGE_KEY);
    if (archived) {
      const parsed = JSON.parse(archived);
      state.archivedCheckins = Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {}
}

/* ---------------------------
   Locations (mock data for prototype)
---------------------------- */
const LOCATIONS = [
  { id: 'austin', name: 'Austin', city: 'Austin', state: 'TX', lat: 30.2672, lng: -97.7431 },
  { id: 'round-rock', name: 'Round Rock', city: 'Round Rock', state: 'TX', lat: 30.5083, lng: -97.6789 },
  { id: 'cedar-park', name: 'Cedar Park', city: 'Cedar Park', state: 'TX', lat: 30.5052, lng: -97.8203 },
  { id: 'georgetown', name: 'Georgetown', city: 'Georgetown', state: 'TX', lat: 30.6333, lng: -97.6784 },
  { id: 'pflugerville', name: 'Pflugerville', city: 'Pflugerville', state: 'TX', lat: 30.4397, lng: -97.6200 },
  { id: 'san-marcos', name: 'San Marcos', city: 'San Marcos', state: 'TX', lat: 29.8833, lng: -97.9414 },
  { id: 'kyle', name: 'Kyle', city: 'Kyle', state: 'TX', lat: 29.9891, lng: -97.8772 },
];

const locationState = {
  activeId: null,
  userCoords: null,
};

const LOCATION_STORAGE_KEY = 'jcp_active_location_id';

/* ---------------------------
   Guide Content
---------------------------- */
const DEMO_OUTCOME_ITEMS = [
  'Publishing to your website',
  'Posting to social',
  'Updating Google Business Profile',
  'Adding to JobCapturePro directory',
  'Updating map / service-area proof',
];

const demoGuideContent = {
  step1: {
    pill: 'Step 1',
    title: 'Create a job check-in',
    body: 'One finished job becomes fresh proof across your marketing.',
    interactHint: 'Tap +, then choose New Check-In.'
  },
  step2: {
    pill: 'Step 1',
    title: 'Create a job check-in',
    body: 'One finished job becomes fresh proof across your marketing.',
    interactHint: 'Tap +, then choose New Check-In.'
  },
  step3: {
    pill: 'Step 2',
    title: 'Add the job photo',
    body: 'This is the only thing your crew needs to capture.',
    interactHint: 'Take the photo, then tap Create Check-In.'
  },
  step4: {
    pill: 'Step 3',
    title: 'Watch the check-in get built',
    body: 'One job photo becomes usable marketing proof.',
    interactHint: 'Follow the highlight, then set Publishing to Published.'
  },
  step5: {
    pill: 'Step 4',
    title: 'Ask for the Review While the Job Is Fresh.',
    body: 'Your crew can show the customer a simple review request before leaving.',
    interactHint: 'Tap Request Review.'
  },
  step6: {
    pill: 'Step 5',
    title: 'See what one job just created',
    body: 'One finished job now has proof working across your key channels.',
    interactHint: ''
  },
  step6Dock: {
    pill: 'Step 5',
    title: 'Start My Free 14-Day Trial',
    body: 'Now imagine this happening after every job your crew finishes.',
    interactHint: ''
  }
};

const OUTCOMES_SLIDE_LABELS = [
  'Published to your website',
  'Posted to social',
  'Updated on Google Business',
  'Added to JobCapturePro directory',
  'Review request created',
  'Lead opportunity created',
];

const outcomesSlideshow = {
  index: 0,
  total: 6,
  isOpen: false,
  touchStartX: 0,
  autoTimer: null,
};

const OUTCOMES_AUTO_ROTATE_MS = 2000;

let outcomesConfettiFrame = null;


/* ---------------------------
   DOM Helpers
---------------------------- */
const $ = (id) => document.getElementById(id);
function escapeHtml(s) {
  if (s == null) return '';
  const t = String(s);
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDemoGreetingHtml() {
  const biz = escapeHtml((demoUser.businessName || '').trim() || 'your business');
  const fn = (demoUser.firstName || '').trim();
  // Prefer business name after gate simplification (first name optional / often empty).
  if (fn && fn.toLowerCase() !== 'there' && !/@/.test(fn)) {
    return `Hi, <span class="greeting-accent">${escapeHtml(fn)}</span> | ${biz}`;
  }
  return `Hi, <span class="greeting-accent">${biz}</span>`;
}

function safeText(id, value) {
  const el = $(id);
  if (el) el.textContent = value;
}

function excerptText(str, maxWords = 10) {
  if (!str || typeof str !== 'string') return str || '';
  const words = str.trim().split(/\s+/);
  if (words.length <= maxWords) return str;
  return words.slice(0, maxWords).join(' ') + '...';
}

function applyPersonalization() {
  // Website header title
  const h1 = document.querySelector('.website-header h1');
  if (h1) h1.textContent = `Recent Work from ${demoUser.businessName}`;

  // Optional: personalize browser URL pill (if present)
  const urlPill = document.querySelector('.browser-url');
  if (urlPill) {
    const slug = demoUser.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '');
    urlPill.textContent = `${slug}.com/jobs`;
  }
}

function updateProfilePersonalization() {
  const nameEl = $('profile-name');
  const emailEl = $('profile-email');
  const defaultName = `${DEFAULT_DEMO_IDENTITY.firstName} ${DEFAULT_DEMO_IDENTITY.lastName}`;
  const fullName = [demoUser.firstName, demoUser.lastName].filter(Boolean).join(' ').trim();
  if (nameEl) nameEl.textContent = fullName || demoUser.businessName || defaultName;
  if (emailEl) {
    if (isOnboardingHub() && isPlaceholderDemoEmail(demoUser.email || '')) {
      emailEl.textContent = DEFAULT_DEMO_IDENTITY.email;
    } else if (demoUser.email) {
      emailEl.textContent = demoUser.email;
    } else {
      emailEl.textContent = isOnboardingHub() ? DEFAULT_DEMO_IDENTITY.email : '';
    }
  }
  updateProfileExtras();
}

function updateProfileExtras() {
  const badge = $('profile-role-badge');
  if (badge) badge.textContent = DEFAULT_DEMO_IDENTITY.roleLabel;
  const locName = $('profile-location-name');
  if (locName) locName.textContent = getOrgSwitcherLabel();
  const locAddr = $('profile-location-address');
  if (locAddr) {
    locAddr.textContent = `${CANONICAL_SAMPLE_JOB.street}, ${CANONICAL_SAMPLE_JOB.city}, ${CANONICAL_SAMPLE_JOB.state} ${CANONICAL_SAMPLE_JOB.zip}`;
  }
}

/* ---------------------------
   Location Switcher (prototype only)
---------------------------- */
function getActiveLocation() {
  const id = locationState.activeId || LOCATIONS[0].id;
  return LOCATIONS.find((loc) => loc.id === id) || LOCATIONS[0];
}

function getLocationDisplay(loc) {
  return loc ? `${loc.city}, ${loc.state}` : 'Austin, TX';
}

function getOrgSwitcherLabel() {
  if (isOnboardingHub()) return DEFAULT_DEMO_IDENTITY.businessName;
  if (isPrototype) {
    const biz = (demoUser.businessName || '').trim();
    if (biz && !isPlaceholderDemoBusiness(biz)) return biz;
    return DEFAULT_DEMO_IDENTITY.businessName;
  }
  return getLocationDisplay(getActiveLocation());
}

function updateLocationUI() {
  const loc = getActiveLocation();
  const label = document.querySelector('.location-switcher .location-switcher__label');
  if (label) label.textContent = getOrgSwitcherLabel();
  const addressEl = document.getElementById('org-switcher-address');
  if (addressEl) addressEl.textContent = `${CANONICAL_SAMPLE_JOB.street}, ${CANONICAL_SAMPLE_JOB.city}, ${CANONICAL_SAMPLE_JOB.state} ${CANONICAL_SAMPLE_JOB.zip}`;
  const cityLine = getLocationDisplay(loc);
  document.querySelectorAll('.location-city').forEach((el) => {
    el.textContent = cityLine;
  });
}

function haversineMi(lat1, lon1, lat2, lon2) {
  const R = 3959;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(mi) {
  if (mi == null || mi < 0) return '';
  if (mi < 10) return mi.toFixed(1) + ' mi';
  return '~' + Math.round(mi) + ' mi';
}

function getLocationsWithDistance(searchQuery) {
  const q = (searchQuery || '').toLowerCase().trim();
  let list = LOCATIONS.map((loc) => {
    const distance = locationState.userCoords
      ? haversineMi(
        locationState.userCoords.lat,
        locationState.userCoords.lng,
        loc.lat,
        loc.lng
      )
      : null;
    return { ...loc, distance };
  });
  if (q) {
    list = list.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q)
    );
  }
  list.sort((a, b) => {
    if (a.distance != null && b.distance != null) return a.distance - b.distance;
    if (a.distance != null) return -1;
    if (b.distance != null) return 1;
    return a.name.localeCompare(b.name);
  });
  return list;
}

function openLocationSheet() {
  const overlay = $('location-modal-overlay');
  const listEl = $('location-modal-list');
  const searchEl = $('location-modal-search');
  if (!overlay || !listEl) return;
  if (searchEl) searchEl.value = '';
  renderLocationList('');
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  if (searchEl) searchEl.focus();
}

function closeLocationSheet() {
  const overlay = $('location-modal-overlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

function renderLocationList(searchQuery) {
  const listEl = $('location-modal-list');
  if (!listEl) return;
  const activeId = locationState.activeId || LOCATIONS[0].id;
  const list = getLocationsWithDistance(searchQuery);
  const hasUserCoords = locationState.userCoords != null;
  const showGroups = hasUserCoords && !(searchQuery || '').trim() && list.length > 0;
  const closestCount = showGroups ? Math.min(5, list.length) : 0;
  const closest = showGroups ? list.slice(0, closestCount) : [];
  const other = showGroups ? list.slice(closestCount) : list;

  function itemMarkup(loc) {
    const isActive = loc.id === activeId;
    const distStr = formatDistance(loc.distance);
    const currentBadge = isActive ? '<span class="location-sheet-item-current-badge">Current</span>' : '';
    const itemClass = 'location-sheet-item' + (isActive ? ' is-active' : '') + (isDemoMode ? ' is-demo-disabled' : '');
    return `
      <button type="button" class="${itemClass}" data-location-id="${loc.id}" role="option">
        <div class="location-sheet-item-name-row">
          <span class="location-sheet-item-name">${loc.name}</span>
          ${currentBadge}
        </div>
        <span class="location-sheet-item-meta">${loc.city}, ${loc.state}</span>
        ${distStr ? `<span class="location-sheet-item-distance">${distStr}</span>` : ''}
      </button>`;
  }

  let html = '';
  if (showGroups && closest.length > 0) {
    html += '<p class="location-sheet-group-title">Closest to you</p>';
    closest.forEach((loc) => { html += itemMarkup(loc); });
  }
  if (showGroups && other.length > 0) {
    html += '<p class="location-sheet-group-title">Other locations</p>';
    other.forEach((loc) => { html += itemMarkup(loc); });
  }
  if (!showGroups) {
    list.forEach((loc) => { html += itemMarkup(loc); });
  }
  listEl.innerHTML = html;

  listEl.querySelectorAll('.location-sheet-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isDemoMode) {
        softBlockDemoAction(btn, 'Switching locations is disabled in demo');
        return;
      }
      const id = btn.getAttribute('data-location-id');
      if (id) selectLocation(id);
    });
  });
}

function selectLocation(id) {
  if (isDemoMode) return;
  const loc = LOCATIONS.find((l) => l.id === id);
  if (!loc) return;
  locationState.activeId = id;
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, id);
  } catch (e) {}
  updateLocationUI();
  closeLocationSheet();
  renderHomeCheckins();
}

function initLocationSwitcher() {
  try {
    const saved = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (saved && LOCATIONS.some((l) => l.id === saved)) {
      locationState.activeId = saved;
    }
  } catch (e) {}
  updateLocationUI();

  const trigger = $('location-switcher');
  const overlay = $('location-modal-overlay');
  const closeBtn = $('location-modal-close');
  const searchEl = $('location-modal-search');

  if (trigger) {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openLocationSheet();
    });
  }
  ['btnNewEditAddress', 'edit-location-card'].forEach((id) => {
    const btn = $(id);
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openLocationSheet();
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', closeLocationSheet);
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLocationSheet();
    });
  }
  if (searchEl) {
    searchEl.addEventListener('input', () => renderLocationList(searchEl.value));
    searchEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLocationSheet();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
      closeLocationSheet();
    }
  });
}

function openTagSheet() {
  const overlay = $('tag-sheet-overlay');
  const sheet = $('tag-sheet');
  if (overlay) overlay.classList.add('is-open');
  if (sheet) sheet.classList.add('is-open');
  renderTagSheetList();
}

function closeTagSheet() {
  const overlay = $('tag-sheet-overlay');
  const sheet = $('tag-sheet');
  if (overlay) overlay.classList.remove('is-open');
  if (sheet) sheet.classList.remove('is-open');
}

function renderTagSheetList() {
  const listEl = $('tag-sheet-list');
  if (!listEl) return;
  listEl.innerHTML = EDIT_TAGS.map((tag) => {
    const selected = state.selectedTags.includes(tag.id);
    const itemClass = 'location-sheet-item' + (selected ? ' is-active' : '');
    return `<button type="button" class="${itemClass}" data-tag-id="${tag.id}" role="option">
        <div class="location-sheet-item-name-row">
          <span class="location-sheet-item-name">${escapeHtml(tag.label)}</span>
        </div>
      </button>`;
  }).join('');
  listEl.querySelectorAll('.location-sheet-item').forEach((btn) => {
    btn.addEventListener('click', () => toggleTag(btn.dataset.tagId));
  });
}

function renderTagPills() {
  const wrap = $('edit-tag-pills');
  if (!wrap) return;
  wrap.innerHTML = state.selectedTags.map((id) => {
    const tag = EDIT_TAGS.find((t) => t.id === id);
    if (!tag) return '';
    return `<span class="tag-pill" data-tag-id="${tag.id}">${escapeHtml(tag.label)}<button type="button" class="tag-pill-remove" aria-label="Remove tag">×</button></span>`;
  }).join('');
  wrap.querySelectorAll('.tag-pill-remove').forEach((btn) => {
    const pill = btn.closest('.tag-pill');
    if (pill) btn.addEventListener('click', () => toggleTag(pill.dataset.tagId));
  });
}

function toggleTag(tagId) {
  const idx = state.selectedTags.indexOf(tagId);
  if (idx === -1) state.selectedTags.push(tagId);
  else state.selectedTags.splice(idx, 1);
  renderTagPills();
  renderTagSheetList();
}

function initTagSelector() {
  const trigger = $('tag-selector-trigger');
  const overlay = $('tag-sheet-overlay');
  const closeBtn = $('tag-sheet-close');
  if (trigger) trigger.addEventListener('click', (e) => { e.preventDefault(); openTagSheet(); });
  if (closeBtn) closeBtn.addEventListener('click', closeTagSheet);
  if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) closeTagSheet(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const o = $('tag-sheet-overlay');
      if (o && o.classList.contains('is-open')) closeTagSheet();
    }
  });
  renderTagPills();
}

/**
 * Show the "nearer location" prompt. Prototype: static, no geolocation, shows every time.
 * Demo: not used (prompt is prototype-only).
 */
function showSmartLocationPrompt(closerLocation) {
  if (!isPrototype || isDemoMode) return;
  if (!closerLocation) return;
  const overlay = $('location-prompt-overlay');
  const nameEl = $('location-prompt-name');
  const keepBtn = $('location-prompt-keep');
  const switchBtn = $('location-prompt-switch');
  if (!overlay || !nameEl) return;
  nameEl.textContent = closerLocation.name;
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  const closePrompt = () => {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  };
  if (keepBtn) keepBtn.addEventListener('click', closePrompt, { once: true });
  if (switchBtn) switchBtn.addEventListener('click', () => {
    selectLocation(closerLocation.id);
    closePrompt();
  }, { once: true });
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closePrompt(); }, { once: true });
}

/**
 * Prototype only: show the "nearer location" prompt every time with generic/static info.
 * No geolocation — browser never asks for location. Suggests a different location than
 * current; if user clicks Switch, we switch to that location. For developer reference
 * when building the real app (dynamic geolocation + closest location).
 */
function initLocationSmartPrompt() {
  if (!isPrototype || isDemoMode) return;
  // Public onboarding hub: open on a clean Check-Ins home (no auto location modal).
  // Location switcher + prompt still work when the user initiates them.
  if (window.JCP_IS_ONBOARDING_HUB === true) return;
  const active = getActiveLocation();
  const suggested = active.id === LOCATIONS[0].id ? LOCATIONS[1] : LOCATIONS[0];
  setTimeout(() => showSmartLocationPrompt(suggested), 800);
}

/* ---------------------------
   Utilities
---------------------------- */
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function pulse(id) {
  const el = $(id);
  if (!el) return;
  el.classList.add('pulsing');
  setTimeout(() => el.classList.remove('pulsing'), 900);
}

async function pulseSequence(ids, delay = 350) {
  for (const id of ids) {
    pulse(id);
    await wait(delay);
  }
}

/* =========================================================
   Layout Systems
   - Tour docking
   - Focal points
   - Mobile mode
========================================================= */

function applyFocalPoint() {
  const zones = {
    phone: $('focus-phone'),
    website: $('focus-website'),
    social: $('focus-social')
  };

  if (isGuidedDemoRun()) {
    document.querySelectorAll('.is-dimmed, .is-focused').forEach((el) => {
      el.classList.remove('is-dimmed', 'is-focused');
    });
    document.body.classList.remove('show-website', 'show-social');

    if (state.guideDisabled || state.isFinalStep) {
      hideMobileSpotlight();
      return;
    }

    positionMobileSpotlight();
    return;
  }

  if (state.guideDisabled || state.isFinalStep) {
    document.body.classList.remove('show-website', 'show-social');
    document.querySelectorAll('.is-dimmed, .is-focused').forEach((el) => {
      el.classList.remove('is-dimmed', 'is-focused');
    });
    return;
  }

  Object.values(zones).forEach((el) => {
    if (!el) return;
    el.classList.add('is-dimmed');
    el.classList.remove('is-focused');
  });

  const focus = (el) => {
    if (!el) return;
    el.classList.remove('is-dimmed');
    el.classList.add('is-focused');
  };

  switch (tour.stepKey) {
    case 'step1':
    case 'step2':
    case 'step3':
    case 'step4':
      focus(zones.phone);
      break;
    case 'step5':
      focus(zones.social);
      break;
    default:
      focus(zones.website);
  }

  document.body.classList.toggle('show-website', ['step4', 'step6'].includes(tour.stepKey));
  document.body.classList.toggle('show-social', tour.stepKey === 'step5');
}

function applyMobileMode() {
  const isMobile = isMobileViewport();
  document.body.classList.toggle('is-mobile-mode', isMobile);

  const usePhoneShell = isPrototype || (isDemoMode && isMobile);
  document.body.classList.toggle('jcp-phone-shell', usePhoneShell);
  document.documentElement.classList.toggle('jcp-demo-run-mobile', isDemoMode && isMobile);
  document.body.classList.toggle('jcp-guided-demo', isGuidedDemoRun());
  document.body.classList.toggle('jcp-desktop-guided', isGuidedDemoRun() && !isMobileViewport());
  document.body.classList.toggle('demo-run-only', isDemoMode);

  const stepper = $('mobile-stepper');
  if (stepper) {
    if (isGuidedDemoRun()) {
      stepper.style.display = 'flex';
    } else {
      stepper.style.display = 'none';
    }
  }

  updateGuidedCoachBackdrop();
  syncMobileGuideChrome();
}

function updateGuidedCoachBackdrop() {
  const backdrop = $('guidedCoachBackdrop');
  if (!backdrop) return;
  const show = isGuidedDemoRun() && !mobileGuideCollapsed && !state.isFinalStep;
  backdrop.hidden = !show;
}

let mobileGuideCollapsed = false;

function hideMobileSpotlight() {
  const ring = $('mobileSpotlight');
  if (ring) ring.style.display = 'none';
}

function isCreateSheetOpen() {
  return Boolean($('create-sheet-overlay')?.classList.contains('is-open'));
}

/** Step 2: highlight + until the sheet opens, then New Check-in (never Cancel). */
function syncStep2GuidedAnchor() {
  const checkinVisible = isCreateSheetOpen() && $('create-action-checkin');
  tour.anchors.step2 = checkinVisible ? '#create-action-checkin' : '#fabNewCheckin';
}

function positionMobileSpotlight() {
  const ring = $('mobileSpotlight');
  if (!ring || !isGuidedDemoRun() || mobileGuideCollapsed || tour.isHidden || state.guideDisabled || state.isFinalStep) {
    hideMobileSpotlight();
    return;
  }

  // Loading / camera overlays are not interactive tour targets.
  if (
    document.body.classList.contains('jcp-processing-open') ||
    document.body.classList.contains('jcp-camera-open')
  ) {
    hideMobileSpotlight();
    return;
  }

  if (tour.stepKey === 'step2') {
    syncStep2GuidedAnchor();
  }

  const selector = tour.anchors[tour.stepKey];
  const target = selector ? document.querySelector(selector) : null;
  if (!target || target.offsetParent === null) {
    hideMobileSpotlight();
    return;
  }

  // If the focal control is clipped (common after Publish → Request Review), scroll first.
  const visibleBottom = getGuidedVisibleBottom(
    getDemoAppScrollParents()[0] || document.documentElement
  );
  const pre = target.getBoundingClientRect();
  if (pre.bottom > visibleBottom - 8 || pre.height < 24) {
    scrollGuidedControlIntoView(target, tour.stepKey === 'step5' ? 28 : 12);
  }

  const pad = 10;
  const r = target.getBoundingClientRect();
  // Guard against zero-size / off-screen targets (common while sheets animate).
  if (r.width < 8 || r.height < 8) {
    hideMobileSpotlight();
    return;
  }

  ring.style.display = 'block';
  ring.style.top = `${Math.round(r.top - pad)}px`;
  ring.style.left = `${Math.round(r.left - pad)}px`;
  ring.style.width = `${Math.round(r.width + pad * 2)}px`;
  ring.style.height = `${Math.round(r.height + pad * 2)}px`;
}

function setMobileGuideCollapsed(collapsed) {
  mobileGuideCollapsed = collapsed;
  document.body.classList.toggle('jcp-mobile-guide-collapsed', collapsed);
  const stepper = $('mobile-stepper');
  const pill = $('mobileGuidePill');
  if (stepper) stepper.classList.toggle('is-collapsed', collapsed);
  if (pill) pill.hidden = !collapsed || state.isFinalStep;
  updateGuidedCoachBackdrop();
  if (collapsed && isGuidedDemoRun()) {
    const stepNum = tour.stepKey && /^step(\d)$/.test(tour.stepKey) ? parseInt(tour.stepKey.slice(-1), 10) : null;
    jcpDemoTrack('demo_coach_minimized', stepNum);
  }
  if (collapsed) {
    hideMobileSpotlight();
  } else {
    positionMobileSpotlight();
  }
  updateMobileLayoutMetrics();
}

function toggleMobileGuideCollapse() {
  setMobileGuideCollapsed(!mobileGuideCollapsed);
}

function syncMobileGuideChrome() {
  const shell = $('mobileDemoShell');
  if (!isGuidedDemoRun()) {
    if (shell) shell.hidden = true;
    updateGuidedCoachBackdrop();
    return;
  }

  // Keep exit chrome through step 6 / outcomes; post-demo CSS hides it.
  if (shell) shell.hidden = false;

  const stepKey = tour.stepKey;
  const step = stepKey === 'step6' && !outcomesSlideshow.isOpen
    ? demoGuideContent.step6Dock
    : (stepKey ? demoGuideContent[stepKey] : null);
  // Ready screen removed: step2..step6 display as 1..5 of 5.
  const displayMap = { step2: 1, step3: 2, step4: 3, step5: 4, step6: 5 };
  const stepNum = stepKey && displayMap[stepKey] ? displayMap[stepKey] : null;
  const total = 5;

  if (stepNum) {
    safeText('mobileDemoStep', `Step ${stepNum} of ${total}`);
    safeText('mobileDemoChromeLabel', `Step ${stepNum} of ${total}`);
    const fill = $('mobileStepProgressFill');
    if (fill) fill.style.width = `${(stepNum / total) * 100}%`;
  }

  if (step) {
    safeText('mobileStepTitle', step.title);
    safeText('mobileStepBody', step.body);
    safeText('mobileGuidePillText', step.pill);
  }

  updateMobileStepperLabel();
  updateMobileLayoutMetrics();
  positionMobileSpotlight();
  updateGuidedCoachBackdrop();
  syncDemoStartFreeCtas();
}

function exitGuidedDemoToSurvey() {
  jcpDemoTrack('demo_exited', null, { source: 'guided_exit' }, { keepalive: true });
  try {
    sessionStorage.removeItem(DEMO_INTAKE_COMPLETE_KEY);
  } catch (e) {
    // no-op
  }
  const returnUrl = sessionStorage.getItem('jcp_survey_return_url') || '/demo/?forceSurvey=1';
  window.location.href = returnUrl;
}

function isClickOutsideGuidedCoach(target) {
  if (!(target instanceof Element)) return false;
  const stepper = $('mobile-stepper');
  if (stepper && stepper.contains(target)) return false;
  if ($('mobileGuidePill')?.contains(target)) return false;
  if ($('mobileDemoShell')?.contains(target)) return false;
  if ($('demoOutcomesModal')?.contains(target)) return false;
  if ($('post-demo-panel')?.contains(target)) return false;
  if (document.getElementById('demoPublishOverlay')?.contains(target)) return false;
  if (document.getElementById('review-modal')?.contains(target)) return false;

  // Keep coach open when tapping the highlighted control for this step.
  const selector = tour.anchors[tour.stepKey];
  const spotlightTarget = selector ? document.querySelector(selector) : null;
  if (spotlightTarget && (spotlightTarget === target || spotlightTarget.contains(target))) {
    return false;
  }

  return true;
}

function updateMobileLayoutMetrics() {
  if (!isGuidedDemoRun() || !document.body.classList.contains('is-mobile-mode')) return;
  const stepper = $('mobile-stepper');
  let height = 140;
  if (stepper && !stepper.classList.contains('is-collapsed')) {
    const style = window.getComputedStyle(stepper);
    if (style.display !== 'none' && style.visibility !== 'hidden') {
      height = Math.ceil(stepper.getBoundingClientRect().height);
    }
  } else {
    height = 64;
  }
  document.documentElement.style.setProperty('--jcp-stepper-height', `${height}px`);
}

function getDemoSalesPhoneHref() {
  const raw =
    (window.JCP_ONBOARDING && window.JCP_ONBOARDING.salesPhone) ||
    (window.JCP_CONFIG && window.JCP_CONFIG.salesPhone) ||
    '';
  const digits = String(raw).replace(/[^\d+]/g, '');
  if (digits) return `tel:${digits}`;
  return `${(baseUrl || '').replace(/\/$/, '')}/support/`;
}

function updateMobileStepperLabel() {
  const btn = $('btnMobileNext');
  const hint = $('mobileStepInteractHint');
  if (!btn || !isGuidedDemoRun()) return;

  const label = tour.stepKey ? getNextLabelForStep(tour.stepKey) : 'Next →';
  btn.textContent = label;

  const hideNext = tour.stepKey !== 'step6' || outcomesSlideshow.isOpen;
  btn.style.display = hideNext ? 'none' : '';

  const reopen = $('demoOutcomesReopenCta');
  if (reopen) {
    const showReopen = tour.stepKey === 'step6' && !outcomesSlideshow.isOpen;
    reopen.hidden = !showReopen;
  }

  if (hint) {
    const step = tour.stepKey ? demoGuideContent[tour.stepKey] : null;
    const hintText = (tour.stepKey === 'step4' && tour.step4Hint)
      ? tour.step4Hint
      : (tour.stepKey === 'step5' && tour.step5Hint)
        ? tour.step5Hint
        : (step?.interactHint || '');
    hint.textContent = hintText;
    hint.hidden = !hideNext || !hintText;
  }
}

/* =========================================================
   Floating Tour Tooltip (moves to target, collapsible)
========================================================= */

const tour = {
  isHidden: false,
  isMinimized: false,

  // This is the ONLY thing that should control what the tooltip says
  stepKey: 'step1',
  step4Hint: '',
  step5Hint: '',

    anchors: {
      step1: '#btnStartDemo',
      step2: '#fabNewCheckin',
      step3: '#uploadBtnCamera',
      step4: '#publish-status-badge',
      step5: '#btnRequestReview',
      step6: '#demoOutcomesModal',
    }
};


function showTour() {
  if (isGuidedDemoRun()) {
    syncMobileGuideChrome();
    $('tour-float')?.classList.add('is-hidden');
    $('tour-bubble')?.classList.add('is-hidden');
    return;
  }

  const el = $('tour-float');
  const bubble = $('tour-bubble');
  if (!el || !bubble) return;

  bubble.classList.add('is-expanding');

  el.classList.remove('is-hidden');
  bubble.classList.add('is-hidden');

  setTimeout(() => {
    bubble.classList.remove('is-expanding');
  }, 200);

  tour.isHidden = false;
  tour.isMinimized = false;
}

function minimizeTour() {
  if (isGuidedDemoRun()) {
    toggleMobileGuideCollapse();
    return;
  }
  if (state.isFinalStep) return;

  const el = $('tour-float');
  const bubble = $('tour-bubble');
  if (!el || !bubble) return;

  el.classList.add('is-minimizing');

  setTimeout(() => {
    el.classList.add('is-hidden');
    el.classList.remove('is-minimizing');
    bubble.classList.remove('is-hidden');
  }, 300);

  tour.isMinimized = true;
}

function closeTour() {
  const el = $('tour-float');
  const bubble = $('tour-bubble');

  if (el) el.classList.add('is-hidden');
  if (bubble) bubble.classList.add('is-hidden');

  tour.isHidden = true;
  tour.isMinimized = false;
}

function setTourStep(stepKey) {
  const tourEl = document.getElementById('tour-float');
  state.isFinalStep = stepKey === 'step6';
  const bubble = document.getElementById('tour-bubble');

  if (state.isFinalStep && bubble) {
    bubble.classList.add('is-hidden');
  }
    if (tourEl) {
      tourEl.classList.toggle('final-step', state.isFinalStep);
    }
  tour.stepKey = stepKey;
  resetStep5ReviewTarget();
  if (stepKey !== 'step4') {
    tour.step4Hint = '';
    clearStep4SeoBeatTimers();
  }
  if (stepKey) {
    document.body.dataset.tourStep = stepKey;
  } else {
    delete document.body.dataset.tourStep;
  }
  if (isGuidedDemoRun() && stepKey !== 'step6') {
    setMobileGuideCollapsed(false);
  }
  const stepNum = stepKey && stepKey.match(/^step(\d)$/) ? parseInt(stepKey.slice(-1), 10) : null;
  if (stepNum >= 1 && stepNum <= 6) {
    jcpDemoTrack('demo_step_viewed', stepNum);
  }
  updateTourNextLabel(getNextLabelForStep(stepKey));
  updateMobileStepperLabel();
  syncCreateSheetDemoState();
  if (stepKey === 'step2') {
    syncStep2GuidedAnchor();
  }
  // Disable back buttons during guided steps (prevents breaking the flow) — skip on prototype
  if (!isPrototype) {
    lockBackButtons(['step2','step3','step4','step5'].includes(stepKey));
  }

    // Control Request Review button by tour step — on prototype always enabled
    const requestReviewBtn = document.getElementById('btnRequestReview');
    if (requestReviewBtn) {
      const enabled = isPrototype || stepKey === 'step5';
      requestReviewBtn.disabled = !enabled;
      requestReviewBtn.classList.toggle('is-disabled', !enabled);
    }

    document.querySelectorAll('#edit-screen .is-demo-seo-spotlight').forEach((el) => {
      el.classList.remove('is-demo-seo-spotlight');
    });
    if (stepKey === 'step5' && requestReviewBtn) {
      requestReviewBtn.classList.add('is-demo-seo-spotlight');
    }

    const minimizeBtn = document.getElementById('tour-minimize');
    const nextBtn = document.getElementById('tour-next');

    if (state.isFinalStep) {
      minimizeBtn?.classList.add('is-hidden');
      nextBtn?.classList.add('is-hidden');

      // Final step = close-only tooltip
      document.getElementById('tour-close')?.classList.remove('is-hidden');
    } else {
      minimizeBtn?.classList.remove('is-hidden');
      nextBtn?.classList.remove('is-hidden');
      document.getElementById('tour-close')?.classList.add('is-hidden');
    }

    const fab = document.getElementById('fabNewCheckin');
    const checkins = document.querySelectorAll('.home-checkin-item');

    // Re-enable interactive elements for guided steps
    if (fab) {
      fab.classList.remove('is-disabled');
    }

    checkins.forEach(item => {
      item.classList.remove('is-disabled');
    });

  updateTourFloating();
  applyFocalPoint();
  if (isGuidedDemoRun() && document.body.classList.contains('is-mobile-mode') && stepKey !== 'step6') {
    resetGuidedMobileScroll();
  }
  scrollGuidedStepTarget(stepKey);
}

/** Step 5 spotlight moves Request Review → Send Link once the review options screen is open. */
function resetStep5ReviewTarget() {
  tour.anchors.step5 = '#btnRequestReview';
  tour.step5Hint = '';
}

function getNextLabelForStep(stepKey) {
  if (stepKey === 'step4') return 'Publish →';
  if (stepKey === 'step5') return 'Request Review →';
  if (stepKey === 'step6') return 'Start My Free 14-Day Trial';
  return 'Next →';
}

function updateTourFloating() {
  if (isGuidedDemoRun()) {
    syncMobileGuideChrome();
    return;
  }

  if (tour.isHidden || tour.isMinimized) return;

  const step = demoGuideContent[tour.stepKey];
  if (!step) return;

  if (state.isFinalStep) {
    safeText('tour-pill', '');
    safeText('tour-float-title', 'View your live directory');
    safeText('tour-float-body', 'This is now visible to customers.');
  } else {
    safeText('tour-pill', step.pill);
    safeText('tour-float-title', step.title);
    safeText('tour-float-body', step.body);
  }

  positionTourNear();
  
  // Auto-fade tooltip after 5 seconds for final step
  if (state.isFinalStep) {
    const tourFloat = document.getElementById('tour-float');
    if (tourFloat && !tourFloat.dataset.fadeScheduled) {
      tourFloat.dataset.fadeScheduled = 'true';
      setTimeout(() => {
        if (tourFloat && state.isFinalStep) {
          tourFloat.style.transition = 'opacity 0.5s ease-out';
          tourFloat.style.opacity = '0';
          setTimeout(() => {
            if (tourFloat) {
              tourFloat.classList.add('is-hidden');
              tourFloat.style.opacity = '';
              tourFloat.style.transition = '';
              delete tourFloat.dataset.fadeScheduled;
            }
          }, 500);
        }
      }, 5000);
    }
  }
}

function positionTourNear() {
  if (isGuidedDemoRun()) return;

  const floatEl = $('tour-float');
  const arrow = $('tour-arrow');
  if (!floatEl || !arrow) return;

  const selector = tour.anchors[tour.stepKey];
  const isReviewStep = tour.stepKey === 'step5';
  const isFinalStep = tour.stepKey === 'step6';
  const target = document.querySelector(selector);
  if (!target) return;

  floatEl.classList.remove('is-hidden');

  const r = target.getBoundingClientRect();
  const w = floatEl.offsetWidth;
  const h = floatEl.offsetHeight;
  const pad = 12;

  let top, left, side;

  // STEP 6: center below "View Demo Directory" button
  if (isFinalStep) {
    // BELOW the header button, arrow points UP
    top = r.bottom + 12;
    left = r.left + r.width / 2 - w / 2;
    // Ensure it doesn't go off-screen to the left
    if (left < pad) {
      left = pad;
    }
    // Ensure it doesn't go off-screen to the right
    if (left + w > window.innerWidth - pad) {
      left = window.innerWidth - w - pad;
    }
    side = 'top';
  } else if (isReviewStep) {
    top = r.bottom + 14;
    left = r.left + r.width / 2 - w / 2;
    side = 'top';
  } else {
    top = r.top + r.height / 2 - h / 2;
    left = r.right + 14;
    side = 'right';
  }

  if (left + w > window.innerWidth) {
    left = r.left - w - 14;
    side = 'left';
  }

  top = Math.max(pad, Math.min(top, window.innerHeight - h - pad));
  left = Math.max(pad, Math.min(left, window.innerWidth - w - pad));

  floatEl.style.top = `${Math.round(top)}px`;
  floatEl.style.left = `${Math.round(left)}px`;

  if (side === 'bottom') {
    arrow.style.bottom = `-7px`;
    arrow.style.top = 'auto';
    arrow.style.left = `${Math.round(w / 2 - 7)}px`;
    arrow.style.right = 'auto';
  } else if (side === 'top') {
    arrow.style.top = `-7px`;
    arrow.style.bottom = 'auto';
    arrow.style.left = `${Math.round(w / 2 - 7)}px`;
    arrow.style.right = 'auto';
  } else {
    arrow.style.top = `${Math.round(r.top + r.height / 2 - top)}px`;
    arrow.style.left = side === 'right' ? `-7px` : 'auto';
    arrow.style.right = side === 'left' ? `-7px` : 'auto';
    arrow.style.bottom = 'auto';
  }
}

function syncAttentionAnimations() {
  const startBtn = $('btnStartDemo');
  const fab = $('fabNewCheckin');
  const submitBtn = $('submit-btn');

  // Clear all
  startBtn?.classList.remove('wiggle-attention');
  fab?.classList.remove('fab-glow', 'fab-attention');
  submitBtn?.classList.remove('wiggle-attention');

  if (state.currentScreen === 'login-screen') {
    startBtn?.classList.add('wiggle-attention');
  }

  if (state.currentScreen === 'home-screen' && state.savedCheckins.length === 0) {
    fab?.classList.add('fab-attention');
  }

  if (state.currentScreen === 'new-screen') {
    // Only if they have photos
    if (state.photoCount >= 1) submitBtn?.classList.add('wiggle-attention');
  }
}

/* =========================================================
   Screens / Navigation
========================================================= */
function lockBackButtons(lock) {
  if (isPrototype) lock = false; // Prototype: all controls always usable
  const buttons = ['btnBackToHome', 'btnEditBack'];
  buttons.forEach(id => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.toggle('is-disabled', lock);
    btn.disabled = lock;
  });
}

/** On prototype: ensure all buttons, back arrows, and controls are active and usable */
function ensurePrototypeControlsEnabled() {
  if (!isPrototype) return;
  lockBackButtons(false);
  const requestReviewBtn = document.getElementById('btnRequestReview');
  if (requestReviewBtn) {
    requestReviewBtn.disabled = false;
    requestReviewBtn.classList.remove('is-disabled');
  }
  const fab = document.getElementById('fabNewCheckin');
  if (fab) {
    fab.classList.remove('is-disabled');
    fab.disabled = false;
  }
  document.querySelectorAll('.home-checkin-item').forEach((el) => {
    el.classList.remove('is-disabled');
  });
  document.querySelectorAll('.back-btn').forEach((btn) => {
    btn.classList.remove('is-disabled');
    btn.disabled = false;
  });
  applyPrototypeAppLabels();
}

/** Match live app copy on /prototype (guided demo keeps its own marketing strings). */
function applyPrototypeAppLabels() {
  if (!isPrototype) return;

  if (isOnboardingHub()) {
    demoUser.firstName = DEFAULT_DEMO_IDENTITY.firstName;
    demoUser.lastName = DEFAULT_DEMO_IDENTITY.lastName;
    demoUser.businessName = DEFAULT_DEMO_IDENTITY.businessName;
    demoUser.niche = DEFAULT_DEMO_IDENTITY.niche;
    demoUser.email = DEFAULT_DEMO_IDENTITY.email;
  } else if (isPlaceholderDemoBusiness(demoUser.businessName)) {
    demoUser.businessName = DEFAULT_DEMO_IDENTITY.businessName;
  }
  updateLocationUI();
  updateProfilePersonalization();

  const note = document.getElementById('uploadIntegrationsNote');
  if (note) note.hidden = true;

  // Keep Send Review Request visible on /onboarding and prototype (+ sheet).
  // Guided demo still soft-limits it at step2 via syncCreateSheetDemoState().
  const createReview = document.getElementById('create-action-review');
  if (createReview) createReview.hidden = false;

  const step4 = document.getElementById('step4');
  if (step4) step4.hidden = true;

  const processingSub = document.getElementById('processingSub');
  if (processingSub) {
    processingSub.textContent = '';
    processingSub.hidden = true;
  }

}

/** Guided demo keeps longer marketing processing copy. */
function applyDemoProcessingLabels() {
  if (isPrototype) return;
  const labels = [
    ['step1', 'Scanning the job photos…'],
    ['step2', 'Adding location context…'],
    ['step3', 'Creating job content…'],
    ['step4', 'Preparing Google & website…'],
  ];
  labels.forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.processingLabel = text;
    const span = el.querySelector('span');
    if (span) span.textContent = text;
  });
  setProcessingTitle('Building your job check-in…');
  setProcessingSub('JobCapturePro is turning one job photo into usable marketing proof.');
}

function setScreen(screenId) {
  document.querySelectorAll('.app-screen').forEach(s => s.classList.remove('active'));
  const target = $(screenId);
  if (target) target.classList.add('active');

  state.currentScreen = screenId;

  if (isPrototype && typeof window.CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jcp-prototype-screen-change', { detail: { screenId } }));
  }

// Tour is step-driven, not screen-driven
updateTourFloating();


if (['login-screen','home-screen','new-screen','edit-screen','profile-screen','color-mode-screen','notifications-screen','edit-profile-screen','change-password-screen','review-request-options-screen'].includes(screenId)) {
  applyFocalPoint();
}

if (screenId === 'edit-screen' && !state.hasPublished) {
  updateTourNextLabel('Publish →');
} else if (screenId === 'edit-screen' && state.hasPublished) {
  updateTourNextLabel('Request Review →');
} else {
  updateTourNextLabel('Next →');
}

  // Attention
  syncAttentionAnimations();

  if (isGuidedDemoRun() && document.body.classList.contains('is-mobile-mode')) {
    resetGuidedMobileScroll();
    updateMobileLayoutMetrics();
  }
}

/* =========================================================
   Website Preview (Right Panel)
========================================================= */

function initializeWebsite() {
  const container = $('website-checkins');
  if (!container) return;

  container.innerHTML = `
    <div class="empty-state" id="website-empty">
      <h3>Your published check-ins appear here</h3>
      <p>
        Publish a check-in to automatically add a job card here (photos, location, proof of work).
      </p>
    </div>
  `;

  applyPersonalization();
}

const header = document.querySelector('.website-header h1');
if (header) {
  header.textContent = `Recent Work from ${demoUser.businessName}`;
}

function createCheckinCard(checkin, isNew = false) {
  return `
    <div class="checkin-card ${isNew ? 'new' : ''}">
      <div class="checkin-image">
        <img src="${checkin.image}" alt="${checkin.title}" width="400" height="300" loading="lazy">
      </div>
      <div class="checkin-content">
        <div class="checkin-title">${checkin.title}</div>
        <div class="checkin-meta">
          <img src="${assetBase}/shared/assets/icons/lucide/map-pin.svg" class="lucide-icon lucide-icon-sm" alt="">
          <span>Near ${checkin.location}</span>
        </div>
        <div class="checkin-meta">
          <img src="${assetBase}/shared/assets/icons/lucide/calendar.svg" class="lucide-icon lucide-icon-sm" alt="">
          <span>${checkin.date}</span>
        </div>
      </div>
    </div>
  `;
}

function loadSampleCheckins() {
  if (state.savedCheckins.length > 0) return;

  const samples = Array.from({ length: 6 }).map((_, i) => ({
    title: 'Service Job Completed',
    address: `${100 + i} Main St`,
    location: getCanonicalCityState(),
    summary: 'Completed professional service work.',
    customer: 'Customer',
    time: `${i + 1}d ago`,
    image: demoPhotos[i % demoPhotos.length]
  }));

  samples.forEach(job => state.savedCheckins.push(job));
  persistCheckins();

  // Phone
  renderHomeCheckins();

  // Website
  const websiteContainer = document.getElementById('website-checkins');
  document.getElementById('website-empty')?.remove();

  samples.forEach(job => {
    websiteContainer.insertAdjacentHTML(
      'beforeend',
      createCheckinCard({
        title: job.title,
        location: job.location,
        date: 'Recent',
        image: job.image
      })
    );
  });

  // Metrics
  state.metrics.checkins += samples.length;
  state.metrics.posts += samples.length * 3;

  safeText('metric-checkins', state.metrics.checkins);
  safeText('metric-posts', state.metrics.posts);
}



/* =========================================================
   Home Screen (Phone)
========================================================= */

function getHomeSearchQuery() {
  const input = $('home-search-input');
  return ((input && input.value) || '').trim().toLowerCase();
}

function checkinMatchesSearch(checkin, query) {
  if (!query) return true;
  const hay = [
    checkin.address,
    checkin.location,
    checkin.summary,
    checkin.title,
    checkin.customer,
  ].filter(Boolean).join(' ').toLowerCase();
  return hay.includes(query);
}

function setHomeEmptyState({ title, body, mode, showHint }) {
  const emptyState = document.querySelector('#home-screen .empty-state');
  if (!emptyState) return;
  const h3 = emptyState.querySelector('h3');
  const p = emptyState.querySelector('p');
  const hint = emptyState.querySelector('.empty-hint');
  const icon = emptyState.querySelector('.empty-state__icon img');
  if (h3) h3.textContent = title;
  if (p) p.textContent = body;
  if (hint) hint.hidden = !showHint;
  emptyState.dataset.emptyMode = mode || 'default';
  if (icon) {
    const base = assetBase || '../..';
    const iconName = mode === 'search' ? 'search' : (mode === 'archive' ? 'archive' : 'clipboard-list');
    icon.src = `${base}/shared/assets/icons/lucide/${iconName}.svg`;
  }
  emptyState.style.display = 'block';
}

function getCheckinAuthorName(checkin) {
  const explicit = checkin && typeof checkin.author === 'string' ? checkin.author.trim() : '';
  if (explicit) return explicit;
  const full = [demoUser.firstName, demoUser.lastName].map((p) => String(p || '').trim()).filter(Boolean).join(' ');
  return full || [DEFAULT_DEMO_IDENTITY.firstName, DEFAULT_DEMO_IDENTITY.lastName].join(' ');
}

function formatRelativeTime(ts) {
  const t = typeof ts === 'number' ? ts : Date.parse(ts);
  if (!Number.isFinite(t)) return '';
  const mins = Math.max(0, Math.floor((Date.now() - t) / 60000));
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

function getCheckinRelativeTime(checkin) {
  const fromStamp = checkin && (checkin.createdAt || checkin.timestamp) ? formatRelativeTime(checkin.createdAt || checkin.timestamp) : '';
  return fromStamp || (checkin && checkin.time) || 'Just now';
}

function renderCheckinCard(checkin, index, fromArchived) {
  const item = document.createElement('div');
  item.className = 'home-checkin-item';
  item.innerHTML = `
    <div class="home-checkin-body">
      <div class="home-checkin-left">
        <h3>${checkin.address || getCanonicalStreet()}</h3>
        <div class="home-checkin-location">${checkin.location || ''}</div>
        <div class="home-checkin-desc">${excerptText(checkin.summary || 'Replaced water heater.', 10)}</div>
      </div>
      <div class="home-checkin-thumb"><img src="${checkin.image}" alt="Job photo"></div>
    </div>
    <div class="home-checkin-meta">
      <span class="home-checkin-user">${escapeHtml(getCheckinAuthorName(checkin))}</span>
      <span class="home-checkin-time">${escapeHtml(getCheckinRelativeTime(checkin))}</span>
    </div>
  `;
  item.onclick = () => {
    if (isDemoMode) { showDemoRestrictionTooltip(item, 'Check-in editing is disabled in the demo'); return; }
    openCheckinForEdit(index, fromArchived);
  };
  return item;
}

function getPendingUploadsKey() {
  return isDemoMode ? 'jcpPendingUploadsDemo' : 'jcpPendingUploads';
}
let pendingUploads = [];

function lucideIconSrc(name) {
  const base = assetBase || '../..';
  return `${base}/shared/assets/icons/lucide/${name}.svg`;
}

function loadPendingUploads() {
  try {
    const raw = localStorage.getItem(getPendingUploadsKey());
    const parsed = raw ? JSON.parse(raw) : [];
    pendingUploads = Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    pendingUploads = [];
  }
  return pendingUploads;
}

function savePendingUploads() {
  try {
    localStorage.setItem(getPendingUploadsKey(), JSON.stringify(pendingUploads));
  } catch (e) { /* ignore */ }
}

function makePendingUploadFixture() {
  const sample = (typeof getCanonicalSampleJob === 'function') ? getCanonicalSampleJob() : null;
  return {
    id: `pending-${Date.now()}`,
    title: (sample && sample.street) || '1242 Mason Rd',
    subtitle: (sample && sample.cityState) || 'Austin, TX',
    meta: '1 photo · Just now',
    thumb: (sample && sample.photo) || '',
  };
}

function ensureOfflinePendingFixture() {
  if (isDemoMode) return;
  loadPendingUploads();
  if (pendingUploads.length) return;
  pendingUploads.push(makePendingUploadFixture());
  savePendingUploads();
}

function clearPendingUploadsIfOnline() {
  if (isDemoMode) return;
  if (getOfflineMode()) return;
  loadPendingUploads();
  if (!pendingUploads.length) return;
  pendingUploads = [];
  savePendingUploads();
}

function getPendingUploadCount() {
  loadPendingUploads();
  return pendingUploads.length;
}

function syncPendingUploadsBanner() {
  const banner = $('pending-uploads-banner');
  if (!banner) return;
  const count = getPendingUploadCount();
  banner.hidden = count < 1;
  const title = $('pending-uploads-banner-title');
  const badge = $('pending-uploads-banner-count');
  if (title) {
    title.textContent = count === 1
      ? '1 check-in waiting to upload'
      : `${count} check-ins waiting to upload`;
  }
  if (badge) badge.textContent = String(count);
  if (!banner.dataset.bound) {
    banner.dataset.bound = '1';
    banner.addEventListener('click', (e) => {
      e.preventDefault();
      openPendingUploadsSheet();
    });
  }
}

function updatePendingUploadsBanner() {
  syncPendingUploadsBanner();
}

function renderPendingUploadsList() {
  const list = $('pending-uploads-list');
  if (!list) return;
  loadPendingUploads();
  list.innerHTML = '';
  if (!pendingUploads.length) {
    const empty = document.createElement('p');
    empty.className = 'pending-uploads-empty';
    empty.textContent = 'Nothing waiting to upload.';
    list.appendChild(empty);
    return;
  }
  pendingUploads.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'pending-upload-item';
    row.setAttribute('role', 'listitem');

    const thumb = document.createElement('div');
    thumb.className = 'pending-upload-item__thumb';
    if (item.thumb) {
      const img = document.createElement('img');
      img.src = item.thumb;
      img.alt = '';
      thumb.appendChild(img);
    } else {
      const icon = document.createElement('img');
      icon.src = lucideIconSrc('image');
      icon.className = 'lucide-icon';
      icon.alt = '';
      thumb.appendChild(icon);
    }

    const copy = document.createElement('div');
    copy.className = 'pending-upload-item__copy';
    const title = document.createElement('strong');
    title.textContent = item.title || 'Pending check-in';
    const meta = document.createElement('span');
    meta.textContent = item.meta || '1 photo · Just now';
    if (item.subtitle) {
      const sub = document.createElement('span');
      sub.textContent = item.subtitle;
      copy.append(title, sub, meta);
    } else {
      copy.append(title, meta);
    }

    const pill = document.createElement('span');
    pill.className = 'pending-upload-item__pill';
    pill.textContent = 'Pending';

    const actions = document.createElement('div');
    actions.className = 'pending-upload-item__actions';

    const uploadBtn = document.createElement('button');
    uploadBtn.type = 'button';
    uploadBtn.className = 'pending-upload-item__action pending-upload-item__action--upload';
    uploadBtn.setAttribute('aria-label', 'Upload now');
    uploadBtn.innerHTML = `<img src="${lucideIconSrc('cloud-upload')}" class="lucide-icon lucide-icon-sm" alt="">`;
    uploadBtn.addEventListener('click', () => {
      if (isDemoMode) {
        softBlockDemoAction(uploadBtn, 'Uploading is simulated in the demo');
        return;
      }
      if (getOfflineMode()) {
        showReviewToast('Go back online to upload', uploadBtn);
        return;
      }
      pendingUploads.splice(index, 1);
      savePendingUploads();
      renderPendingUploadsList();
      syncPendingUploadsBanner();
      showReviewToast('Uploaded', uploadBtn);
    });

    const trashBtn = document.createElement('button');
    trashBtn.type = 'button';
    trashBtn.className = 'pending-upload-item__action pending-upload-item__action--trash';
    trashBtn.setAttribute('aria-label', 'Delete pending upload');
    trashBtn.innerHTML = `<img src="${lucideIconSrc('trash-2')}" class="lucide-icon lucide-icon-sm" alt="">`;
    trashBtn.addEventListener('click', () => {
      if (isDemoMode) {
        softBlockDemoAction(trashBtn, 'Deleting pending uploads is disabled in the demo');
        return;
      }
      pendingUploads.splice(index, 1);
      savePendingUploads();
      renderPendingUploadsList();
      syncPendingUploadsBanner();
    });

    actions.append(uploadBtn, trashBtn);
    row.append(thumb, copy, pill, actions);
    list.appendChild(row);
  });
}

function closePendingUploadsSheet() {
  const overlay = $('pending-uploads-sheet-overlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

function openPendingUploadsSheet() {
  loadPendingUploads();
  renderPendingUploadsList();
  const overlay = $('pending-uploads-sheet-overlay');
  if (!overlay) return;
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  if (!overlay.dataset.bound) {
    overlay.dataset.bound = '1';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePendingUploadsSheet();
    });
    const closeBtn = $('pending-uploads-sheet-close');
    if (closeBtn) closeBtn.addEventListener('click', closePendingUploadsSheet);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closePendingUploadsSheet();
    });
  }
}

window.addEventListener('jcp-offline-mode-change', (e) => {
  const offline = !!(e && e.detail && e.detail.offline);
  if (offline) ensureOfflinePendingFixture();
  else clearPendingUploadsIfOnline();
  syncPendingUploadsBanner();
});

function renderHomeCheckins() {
  updatePendingUploadsBanner();
  const list = $('home-checkin-list');
  const emptyState = document.querySelector('#home-screen .empty-state');
  if (!list) return;

  list.innerHTML = '';
  const query = getHomeSearchQuery();

  // Load and display pending jobs
  let pendingJobs = [];
  try {
    const stored = localStorage.getItem('jcpPendingJobs');
    if (stored) {
      pendingJobs = JSON.parse(stored);
    }
  } catch (e) {
    console.warn('Could not load pending jobs');
  }

  const isArchived = state.homeActiveTab === 'archived';
  const sourceList = isArchived ? state.archivedCheckins : state.savedCheckins;
  const filtered = sourceList
    .map((checkin, index) => ({ checkin, index }))
    .filter(({ checkin }) => checkinMatchesSearch(checkin, query));

  if (isArchived) {
    if (sourceList.length === 0) {
      setHomeEmptyState({
        title: 'No archived check-ins',
        body: 'Jobs you archive will be stored here for easy access later.',
        mode: 'archive',
        showHint: false,
      });
      return;
    }
    if (filtered.length === 0) {
      setHomeEmptyState({
        title: 'No results found',
        body: 'No check-ins match that street or city. Try a different spelling or clear search.',
        mode: 'search',
        showHint: false,
      });
      return;
    }
    if (emptyState) emptyState.style.display = 'none';
    filtered.forEach(({ checkin, index }) => {
      list.appendChild(renderCheckinCard(checkin, index, true));
    });
    return;
  }

  // My Jobs: show pending first, then saved check-ins
  const filteredPending = query
    ? pendingJobs.filter((job) => {
        const hay = [job.address, job.city, job.scopeSummary?.service, job.scopeSummary?.scope]
          .filter(Boolean).join(' ').toLowerCase();
        return hay.includes(query);
      })
    : pendingJobs;

  filteredPending.forEach((job) => {
    const index = pendingJobs.indexOf(job);
    const item = document.createElement('div');
    item.className = 'home-checkin-item pending-job-item';
    item.innerHTML = `
      <div class="home-checkin-body">
        <div class="home-checkin-left">
          <div class="pending-pill">Next job ready</div>
          <h3>${job.address}</h3>
          <div class="home-checkin-location">${job.city}</div>
          <div class="home-checkin-desc">${job.scopeSummary.service} · ${job.scopeSummary.scope}</div>
        </div>
        <div class="home-checkin-thumb"><div class="pending-icon"><i class="fas fa-clipboard-check"></i></div></div>
      </div>
      <div class="home-checkin-meta">
        <span class="home-checkin-user">${job.status}</span>
        <span class="home-checkin-time">Tap to start</span>
      </div>
    `;
    item.onclick = () => startPendingJob(job, index);
    list.appendChild(item);
  });

  if (state.savedCheckins.length === 0 && pendingJobs.length === 0) {
    setHomeEmptyState({
      title: 'Start capturing proof',
      body: isPrototype
        ? 'Take a photo → submit → ready to publish across connected channels.'
        : 'Take a few photos, submit, and turn finished work into public-facing proof.',
      mode: 'default',
      showHint: true,
    });
    return;
  }

  if (filtered.length === 0 && filteredPending.length === 0) {
    setHomeEmptyState({
      title: 'No results found',
      body: 'No check-ins match that street or city. Try a different spelling or clear search.',
      mode: 'search',
      showHint: false,
    });
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  filtered.forEach(({ checkin, index }) => {
    list.appendChild(renderCheckinCard(checkin, index, false));
  });
}

function startPendingJob(job, jobIndex) {
  // Preload the job context and go directly to edit screen
  setScreen('edit-screen');
  
  // Populate edit screen with pending job data
  const addressEl = document.querySelector('#edit-screen .location-street');
  const cityEl = document.querySelector('#edit-screen .location-city');
  const descEl = $('description-field');
  
  if (addressEl) addressEl.textContent = job.address;
  if (cityEl) cityEl.textContent = job.city;
  if (descEl) {
    descEl.value = `${job.scopeSummary.service} ${job.scopeSummary.scope}. ${job.scopeSummary.notes || 'Prepared from estimate.'}`;
  }
  
  // Remove from pending jobs after starting
  try {
    let pending = JSON.parse(localStorage.getItem('jcpPendingJobs') || '[]');
    pending.splice(jobIndex, 1);
    localStorage.setItem('jcpPendingJobs', JSON.stringify(pending));
  } catch (e) {
    console.warn('Could not update pending jobs');
  }
}

/* =========================================================
   Map (Leaflet) — lazy-loaded only when the map screen is used
========================================================= */

function ensureLeaflet(done) {
  if (typeof L !== 'undefined') {
    if (typeof done === 'function') done();
    return;
  }
  if (!window.__jcpLeafletWaiters) {
    window.__jcpLeafletWaiters = [];
  }
  if (typeof done === 'function') {
    window.__jcpLeafletWaiters.push(done);
  }
  if (window.__jcpLeafletLoading) return;
  window.__jcpLeafletLoading = true;

  const base = (window.JCP_ASSET_BASE || '').replace(/\/$/, '');
  const cssHref = `${base}/demo/leaflet/leaflet.css`;
  const jsSrc = `${base}/demo/leaflet/leaflet.js`;

  if (!document.querySelector('link[data-jcp-leaflet]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssHref;
    link.setAttribute('data-jcp-leaflet', '1');
    document.head.appendChild(link);
  }

  const script = document.createElement('script');
  script.src = jsSrc;
  script.async = true;
  script.onload = () => {
    window.__jcpLeafletLoading = false;
    const waiters = window.__jcpLeafletWaiters || [];
    window.__jcpLeafletWaiters = [];
    waiters.forEach((fn) => {
      try { fn(); } catch (e) { /* ignore */ }
    });
  };
  script.onerror = () => {
    window.__jcpLeafletLoading = false;
    window.__jcpLeafletWaiters = [];
  };
  document.head.appendChild(script);
}

function initializeMap(done) {
  if (state.map) {
    if (typeof done === 'function') done();
    return;
  }

  const mapEl = $('job-map');
  if (!mapEl) {
    if (typeof done === 'function') done();
    return;
  }

  ensureLeaflet(() => {
    if (state.map || typeof L === 'undefined') {
      if (typeof done === 'function') done();
      return;
    }

    state.map = L.map('job-map').setView([30.2672, -97.7431], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(state.map);

    if (typeof done === 'function') done();
  });
}

function addMapMarker(lat, lng, title) {
  if (!state.map || typeof L === 'undefined') return;

  const marker = L.marker([lat, lng])
    .addTo(state.map)
    .bindPopup(`<strong>${title}</strong>`);

  state.mapMarkers.push(marker);

  const group = new L.featureGroup(state.mapMarkers);
  state.map.fitBounds(group.getBounds().pad(0.3));
}

/* =========================================================
   New Check-in Flow (Phone)
========================================================= */
function goToHome() {
  state.activeCheckinIndex = null;
  state.activeCheckinFromArchived = false;
  setScreen('home-screen');
  renderHomeCheckins();

  applyFocalPoint();
  updateTourFloating();
}

function goToNew() {
  setScreen('new-screen');

  state.photoCount = 0;
  const grid = $('photo-grid');
  if (grid) grid.innerHTML = '';

  const submit = $('submit-btn');
  if (submit) {
    submit.disabled = true;
    submit.onclick = null;
  }
  syncStep3GuidedAnchor();
  if (tour.stepKey === 'step2') {
    setTourStep('step3');
    applyFocalPoint();
    updateTourFloating();
  }
  syncAttentionAnimations();
}

function openCreateActionSheet() {
  const overlay = $('create-sheet-overlay');
  const sheet = $('create-sheet');
  if (!overlay || !sheet) {
    goToNew();
    return;
  }

  $('fabNewCheckin')?.classList.remove('fab-attention', 'fab-glow');
  document.querySelectorAll('.fab').forEach((el) => el.classList.add('is-sheet-open'));

  syncCreateSheetDemoState();
  overlay.classList.add('is-open');
  sheet.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');

  if (tour.stepKey === 'step2') {
    syncStep2GuidedAnchor();
    const refreshSpotlight = () => {
      syncStep2GuidedAnchor();
      positionMobileSpotlight();
      applyFocalPoint();
    };
    requestAnimationFrame(refreshSpotlight);
    setTimeout(refreshSpotlight, 80);
    setTimeout(refreshSpotlight, 220);
  }
}

function syncCreateSheetDemoState() {
  const reviewBtn = $('create-action-review');
  const demoNote = $('createReviewDemoNote');
  if (!reviewBtn) return;

  const disabled = isGuidedDemoRun() && tour.stepKey === 'step2';
  reviewBtn.classList.toggle('is-demo-disabled', disabled);
  reviewBtn.setAttribute('aria-disabled', disabled ? 'true' : 'false');
  if (demoNote) demoNote.hidden = !disabled;
}

function closeCreateActionSheet() {
  const overlay = $('create-sheet-overlay');
  const sheet = $('create-sheet');
  if (!overlay || !sheet) return;

  overlay.classList.remove('is-open');
  sheet.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  document.querySelectorAll('.fab').forEach((el) => el.classList.remove('is-sheet-open'));

  if (tour.stepKey === 'step2') {
    syncStep2GuidedAnchor();
    requestAnimationFrame(() => {
      positionMobileSpotlight();
      applyFocalPoint();
    });
  }
}

function handleCreateAction(action) {
  if (action === 'review' && isGuidedDemoRun() && tour.stepKey === 'step2') {
    showDemoRestrictionTooltip($('create-action-review'), 'Review requests unlock after you publish a job — that comes later in this demo');
    return;
  }
  closeCreateActionSheet();
  if (action === 'review') {
    goToReviewRequestOptions('home-screen');
    return;
  }
  goToNew();
}

function initCreateActionSheet() {
  const overlay = $('create-sheet-overlay');
  const closeBtn = $('create-sheet-close');
  const cancelBtn = $('create-sheet-cancel');
  const checkinBtn = $('create-action-checkin');
  const reviewBtn = $('create-action-review');
  if (!overlay) return;
  if (overlay.dataset.bound === '1') return;

  overlay.dataset.bound = '1';
  closeBtn?.addEventListener('click', closeCreateActionSheet);
  cancelBtn?.addEventListener('click', closeCreateActionSheet);
  checkinBtn?.addEventListener('click', () => handleCreateAction('checkin'));
  reviewBtn?.addEventListener('click', () => handleCreateAction('review'));

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeCreateActionSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (overlay.classList.contains('is-open')) closeCreateActionSheet();
  });
}

function goToProfile() {
  setScreen('profile-screen');
  updateProfilePersonalization();
  syncProfileToggles();
}

/* ---------------------------
   Profile: Color Mode, Notifications, Offline, Log Out
---------------------------- */
const COLOR_MODE_KEY = 'jcpPrototypeColorMode';
const NOTIF_PUSH_KEY = 'jcpPrototypePushPref';
const NOTIF_EMAIL_KEY = 'jcpPrototypeEmailPref';
const OFFLINE_MODE_KEY = 'offlineMode';

function readStoredColorMode() {
  try {
    const v = localStorage.getItem(COLOR_MODE_KEY);
    if (v === 'system' || v === 'light' || v === 'dark') return v;
  } catch (e) {}
  return 'system';
}

function goToColorMode() {
  setScreen('color-mode-screen');
  applyColorMode(readStoredColorMode());
}

function applyColorMode(mode) {
  if (mode !== 'system' && mode !== 'light' && mode !== 'dark') mode = 'system';
  const root = document.querySelector('.phone-wrapper') || document.getElementById('jcp-app');
  const prefersDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const resolved = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
  if (root) root.dataset.colorMode = resolved;
  try { localStorage.setItem(COLOR_MODE_KEY, mode); } catch (e) {}
  document.querySelectorAll('.color-mode-option').forEach((row) => {
    row.classList.toggle('is-selected', row.dataset.colorMode === mode);
  });
  const valueEl = $('profile-color-mode-value');
  if (valueEl) valueEl.textContent = mode.charAt(0).toUpperCase() + mode.slice(1);
  const heroTitle = $('color-mode-hero-title');
  if (heroTitle) heroTitle.textContent = `${resolved === 'dark' ? 'Dark' : 'Light'} Theme`;
  const heroIcon = $('color-mode-hero-icon');
  if (heroIcon) {
    heroIcon.src = heroIcon.src.replace(/\/(sun|moon)\.svg(\?.*)?$/, `/${resolved === 'dark' ? 'moon' : 'sun'}.svg`);
  }
}

function readBoolPref(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (v === '1') return true;
    if (v === '0') return false;
  } catch (e) {}
  return fallback;
}

function writeBoolPref(key, val) {
  try { localStorage.setItem(key, val ? '1' : '0'); } catch (e) {}
}

function getOfflineMode() {
  if (isDemoMode) return false;
  return readBoolPref(OFFLINE_MODE_KEY, false);
}

function setOfflineMode(on, persist = true) {
  if (persist) writeBoolPref(OFFLINE_MODE_KEY, on);
  window.JCP_OFFLINE_MODE = !!on;
  document.body.classList.toggle('is-offline-mode', !!on);
  if (typeof window.CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jcp-offline-mode-change', { detail: { offline: !!on } }));
  }
}

function syncProfileToggles() {
  const push = readBoolPref(NOTIF_PUSH_KEY, true);
  const email = readBoolPref(NOTIF_EMAIL_KEY, true);
  const set = (id, val) => { const el = $(id); if (el) el.checked = val; };
  set('toggleProfileNotifications', push);
  set('toggleNotifPush', push);
  set('toggleNotifEmail', email);
  set('toggleOfflineMode', getOfflineMode());
}

function renderNotificationsRecent() {
  const list = $('notifications-recent-list');
  if (!list) return;
  const biz = getOrgSwitcherLabel();
  const personalized = !!biz && !isPlaceholderDemoBusiness(biz);
  const items = [
    { title: 'Check-in published', body: 'Your latest check-in is live on your website.', time: '2h ago' },
    { title: 'Review request sent', body: 'A review link was sent to your customer.', time: 'Yesterday' },
    personalized
      ? { title: 'New team member', body: `Jordan Lee joined ${biz}.`, time: '2d ago' }
      : { title: 'New team member', body: 'A teammate joined your business.', time: '2d ago' },
  ];
  list.innerHTML = '';
  items.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'profile-row profile-row--static';
    const dot = document.createElement('span');
    dot.className = 'notif-item__dot';
    const text = document.createElement('span');
    text.className = 'profile-row__text';
    const t = document.createElement('span');
    t.className = 'profile-row__title';
    t.textContent = item.title;
    const b = document.createElement('span');
    b.className = 'profile-row__subtitle';
    b.textContent = item.body;
    text.append(t, b);
    const time = document.createElement('span');
    time.className = 'profile-row__value';
    time.textContent = item.time;
    row.append(dot, text, time);
    list.appendChild(row);
  });
}

function goToNotifications() {
  setScreen('notifications-screen');
  syncProfileToggles();
  renderNotificationsRecent();
}

function openAppInfo(anchor) {
  showReviewToast('JobCapturePro · Prototype', anchor || $('btnProfileAppInfo'));
}

function softBlockDemoAction(el, message) {
  showDemoRestrictionTooltip(el, message || 'This action is disabled in the demo');
}

function prototypeLogOut() {
  if (isDemoMode) {
    softBlockDemoAction($('btnLogOut'), 'Not available in the demo');
    return;
  }
  goToHome();
  showReviewToast('Signed out of prototype session', $('fabNewCheckin'));
}

function wireProfileControls() {
  const bind = (id, fn) => {
    const el = $(id);
    if (!el || el.dataset.bound === '1') return;
    el.dataset.bound = '1';
    el.addEventListener('change', fn);
  };
  bind('toggleProfileNotifications', (e) => {
    writeBoolPref(NOTIF_PUSH_KEY, e.target.checked);
    syncProfileToggles();
  });
  bind('toggleNotifPush', (e) => {
    writeBoolPref(NOTIF_PUSH_KEY, e.target.checked);
    syncProfileToggles();
  });
  bind('toggleNotifEmail', (e) => writeBoolPref(NOTIF_EMAIL_KEY, e.target.checked));
  bind('toggleOfflineMode', (e) => {
    if (isDemoMode) {
      e.target.checked = false;
      softBlockDemoAction(e.target.closest('.profile-toggle') || e.target, 'Offline mode is not available in the demo');
      return;
    }
    setOfflineMode(e.target.checked);
  });
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => { if (readStoredColorMode() === 'system') applyColorMode('system'); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }
  applyColorMode(readStoredColorMode());
  if (isDemoMode) setOfflineMode(false, false); // demo: apply state without clobbering the saved pref
  else setOfflineMode(getOfflineMode());
  syncProfileToggles();
}

function goToEditProfile() {
  setScreen('edit-profile-screen');
  const input = $('edit-profile-name');
  if (input) input.value = demoUser.firstName || '';
}

function goToChangePassword() {
  setScreen('change-password-screen');
  const newInput = $('change-password-new');
  const confirmInput = $('change-password-confirm');
  if (newInput) newInput.value = '';
  if (confirmInput) confirmInput.value = '';
}

function confirmChangePassword() {
  goToProfile();
}

function saveEditProfile() {
  const input = $('edit-profile-name');
  if (input && input.value.trim()) {
    clearPlaceholderIdentityForCustomFirstName(demoUser, input.value.trim());
    // Onboarding hub keeps edits in memory only — never write demoUser to storage
    // (would leak into /demo personalization on the same origin).
    if (!isOnboardingHub()) {
      try {
        const stored = localStorage.getItem('demoUser');
        const parsedRaw = stored ? JSON.parse(stored) : {};
        const parsed = parsedRaw && typeof parsedRaw === 'object' && !Array.isArray(parsedRaw)
          ? parsedRaw
          : {};
        clearPlaceholderIdentityForCustomFirstName(parsed, demoUser.firstName);
        localStorage.setItem('demoUser', JSON.stringify(parsed));
      } catch (e) {}
    }
    updateProfilePersonalization();
    try { renderHomeCheckins(); } catch (e) {}
    const greeting = document.querySelector('.greeting');
    if (greeting) {
      greeting.innerHTML = formatDemoGreetingHtml();
    }
  }
  goToProfile();
}

let demoCameraBusy = false;

const PROCESSING_TITLE_CYCLE = isPrototype
  ? ['Creating your check-in…']
  : [
      'Building your job check-in…',
      'Scanning the job photos…',
      'Adding location context…',
      'Creating job content…',
      'Preparing Google & website…',
    ];

const PROCESSING_STEP_IDS = isPrototype
  ? ['step1', 'step2', 'step3']
  : ['step1', 'step2', 'step3', 'step4'];
let processingTitleTimer = null;

function startProcessingTitleCycle() {
  stopProcessingTitleCycle();
  let i = 0;
  setProcessingTitle(PROCESSING_TITLE_CYCLE[0]);
  processingTitleTimer = window.setInterval(() => {
    i = (i + 1) % PROCESSING_TITLE_CYCLE.length;
    setProcessingTitle(PROCESSING_TITLE_CYCLE[i]);
  }, 520);
}

function stopProcessingTitleCycle() {
  if (processingTitleTimer) {
    window.clearInterval(processingTitleTimer);
    processingTitleTimer = null;
  }
}

function addPhotos(photoSrc) {
  if (state.photoCount >= 3) return;

  const grid = $('photo-grid');
  if (!grid) return;

  const idx = state.photoCount;
  const src = photoSrc || demoPhotos[idx % demoPhotos.length];

  const photoDiv = document.createElement('div');
  photoDiv.className = 'photo-item';
  photoDiv.innerHTML = `
    <img src="${src}" alt="Job photo" width="120" height="90">
    <button class="photo-remove" type="button" aria-label="Remove photo">×</button>
  `;

  photoDiv.querySelector('.photo-remove')?.addEventListener('click', () => {
    photoDiv.remove();
    state.photoCount = Math.max(0, state.photoCount - 1);
    updateSubmitButtonState();
    syncStep3GuidedAnchor();
    syncAttentionAnimations();
  });

  grid.appendChild(photoDiv);
  state.photoCount++;

  if (state.photoCount === 1) {
    jcpDemoPushDataLayerAlias('demo_photo_captured', 3, { source: 'add_photos' });
  }

  updateSubmitButtonState();
  syncStep3GuidedAnchor();
  syncAttentionAnimations();
}

function closeDemoCamera() {
  const overlay = $('demoCameraOverlay');
  if (overlay) {
    overlay.hidden = true;
    overlay.setAttribute('aria-hidden', 'true');
  }
  document.body.classList.remove('jcp-camera-open');
  demoCameraBusy = false;
  if (tour.stepKey === 'step3' && !document.body.classList.contains('jcp-processing-open')) {
    syncStep3GuidedAnchor();
    positionMobileSpotlight();
  }
}

async function openDemoCamera() {
  if (state.photoCount >= 3) return;
  const overlay = $('demoCameraOverlay');
  const video = $('demoCameraVideo');
  const fallback = $('demoCameraFallback');
  if (!overlay) {
    addPhotos();
    return;
  }

  if (state.currentScreen !== 'new-screen') {
    setScreen('new-screen');
  }

  refreshDemoAssetsForNiche();

  overlay.hidden = false;
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('jcp-camera-open');
  hideMobileSpotlight();

  // Simulated job camera only — never request webcam permission / getUserMedia.
  if (video) {
    try { video.srcObject = null; } catch (e) {}
    video.pause?.();
    video.removeAttribute('src');
    video.style.display = 'none';
    video.hidden = true;
  }
  if (fallback) {
    fallback.hidden = false;
    fallback.alt = getDemoPhotoPack().jobTitle || 'Job photo';
    fallback.src = demoPhotos[state.photoCount % demoPhotos.length];
  }

  hideMobileSpotlight();
}

function captureDemoCameraFrame() {
  const fallback = $('demoCameraFallback');
  if (fallback && fallback.complete && fallback.naturalWidth > 0) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = fallback.naturalWidth;
      canvas.height = fallback.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(fallback, 0, 0);
        return canvas.toDataURL('image/jpeg', 0.88);
      }
    } catch (e) {
      // Cross-origin Unsplash images taint the canvas — fall back to the URL.
    }
  }
  return demoPhotos[state.photoCount % demoPhotos.length];
}

async function shutterDemoCamera() {
  if (demoCameraBusy) return;
  demoCameraBusy = true;

  const flash = $('demoCameraFlash');
  flash?.classList.remove('is-on');
  void flash?.offsetWidth;
  flash?.classList.add('is-on');

  await wait(160);
  const src = captureDemoCameraFrame();
  closeDemoCamera();
  addPhotos(src);

  if (isGuidedDemoRun() && tour.stepKey === 'step3') {
    tour.anchors.step3 = '#submit-btn';
    updateMobileStepperLabel();
    positionMobileSpotlight();
  }
  demoCameraBusy = false;
}

function syncStep3GuidedAnchor() {
  if (!isGuidedDemoRun()) return;
  if (document.body.classList.contains('jcp-camera-open')) {
    hideMobileSpotlight();
    return;
  }
  tour.anchors.step3 = state.photoCount >= 1 ? '#submit-btn' : '#uploadBtnCamera';
  if (tour.stepKey === 'step3' && !document.body.classList.contains('jcp-processing-open')) {
    if (state.photoCount >= 1) setMobileGuideCollapsed(false);
    applyFocalPoint();
    positionMobileSpotlight();
    updateTourFloating();
    if (state.photoCount >= 1) {
      requestAnimationFrame(() => {
        const btn = document.getElementById('submit-btn');
        if (btn) scrollGuidedControlIntoView(btn, 16);
      });
    }
  }
}

function updateSubmitButtonState() {
  const btn = $('submit-btn');
  if (!btn) return;

  if (state.photoCount >= 1) {
    btn.disabled = false;
    btn.classList.remove('is-disabled');
    btn.onclick = processPhotos;
  } else {
    btn.disabled = true;
    btn.classList.add('is-disabled');
    btn.onclick = null;
  }
}

function setProcessingTitle(text) {
  const title = $('processingTitle');
  if (!title) return;
  if (title.textContent === text) return;
  title.classList.add('is-swap');
  window.setTimeout(() => {
    title.textContent = text;
    // Force reflow so the enter animation feels continuous.
    void title.offsetWidth;
    title.classList.remove('is-swap');
  }, 180);
}

function setProcessingSub(text) {
  const sub = $('processingSub');
  if (sub) sub.textContent = text;
}

function setProcessingStepActive(stepId) {
  PROCESSING_STEP_IDS.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.classList.toggle('is-active', id === stepId && !el.classList.contains('done'));
  });
}

async function processPhotos() {
  const overlay = $('processing');
  if (!overlay) {
    showEditScreen();
    return;
  }

  hideMobileSpotlight();
  document.body.classList.add('jcp-processing-open');
  closeDemoCamera();
  jcpDemoPushDataLayerAlias('demo_processing_started', 3, { source: 'process_photos' });

  resetProcessingSteps(PROCESSING_STEP_IDS);
  setProcessingSub(isPrototype ? '' : 'JobCapturePro is turning one job photo into usable marketing proof.');
  setProcessingStepActive('step1');
  startProcessingTitleCycle();

  overlay.classList.add('active');
  if (isPrototype && typeof window.CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('jcp-prototype-screen-change', { detail: { screenId: 'checkin-creation-screen' } }));
  }

  const beats = isPrototype
    ? [
        { id: 'step1', sub: '' },
        { id: 'step2', sub: '' },
        { id: 'step3', sub: '' },
      ]
    : [
        { id: 'step1', sub: 'Reading what was completed on site.' },
        { id: 'step2', sub: 'Attaching where the work happened.' },
        { id: 'step3', sub: 'Building clear job content from the photos.' },
        { id: 'step4', sub: 'Preparing proof for website, Google, and social.' },
      ];

  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    setProcessingStepActive(beat.id);
    if (beat.sub) setProcessingSub(beat.sub);
    // Simulated beats only — keep total processing UI around 2–3s.
    await wait(i === 0 ? 480 : 520);
    markProcessingStepDone(beat.id);
    hideMobileSpotlight();
  }

  stopProcessingTitleCycle();
  setProcessingTitle(isPrototype ? 'Creating your check-in…' : 'Check-in ready');
  if (!isPrototype) setProcessingSub('Opening your finished job proof…');
  await wait(280);

  overlay.classList.remove('active');
  document.body.classList.remove('jcp-processing-open');
  hideMobileSpotlight();

  setTimeout(() => resetProcessingSteps(PROCESSING_STEP_IDS), 400);

  if (isPrototype) {
    const summary = descriptions[0] || 'Replaced water heater.';
    state.savedCheckins.push({
      title: getDemoJobTitle(),
      address: getCanonicalStreet(),
      location: getCanonicalCityState(),
      summary,
      customer: isOnboardingHub() ? 'User' : getCanonicalSampleJob().customer,
      time: 'Just now',
      image: demoPhotos[0]
    });
    persistCheckins();
    state.activeCheckinIndex = state.savedCheckins.length - 1;
    state.comingFromProcessPhotos = true;
  }

  showEditScreen();
}

function markProcessingStepDone(stepId) {
  const step = $(stepId);
  if (!step) return;
  step.classList.add('done');
  step.classList.remove('is-active');
  const icon = step.querySelector('.step-icon');
  if (icon) icon.innerHTML = `<img src="${assetBase}/shared/assets/icons/lucide/check.svg" class="lucide-icon lucide-icon-sm" alt="">`;
}

function resetProcessingSteps(ids) {
  (ids || PROCESSING_STEP_IDS).forEach((id) => {
    const step = $(id);
    if (!step) return;
    step.classList.remove('done', 'is-active');
    const icon = step.querySelector('.step-icon');
    if (icon) icon.textContent = '';
    const label = step.getAttribute('data-processing-label');
    const span = step.querySelector('span');
    if (label && span) span.textContent = label;
  });
  setProcessingTitle(PROCESSING_TITLE_CYCLE[0]);
  setProcessingSub('JobCapturePro is turning one job photo into usable marketing proof.');
}

function showEditScreen() {
  const editGrid = $('edit-photo-grid');
  const descriptionField = $('description-field');
  const addressEl = document.querySelector('#edit-screen .location-street');
  const locationEl = document.querySelector('#edit-screen .location-city');

  if (state.comingFromProcessPhotos && state.activeCheckinIndex !== null) {
    const checkin = state.savedCheckins[state.activeCheckinIndex];
    if (checkin) {
      if (descriptionField) descriptionField.value = checkin.summary || '';
      if (addressEl) addressEl.textContent = checkin.address || getCanonicalStreet();
      if (locationEl) locationEl.textContent = checkin.location || getCanonicalCityState();
      if (editGrid) {
        editGrid.innerHTML = '';
        const imgSrc = checkin.image || demoPhotos[0];
        const photoDiv = document.createElement('div');
        photoDiv.className = 'photo-item';
        photoDiv.innerHTML = `<img src="${imgSrc}" alt="Job photo" width="120" height="90">`;
        editGrid.appendChild(photoDiv);
      }
    }
    state.comingFromProcessPhotos = false;
  } else {
    state.activeCheckinIndex = null;
    state.activeCheckinFromArchived = false;
    if (editGrid) {
      editGrid.innerHTML = '';
      for (let i = 0; i < state.photoCount; i++) {
        const photoDiv = document.createElement('div');
        photoDiv.className = 'photo-item';
        photoDiv.innerHTML = `<img src="${demoPhotos[i]}" alt="Job photo" width="120" height="90">`;
        editGrid.appendChild(photoDiv);
      }
    }
  }

  // Guided demo: always land on the geotagged / local-SEO AI sample.
  if (descriptionField && !isPrototype) {
    descriptionField.value = descriptions[0];
  } else if (descriptionField && !descriptionField.value.trim()) {
    descriptionField.value = descriptions[0];
  }

  updateArchiveButtonUI();
  // #btnSavePublish stays in the DOM (visually hidden) as a saveCheckin hook.
  const publishBtn = $('btnSavePublish');
  if (publishBtn) {
    publishBtn.disabled = false;
    publishBtn.classList.remove('is-disabled');
    publishBtn.onclick = saveCheckin;
  }
  const editedCheckin = state.activeCheckinIndex !== null ? state.savedCheckins[state.activeCheckinIndex] : null;
  setPublishingState(editedCheckin && editedCheckin.publishState === 'published' ? 'published' : 'not_published');
  updateEditMeta(editedCheckin);
  closePublishingSheet();
  closeEditMoreMenu();
  setScreen('edit-screen');
  setTourStep('step4');

  // Pace step 4: let people read the AI/local-SEO description before jumping to Publish.
  runStep4SeoAppreciationBeat();
}

/**
 * Step 4 beat: spotlight Location → Description → Publishing badge (skip photos/tags noise).
 */
function clearStep4SeoBeatTimers() {
  window.clearTimeout(runStep4SeoAppreciationBeat._timer);
  if (Array.isArray(runStep4SeoAppreciationBeat._timers)) {
    runStep4SeoAppreciationBeat._timers.forEach((id) => window.clearTimeout(id));
  }
  runStep4SeoAppreciationBeat._timers = [];
  document.querySelectorAll('.is-demo-seo-spotlight').forEach((el) => {
    el.classList.remove('is-demo-seo-spotlight');
  });
}

function runStep4SeoAppreciationBeat() {
  clearStep4SeoBeatTimers();

  const scroller = document.querySelector('#edit-screen .content-area');
  const publishBadge = document.getElementById('publish-status-badge');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Fewer beats → slightly longer hold so Location + Description land before Publish.
  const holdMs = reduceMotion ? 180 : 1600;
  const settleMs = reduceMotion ? 40 : 380;
  const behavior = reduceMotion ? 'auto' : 'smooth';

  const sequence = [
    { sel: '#edit-location-card', hint: 'Location is attached for local context.' },
    { sel: '#edit-description-block', hint: 'AI wrote job content from the photo.' },
    { sel: '#publish-status-badge', hint: 'Tap Not Published, then choose Published to continue.' },
  ];

  const scrollToEl = (el, offset = 24) => {
    if (!scroller || !el) return;
    // Prefer offset relative to scroller content.
    let top = 0;
    try {
      const parentTop = scroller.getBoundingClientRect().top;
      const elTop = el.getBoundingClientRect().top;
      top = Math.max(0, scroller.scrollTop + (elTop - parentTop) - offset);
    } catch (e) {
      top = Math.max(0, (el.offsetTop || 0) - offset);
    }
    scroller.scrollTo({ top, behavior });
  };

  const focusStep = (item) => {
    if (tour.stepKey !== 'step4') return;
    const el = document.querySelector(item.sel);
    if (!el) return;

    document.querySelectorAll('.is-demo-seo-spotlight').forEach((n) => {
      n.classList.remove('is-demo-seo-spotlight');
    });
    el.classList.add('is-demo-seo-spotlight');
    tour.anchors.step4 = item.sel;

    scrollToEl(el, item.sel === '#publish-status-badge' ? 48 : 20);

    if (item.hint) {
      tour.step4Hint = item.hint;
      updateMobileStepperLabel();
      syncMobileGuideChrome();
    }

    if (isGuidedDemoRun()) {
      updateTourFloating();
      requestAnimationFrame(() => {
        scrollGuidedControlIntoView(el, item.sel === '#publish-status-badge' ? 10 : 16);
        positionMobileSpotlight();
      });
      setTimeout(() => positionMobileSpotlight(), settleMs);
    }
  };

  let index = 0;
  const advance = () => {
    if (tour.stepKey !== 'step4') {
      clearStep4SeoBeatTimers();
      return;
    }
    if (index >= sequence.length) {
      tour.anchors.step4 = '#publish-status-badge';
      publishBadge?.classList.add('is-demo-seo-spotlight');
      positionMobileSpotlight();
      return;
    }
    const item = sequence[index++];
    focusStep(item);
    const t = window.setTimeout(advance, holdMs + settleMs);
    runStep4SeoAppreciationBeat._timers.push(t);
  };

  // Small delay so edit-screen layout is ready after setScreen.
  const start = window.setTimeout(advance, reduceMotion ? 60 : 200);
  runStep4SeoAppreciationBeat._timers.push(start);
  runStep4SeoAppreciationBeat._timer = start;
}


/* =========================================================
   Edit Check-In: publishing state, sheet, meta, overflow menu
========================================================= */

let publishingState = 'not_published';

function getPublishingState() { return publishingState; }

function setPublishingState(next) {
  publishingState = next === 'published' ? 'published' : 'not_published';
  const label = publishingState === 'published' ? 'Published' : 'Not Published';
  const badge = document.getElementById('publish-status-badge');
  if (badge) {
    badge.dataset.state = publishingState;
    badge.setAttribute('aria-label', `Publishing status: ${label}. Change`);
    const text = document.getElementById('publish-status-badge-label');
    if (text) text.textContent = label;
    else badge.textContent = label;
  }
  document.querySelectorAll('.publish-option').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.publishState === publishingState);
  });
}

function openPublishingSheet() {
  const overlay = document.getElementById('publishing-sheet-overlay');
  if (!overlay) return;
  closeEditMoreMenu();
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closePublishingSheet() {
  const overlay = document.getElementById('publishing-sheet-overlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

function closeEditMoreMenu() {
  const menu = document.getElementById('edit-more-menu');
  const btn = document.getElementById('btnEditMore');
  if (menu) menu.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleEditMoreMenu() {
  const menu = document.getElementById('edit-more-menu');
  const btn = document.getElementById('btnEditMore');
  if (!menu) return;
  const open = menu.hidden;
  menu.hidden = !open;
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function formatEditRelativeTime(time) {
  const t = String(time || '').trim();
  if (!t || /^just now$/i.test(t)) return 'a moment ago';
  return t;
}

/** Author · relative time, plus the Details date row. Fake identity only. */
function updateEditMeta(checkin) {
  const first = (demoUser && demoUser.firstName) || DEFAULT_DEMO_IDENTITY.firstName;
  const last = (demoUser && demoUser.lastName) || DEFAULT_DEMO_IDENTITY.lastName;
  const author = $('edit-meta-author');
  if (author) author.textContent = `${`${first} ${last}`.trim()} · ${formatEditRelativeTime(checkin && checkin.time)}`;

  const now = new Date();
  safeText('edit-date-day', now.toLocaleDateString('en-US', { weekday: 'long' }));
  safeText('edit-date-full', now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
}

function updateEditPhotoCount() {
  const grid = $('edit-photo-grid');
  safeText('edit-photo-count', String(grid ? grid.querySelectorAll('.photo-item').length : 0));
}

/** Header Save: archived check-ins persist edits only; otherwise reuse saveCheckin(). */
function handleEditSave() {
  if (state.activeCheckinFromArchived) {
    saveArchivedCheckinEdits();
    return;
  }
  // saveCheckin() disables the hook on first run; bail so guided publish can't re-run.
  if ($('btnSavePublish')?.disabled) return;
  saveCheckin();
}

function initPublishingSheet() {
  const badge = $('publish-status-badge');
  const overlay = $('publishing-sheet-overlay');
  const closeBtn = $('publishing-sheet-close');
  if (badge) badge.addEventListener('click', (e) => { e.preventDefault(); openPublishingSheet(); });
  if (closeBtn) closeBtn.addEventListener('click', closePublishingSheet);
  if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) closePublishingSheet(); });
  document.querySelectorAll('.publish-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.publishState === 'published' ? 'published' : 'not_published';
      setPublishingState(next);
      closePublishingSheet();
      // Guided demo: choosing Published is the publish beat — run the existing save/publish flow once.
      if (isGuidedDemoRun() && next === 'published' && tour.stepKey === 'step4') {
        const hook = $('btnSavePublish');
        if (!hook || !hook.disabled) saveCheckin();
      }
    });
  });

  const moreBtn = $('btnEditMore');
  if (moreBtn) moreBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleEditMoreMenu(); });
  document.addEventListener('click', (e) => {
    const menu = $('edit-more-menu');
    if (menu && !menu.hidden && !menu.contains(e.target) && e.target !== moreBtn && !moreBtn?.contains(e.target)) {
      closeEditMoreMenu();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closePublishingSheet();
    closeEditMoreMenu();
  });

  const grid = $('edit-photo-grid');
  if (grid && typeof MutationObserver !== 'undefined') {
    new MutationObserver(updateEditPhotoCount).observe(grid, { childList: true });
  }
  updateEditPhotoCount();
}

function regenerateDescription() {
  state.currentDescriptionIndex = (state.currentDescriptionIndex + 1) % descriptions.length;

  const field = $('description-field');
  if (!field) return;

  field.value = descriptions[state.currentDescriptionIndex];

  field.classList.add('is-fading');
  setTimeout(() => {
    field.classList.remove('is-fading');
  }, 180);
}

function openRegenerateSheet() {
  const overlay = $('regenerate-sheet-overlay');
  const sheet = $('regenerate-sheet');
  const input = $('regenerate-prompt');
  if (overlay) overlay.classList.add('is-open');
  if (sheet) sheet.classList.add('is-open');
  if (overlay) overlay.setAttribute('aria-hidden', 'false');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 150);
  }
}

function closeRegenerateSheet() {
  const overlay = $('regenerate-sheet-overlay');
  const sheet = $('regenerate-sheet');
  if (overlay) overlay.classList.remove('is-open');
  if (sheet) sheet.classList.remove('is-open');
  if (overlay) overlay.setAttribute('aria-hidden', 'true');
}

function initRegenerateModal() {
  const trigger = $('btnRegenerateDescription');
  const overlay = $('regenerate-sheet-overlay');
  const closeBtn = $('regenerate-sheet-close');
  const cancelBtn = $('regenerate-sheet-cancel');
  const submitBtn = $('regenerate-sheet-submit');
  const input = $('regenerate-prompt');
  if (trigger) trigger.addEventListener('click', (e) => { e.preventDefault(); openRegenerateSheet(); });
  if (closeBtn) closeBtn.addEventListener('click', closeRegenerateSheet);
  if (cancelBtn) cancelBtn.addEventListener('click', closeRegenerateSheet);
  if (submitBtn) submitBtn.addEventListener('click', () => {
    regenerateDescription();
    closeRegenerateSheet();
  });
  if (overlay) overlay.addEventListener('click', (e) => { if (e.target === overlay) closeRegenerateSheet(); });
  if (input) input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeRegenerateSheet();
    if (e.key === 'Enter') { e.preventDefault(); regenerateDescription(); closeRegenerateSheet(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const o = $('regenerate-sheet-overlay');
      if (o && o.classList.contains('is-open')) closeRegenerateSheet();
    }
  });
}

/* =========================================================
   Save / Publish / Social / Review
========================================================= */

async function saveCheckin() {
const publishBtn = $('btnSavePublish');
if (publishBtn) {
  publishBtn.disabled = true;
  if (isPrototype) {
    publishBtn.innerHTML = `<img src="${assetBase}/shared/assets/icons/lucide/check.svg" class="lucide-icon lucide-icon-sm" alt=""> Saved`;
  } else {
    publishBtn.textContent = 'Ready';
  }
  publishBtn.classList.add('is-disabled');
}
  const descField = $('description-field');

  // Edit existing (from My Jobs or after Unarchive we're still in savedCheckins)
  if (state.activeCheckinIndex !== null && !state.activeCheckinFromArchived) {
    const existing = state.savedCheckins[state.activeCheckinIndex];
    if (existing) {
      existing.summary = descField ? descField.value : existing.summary;
      existing.time = 'Just now';
      existing.publishState = publishingState;
    }
    persistCheckins();
    state.activeCheckinIndex = null;
    state.activeCheckinFromArchived = false;
  } else if (state.activeCheckinIndex !== null && state.activeCheckinFromArchived) {
    const existing = state.archivedCheckins[state.activeCheckinIndex];
    if (existing) {
      existing.summary = descField ? descField.value : existing.summary;
      existing.time = 'Just now';
      existing.publishState = publishingState;
    }
    persistCheckins();
    state.activeCheckinIndex = null;
    state.activeCheckinFromArchived = false;
  } else {
    // Create new
    if (isGuidedDemoRun()) setPublishingState('published');
    const desc = descField ? descField.value : 'Replaced water heater.';
    state.savedCheckins.push({
      title: getDemoJobTitle(),
      address: getCanonicalStreet(),
      location: getCanonicalCityState(),
      summary: desc,
      customer: getCanonicalSampleJob().customer,
      time: 'Just now',
      image: demoPhotos[0],
      publishState: isGuidedDemoRun() ? 'published' : publishingState
    });
    persistCheckins();

    initializeMap(() => {
      const job = getCanonicalSampleJob();
      addMapMarker(job.lat, job.lng, getDemoJobTitle());
    });
  }

  // Prototype: save only, then return to Check-ins overview
  if (isPrototype) {
    goToHome();
    return;
  }

  // Metrics
  state.metrics.checkins++;
  state.metrics.posts += 3;

  safeText('metric-checkins', String(state.metrics.checkins));
  safeText('metric-posts', String(state.metrics.posts));

    // Publish to WEBSITE first (this is the trigger moment)
    const websiteContainer = document.getElementById('website-checkins');
    if (!websiteContainer) return;

    // 1) Replace the LEFT placeholder with the checkin card
const empty = document.getElementById('website-empty');
if (empty) empty.remove();

websiteContainer.insertAdjacentHTML(
  'afterbegin',
  createCheckinCard({
    title: getDemoJobTitle(),
    location: getCanonicalCityState(),
    date: new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }),
    image: demoPhotos[0]
  }, true)
);

    // MARK AS PUBLISHED
    state.hasPublished = true;

    if (isGuidedDemoRun()) {
      await runGuidedPublishSequence();
      setScreen('edit-screen');
      setTourStep('step5');
      updateTourFloating();
      applyFocalPoint();
      return;
    }

    // EXIT GUIDED MODE PERMANENTLY (legacy non-guided path)
    state.guideDisabled = true;

    // Publish to social
    await publishToSocial();

    // Pulse through channels
    await pulseSequence(['website-checkins', 'sim-google', 'sim-facebook'], 350);

    // FULL VISIBILITY AFTER PUBLISH
    applyFocalPoint();

    // Advance tour to review step
    state.currentScreen = 'edit-screen';
    setTourStep('step5');

    // CRITICAL: force tooltip + layout refresh
    updateTourFloating();
}

async function runGuidedPublishSequence() {
  const overlay = $('demoPublishOverlay');
  const items = overlay ? [...overlay.querySelectorAll('.demo-publish-item')] : [];
  if (!overlay || !items.length) {
    await publishToSocial();
    return;
  }

  const closeOverlay = () => {
    overlay.classList.remove('active');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('jcp-publish-modal-open');
  };

  try {
    overlay.classList.add('active');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('jcp-publish-modal-open');
    items.forEach((item) => item.classList.remove('is-done'));

    for (let i = 0; i < items.length; i++) {
      await wait(640);
      items[i].classList.add('is-done');
      if (i === 1) {
        await publishToSocial();
      }
    }

    await wait(780);
    jcpDemoTrack('demo_publish_completed', 4);
  } finally {
    closeOverlay();
  }
}

async function publishToSocial() {
  // Remove empty states
  $('google-empty')?.remove();
  $('facebook-empty')?.remove();

  const jobCard = `
    <div class="feed-card">
      <div class="feed-image"><img src="${demoPhotos[0]}" alt="Job" width="400" height="300" loading="lazy"></div>
      <div class="feed-content">
        <h4>${getDemoJobTitle()} • ${getCanonicalCityState()}</h4>
        <p>Prepared just now • Professional installation</p>
      </div>
    </div>
  `;

  pulse('sim-google');
  $('feed-google')?.insertAdjacentHTML('afterbegin', jobCard);

  await wait(350);

  pulse('sim-facebook');
  $('feed-facebook')?.insertAdjacentHTML('afterbegin', jobCard);
}

function openReviewDialog() {
  $('review-modal')?.classList.add('active');
  document.body.classList.add('jcp-review-modal-open');
}

function closeReviewDialog() {
  $('review-modal')?.classList.remove('active');
  document.body.classList.remove('jcp-review-modal-open');
}

function populateDemoReviewModal() {
  const checkin = getCurrentCheckinForReview();
  const title = checkin?.title || getDemoJobTitle();
  const address = checkin?.address || getCanonicalStreet();
  const location = checkin?.location || getCanonicalCityState();
  const imgSrc = checkin?.image || demoPhotos[0];
  const business = (demoUser.businessName || 'Your Business').trim() || 'Your Business';

  safeText('demoReviewTitle', title);
  safeText('demoReviewLocation', `${address}, ${location}`);
  safeText('demoReviewBusiness', business);
  const photo = $('demoReviewPhoto');
  if (photo) photo.src = imgSrc;

  const message = $('demoReviewMessage');
  if (message) {
    message.value = `We loved working with you at ${business}! If you have a moment to leave a review, it would mean a lot to us.`;
  }
}

function openDemoReviewModal() {
  populateDemoReviewModal();
  $('review-modal')?.classList.add('active');
  document.body.classList.add('jcp-review-modal-open');
  setMobileGuideCollapsed(true);
}

function setDemoReviewSendButtonLabel(sendBtn, label) {
  if (!sendBtn) return;
  const iconSrc = `${assetBase}/shared/assets/icons/lucide/send.svg`;
  sendBtn.innerHTML = `<img src="${iconSrc}" class="lucide-icon lucide-icon-sm" alt=""> ${label}`;
}

async function confirmDemoReviewSend() {
  const sendBtn = $('btnDemoReviewSend');
  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
  }

  await wait(900);

  closeReviewDialog();
  if (tour.stepKey === 'step5') {
    setMobileGuideCollapsed(false);
  }
  if (sendBtn) {
    sendBtn.disabled = false;
    setDemoReviewSendButtonLabel(sendBtn, 'Send');
  }

  await completeGuidedReviewFlow();
}

async function completeGuidedReviewFlow() {
  state.metrics.reviews++;
  safeText('metric-reviews', String(state.metrics.reviews));
  jcpDemoTrack('demo_review_sent', 5);

  setScreen('home-screen');
  renderHomeCheckins();

  setTourStep('step6');
  applyFocalPoint();
  syncMobileGuideChrome();

  await openOutcomesSlideshow();

  lockBackButtons(false);
  document.querySelectorAll('.is-disabled').forEach((el) => {
    el.classList.remove('is-disabled');
    el.disabled = false;
  });
}

function hideDemoOutcomes() {
  hideDemoOutcomesInline();
  closeOutcomesSlideshow();
}

function hideDemoOutcomesInline() {
  const panel = $('demoOutcomes');
  const review = $('demoReviewReceived');
  if (panel) {
    panel.hidden = true;
    panel.classList.remove('is-visible');
  }
  if (review) {
    review.hidden = true;
    review.classList.remove('is-visible');
  }
  const list = $('demoOutcomesList');
  if (list) list.innerHTML = '';
}

function getDemoDirectoryUrl() {
  return `${(baseUrl || '').replace(/\/$/, '')}/directory/`;
}

function getCompanyInitial(name) {
  const trimmed = String(name || '').trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

function getAvatarColor(initial) {
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
  const code = String(initial || 'A').charCodeAt(0);
  return colors[code % colors.length];
}

function getDemoLeadServiceNeed(nicheLabel) {
  const key = (typeof normalizeDemoNicheKey === 'function')
    ? normalizeDemoNicheKey(nicheLabel)
    : String(nicheLabel || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const needs = {
    plumbing: 'Water heater not heating',
    hvac: 'AC not cooling',
    electrical: 'Panel upgrade quote',
    roofing: 'Roof leak inspection',
    outdoor: 'Yard project estimate',
    cleaning: 'Deep clean request',
    remodeling: 'Remodel quote request',
    restoration: 'Water damage assessment',
    default: 'Service request',
  };
  return needs[key] || needs.default;
}

function getOutcomesJobContext() {
  const checkin = getCurrentCheckinForReview();
  const businessName = demoUser.businessName || 'Your Business';
  const image = checkin?.image || demoPhotos[0] || '';
  const address = checkin?.address || getCanonicalStreet();
  const location = checkin?.location || getCanonicalCityState();
  const title = checkin?.title || getDemoJobTitle();
  const summary = checkin?.summary || excerptText(descriptions[0], 16);
  const nicheLabel = demoUser.niche
    ? demoUser.niche.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
    : 'Plumbing';
  const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbusiness';
  const initial = getCompanyInitial(businessName);
  return {
    businessName,
    image,
    address,
    location,
    title,
    summary,
    nicheLabel,
    slug,
    firstName: demoUser.firstName || 'John',
    initial,
    avatarColor: getAvatarColor(initial),
    jobsCount: state.metrics?.checkins ?? 12,
    reviewsCount: state.metrics?.reviews ?? 48,
    rating: '5.0',
    directoryUrl: getDemoDirectoryUrl(),
    leadServiceNeed: getDemoLeadServiceNeed(nicheLabel),
    leadCustomer: 'Sarah M.',
  };
}

function buildOutcomesSlideHtml(index, ctx) {
  const e = escapeHtml;
  const img = e(ctx.image);
  const title = e(ctx.title);
  const business = e(ctx.businessName);
  const address = e(ctx.address);
  const location = e(ctx.location);
  const webSummary = e(excerptText(ctx.summary, 8));
  const socialSummary = e(excerptText(ctx.summary, 12));
  const gbpSummary = e(excerptText(ctx.summary, 10));
  const niche = e(ctx.nicheLabel);
  const slug = e(ctx.slug);
  const initial = e(ctx.initial);
  const jobsCount = Number(ctx.jobsCount) || 12;
  const reviewsCount = Number(ctx.reviewsCount) || 48;
  const rating = e(ctx.rating);

  switch (index) {
    case 0:
      return `
        <article class="demo-outcomes-slide" data-slide="0">
          <div class="outcomes-preview outcomes-preview--website">
            <div class="outcomes-browser">
              <div class="outcomes-browser__bar">
                <span></span><span></span><span></span>
                <div class="outcomes-browser__url">${slug}.com/jobs</div>
              </div>
              <div class="outcomes-browser__body">
                <p class="outcomes-browser__heading">Recent work from ${business}</p>
                <div class="outcomes-job-card">
                  <img src="${img}" alt="" width="120" height="90" loading="lazy">
                  <div>
                    <strong>${title}</strong>
                    <span>${address}, ${location}</span>
                    <p>${webSummary}</p>
                    <em>Prepared just now</em>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>`;
    case 1:
      return `
        <article class="demo-outcomes-slide" data-slide="1">
          <div class="outcomes-preview outcomes-preview--social">
            <div class="outcomes-social-card">
              <div class="outcomes-social-card__head">
                <span class="outcomes-social-card__avatar">${business.charAt(0)}</span>
                <div>
                  <strong>${business}</strong>
                  <span>Prepared just now · ${location}</span>
                </div>
              </div>
              <p class="outcomes-social-card__copy">${socialSummary}</p>
              <img class="outcomes-social-card__photo" src="${img}" alt="" width="400" height="220" loading="lazy">
              <div class="outcomes-social-card__reactions">
                <span>👍 Like</span><span>💬 Comment</span><span>↗ Share</span>
              </div>
            </div>
          </div>
        </article>`;
    case 2:
      return `
        <article class="demo-outcomes-slide" data-slide="2">
          <div class="outcomes-preview outcomes-preview--google">
            <div class="outcomes-gbp-card">
              <div class="outcomes-gbp-card__brand">
                <img src="${assetBase}/shared/assets/icons/lucide/map-pin.svg" class="lucide-icon lucide-icon-sm" alt="">
                <strong>${business}</strong>
                <span>Google Business Profile</span>
              </div>
              <img class="outcomes-gbp-card__photo" src="${img}" alt="" width="400" height="200" loading="lazy">
              <h4>${title} completed in ${location}</h4>
              <p>${gbpSummary}</p>
              <span class="outcomes-gbp-card__meta">Prepared automatically · Verified job details</span>
            </div>
          </div>
        </article>`;
    case 3:
      return `
        <article class="demo-outcomes-slide" data-slide="3">
          <div class="outcomes-preview outcomes-preview--directory">
            <div class="directory-card is-demo outcomes-directory-card" role="article">
              <span class="demo-flag">Demo Listing</span>
              <span class="directory-badge verified">Verified</span>
              <div class="card-header">
                <div class="company-mark">
                  <div class="company-avatar outcomes-demo-avatar">${initial}</div>
                </div>
                <div class="card-header-content">
                  <h3 class="card-name">${business}</h3>
                </div>
              </div>
              <div class="card-location">
                <span class="card-location-segment">
                  <img src="${assetBase}/shared/assets/icons/lucide/map-pin.svg" class="lucide-icon lucide-icon-xs" alt="">
                  <span>${location}</span>
                </span>
                <span class="card-location-segment">
                  <img src="${assetBase}/shared/assets/icons/lucide/briefcase.svg" class="lucide-icon lucide-icon-xs" alt="">
                  <span>${niche}</span>
                </span>
              </div>
              <div class="card-meta-row">
                <span class="meta-inline">
                  <img src="${assetBase}/shared/assets/icons/lucide/camera.svg" class="lucide-icon lucide-icon-xs" alt="">
                  ${jobsCount} jobs
                </span>
                <span class="meta-divider">·</span>
                <span class="meta-inline">
                  <img src="${assetBase}/shared/assets/icons/lucide/clock.svg" class="lucide-icon lucide-icon-xs" alt="">
                  Updated just now
                </span>
              </div>
              <div class="card-rating">
                <div class="stars">★★★★★</div>
                <span class="rating-text">${rating} (${reviewsCount})</span>
              </div>
              <div class="card-footer">
                <span class="view-profile">View activity</span>
              </div>
            </div>
          </div>
        </article>`;
    case 4:
      return `
        <article class="demo-outcomes-slide" data-slide="4">
          <div class="outcomes-preview outcomes-preview--review">
            <div class="outcomes-review-card">
              <div class="outcomes-review-card__stars" aria-hidden="true">★★★★★</div>
              <div class="outcomes-review-card__body">
                <img class="outcomes-review-card__thumb" src="${img}" alt="" width="56" height="56" loading="lazy">
                <div class="outcomes-review-card__copy">
                  <strong>Review request created</strong>
                  <p>"Great service, fast and very professional!"</p>
                  <small>Example of the request your crew can show on site</small>
                </div>
              </div>
              <div class="outcomes-review-card__sent">
                <img src="${assetBase}/shared/assets/icons/lucide/send.svg" class="lucide-icon lucide-icon-sm" alt="">
                Ready to present with a QR code after the job
              </div>
            </div>
          </div>
        </article>`;
    case 5:
    default: {
      const leadNeed = e(ctx.leadServiceNeed || getDemoLeadServiceNeed(ctx.nicheLabel));
      const leadCustomer = e(ctx.leadCustomer || 'Sarah M.');
      return `
        <article class="demo-outcomes-slide" data-slide="5">
          <div class="outcomes-preview outcomes-preview--lead">
            <div class="outcomes-lead-card">
              <div class="outcomes-lead-card__banner">
                <img src="${assetBase}/shared/assets/icons/lucide/bell-ring.svg" class="lucide-icon lucide-icon-sm" alt="">
                <span>Example opportunity</span>
              </div>
              <div class="outcomes-lead-card__body">
                <div class="outcomes-lead-card__icon" aria-hidden="true">
                  <img src="${assetBase}/shared/assets/icons/lucide/briefcase.svg" class="lucide-icon lucide-icon-sm" alt="">
                </div>
                <div class="outcomes-lead-card__copy">
                  <strong>${niche} job inquiry</strong>
                  <p>${leadCustomer} · ${leadNeed}</p>
                  <small>${location}</small>
                  <span class="outcomes-lead-card__source">The kind of inquiry fresh job proof can support</span>
                </div>
              </div>
              <div class="outcomes-lead-card__meta">
                <img src="${assetBase}/shared/assets/icons/lucide/trending-up.svg" class="lucide-icon lucide-icon-sm" alt="">
                Finished-job proof helps homeowners trust who to call next.
              </div>
            </div>
          </div>
        </article>`;
    }
  }
}

function renderOutcomesSlides() {
  const track = $('demoOutcomesTrack');
  const dots = $('demoOutcomesDots');
  if (!track || !dots) return;

  const ctx = getOutcomesJobContext();
  track.innerHTML = Array.from({ length: outcomesSlideshow.total }, (_, i) => buildOutcomesSlideHtml(i, ctx)).join('');
  dots.innerHTML = Array.from({ length: outcomesSlideshow.total }, (_, i) => (
    `<button type="button" class="demo-outcomes-dot${i === 0 ? ' is-active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}" role="tab"></button>`
  )).join('');
}

function updateOutcomesSlideshowUi() {
  const { index, total } = outcomesSlideshow;
  const track = $('demoOutcomesTrack');
  if (track) track.style.transform = `translateX(-${index * 100}%)`;

  document.querySelectorAll('.demo-outcomes-slide').forEach((slide, i) => {
    slide.classList.toggle('is-active', i === index);
  });
  document.querySelectorAll('.demo-outcomes-dot').forEach((dot, i) => {
    dot.classList.toggle('is-active', i === index);
    dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
  });

  safeText('demoOutcomesSlideCounter', `${index + 1} of ${total}`);
  safeText('demoOutcomesActiveLabel', OUTCOMES_SLIDE_LABELS[index] || '');

  const startFree = $('demoOutcomesStartFreeCta') || $('demoOutcomesFinishCta');
  if (startFree) {
    startFree.classList.add('demo-outcomes-modal__finish--solo');
    if (startFree.tagName === 'A') {
      startFree.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_outcomes'));
    } else {
      startFree.dataset.outcomesAction = 'start_free';
    }
    ensureStackedStartFreeTrialCta(startFree);
  }
  syncDemoStartFreeCtas();
}

function goToDemoStartFree(source) {
  flushOutcomesSoftAssist({ silent: true });
  const utm = source || 'demo_handoff';
  jcpDemoTrack('cta_clicked', null, { cta: 'get_started_free', source: utm, label: 'Start My Free 14-Day Trial' }, { keepalive: true });
  jcpDemoTrack('demo_converted', null, { cta: 'get_started_free', source: utm }, { keepalive: true });
  markDemoIntakeComplete();
  window.location.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery(utm));
}

function syncDemoStartFreeCtas() {
  const hrefChrome = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_chrome'));
  const hrefOutcomes = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_outcomes'));
  const chrome = $('mobileDemoStartFree');
  if (chrome) {
    chrome.href = hrefChrome;
    ensureStackedStartFreeTrialCta(chrome);
  }
  const outcomes = $('demoOutcomesStartFreeCta');
  if (outcomes && outcomes.tagName === 'A') {
    outcomes.href = hrefOutcomes;
    ensureStackedStartFreeTrialCta(outcomes);
  }
  const headerCta = $('btnNext');
  if (headerCta) {
    const stackedMain = headerCta.querySelector('.jcp-trial-cta-main, .post-demo-cta-main');
    const label = ((stackedMain && stackedMain.textContent) || headerCta.textContent || '').replace(/\s+/g, ' ');
    if (/start\s+free\s+trial/i.test(label)) {
      ensureStackedStartFreeTrialCta(headerCta, { arrow: true });
    }
  }
  const post = document.querySelector('.post-demo-primary-cta');
  if (post) {
    post.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_post_panel'));
    ensureStackedStartFreeTrialCta(post);
  }
}

/**
 * Stack “Start Free Trial” + “No credit card required” inside a CTA.
 * Never wipe with textContent once stacked — preserves the note line.
 */
function ensureStackedStartFreeTrialCta(el, opts = {}) {
  if (!el) return;
  const arrow = !!opts.arrow;
  const mainLabel = arrow ? 'Start My Free 14-Day Trial →' : 'Start My Free 14-Day Trial';
  const noteLabel = 'No credit card required';
  el.classList.add('jcp-trial-cta-stacked');

  let main =
    el.querySelector('.jcp-trial-cta-main') ||
    el.querySelector('.post-demo-cta-main');
  let note =
    el.querySelector('.jcp-trial-cta-note') ||
    el.querySelector('.post-demo-cta-note');

  if (main && note) {
    const label = (main.textContent || '').trim();
    if (
      label === '' ||
      /start\s+for\s+free|get\s+started\s+free|start\s+free(?!\s+trial)|start\s+free\s+trial|start\s+my\s+free\s+14-day\s+trial/i.test(label)
    ) {
      main.textContent = mainLabel;
    }
    if (!(note.textContent || '').trim()) {
      note.textContent = noteLabel;
    }
    return;
  }

  el.replaceChildren();
  main = document.createElement('span');
  main.className = 'jcp-trial-cta-main post-demo-cta-main';
  main.textContent = mainLabel;
  note = document.createElement('span');
  note.className = 'jcp-trial-cta-note post-demo-cta-note';
  note.textContent = noteLabel;
  el.append(main, note);
}

/** @deprecated Use ensureStackedStartFreeTrialCta */
function ensurePostDemoPrimaryCtaStacked(primaryCta) {
  ensureStackedStartFreeTrialCta(primaryCta);
}

/**
 * Migrate stale cached post-demo markup (SMS capture, note under button, full-width Replay).
 * Safe no-op when HTML is already current.
 */
function migratePostDemoPanelMarkup() {
  const panel = document.getElementById('post-demo-panel');
  if (!panel) return;

  document.getElementById('postDemoPhoneCapture')?.remove();
  panel.querySelectorAll(
    '.post-demo-phone-capture, .post-demo-phone-label, .post-demo-phone-row, .post-demo-phone-input, .post-demo-phone-btn, .post-demo-phone-status, #postDemoPhone, #postDemoPhoneBtn, #postDemoPhoneStatus'
  ).forEach((el) => el.remove());

  panel.querySelectorAll('.post-demo-note').forEach((el) => {
    if (!el.closest('.post-demo-primary-cta')) el.remove();
  });

  const card = panel.querySelector('.post-demo-card') || panel;
  if (!card.querySelector('.post-demo-trust')) {
    const trust = document.createElement('p');
    trust.className = 'post-demo-trust';
    trust.setAttribute('aria-label', 'Trusted by contractors');
    trust.innerHTML =
      '<span class="post-demo-trust-stars" aria-hidden="true">★★★★★</span>' +
      '<span class="post-demo-trust-copy">Trusted by crews who already take the photos</span>';
    const title = card.querySelector('.post-demo-simple-title');
    if (title) {
      title.before(trust);
    } else {
      card.prepend(trust);
    }
  }

  const primaryCta = panel.querySelector('.post-demo-primary-cta');
  ensurePostDemoPrimaryCtaStacked(primaryCta);

  const replay = document.getElementById('btnReplayDemo');
  if (replay) {
    const needsRestyle =
      replay.classList.contains('btn') ||
      replay.classList.contains('btn-secondary') ||
      !replay.classList.contains('post-demo-replay-link');
    if (needsRestyle) {
      replay.className = 'post-demo-replay-link';
      replay.type = 'button';
    }
    if (!replay.querySelector('.lucide-icon')) {
      const icon = document.createElement('img');
      icon.src = `${assetBase}/shared/assets/icons/lucide/rotate-ccw.svg`;
      icon.className = 'lucide-icon lucide-icon-sm';
      icon.alt = '';
      icon.setAttribute('aria-hidden', 'true');
      replay.replaceChildren(icon, document.createTextNode(' Replay Demo'));
    }
  }
}

function handleOutcomesModalAction(action) {
  if (action === 'next') {
    stepOutcomesSlide(1);
    return;
  }
  if (action === 'prev') {
    stepOutcomesSlide(-1);
    return;
  }
  if (action === 'start_free') {
    goToDemoStartFree('demo_outcomes');
    return;
  }
  if (action === 'finish') {
    completeDemoConversion();
  }
}

function onOutcomesModalClick(e) {
  if (e.target.closest('#demoOutcomesModalClose')) {
    e.preventDefault();
    closeOutcomesSlideshow();
    return;
  }
  if (e.target.closest('#demoOutcomesModalBackdrop')) {
    closeOutcomesSlideshow();
    return;
  }

  const actionBtn = e.target.closest('[data-outcomes-action]');
  if (actionBtn) {
    e.preventDefault();
    e.stopPropagation();
    handleOutcomesModalAction(actionBtn.dataset.outcomesAction);
    return;
  }

  // Legacy markup (cached demo/index.html)
  if (e.target.closest('#demoOutcomesNext, #demoOutcomesPrev, #demoOutcomesNextCta')) {
    e.preventDefault();
    e.stopPropagation();
    if (e.target.closest('#demoOutcomesPrev')) {
      handleOutcomesModalAction('prev');
      return;
    }
    handleOutcomesModalAction('next');
    return;
  }
  if (e.target.closest('#demoOutcomesFinish, #demoOutcomesStartCta, #demoOutcomesPrimaryCta, #demoOutcomesStartFreeCta, #demoOutcomesFinishCta')) {
    e.preventDefault();
    e.stopPropagation();
    const el = e.target.closest('[data-outcomes-action]');
    const action = el?.dataset?.outcomesAction || 'start_free';
    handleOutcomesModalAction(action === 'finish' ? 'finish' : 'start_free');
  }
}

function stepOutcomesSlide(delta, { trackAnalytics = true, restartAuto = true } = {}) {
  const total = outcomesSlideshow.total;
  const next = ((outcomesSlideshow.index + delta) % total + total) % total;
  setOutcomesSlide(next, { trackAnalytics, restartAuto });
}

function setOutcomesSlide(index, { trackAnalytics = true, restartAuto = true } = {}) {
  const clamped = Math.min(Math.max(0, index), outcomesSlideshow.total - 1);
  outcomesSlideshow.index = clamped;
  updateOutcomesSlideshowUi();
  if (trackAnalytics && outcomesSlideshow.isOpen) {
    jcpDemoTrack('demo_outcomes_slide', clamped + 1);
  }
  if (restartAuto && outcomesSlideshow.isOpen) {
    startOutcomesAutoRotate();
  }
}

function stopOutcomesAutoRotate() {
  if (outcomesSlideshow.autoTimer) {
    clearInterval(outcomesSlideshow.autoTimer);
    outcomesSlideshow.autoTimer = null;
  }
}

function startOutcomesAutoRotate() {
  stopOutcomesAutoRotate();
  if (!outcomesSlideshow.isOpen) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  outcomesSlideshow.autoTimer = setInterval(() => {
    if (!outcomesSlideshow.isOpen) {
      stopOutcomesAutoRotate();
      return;
    }
    stepOutcomesSlide(1, { trackAnalytics: false, restartAuto: false });
  }, OUTCOMES_AUTO_ROTATE_MS);
}

function stopOutcomesConfetti() {
  if (outcomesConfettiFrame) {
    cancelAnimationFrame(outcomesConfettiFrame);
    outcomesConfettiFrame = null;
  }
  const canvas = document.getElementById('demoOutcomesConfetti');
  if (canvas) canvas.remove();
}

function fireOutcomesConfetti() {
  stopOutcomesConfetti();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'demoOutcomesConfetti';
  canvas.className = 'demo-outcomes-confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const colors = ['#ff503e', '#ff7a59', '#fbbf24', '#34d399', '#60a5fa', '#ffffff', '#f472b6'];
  const particleCount = width < 768 ? 90 : 140;
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.4,
      vx: (Math.random() - 0.5) * 5,
      vy: Math.random() * 4 + 3,
      w: Math.random() * 7 + 4,
      h: Math.random() * 4 + 3,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.18 + Math.random() * 0.1,
      drag: 0.992,
      life: 1,
      decay: 0.005 + Math.random() * 0.004,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.04 + Math.random() * 0.03,
    });
  }

  const start = performance.now();
  const maxDuration = 3200;

  function tick(now) {
    ctx.clearRect(0, 0, width, height);
    let alive = 0;

    for (const particle of particles) {
      particle.sway += particle.swaySpeed;
      particle.vx += Math.sin(particle.sway) * 0.08;
      particle.vy += particle.gravity;
      particle.vx *= particle.drag;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rot += particle.vr;
      particle.life -= particle.decay;

      if (particle.life <= 0 || particle.y > height + 40) continue;
      alive++;

      ctx.save();
      ctx.globalAlpha = Math.min(1, particle.life);
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.rot);
      ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.w / 2, -particle.h / 2, particle.w, particle.h);
      ctx.restore();
    }

    if (alive > 0 && now - start < maxDuration) {
      outcomesConfettiFrame = requestAnimationFrame(tick);
    } else {
      stopOutcomesConfetti();
    }
  }

  outcomesConfettiFrame = requestAnimationFrame(tick);
}

function ensureDirectoryCardStyles() {
  if (document.getElementById('jcp-directory-cards-css')) return;
  const base = (window.JCP_ASSET_BASE || '').replace(/\/$/, '');
  if (!base) return;
  const link = document.createElement('link');
  link.id = 'jcp-directory-cards-css';
  link.rel = 'stylesheet';
  link.href = `${base}/directory/directory.css`;
  document.head.appendChild(link);
}

function openOutcomesSlideshow() {
  const modal = $('demoOutcomesModal');
  if (!modal) return;

  ensureDirectoryCardStyles();

  hideDemoOutcomesInline();
  outcomesSlideshow.isOpen = true;
  outcomesSlideshow.index = 0;

  renderOutcomesSlides();
  wireOutcomesSlideshow();
  setOutcomesSlide(0, { trackAnalytics: false, restartAuto: true });

  modal.hidden = false;
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('jcp-outcomes-modal-open');
  hideOutcomesCtaDock();
  setMobileGuideCollapsed(true);
  updateMobileLayoutMetrics();
  hideMobileSpotlight();
  updateGuidedCoachBackdrop();
  jcpDemoTrack('demo_outcomes_opened', 6);

  requestAnimationFrame(() => {
    modal.classList.add('is-visible');
    fireOutcomesConfetti();
  });
  syncMobileGuideChrome();
}

function showOutcomesCtaDock() {
  if (tour.stepKey !== 'step6' || !isGuidedDemoRun()) return;
  document.body.classList.add('jcp-outcomes-cta-dock');
  setMobileGuideCollapsed(false);
  updateMobileLayoutMetrics();
  syncMobileGuideChrome();
}

function hideOutcomesCtaDock() {
  document.body.classList.remove('jcp-outcomes-cta-dock');
}

function completeDemoConversion() {
  jcpDemoTrack('demo_outcomes_completed', 6);
  try {
    if (window.parent && window.parent !== window) {
      const params = new URLSearchParams(window.location.search || '');
      if (params.get('embed') === '1') {
        window.parent.postMessage({ type: 'jcp-demo-embed', event: 'outcomes_completed' }, window.location.origin);
      }
    }
  } catch (e) {}
  if (outcomesSlideshow.isOpen) {
    closeOutcomesSlideshow({ keepDock: false });
  }
  hideOutcomesCtaDock();
  state.isFinalStep = true;
  markDemoIntakeComplete();
  showPostDemoPanel();
}

function closeOutcomesSlideshow({ keepDock = true } = {}) {
  const modal = $('demoOutcomesModal');
  if (!modal || modal.hidden) return;

  stopOutcomesAutoRotate();
  stopOutcomesConfetti();
  outcomesSlideshow.isOpen = false;
  modal.classList.remove('is-visible');
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('jcp-outcomes-modal-open');
  if (keepDock && tour.stepKey === 'step6' && isGuidedDemoRun()) {
    showOutcomesCtaDock();
  } else {
    syncMobileGuideChrome();
  }
}

function finishOutcomesSlideshow() {
  completeDemoConversion();
}

function ensureOutcomesFooterButtons() {
  const modal = $('demoOutcomesModal');
  if (!modal) return;

  const card = modal.querySelector('.demo-outcomes-modal__card');
  if (!card) return;

  const header = card.querySelector('.demo-outcomes-modal__header');
  const legacySubtitle = card.querySelector('.demo-outcomes-modal__subtitle');
  if (legacySubtitle) legacySubtitle.remove();

  // Eyebrow badge (icon + clearer status copy) for cached markup
  let eyebrow = header?.querySelector('.demo-outcomes-modal__eyebrow');
  if (!eyebrow && header) {
    eyebrow = document.createElement('p');
    eyebrow.className = 'demo-outcomes-modal__eyebrow';
    header.prepend(eyebrow);
  }
  if (eyebrow) {
    eyebrow.innerHTML =
      '<span class="demo-outcomes-modal__eyebrow-icon" aria-hidden="true">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.75">' +
      '<path d="M20 6L9 17l-5-5"/></svg></span>Proof generated from this job';
  }

  const titleEl = $('demoOutcomesModalTitle');
  if (titleEl) {
    const t = titleEl.textContent || '';
    if (/this job ran on autopilot|this check-in produced/i.test(t)) {
      titleEl.textContent = 'See what one job just created.';
    }
  }

  let subEl = $('demoOutcomesModalSub');
  if (!subEl) {
    subEl = document.createElement('p');
    subEl.className = 'demo-outcomes-modal__sub';
    subEl.id = 'demoOutcomesModalSub';
    titleEl?.after(subEl);
  }
  if (subEl) {
    subEl.textContent = 'Swipe through the 6 marketing assets JobCapturePro created from one job.';
  }

  let channelEl = $('demoOutcomesActiveLabel');
  if (!channelEl && header) {
    channelEl = document.createElement('p');
    channelEl.className = 'demo-outcomes-modal__channel';
    channelEl.id = 'demoOutcomesActiveLabel';
    channelEl.setAttribute('aria-live', 'polite');
    const counter = $('demoOutcomesSlideCounter');
    if (counter) header.insertBefore(channelEl, counter);
    else header.appendChild(channelEl);
  }
  if (channelEl && !channelEl.textContent.trim()) {
    channelEl.textContent = OUTCOMES_SLIDE_LABELS[outcomesSlideshow.index] || OUTCOMES_SLIDE_LABELS[0];
  }

  let footer = card.querySelector('.demo-outcomes-modal__footer');
  if (!footer) {
    footer = document.createElement('div');
    footer.className = 'demo-outcomes-modal__footer';
    card.appendChild(footer);
  }

  let imagine = footer.querySelector('.demo-outcomes-modal__imagine');
  if (!imagine) {
    imagine = document.createElement('p');
    imagine.className = 'demo-outcomes-modal__imagine';
    footer.prepend(imagine);
  }
  imagine.textContent = 'Ready to put every finished job to work?';

  $('demoOutcomesNextCta')?.remove();
  footer.querySelectorAll('.demo-outcomes-modal__next').forEach((el) => el.remove());

  ensureOutcomesNavButtons(card);

  const legacyFinish = $('demoOutcomesFinishCta');
  if (legacyFinish && legacyFinish.tagName === 'BUTTON' && !$('demoOutcomesStartFreeCta')) {
    const link = document.createElement('a');
    link.id = 'demoOutcomesStartFreeCta';
    link.className = 'btn btn-primary demo-outcomes-modal__finish demo-outcomes-modal__finish--solo jcp-trial-cta-stacked';
    link.dataset.outcomesAction = 'start_free';
    link.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_outcomes'));
    legacyFinish.replaceWith(link);
    ensureStackedStartFreeTrialCta(link);
  }

  if (!$('demoOutcomesStartFreeCta') && !$('demoOutcomesFinishCta')) {
    const start = document.createElement('a');
    start.id = 'demoOutcomesStartFreeCta';
    start.className = 'btn btn-primary demo-outcomes-modal__finish demo-outcomes-modal__finish--solo jcp-trial-cta-stacked';
    start.dataset.outcomesAction = 'start_free';
    start.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_outcomes'));
    footer.appendChild(start);
    ensureStackedStartFreeTrialCta(start);
  } else {
    const startFree = $('demoOutcomesStartFreeCta') || $('demoOutcomesFinishCta');
    startFree?.classList.add('demo-outcomes-modal__finish--solo');
    ensureStackedStartFreeTrialCta(startFree);
  }

  ensureOutcomesSoftAssist(card);

  const caseStudyLabel = 'Apply for the FREE 90-Day Case Study';
  const caseStudyHref = jcpAppendAttributionToUrl('/case-study/', { utm_content: 'demo_outcomes_last_resort' });
  const expertHref = jcpAppendAttributionToUrl('/personalized-demo/');

  let alt = card.querySelector('.demo-outcomes-modal__alt-ctas');
  if (!alt) {
    alt = document.createElement('div');
    alt.className = 'demo-outcomes-modal__alt-ctas';
    card.appendChild(alt);
  }

  let last = alt.querySelector('.demo-outcomes-modal__last-resort') || card.querySelector('.demo-outcomes-modal__last-resort');
  if (!last) {
    last = document.createElement('p');
    last.className = 'demo-outcomes-modal__last-resort';
  }
  if (last.parentElement !== alt) alt.appendChild(last);

  if (!$('demoOutcomesCaseStudy')) {
    const cs = document.createElement('a');
    cs.id = 'demoOutcomesCaseStudy';
    cs.className = 'demo-outcomes-modal__last-resort-btn';
    cs.href = caseStudyHref;
    cs.textContent = caseStudyLabel;
    last.prepend(cs);
  } else {
    const csBtn = $('demoOutcomesCaseStudy');
    csBtn.textContent = caseStudyLabel;
    csBtn.setAttribute('href', caseStudyHref);
    if (csBtn.parentElement !== last) last.prepend(csBtn);
  }

  let note = last.querySelector('.demo-outcomes-modal__last-resort-note');
  if (!note) {
    note = document.createElement('span');
    note.className = 'demo-outcomes-modal__last-resort-note';
    last.appendChild(note);
  }
  note.textContent = 'Selecting 10 businesses · Applications filling up';

  let more = alt.querySelector('.demo-outcomes-modal__more') || card.querySelector('.demo-outcomes-modal__more');
  if (!more) {
    more = document.createElement('p');
    more.className = 'demo-outcomes-modal__more';
  }
  // Expert is always last under the case-study option.
  if (more.parentElement !== alt) alt.appendChild(more);
  else alt.appendChild(more);

  if (!$('demoOutcomesMoreOptions')) {
    const link = document.createElement('a');
    link.id = 'demoOutcomesMoreOptions';
    link.className = 'demo-outcomes-modal__more-btn';
    link.href = expertHref;
    link.textContent = 'Talk to a JCP Expert';
    more.appendChild(link);
  } else {
    const moreBtn = $('demoOutcomesMoreOptions');
    if (moreBtn.tagName === 'BUTTON') {
      const link = document.createElement('a');
      link.id = 'demoOutcomesMoreOptions';
      link.className = 'demo-outcomes-modal__more-btn';
      link.href = expertHref;
      link.textContent = 'Talk to a JCP Expert';
      moreBtn.replaceWith(link);
    } else {
      moreBtn.setAttribute('href', expertHref);
      moreBtn.removeAttribute('data-outcomes-action');
      moreBtn.textContent = 'Talk to a JCP Expert';
      if (moreBtn.parentElement !== more) more.appendChild(moreBtn);
    }
  }

  syncDemoStartFreeCtas();
}

function ensureOutcomesNavButtons(card) {
  let stage = card.querySelector('.demo-outcomes-modal__stage');
  const viewport = $('demoOutcomesViewport');
  if (!viewport) return;

  if (!stage) {
    stage = document.createElement('div');
    stage.className = 'demo-outcomes-modal__stage';
    viewport.parentNode.insertBefore(stage, viewport);
    stage.appendChild(viewport);
  }

  let controls = stage.querySelector('.demo-outcomes-modal__controls');
  if (!controls) {
    controls = document.createElement('div');
    controls.className = 'demo-outcomes-modal__controls';
    stage.appendChild(controls);
  }

  // Migrate legacy side arrows into the bottom controls row.
  const prev = $('demoOutcomesPrevBtn');
  const next = $('demoOutcomesNextBtn');
  const dots = $('demoOutcomesDots');
  if (prev && prev.parentElement !== controls) controls.appendChild(prev);
  if (dots && dots.parentElement !== controls) controls.appendChild(dots);
  if (next && next.parentElement !== controls) controls.appendChild(next);

  if (!$('demoOutcomesPrevBtn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'demoOutcomesPrevBtn';
    btn.className = 'demo-outcomes-modal__nav demo-outcomes-modal__nav--prev';
    btn.dataset.outcomesAction = 'prev';
    btn.setAttribute('aria-label', 'Previous result');
    btn.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    controls.insertBefore(btn, controls.firstChild);
  }

  if (!$('demoOutcomesDots')) {
    const dotsEl = document.createElement('div');
    dotsEl.id = 'demoOutcomesDots';
    dotsEl.className = 'demo-outcomes-modal__dots';
    dotsEl.setAttribute('role', 'tablist');
    dotsEl.setAttribute('aria-label', 'Outcome slides');
    const prevBtn = $('demoOutcomesPrevBtn');
    if (prevBtn && prevBtn.nextSibling) controls.insertBefore(dotsEl, prevBtn.nextSibling);
    else controls.appendChild(dotsEl);
  }

  if (!$('demoOutcomesNextBtn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'demoOutcomesNextBtn';
    btn.className = 'demo-outcomes-modal__nav demo-outcomes-modal__nav--next';
    btn.dataset.outcomesAction = 'next';
    btn.setAttribute('aria-label', 'Next result');
    btn.innerHTML =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';
    controls.appendChild(btn);
  }
}

function formatUsPhoneInput(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function persistDemoUserPhone(phone) {
  const cleaned = String(phone || '').trim();
  try {
    demoUser.phone = cleaned;
    const stored = JSON.parse(localStorage.getItem('demoUser') || '{}') || {};
    stored.phone = cleaned;
    localStorage.setItem('demoUser', JSON.stringify(stored));
  } catch (e) {
    demoUser.phone = cleaned;
  }
}

function persistDemoUserFirstName(name) {
  const cleaned = String(name || '').trim();
  try {
    clearPlaceholderIdentityForCustomFirstName(demoUser, cleaned);
    const storedRaw = JSON.parse(localStorage.getItem('demoUser') || '{}') || {};
    const stored = storedRaw && typeof storedRaw === 'object' && !Array.isArray(storedRaw)
      ? storedRaw
      : {};
    clearPlaceholderIdentityForCustomFirstName(stored, cleaned);
    localStorage.setItem('demoUser', JSON.stringify(stored));
  } catch (e) {
    clearPlaceholderIdentityForCustomFirstName(demoUser, cleaned);
  }
  try {
    const greeting = document.querySelector('.greeting');
    if (greeting && typeof formatDemoGreetingHtml === 'function') {
      greeting.innerHTML = formatDemoGreetingHtml();
    }
    if (typeof updateProfilePersonalization === 'function') {
      updateProfilePersonalization();
    }
  } catch (e) {}
}

function enrichContactWithPhone(phone, firstNameOverride) {
  const email = (demoUser && demoUser.email) || '';
  if (!email || !phone || isPlaceholderDemoEmail(email)) return;
  const surveyUrl =
    (window.JCP_DEMO_SURVEY && window.JCP_DEMO_SURVEY.rest_url) ||
    `${(window.JCP_CONFIG && window.JCP_CONFIG.baseUrl) || window.location.origin}/wp-json/jcp/v1/demo-survey-submit`;
  const firstName = String(firstNameOverride || demoUser.firstName || '').trim();
  const attr =
    window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function'
      ? window.JCPLeadAttribution.getPayload() || {}
      : {};
  let surveySessionId = '';
  try {
    surveySessionId = sessionStorage.getItem('jcp_demo_session_id') || '';
  } catch (eSid) {}
  const body = {
    event: 'demo-phone-entered',
    email,
    phone,
    first_name: firstName,
    last_name: (demoUser.lastName || '').trim(),
    company: isPlaceholderDemoBusiness(demoUser.businessName)
      ? ''
      : String(demoUser.businessName).trim(),
    business_type: (demoUser.niche || '').trim(),
    survey_session_id: surveySessionId,
    funnel_version: attr.funnel_version || 'demo_survey_v1',
    survey_version: '1',
    ...attr,
  };
  try {
    const q = new URLSearchParams(location.search);
    const qa =
      q.get('jcp_qa') === '1' ||
      q.get('jcp_internal') === '1' ||
      String(q.get('utm_source') || '').toLowerCase() === 'qa' ||
      !!String(attr.qa_trace_id || q.get('qa_trace_id') || '').trim() ||
      String(attr.utm_source || '').toLowerCase() === 'qa' ||
      (window.JCPPostHog && typeof window.JCPPostHog.isQaTraffic === 'function' && window.JCPPostHog.isQaTraffic(attr));
    if (qa) {
      body.is_qa = true;
      body.jcp_qa = '1';
      if (!body.qa_trace_id) body.qa_trace_id = 'qa_demo_phone_' + Date.now();
    }
  } catch (eQa) {}
  try {
    fetch(surveyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {});
  } catch (e) {}
}

function getOutcomesSoftAssistValues() {
  const phoneInput = $('demoOutcomesPhone');
  const phoneRaw = String(phoneInput?.value || '').trim();
  const digits = phoneRaw.replace(/\D/g, '');
  const firstName = String((demoUser && demoUser.firstName) || '').trim();
  return { phoneInput, firstName, phoneRaw, digits };
}

/**
 * Persist optional phone from outcomes soft-assist (name comes from personalize step).
 * @param {{ silent?: boolean, requirePhone?: boolean }} opts
 * @returns {'ok'|'need_phone'|'empty'}
 */
function flushOutcomesSoftAssist(opts = {}) {
  const { silent = false, requirePhone = false } = opts;
  const status = $('demoOutcomesAssistStatus') || $('demoOutcomesPhoneStatus');
  const { phoneInput, firstName, digits } = getOutcomesSoftAssistValues();

  if (digits.length === 0) {
    if (!silent && status) {
      status.textContent = requirePhone
        ? 'Add a mobile number for the tip — or just start your free trial above.'
        : '';
    }
    return digits.length === 0 && requirePhone ? 'need_phone' : 'empty';
  }

  if (digits.length < 10) {
    if (!silent && status) {
      status.textContent = requirePhone
        ? 'Add a 10-digit mobile for the tip — or just start your free trial above.'
        : 'Add a full 10-digit mobile, or skip and start your trial.';
    }
    return 'need_phone';
  }

  const formatted = formatUsPhoneInput(digits);
  if (phoneInput) phoneInput.value = formatted;
  persistDemoUserPhone(formatted);
  enrichContactWithPhone(formatted, firstName);
  syncDemoStartFreeCtas();
  if (!silent && status) {
    status.textContent = firstName
      ? `Thanks ${firstName.split(' ')[0]} — tip coming to your phone.`
      : 'Got it — tip coming to your phone.';
  }
  return 'ok';
}

function ensureOutcomesSoftAssist(card) {
  // CRO: remove SMS/phone soft-assist from the final conversion modal only.
  // Keep flush/enrich helpers available for other callers (e.g. trial handoff).
  const wrap =
    $('demoOutcomesSoftAssist') ||
    $('demoOutcomesPhoneCapture') ||
    card?.querySelector?.('.demo-outcomes-modal__assist');
  wrap?.remove();
}

/** @deprecated Use ensureOutcomesSoftAssist */
function ensureOutcomesPhoneCapture(card) {
  ensureOutcomesSoftAssist(card);
}

function wireOutcomesSlideshow() {
  const modal = $('demoOutcomesModal');
  if (!modal) return;

  ensureOutcomesFooterButtons();

  modal.querySelectorAll('.demo-outcomes-modal__actions').forEach((el) => el.remove());
  modal.querySelectorAll('#demoOutcomesStartCta, #demoOutcomesPrimaryCta, #demoOutcomesPrev, #demoOutcomesNext, #demoOutcomesFinish').forEach((el) => {
    el.remove();
  });

  if (modal.dataset.bound !== '1') {
    modal.dataset.bound = '1';
    modal.addEventListener('click', onOutcomesModalClick);

    $('demoOutcomesMoreOptions')?.addEventListener('click', () => {
      jcpDemoTrack('cta_clicked', null, { cta: 'personalized_demo', source: 'demo_outcomes_modal', label: 'Talk to a JCP Expert' }, { keepalive: true });
    });

    $('demoOutcomesCaseStudy')?.addEventListener('click', () => {
      jcpDemoTrack('cta_clicked', null, { cta: 'case_study', source: 'demo_outcomes_modal', label: 'Apply for the FREE 90-Day Case Study' }, { keepalive: true });
      jcpDemoPushDataLayerAlias('case_study_cta', null, { source: 'demo_outcomes_modal' });
    });

    $('demoOutcomesDots')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-slide]');
      if (!btn) return;
      setOutcomesSlide(parseInt(btn.dataset.slide, 10));
    });

    $('demoOutcomesTrack')?.addEventListener('click', (e) => {
      const link = e.target.closest('.outcomes-directory-view-link');
      if (!link) return;
      jcpDemoTrack('cta_clicked', null, { cta: 'view_directory', source: 'demo_outcomes_modal' });
    });

    const viewport = $('demoOutcomesViewport');
    if (viewport) {
      viewport.addEventListener('touchstart', (e) => {
        outcomesSlideshow.touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      viewport.addEventListener('touchend', (e) => {
        const delta = e.changedTouches[0].screenX - outcomesSlideshow.touchStartX;
        if (Math.abs(delta) < 40) return;
        if (delta < 0) stepOutcomesSlide(1);
        else stepOutcomesSlide(-1);
      }, { passive: true });
    }

    document.addEventListener('keydown', (e) => {
      if (!outcomesSlideshow.isOpen) return;
      if (e.key === 'Escape') closeOutcomesSlideshow();
      if (e.key === 'ArrowRight') stepOutcomesSlide(1);
      if (e.key === 'ArrowLeft') stepOutcomesSlide(-1);
    });
  }
}

function getDemoAppScrollParents() {
  const activeApp = document.querySelector('.app-screen.active');
  const contentArea = activeApp?.querySelector('.content-area');
  const scrollableScreens = new Set([
    'edit-screen',
    'new-screen',
    'review-request-options-screen',
  ]);

  // Guided phone UI (mobile fullscreen OR desktop phone shell): scroll the active content-area.
  if (isGuidedDemoRun() && activeApp && scrollableScreens.has(activeApp.id) && contentArea) {
    return [contentArea];
  }

  const screen = document.querySelector('.iphone-frame .screen');
  const parents = [];
  if (contentArea) parents.push(contentArea);
  if (screen) parents.push(screen);
  return parents;
}

function resetGuidedMobileScroll() {
  if (!isGuidedDemoRun()) return;
  // Only reset on true mobile layout — desktop keeps prior scroll (e.g. after Publish).
  if (!document.body.classList.contains('is-mobile-mode')) return;
  const screen = document.querySelector('.iphone-frame .screen');
  if (screen) screen.scrollTop = 0;
  const contentArea = document.querySelector('.app-screen.active .content-area');
  if (contentArea) contentArea.scrollTop = 0;
}

function getMobileStepperTop() {
  const stepper = $('mobile-stepper');
  if (!stepper || stepper.classList.contains('is-collapsed')) {
    return window.innerHeight;
  }
  const style = window.getComputedStyle(stepper);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return window.innerHeight;
  }
  return stepper.getBoundingClientRect().top;
}

function getGuidedVisibleBottom(scrollParent) {
  const parentRect = scrollParent.getBoundingClientRect();
  const stepperTop = getMobileStepperTop();
  const screen = document.querySelector('.iphone-frame .screen');
  const screenBottom = screen ? screen.getBoundingClientRect().bottom : parentRect.bottom;
  return Math.min(parentRect.bottom, stepperTop, screenBottom);
}

function scrollGuidedControlIntoView(target, extraGap = 10) {
  if (!target || !isGuidedDemoRun()) return;

  const parents = getDemoAppScrollParents();
  if (!parents.length) return;

  const scrollParent = parents[0];
  const targetRect = target.getBoundingClientRect();
  const parentRect = scrollParent.getBoundingClientRect();
  const maxVisibleBottom = getGuidedVisibleBottom(scrollParent) - extraGap;

  if (targetRect.bottom > maxVisibleBottom) {
    scrollParent.scrollTop += targetRect.bottom - maxVisibleBottom;
  } else if (targetRect.top < parentRect.top + 8) {
    scrollParent.scrollTop += targetRect.top - parentRect.top - 8;
  }

  // The phone frame clips even when the inner content-area doesn't scroll.
  const screen = document.querySelector('.iphone-frame .screen');
  if (screen && screen !== scrollParent) {
    const after = target.getBoundingClientRect();
    const screenBottom = Math.min(screen.getBoundingClientRect().bottom, getMobileStepperTop()) - extraGap;
    if (after.bottom > screenBottom) {
      screen.scrollTop += after.bottom - screenBottom;
    }
  }
}

function scrollGuidedStepTarget(stepKey) {
  if (!isGuidedDemoRun()) return;
  if (!stepKey || stepKey === 'step6') return;

  // Step 4 owns its own paced scroll (description → Publish).
  if (stepKey === 'step4') return;

  const selector = tour.anchors[stepKey];
  const target = selector ? document.querySelector(selector) : null;
  if (!target) return;

  const gap = stepKey === 'step5' ? 28 : 10;
  const run = () => {
    scrollGuidedControlIntoView(target, gap);
    positionMobileSpotlight();
  };

  updateMobileLayoutMetrics();
  requestAnimationFrame(run);
  setTimeout(run, 280);
  // Desktop publish overlay / layout settle can lag — second pass for Request Review.
  if (stepKey === 'step5') {
    setTimeout(run, 560);
  }
}

function scrollDemoTargetIntoView(target, extraGap = 12) {
  if (!target) return;
  if (isGuidedDemoRun()) {
    scrollGuidedControlIntoView(target, extraGap);
    return;
  }

  const stepperTop = getMobileStepperTop();

  getDemoAppScrollParents().forEach((scrollParent) => {
    const parentRect = scrollParent.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const visibleBottom = Math.min(parentRect.bottom, stepperTop) - extraGap;

    if (targetRect.bottom > visibleBottom) {
      scrollParent.scrollTo({
        top: scrollParent.scrollTop + (targetRect.bottom - visibleBottom),
        behavior: 'smooth',
      });
      return;
    }

    if (targetRect.top < parentRect.top + 12) {
      scrollParent.scrollTo({
        top: Math.max(0, scrollParent.scrollTop + (targetRect.top - parentRect.top) - 12),
        behavior: 'smooth',
      });
    }
  });
}

function buildDirectoryPreview() {
  const businessName = demoUser.businessName || 'Your Business';
  const nicheLabel = demoUser.niche
    ? demoUser.niche
        .replace(/-/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase())
    : 'Service';
  const ownerLabel = demoUser.firstName ? `Owner: ${demoUser.firstName}` : 'Owner: Local Operator';

  return `
    <li><img src="${assetBase}/shared/assets/icons/lucide/badge-check.svg" class="lucide-icon lucide-icon-sm" alt=""> Verified via Live Jobs</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/building.svg" class="lucide-icon lucide-icon-sm" alt=""> ${businessName}</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/briefcase.svg" class="lucide-icon lucide-icon-sm" alt=""> ${nicheLabel}</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/user.svg" class="lucide-icon lucide-icon-sm" alt=""> ${ownerLabel}</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/activity.svg" class="lucide-icon lucide-icon-sm" alt=""> Status: Active</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/clock.svg" class="lucide-icon lucide-icon-sm" alt=""> Last verified job: Just now</li>
    <li><img src="${assetBase}/shared/assets/icons/lucide/trending-up.svg" class="lucide-icon lucide-icon-sm" alt=""> Ranking improves with continued job activity</li>
  `;
}

function unlockDirectoryButton() {
  // Directory click-through is disabled sitewide — never reveal this CTA.
  const btn = document.getElementById('btnViewDirectory');
  if (!btn) return;
  btn.classList.add('is-hidden');
  btn.setAttribute('hidden', '');
  btn.setAttribute('aria-hidden', 'true');
  btn.setAttribute('tabindex', '-1');
}

async function sendReviewRequest() {
  if (isGuidedDemoRun()) {
    openDemoReviewModal();
    return;
  }

  // Legacy path (non-guided)
  document.getElementById('review-empty')?.remove();

  // Metrics
  state.metrics.reviews++;
  safeText('metric-reviews', String(state.metrics.reviews));

  pulse('sim-review');

  document.getElementById('feed-review')?.insertAdjacentHTML('afterbegin', `
    <div class="feed-card">
      <div class="feed-image"><img src="${demoPhotos[0]}" alt="Job" width="400" height="300" loading="lazy"></div>
      <div class="feed-content">
        <h4>Review Request Shown</h4>
        <p>QR code presented on site</p>
      </div>
    </div>
  `);

  await wait(1100);

  pulse('sim-google');
  document.getElementById('feed-google')?.insertAdjacentHTML('afterbegin', `
    <div class="feed-card">
      <div class="feed-image"><img src="${demoPhotos[0]}" alt="Job" width="400" height="300" loading="lazy"></div>
      <div class="feed-content">
        <h4>⭐ 5-Star Review Received</h4>
        <p>"Great service!"</p>
      </div>
    </div>
  `);

  // Unlock all simulator interactions
  lockBackButtons(false);
  document.querySelectorAll('.is-disabled').forEach(el => {
    el.classList.remove('is-disabled');
    el.disabled = false;
  });

  // Unlock directory CTA with animation
  unlockDirectoryButton();

  // Re-anchor tour
  updateTourFloating();

  // Return to home state
  setScreen('home-screen');
  // Advance to Directory step
  setTourStep('step6');

  renderHomeCheckins();

  // Update top CTA
  const headerCta = document.getElementById('btnNext');
  if (headerCta) {
    ensureStackedStartFreeTrialCta(headerCta, { arrow: true });
    headerCta.onclick = () => {
      goToDemoStartFree('demo_header_complete');
    };
  }
}


/* =========================================================
   Edit Existing Check-in
========================================================= */

function openCheckinForEdit(index, fromArchived = false) {
  const list = fromArchived ? state.archivedCheckins : state.savedCheckins;
  const checkin = list[index];
  if (!checkin) return;

  state.activeCheckinIndex = index;
  state.activeCheckinFromArchived = fromArchived;

  const descriptionField = $('description-field');
  if (descriptionField) {
    descriptionField.value = checkin.summary || 'Replaced water heater.';
  }

  const addressEl = document.querySelector('#edit-screen .location-street');
  const locationEl = document.querySelector('#edit-screen .location-city');
  if (addressEl) addressEl.textContent = checkin.address || getCanonicalStreet();
  if (locationEl) locationEl.textContent = checkin.location || getCanonicalCityState();

  const editGrid = $('edit-photo-grid');
  if (editGrid) {
    editGrid.innerHTML = '';
    if (checkin.image) {
      const photoDiv = document.createElement('div');
      photoDiv.className = 'photo-item';
      photoDiv.innerHTML = `<img src="${checkin.image}" alt="Job photo" width="400" height="300" loading="lazy">`;
      editGrid.appendChild(photoDiv);
    }
  }

  setPublishingState(checkin.publishState === 'published' ? 'published' : 'not_published');
  updateEditMeta(checkin);
  closePublishingSheet();
  closeEditMoreMenu();

  const publishBtn = $('btnSavePublish');
  if (publishBtn) {
    publishBtn.disabled = false;
    publishBtn.classList.remove('is-disabled');
    publishBtn.onclick = saveCheckin;
  }

  updateArchiveButtonUI();
  setScreen('edit-screen');
}

function updateArchiveButtonUI() {
  const btn = $('btnArchiveCheckin');
  const label = $('btnArchiveCheckinLabel');
  if (!btn || !label) return;
  const isNew = state.activeCheckinIndex === null;
  if (state.activeCheckinFromArchived) {
    label.textContent = 'Unarchive';
    btn.title = 'Move back to My Jobs';
    btn.disabled = false;
    btn.classList.remove('is-disabled');
  } else if (isNew) {
    label.textContent = 'Archive Check-In';
    btn.title = 'Publish first to archive';
    btn.disabled = true;
    btn.classList.add('is-disabled');
  } else {
    label.textContent = 'Archive Check-In';
    btn.title = '';
    btn.disabled = false;
    btn.classList.remove('is-disabled');
  }
  if (isDemoMode) {
    btn.classList.add('is-demo-disabled');
  } else {
    btn.classList.remove('is-demo-disabled');
  }

  const normalBtns = $('edit-screen-buttons-normal');
  const archivedBtns = $('edit-screen-buttons-archived');
  if (normalBtns && archivedBtns) {
    if (state.activeCheckinFromArchived) {
      normalBtns.style.display = 'none';
      archivedBtns.style.display = 'flex';
    } else {
      normalBtns.style.display = 'flex';
      archivedBtns.style.display = 'none';
    }
  }
}

function saveArchivedCheckinEdits() {
  if (state.activeCheckinIndex === null || !state.activeCheckinFromArchived) return;
  const checkin = state.archivedCheckins[state.activeCheckinIndex];
  if (!checkin) return;
  const descField = $('description-field');
  if (descField) checkin.summary = descField.value;
  persistCheckins();
  state.activeCheckinIndex = null;
  state.activeCheckinFromArchived = false;
  goToHome();
}

function deleteArchivedCheckin() {
  if (isDemoMode) {
    showDemoRestrictionTooltip($('btnArchivedDelete'), 'Deleting is disabled in the demo');
    return;
  }
  if (state.activeCheckinIndex === null || !state.activeCheckinFromArchived) return;
  state.archivedCheckins.splice(state.activeCheckinIndex, 1);
  persistCheckins();
  state.activeCheckinIndex = null;
  state.activeCheckinFromArchived = false;
  goToHome();
}

const DEMO_REVIEW_URL = 'https://jobcapturepro.com/demo-review';
const DEFAULT_REVIEW_MESSAGE = 'We loved working with you! If you have a moment to leave us a review, it would be greatly appreciated.';

function goToRequestReview() {
  if (isGuidedDemoRun() && tour.stepKey === 'step5') {
    tour.anchors.step5 = '#btnSendReviewLink';
    tour.step5Hint = 'Tap Send Link to send the review request.';
    updateMobileStepperLabel();
  }
  goToReviewRequestOptions('edit-screen');
}

function goToReviewRequestOptions(fromScreen = 'home-screen') {
  state.reviewMethodBackScreen = fromScreen;
  const messageEl = $('request-review-message');
  if (messageEl) messageEl.value = DEFAULT_REVIEW_MESSAGE;
  closeScanReviewSheet();
  setScreen('review-request-options-screen');
}

/** Decorative QR-style SVG seeded from the fake demo URL (not a scannable code). */
function renderDemoReviewQr(container, seedText) {
  if (!container) return;
  const n = 25;
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) { h ^= seedText.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const rand = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const inFinder = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!inFinder(x, y) && rand() > 0.5) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  const finder = (ox, oy) =>
    `<rect x="${ox + 0.5}" y="${oy + 0.5}" width="6" height="6" fill="none" stroke="#111" stroke-width="1"/>` +
    `<rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" fill="#111"/>`;
  container.innerHTML =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">` +
    `<path d="${d}" fill="#111"/>${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
}

function openScanReviewSheet() {
  const overlay = $('scan-review-sheet-overlay');
  if (!overlay) return;
  const qr = $('scan-review-qr');
  if (qr && !qr.firstElementChild) renderDemoReviewQr(qr, DEMO_REVIEW_URL);
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
}

function closeScanReviewSheet() {
  const overlay = $('scan-review-sheet-overlay');
  if (!overlay) return;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
}

function initScanReviewSheet() {
  const overlay = $('scan-review-sheet-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeScanReviewSheet();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay && overlay.classList.contains('is-open')) {
      closeScanReviewSheet();
    }
  });
}

function showReviewToast(message, anchor) {
  const trigger = (anchor && typeof anchor.getBoundingClientRect === 'function')
    ? anchor
    : $('btnSendReviewLink');
  document.querySelectorAll('.demo-review-toast').forEach((el) => el.remove());
  const toast = document.createElement('div');
  toast.className = 'demo-review-toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  document.body.appendChild(toast);

  const margin = 8;
  const rect = trigger ? trigger.getBoundingClientRect() : null;
  const width = toast.offsetWidth;
  const height = toast.offsetHeight;
  let left = rect
    ? rect.left + (rect.width / 2) - (width / 2)
    : (window.innerWidth - width) / 2;
  let top = rect
    ? rect.top - height - margin
    : (window.innerHeight - height) / 2;
  if (rect && top < margin) top = rect.bottom + margin;

  const maxLeft = Math.max(margin, window.innerWidth - width - margin);
  const maxTop = Math.max(margin, window.innerHeight - height - margin);
  left = Math.min(Math.max(margin, left), maxLeft);
  top = Math.min(Math.max(margin, top), maxTop);
  toast.style.left = `${left}px`;
  toast.style.top = `${top}px`;

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 200);
  }, 2000);
}

let sendReviewLinkInFlight = false;

async function sendReviewLink(anchor) {
  if (sendReviewLinkInFlight) return;
  const btn = $('btnSendReviewLink');
  const messageEl = $('request-review-message');
  const text = (messageEl && messageEl.value.trim()) || DEFAULT_REVIEW_MESSAGE;
  const payload = `${text}\n\n${DEMO_REVIEW_URL}`;

  sendReviewLinkInFlight = true;
  if (btn) btn.disabled = true;
  try {
    if (isDemoMode) {
      // Demo never uses the OS share sheet — toast only.
      showReviewToast('Link ready — sharing is simulated in the demo', anchor);
      if (isGuidedDemoRun() && tour.stepKey === 'step5') {
        await wait(900);
        await completeGuidedReviewFlow();
      }
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({ text: payload });
        return;
      } catch (e) { /* user cancelled or failed */ }
    }
    try {
      await navigator.clipboard.writeText(payload);
      showReviewToast('Review link copied', anchor);
    } catch (e) {
      showReviewToast('Copy this message to send your review link', anchor);
    }
  } finally {
    sendReviewLinkInFlight = false;
    if (btn) btn.disabled = false;
  }
}

function goBackFromReviewMethod() {
  const backTo = state.reviewMethodBackScreen || 'home-screen';
  if (backTo === 'edit-screen') {
    goBackToEdit();
    return;
  }
  goToHome();
}

function getCurrentCheckinForReview() {
  if (state.activeCheckinIndex !== null && state.activeCheckinFromArchived) return state.archivedCheckins[state.activeCheckinIndex];
  if (state.activeCheckinIndex !== null) return state.savedCheckins[state.activeCheckinIndex];
  if (state.savedCheckins.length > 0) return state.savedCheckins[state.savedCheckins.length - 1];
  return null;
}

function goBackToEdit() {
  resetStep5ReviewTarget();
  updateMobileStepperLabel();
  setScreen('edit-screen');
}

function submitReviewRequestFromScreen() {
  state.metrics.reviews++;
  safeText('metric-reviews', String(state.metrics.reviews));
  goToHome();
}

function archiveCheckin() {
  if (isDemoMode) {
    showDemoRestrictionTooltip($('btnArchiveCheckin'), 'Archiving is disabled in the demo');
    return;
  }
  if (state.activeCheckinFromArchived) {
    const checkin = state.archivedCheckins[state.activeCheckinIndex];
    if (checkin) {
      state.archivedCheckins.splice(state.activeCheckinIndex, 1);
      state.savedCheckins.push(checkin);
      persistCheckins();
    }
  } else {
    const checkin = state.savedCheckins[state.activeCheckinIndex];
    if (checkin) {
      state.savedCheckins.splice(state.activeCheckinIndex, 1);
      state.archivedCheckins.push(checkin);
      persistCheckins();
    }
  }
  state.activeCheckinIndex = null;
  state.activeCheckinFromArchived = false;
  goToHome();
}

function setHomeTab(tab) {
  if (isDemoMode && (tab === 'archived' || tab === 'team')) {
    const tabEl = document.getElementById(tab === 'team' ? 'tab-team' : 'tab-archived');
    softBlockDemoAction(tabEl, tab === 'team' ? 'Team view is disabled in the demo' : 'Archived list is disabled in the demo');
    return;
  }
  state.homeActiveTab = tab;
  document.querySelectorAll('.action-tiles [data-tab]').forEach((el) => {
    const isActive = el.getAttribute('data-tab') === tab;
    el.classList.toggle('btn-primary', isActive);
    el.classList.toggle('btn-secondary', !isActive);
  });
  renderHomeCheckins();
}

/* =========================================================
   Unified Advance (Desktop + Mobile)
========================================================= */

function advanceDemo() {
  switch (tour.stepKey) {
    case 'step1':
      goToHome();
      setTourStep('step2');
      break;

    case 'step2':
      goToNew();
      setTourStep('step3');
      break;

    case 'step3':
      if (state.photoCount === 0) {
        openDemoCamera();
      } else {
        processPhotos();
      }
      break;

    case 'step4':
      saveCheckin();
      break;

    case 'step5':
      goToRequestReview();
      break;

    case 'step6':
      if (!outcomesSlideshow.isOpen) {
        openOutcomesSlideshow();
      } else {
        finishOutcomesSlideshow();
      }
      break;

    default:
      return;
  }
}

function resetGuidedDemoFeeds() {
  initializeWebsite();
  const feedResets = [
    {
      id: 'feed-google',
      html: `<div class="empty-state" id="google-empty"><h3>No posts yet</h3><p>Posts appear after a job is published.</p></div>`,
    },
    {
      id: 'feed-facebook',
      html: `<div class="empty-state" id="facebook-empty"><h3>No updates yet</h3><p>Updates appear after a job is published.</p></div>`,
    },
    {
      id: 'feed-review',
      html: `<div class="empty-state" id="review-empty"><h3>No reviews yet</h3><p>Reviews appear after a request is sent.</p></div>`,
    },
  ];
  feedResets.forEach(({ id, html }) => {
    const el = $(id);
    if (el) el.innerHTML = html;
  });
}

function resetGuidedEditScreen() {
  const publishBtn = $('btnSavePublish');
  if (publishBtn) {
    publishBtn.disabled = false;
    publishBtn.classList.remove('is-disabled');
    publishBtn.textContent = 'Save';
    publishBtn.onclick = saveCheckin;
  }
  setPublishingState('not_published');
  closePublishingSheet();
  closeEditMoreMenu();
  state.photoCount = 0;
  state.activeCheckinIndex = null;
  state.activeCheckinFromArchived = false;
  state.comingFromProcessPhotos = false;
  const editGrid = $('edit-photo-grid');
  if (editGrid) editGrid.innerHTML = '';
  const desc = $('description-field');
  if (desc) desc.value = descriptions[0];
}

function restartGuidedDemo() {
  // cta_clicked is fired from the Replay button handler before this runs.
  jcpDemoTrack('demo_replayed', null, { source: 'post_demo_panel' });

  state.isFinalStep = false;
  hidePostDemoPanel();
  document.getElementById('post-demo-bubble')?.classList.add('is-hidden');
  hideDemoOutcomes();
  hideOutcomesCtaDock();
  closeReviewDialog();
  $('demoPublishOverlay')?.classList.remove('active');
  document.body.classList.remove('jcp-publish-modal-open');

  state.hasPublished = false;
  state.guideDisabled = false;
  state.savedCheckins = [];
  state.metrics = { checkins: 12, posts: 36, reviews: 48 };
  safeText('metric-checkins', '12');
  safeText('metric-posts', '36');
  safeText('metric-reviews', '48');
  tour.stepKey = 'step2';
  tour.isHidden = false;
  tour.isMinimized = false;
  mobileGuideCollapsed = false;

  resetGuidedDemoFeeds();
  resetGuidedEditScreen();

  document.querySelectorAll('.app-screen').forEach((s) => s.classList.remove('active'));
  $('login-screen')?.setAttribute('hidden', '');
  $('login-screen')?.setAttribute('aria-hidden', 'true');
  goToHome();
  tour.stepKey = 'step2';
  setTourStep('step2');
  showTour();
  applyFocalPoint();
  syncMobileGuideChrome();
  renderHomeCheckins();
}

function restartTour() {
  if (isGuidedDemoRun()) {
    restartGuidedDemo();
    return;
  }
  window.location.reload();
}


/* =========================================================
   Controls
========================================================= */

function wireControls() {
  $('btnReset')?.addEventListener('click', () => location.reload());
  $('mobileBtnReset')?.addEventListener('click', () => location.reload());

  $('btnRestartLead')?.addEventListener('click', () => location.reload());

  $('btnNext')?.addEventListener('click', () => advanceDemo());
  $('mobileBtnNext')?.addEventListener('click', () => advanceDemo());

  $('btnViewDirectory')?.addEventListener('click', openDirectoryProfileFromDemo);

  $('btnExit')?.addEventListener('click', () => {
    exitGuidedDemoToSurvey();
  });
  $('mobileBtnExit')?.addEventListener('click', () => {
    exitGuidedDemoToSurvey();
  });

  $('btnMobileNext')?.addEventListener('click', () => {
    if (tour.stepKey === 'step6' && !outcomesSlideshow.isOpen) {
      goToDemoStartFree('demo_step6_dock');
      return;
    }
    advanceDemo();
  });

  $('demoOutcomesReopenCta')?.addEventListener('click', () => {
    if (tour.stepKey === 'step6' && !outcomesSlideshow.isOpen) {
      openOutcomesSlideshow();
    }
  });

  $('mobileDemoStartFree')?.addEventListener('click', (e) => {
    e.preventDefault();
    goToDemoStartFree('demo_chrome');
  });

  // Tour box X / minimize: hide coach only. Full demo exit is top-right #mobileDemoExit.
  $('mobileDemoClose')?.addEventListener('click', () => setMobileGuideCollapsed(true));
  $('mobileDemoExit')?.addEventListener('click', () => exitGuidedDemoToSurvey());

  $('mobileGuideMinimize')?.addEventListener('click', () => toggleMobileGuideCollapse());
  $('mobileGuidePill')?.addEventListener('click', () => setMobileGuideCollapsed(false));
  $('guidedCoachBackdrop')?.addEventListener('click', () => setMobileGuideCollapsed(true));

  // Click outside the tour card dismisses the coach (does not exit the demo).
  document.addEventListener('pointerdown', (e) => {
    if (!isGuidedDemoRun() || mobileGuideCollapsed || state.isFinalStep) return;
    if (document.body.classList.contains('jcp-publish-modal-open')) return;
    if (document.body.classList.contains('jcp-review-modal-open')) return;
    if (document.body.classList.contains('jcp-post-demo-open')) return;
    if (document.body.classList.contains('jcp-outcomes-modal-open')) return;
    if (outcomesSlideshow.isOpen) return;
    if (!isClickOutsideGuidedCoach(e.target)) return;
    setMobileGuideCollapsed(true);
  }, true);

  $('btnDemoReviewSend')?.addEventListener('click', () => confirmDemoReviewSend());

  $('btnStartDemo')?.addEventListener('click', () => {
    $('btnStartDemo')?.classList.remove('wiggle-attention');
    goToHome();
    setTourStep('step2');
    applyFocalPoint();
    updateTourFloating();
  });

  (document.getElementById('profile-btn') || document.querySelector('[data-action="profile"]'))?.addEventListener('click', () => {
    if (document.querySelector('[data-action="profile"].is-demo-disabled')) return;
    goToProfile();
  });

  document.querySelectorAll('.action-tiles [data-tab]').forEach((el) => {
    el.addEventListener('click', () => setHomeTab(el.getAttribute('data-tab')));
  });

  const homeSearchInput = $('home-search-input');
  const homeSearchCancel = $('home-search-cancel');
  if (homeSearchInput) {
    const syncSearchChrome = () => {
      const hasQuery = !!homeSearchInput.value.trim();
      if (homeSearchCancel) homeSearchCancel.hidden = !hasQuery;
      document.querySelector('.home-search')?.classList.toggle('is-active', hasQuery || document.activeElement === homeSearchInput);
      renderHomeCheckins();
    };
    homeSearchInput.addEventListener('input', syncSearchChrome);
    homeSearchInput.addEventListener('focus', syncSearchChrome);
    homeSearchInput.addEventListener('blur', () => {
      document.querySelector('.home-search')?.classList.toggle('is-active', !!homeSearchInput.value.trim());
    });
  }
  if (homeSearchCancel) {
    homeSearchCancel.addEventListener('click', () => {
      if (homeSearchInput) homeSearchInput.value = '';
      homeSearchCancel.hidden = true;
      document.querySelector('.home-search')?.classList.remove('is-active');
      renderHomeCheckins();
    });
  }

  $('btnArchiveCheckin')?.addEventListener('click', () => {
    archiveCheckin();
    if (!isDemoMode) closeEditMoreMenu();
  });
  initPublishingSheet();

  document.querySelectorAll('.fab').forEach((fab) => {
    fab.addEventListener('click', (e) => {
      e.preventDefault();
      $('fabNewCheckin')?.classList.remove('fab-attention', 'fab-glow');
      openCreateActionSheet();
    });
  });

  // Prefer JS listeners over inline onclick so photo add works under guided chrome.
  $('uploadBtnCamera')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openDemoCamera();
  });
  $('uploadBtnGallery')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    addPhotos();
  });
  // Legacy/extra buttons with data-action still add a photo (gallery-style).
  document.querySelectorAll('[data-action="add-photos"]').forEach((btn) => {
    if (btn.id === 'uploadBtnCamera' || btn.id === 'uploadBtnGallery') return;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      addPhotos();
    });
  });

  $('demoCameraCancel')?.addEventListener('click', (e) => {
    e.preventDefault();
    closeDemoCamera();
  });
  $('demoCameraShutter')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    shutterDemoCamera();
  });

  $('tour-close')?.addEventListener('click', closeTour);
  $('tour-minimize')?.addEventListener('click', minimizeTour);
  $('tour-bubble')?.addEventListener('click', () => {
    if (state.isFinalStep) return; // HARD STOP on final step
    tour.isHidden = false;
    tour.isMinimized = false;
    showTour();
  });
  $('tour-next')?.addEventListener('click', () => advanceDemo());

  window.addEventListener('resize', updateTourFloating, { passive: true });
  window.addEventListener('scroll', updateTourFloating, { passive: true });

  document.querySelectorAll('.content-area').forEach(el => {
    el.addEventListener('scroll', updateTourFloating, { passive: true });
  });

document
  .getElementById('btnLoadSampleData')
  ?.addEventListener('click', loadSampleCheckins);

  initPasswordToggles();
  initCreateActionSheet();
}

function initPasswordToggles() {
  const eyePath = `${assetBase}/shared/assets/icons/lucide/eye.svg`;
  const eyeOffPath = `${assetBase}/shared/assets/icons/lucide/eye-off.svg`;
  function wireToggle(toggleId, inputId) {
    const btn = $(toggleId);
    const input = $(inputId);
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      const img = btn.querySelector('img');
      if (img) img.src = isPassword ? eyePath : eyeOffPath;
      btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  }
  wireToggle('toggle-new-password', 'change-password-new');
  wireToggle('toggle-confirm-password', 'change-password-confirm');
}

/* =========================================================
   INIT
========================================================= */

function init() {
  beginDemoPrepOverlay();
  loadCheckins();
  initializeWebsite();
  applyPersonalization();
  // DOM + personalization ready: niche photo pack, camera badge, hint.
  try { refreshDemoAssetsForNiche(); } catch (e) {}
  try { applyDemoIntegrationsReassurance(); } catch (e) {}

  // Mobile mode
  applyMobileMode();
  window.addEventListener('resize', () => {
    applyMobileMode();
    updateMobileLayoutMetrics();
    positionMobileSpotlight();
  });

  // Greeting
  const greeting = document.querySelector('.greeting');
  if (greeting) {
    greeting.innerHTML = formatDemoGreetingHtml();
  }

  updateProfilePersonalization();
  wireProfileControls();

  // Wire UI
  wireControls();
  wirePostDemoPanel();
  wireOutcomesSlideshow();
  syncDemoStartFreeCtas();

  // Apply demo mode restrictions if in demo mode (not on prototype)
  applyDemoRestrictions();

  applyFocalPoint();
  syncAttentionAnimations();

  // Location switcher: shared UI for both prototype and demo (demo = no-op on switch)
  initLocationSwitcher();

  initTagSelector();
  initRegenerateModal();
  initScanReviewSheet();

  // Prototype page: start on app home screen, no tour, no Start Demo; all controls active
  if (isPrototype) {
    document.body.classList.add('jcp-phone-shell');
    document.querySelectorAll('.app-screen').forEach((s) => s.classList.remove('active'));
    const homeScreen = document.getElementById('home-screen');
    if (homeScreen) homeScreen.classList.add('active');
    state.currentScreen = 'home-screen';
    renderHomeCheckins();
    document.getElementById('tour-float')?.classList.add('is-hidden');
    document.getElementById('tour-bubble')?.classList.add('is-hidden');
    ensurePrototypeControlsEnabled();
    syncAttentionAnimations();
    initLocationSmartPrompt();
    endDemoPrepOverlay();
    return;
  }

  applyDemoProcessingLabels();

  const returnState = readReturnState();
  if (returnState) {
    if (returnState.hasPublished) {
      state.hasPublished = true;
    }
    if (returnState.guideDisabled) {
      state.guideDisabled = true;
    }
    if (returnState.screenId) {
      setScreen(returnState.screenId);
    }
    if (returnState.stepKey) {
      setTourStep(returnState.stepKey);
    }

    // Only show tour if guide is not disabled
    // (when returning from directory, guide is disabled and tooltip should be hidden)
    if (!state.guideDisabled) {
      showTour();
      updateTourFloating();
    } else {
      // Ensure tour elements are hidden when guide is disabled
      document.getElementById('tour-float')?.classList.add('is-hidden');
      document.getElementById('tour-bubble')?.classList.add('is-hidden');
    }

    if (returnState.showPostDemoPanel) {
      showPostDemoPanel();
    }
    clearReturnState();
    endDemoPrepOverlay();
    return;
  }

  markDemoIntakeComplete();

  // Tour start (after DOM paints)
  setTimeout(() => {
    jcpDemoTrack('demo_run_started');
    // Matomo + dataLayer (once per session)
    try {
      if (typeof _paq !== 'undefined') {
        if (!sessionStorage.getItem('jcp_matomo_demo_started')) {
          _paq.push(['trackEvent', 'Demo', 'Started']);
          sessionStorage.setItem('jcp_matomo_demo_started', '1');
        }
        if (!sessionStorage.getItem('jcp_matomo_demo_run_started')) {
          _paq.push(['trackEvent', 'Demo Run Started', 'Run Started']);
          sessionStorage.setItem('jcp_matomo_demo_run_started', '1');
        }
      }
      if (typeof window.dataLayer !== 'undefined' && !sessionStorage.getItem('jcp_datalayer_demo_run_started')) {
        window.dataLayer.push({ event: 'demo_run_started' });
        sessionStorage.setItem('jcp_datalayer_demo_run_started', '1');
      }
    } catch (e) {}
    // Skip Ready screen — land on check-ins at create-check-in step.
    goToHome();
    setTourStep('step2');
    showTour();
    updateTourFloating();
    applyFocalPoint();
    syncAttentionAnimations();
    endDemoPrepOverlay();
  }, 0);
}

function updateTourNextLabel(label = 'Next →') {
  const btn = $('tour-next');
  if (btn) btn.textContent = label;
}

function readReturnState() {
  try {
    const raw = localStorage.getItem('demoReturnState');
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function clearReturnState() {
  try {
    localStorage.removeItem('demoReturnState');
  } catch (e) {
    // no-op
  }
}

function openDirectoryProfileFromDemo() {
  // Directory click-through is disabled sitewide. Keep the visitor in the demo.
  // Final hard stop of tour
  tour.isHidden = true;
  tour.isMinimized = true;
  state.guideDisabled = true;
  tour.stepKey = null;

  document.getElementById('tour-float')?.classList.add('is-hidden');
  document.getElementById('tour-bubble')?.classList.add('is-hidden');

  localStorage.setItem(
    'directoryDemoListing',
    JSON.stringify({
      businessName: demoUser.businessName,
      status: 'Active',
      lastJob: 'Just now'
    })
  );

  localStorage.setItem(
    'demoReturnState',
    JSON.stringify({
      screenId: state.currentScreen,
      stepKey: 'step6',
      showPostDemoPanel: true,
      guideDisabled: true,
      hasPublished: state.hasPublished
    })
  );

  if (typeof showPostDemoPanel === 'function') {
    showPostDemoPanel();
  }
}

/* =========================================================
   FINAL POST-DEMO SALES STEP
========================================================= */

function showPostDemoPanel() {
  const panel = document.getElementById('post-demo-panel');
  if (!panel) return;

  document.getElementById('post-demo-bubble')?.classList.add('is-hidden');
  setMobileGuideCollapsed(true);

  migratePostDemoPanelMarkup();

  // Rebuild Start Free Trial href at open time so survey email/name are included.
  const primaryCta = document.querySelector('.post-demo-primary-cta');
  if (primaryCta) {
    primaryCta.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_post_panel'));
    ensurePostDemoPrimaryCtaStacked(primaryCta);
  }

  panel.classList.add('active');
  jcpDemoTrack('post_demo_modal_shown');
  try {
    if (window.parent && window.parent !== window) {
      const params = new URLSearchParams(window.location.search || '');
      if (params.get('embed') === '1') {
        window.parent.postMessage({ type: 'jcp-demo-embed', event: 'post_demo_shown' }, window.location.origin);
      }
    }
  } catch (e) {}
  // Matomo: Demo / Completed (once per session)
  try {
    if (typeof _paq !== 'undefined' && !sessionStorage.getItem('jcp_matomo_demo_completed')) {
      _paq.push(['trackEvent', 'Demo Completed', 'Completed']);
      sessionStorage.setItem('jcp_matomo_demo_completed', '1');
    }
  } catch (e) {}

  // dataLayer for GTM: Demo Completed (same moment, once per session)
  try {
    if (typeof window.dataLayer !== 'undefined' && !sessionStorage.getItem('jcp_datalayer_demo_completed')) {
      window.dataLayer.push({ event: 'demo_completed', registration_type: 'demo_completed' });
      sessionStorage.setItem('jcp_datalayer_demo_completed', '1');
    }
  } catch (e) {}

  hideMobileSpotlight();
  document.getElementById('tour-float')?.classList.add('is-hidden');
  document.getElementById('tour-bubble')?.classList.add('is-hidden');
  document.body.classList.add('jcp-post-demo-open');
  updateGuidedCoachBackdrop();

  panel.addEventListener('click', postDemoOverlayClose);
  document.addEventListener('keydown', postDemoEscClose);
}

function hidePostDemoPanel() {
  const panel = document.getElementById('post-demo-panel');
  const bubble = document.getElementById('post-demo-bubble');
  if (!panel || !bubble) return;

  markDemoIntakeComplete();
  panel.classList.remove('active');
  document.body.classList.remove('jcp-post-demo-open');
  if (state.isFinalStep && tour.stepKey === 'step6') {
    bubble.classList.remove('is-hidden');
  } else {
    bubble.classList.add('is-hidden');
  }

  panel.removeEventListener('click', postDemoOverlayClose);
  document.removeEventListener('keydown', postDemoEscClose);
  const dir = document.getElementById('directory-collapsible');
  if (dir) dir.style.display = 'none';
  document.getElementById('directory-hint')?.classList.add('is-hidden');

  if (tour.stepKey === 'step6' && isGuidedDemoRun() && !outcomesSlideshow.isOpen) {
    showOutcomesCtaDock();
  }
}

function postDemoOverlayClose(e) {
  if (e.target.id === 'post-demo-panel') {
    hidePostDemoPanel();
  }
}

function postDemoEscClose(e) {
  if (e.key === 'Escape') {
    hidePostDemoPanel();
  }
}


/* ----------------------------------
   Email demo link (basic stub)
---------------------------------- */
function emailDemoLink() {
  if (!demoUser.email || isPlaceholderDemoEmail(demoUser.email)) {
    alert('We don’t have an email on file for this demo.');
    return;
  }

  fetch('/api/email-demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: demoUser.email,
      firstName: demoUser.firstName,
      businessName: demoUser.businessName,
      demoUrl: window.location.href
    })
  });

  const btn = document.getElementById('postDemoEmailBtn');
  if (btn) {
    btn.textContent = 'Demo sent ✓';
    btn.disabled = true;
    btn.classList.add('is-disabled');
  }
}



/* ----------------------------------
   Bind panel buttons
---------------------------------- */
function wirePostDemoPanel() {
  migratePostDemoPanelMarkup();

  document
    .getElementById('postDemoX')
    ?.addEventListener('click', hidePostDemoPanel);

  document
    .getElementById('post-demo-bubble')
    ?.addEventListener('click', showPostDemoPanel);

  const primaryCta = document.querySelector('.post-demo-primary-cta');
  if (primaryCta) {
    primaryCta.href = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_post_panel'));
    ensurePostDemoPrimaryCtaStacked(primaryCta);
    primaryCta.addEventListener('click', function(event) {
      // Refresh PII + UTMs on click so the handoff always matches the latest survey data.
      const handoffUrl = jcpBuildOnboardingUrl(jcpDemoOnboardingHandoffQuery('demo_post_panel'));
      primaryCta.href = handoffUrl;
      jcpDemoTrack('cta_clicked', null, { cta: 'get_started_free', source: 'demo_post_panel', label: 'Start My Free 14-Day Trial' }, { keepalive: true });
      jcpDemoTrack('demo_converted', null, { cta: 'get_started_free', source: 'demo_post_panel' }, { keepalive: true });
      // Matomo: Post Demo CTA Click (Start Free Trial), once per session
      try {
        if (typeof _paq !== 'undefined' && !sessionStorage.getItem('jcp_matomo_demo_cta_early_access')) {
          _paq.push(['trackEvent', 'Demo', 'Post Demo CTA Click (Start Free Trial)']);
          sessionStorage.setItem('jcp_matomo_demo_cta_early_access', '1');
        }
      } catch (e) {}
      event.preventDefault();
      window.location.href = handoffUrl;
    });
  }

  const secondaryCta = document.querySelector('.post-demo-secondary-cta');
  if (secondaryCta) {
    if (/book a 1-on-1|book another demo/i.test(secondaryCta.textContent || '')) {
      secondaryCta.textContent = 'Talk to a JCP Expert';
    }
    secondaryCta.addEventListener('click', function() {
      jcpDemoTrack('cta_clicked', null, { cta: 'personalized_demo', source: 'demo_post_panel', label: 'Talk to a JCP Expert' }, { keepalive: true });
      try {
        if (typeof _paq !== 'undefined' && !sessionStorage.getItem('jcp_matomo_demo_cta_personalized')) {
          _paq.push(['trackEvent', 'Demo', 'Post Demo CTA Click (Personalized Demo)']);
          sessionStorage.setItem('jcp_matomo_demo_cta_personalized', '1');
        }
      } catch (e) {}
    });
  }

  document
    .getElementById('postDemoCaseStudyCta')
    ?.addEventListener('click', () => {
      jcpDemoTrack('cta_clicked', null, { cta: 'case_study', source: 'demo_post_panel', label: 'Apply for the 90-day case study' }, { keepalive: true });
    });

  document
    .getElementById('btnReplayDemo')
    ?.addEventListener('click', () => {
      jcpDemoTrack('cta_clicked', null, { cta: 'replay_demo', source: 'demo_post_panel', label: 'Replay Demo' });
      restartGuidedDemo();
    });
}


// Don't call init() immediately - wait for jcp-render.js to inject the HTML
// jcp-render.js will call window.initDemo() after the template is loaded
window.__JCP_DEMO_INITED = window.__JCP_DEMO_INITED || false;
window.initDemo = () => {
  if (window.__JCP_DEMO_INITED) return;
  window.__JCP_DEMO_INITED = true;
  init();
};

// Defensive: if template loads before this script (race), auto-init once DOM has demo UI
function jcpMaybeAutoInitDemo() {
  if (window.__JCP_DEMO_INITED) return;
  if (document.getElementById('btnStartDemo') || document.getElementById('home-screen')) {
    window.initDemo();
  }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(jcpMaybeAutoInitDemo, 0);
    setTimeout(jcpMaybeAutoInitDemo, 250);
  });
} else {
  setTimeout(jcpMaybeAutoInitDemo, 0);
  setTimeout(jcpMaybeAutoInitDemo, 250);
}

/* =========================================================
   GLOBALS (required because HTML uses inline onclick)
   Keep these on window so nothing breaks.
========================================================= */
window.goToHome = goToHome;
window.goToNew = goToNew;
window.openCreateActionSheet = openCreateActionSheet;
window.closeCreateActionSheet = closeCreateActionSheet;
window.goToProfile = goToProfile;
window.goToEditProfile = goToEditProfile;
window.goToColorMode = goToColorMode;
window.goToNotifications = goToNotifications;
window.applyColorMode = applyColorMode;
window.prototypeLogOut = prototypeLogOut;
window.softBlockDemoAction = softBlockDemoAction;
window.openAppInfo = openAppInfo;
window.getOfflineMode = getOfflineMode;
window.setOfflineMode = setOfflineMode;
window.openPendingUploadsSheet = openPendingUploadsSheet;
window.closePendingUploadsSheet = closePendingUploadsSheet;
window.syncPendingUploadsBanner = syncPendingUploadsBanner;
window.saveEditProfile = saveEditProfile;
window.goToChangePassword = goToChangePassword;
window.confirmChangePassword = confirmChangePassword;
window.goToRequestReview = goToRequestReview;
window.handleEditSave = handleEditSave;
window.getPublishingState = getPublishingState;
window.setPublishingState = setPublishingState;
window.openPublishingSheet = openPublishingSheet;
window.closePublishingSheet = closePublishingSheet;
window.goToReviewRequestOptions = goToReviewRequestOptions;
window.openScanReviewSheet = openScanReviewSheet;
window.closeScanReviewSheet = closeScanReviewSheet;
window.sendReviewLink = sendReviewLink;
window.goBackFromReviewMethod = goBackFromReviewMethod;
window.goBackToEdit = goBackToEdit;
window.submitReviewRequestFromScreen = submitReviewRequestFromScreen;
window.addPhotos = addPhotos;
window.openDemoCamera = openDemoCamera;
window.shutterDemoCamera = shutterDemoCamera;
window.closeDemoCamera = closeDemoCamera;
window.processPhotos = processPhotos;
window.regenerateDescription = regenerateDescription;
window.saveCheckin = saveCheckin;
window.openReviewDialog = openReviewDialog;
window.closeReviewDialog = closeReviewDialog;
window.confirmDemoReviewSend = confirmDemoReviewSend;
window.sendReviewRequest = sendReviewRequest;
window.openCheckinForEdit = openCheckinForEdit;
window.advanceDemo = advanceDemo;

// Demo / prototype mode utilities
window.JCP_DEMO = {
  isPrototype: isPrototype,
  isDemoMode: isDemoMode,
  showRestrictionTooltip: showDemoRestrictionTooltip,
  restrictions: demoRestrictions
};
