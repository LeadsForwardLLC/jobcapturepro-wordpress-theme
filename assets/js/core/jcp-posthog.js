/**
 * JobCapturePro PostHog helper (marketing site).
 * Sends canonical events to project 593169 via the public capture API and
 * persists a cross-subdomain distinct_id so app.jobcapturepro.com can continue
 * the same person when bootstrapped with ph_distinct_id.
 *
 * API key resolution (in order): window.JCP_POSTHOG.apiKey (head/inline),
 * JCP_POSTHOG_CFG (wp_localize_script), then hardcoded public project key.
 * Key is resolved at capture-time so Rocket cannot leave a null config freeze.
 */
(function () {
  'use strict';

  // Public project API key — same token as GTM / web SDK. Safe as a fallback
  // when Rocket strips handle-bound inline config.
  var DEFAULT_API_KEY = 'phc_v8emzqtZ8beAjLsqj2byb5fK8wRHbW2g6hXBqAEZPMyS';
  var DEFAULT_API_HOST = 'https://us.i.posthog.com';
  var COOKIE_NAME = 'jcp_ph_id';
  var LS_KEY = 'jcp_ph_distinct_id';
  var FALLBACK_KEY = 'jcp_ph_fallback_id';
  var IDENTIFY_KEY = 'jcp_ph_identify';
  var ATTR_COOKIE = 'jcp_attr_v1';
  var LIB_VERSION = '1.2.0';

  function resolveCfg() {
    var cfg = {};
    try {
      if (typeof JCP_POSTHOG_CFG !== 'undefined' && JCP_POSTHOG_CFG && typeof JCP_POSTHOG_CFG === 'object') {
        Object.assign(cfg, JCP_POSTHOG_CFG);
      }
    } catch (e0) {}
    try {
      if (window.JCP_POSTHOG && typeof window.JCP_POSTHOG === 'object') {
        Object.assign(cfg, window.JCP_POSTHOG);
      }
    } catch (e1) {}
    if (!cfg.apiKey) cfg.apiKey = DEFAULT_API_KEY;
    if (!cfg.apiHost) cfg.apiHost = DEFAULT_API_HOST;
    window.JCP_POSTHOG = cfg;
    return cfg;
  }

  function resolveApiKey() {
    return String(resolveCfg().apiKey || DEFAULT_API_KEY);
  }

  function resolveApiHost() {
    return String(resolveCfg().apiHost || DEFAULT_API_HOST).replace(/\/$/, '');
  }

  function uuid() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getCookie(name) {
    try {
      var m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1') + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : '';
    } catch (e) {
      return '';
    }
  }

  function setCookie(name, value, maxAge) {
    try {
      var host = String(location.hostname || '');
      var domain = host.indexOf('jobcapturepro.com') !== -1 ? '; domain=.jobcapturepro.com' : '';
      document.cookie =
        name +
        '=' +
        encodeURIComponent(value) +
        '; path=/' +
        domain +
        '; max-age=' +
        (maxAge || 31536000) +
        '; SameSite=Lax; Secure';
    } catch (e) {}
  }

  function readStoredId() {
    var id = '';
    try {
      id = getCookie(COOKIE_NAME) || localStorage.getItem(LS_KEY) || '';
    } catch (e) {}
    return String(id || '').trim();
  }

  function writeStoredId(id) {
    id = String(id || '').trim();
    if (id.length < 8) return;
    try {
      localStorage.setItem(LS_KEY, id);
    } catch (e) {}
    setCookie(COOKIE_NAME, id);
  }

  function sdkReady() {
    return !!(
      window.posthog &&
      (typeof window.posthog.get_distinct_id === 'function' || typeof window.posthog.capture === 'function')
    );
  }

  function officialDistinctId() {
    try {
      if (window.posthog && typeof window.posthog.get_distinct_id === 'function') {
        var id = String(window.posthog.get_distinct_id() || '').trim();
        if (id.length >= 8) return id;
      }
    } catch (e) {}
    return '';
  }

  function readFallbackId() {
    try {
      return String(localStorage.getItem(FALLBACK_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function mintFallback() {
    var id = readFallbackId();
    if (!id || id.length < 8) id = readStoredId();
    if (!id || id.length < 8) id = uuid();
    try {
      localStorage.setItem(FALLBACK_KEY, id);
    } catch (e) {}
    writeStoredId(id);
    return id;
  }

  /**
   * Once posthog-js loads, merge the cookie/localStorage id we used while it
   * was blocked. alias(oldId) attaches that person to the current SDK person.
   */
  function mergeFallbackOnce() {
    if (!sdkReady() || typeof window.posthog.alias !== 'function') return;
    var fallback = readFallbackId();
    var official = officialDistinctId();
    if (!fallback || fallback.length < 8 || !official || official === fallback) return;
    var flag = 'jcp_ph_aliased_' + fallback;
    try {
      if (sessionStorage.getItem(flag) === '1') return;
      window.posthog.alias(fallback);
      sessionStorage.setItem(flag, '1');
    } catch (e) {}
  }

  function replayIdentify() {
    if (!sdkReady() || typeof window.posthog.identify !== 'function') return;
    var raw = '';
    try {
      raw = sessionStorage.getItem(IDENTIFY_KEY) || '';
    } catch (e) {}
    if (!raw) return;
    var pending = null;
    try {
      pending = JSON.parse(raw);
    } catch (e2) {
      return;
    }
    if (!pending || !pending.id) return;
    try {
      window.posthog.identify(String(pending.id), pending.traits || {});
    } catch (e3) {}
  }

  function syncOfficialId() {
    if (!sdkReady()) return '';
    mergeFallbackOnce();
    replayIdentify();
    var id = officialDistinctId();
    if (id) writeStoredId(id);
    return id;
  }

  /**
   * Same id posthog-js uses for $pageview, once the SDK is present.
   * Cookie/localStorage id is only the fallback while posthog-js is blocked.
   */
  function getDistinctId() {
    var official = syncOfficialId();
    if (official) return official;
    var stored = readStoredId();
    if (stored && stored.length >= 8) {
      // Keep the pre-SDK id so alias() can merge it once posthog-js loads.
      // Do not treat an identified email as that fallback.
      if (stored.indexOf('@') === -1 && !readFallbackId()) {
        try {
          localStorage.setItem(FALLBACK_KEY, stored);
        } catch (eStore) {}
      }
      return stored;
    }
    return mintFallback();
  }

  function allowInternalFlag() {
    try {
      var q = new URLSearchParams(location.search);
      var flag = String(q.get('allow_internal') || '');
      return flag === '1' || flag === 'true';
    } catch (e) {
      return false;
    }
  }

  function domainMatches(domain, list) {
    for (var i = 0; i < list.length; i++) {
      if (domain === list[i] || domain.slice(-(list[i].length + 1)) === '.' + list[i]) return true;
    }
    return false;
  }

  /**
   * Internal and disposable signup addresses. Mirrors PHP jcp_email_is_internal_or_test().
   * allow_internal=1 skips only the company domains, not mailinator/test domains.
   */
  function isInternalEmail(email) {
    email = String(email || '').trim().toLowerCase();
    var at = email.lastIndexOf('@');
    if (at < 1) return false;
    var local = email.slice(0, at);
    var domain = email.slice(at + 1);
    if (!domain || domain.indexOf('.') === -1) return false;
    if (/^qa\+/.test(local) || local.indexOf('test') === 0) return true;
    if (domainMatches(domain, ['mailinator.com', 'test.com', 'testing.com', 'example.com', 'example.org', 'example.net'])) {
      return true;
    }
    if (/^asdf.*\.com$/.test(domain)) return true;
    if (!allowInternalFlag() && domainMatches(domain, ['jobcapturepro.com', 'leadsforward.com'])) return true;
    return false;
  }

  function identify(id, traits) {
    id = String(id || '').trim();
    if (!id) return '';
    traits = Object.assign({}, traits || {});
    if (id.indexOf('@') !== -1 && !traits.email) traits.email = id;
    if (isInternalEmail(traits.email || id)) {
      traits.is_internal = true;
      traits.is_qa = true;
    }
    try {
      sessionStorage.setItem(IDENTIFY_KEY, JSON.stringify({ id: id, traits: traits }));
    } catch (e) {}
    if (sdkReady() && typeof window.posthog.identify === 'function') {
      try {
        window.posthog.identify(id, traits);
      } catch (e2) {}
      var after = officialDistinctId() || id;
      writeStoredId(after);
      return after;
    }
    writeStoredId(id);
    return id;
  }

  /**
   * Canonical client QA detection (aligned with PHP jcp_is_qa_traffic).
   * qa_trace_id is QA-exclusive — any non-empty value counts.
   */
  function isQaTraffic(props) {
    props = props || {};
    try {
      if (
        props.is_qa === true ||
        props.is_qa === 1 ||
        props.is_qa === '1' ||
        props.is_qa === 'true'
      ) {
        return true;
      }
      var attr = {};
      try {
        if (window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function') {
          attr = window.JCPLeadAttribution.getPayload() || {};
        }
      } catch (eAttr) {}
      var q = new URLSearchParams(location.search);
      var trace =
        String(props.qa_trace_id || attr.qa_trace_id || q.get('qa_trace_id') || '').trim();
      if (trace) return true;
      if (
        q.get('jcp_qa') === '1' ||
        q.get('jcp_internal') === '1' ||
        String(props.jcp_qa || '') === '1' ||
        String(props.jcp_internal || '') === '1' ||
        String(attr.jcp_qa || '') === '1'
      ) {
        return true;
      }
      var utm = String(
        props.utm_source || attr.utm_source || q.get('utm_source') || ''
      ).toLowerCase();
      if (utm === 'qa') return true;
      var host = String(location.hostname || '');
      if (host.indexOf('local') !== -1 || host.indexOf('localhost') !== -1) return true;
    } catch (e) {}
    return false;
  }

  function attributionExtras() {
    var out = {};
    try {
      if (window.JCPLeadAttribution && typeof window.JCPLeadAttribution.getPayload === 'function') {
        Object.assign(out, window.JCPLeadAttribution.getPayload() || {});
      }
    } catch (e) {}
    var fbp = getCookie('_fbp');
    var fbc = getCookie('_fbc');
    if (fbp) out._fbp = fbp;
    if (fbc) out._fbc = fbc;
    return out;
  }

  /**
   * Persist paid UTMs on .jobcapturepro.com so app subdomain can read them
   * even if URL params are stripped mid-flow.
   */
  function persistAttrCookie(extras) {
    try {
      var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'lp_variant', 'qa_trace_id', 'landing_page'];
      var payload = {};
      keys.forEach(function (k) {
        if (extras[k]) payload[k] = String(extras[k]).slice(0, 512);
      });
      payload.ph_distinct_id = getDistinctId();
      if (Object.keys(payload).length < 2) return;
      setCookie(ATTR_COOKIE, JSON.stringify(payload), 60 * 60 * 24 * 30);
    } catch (e) {}
  }

  function scrub(props) {
    var payload = Object.assign({}, props || {});
    ['email', 'phone', 'first_name', 'last_name', 'business_name', 'password', 'fbclid', 'ttclid'].forEach(function (k) {
      delete payload[k];
    });
    Object.keys(payload).forEach(function (k) {
      if (payload[k] === undefined || payload[k] === null || payload[k] === '') delete payload[k];
    });
    return payload;
  }

  function sendBeaconOrFetch(body) {
    var url = resolveApiHost() + '/i/v0/e/?ip=1';
    var json = JSON.stringify(body);
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        var blob = new Blob([json], { type: 'application/json' });
        if (navigator.sendBeacon(url, blob)) return true;
      }
    } catch (e) {}
    try {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true,
        mode: 'cors',
        credentials: 'omit',
      }).catch(function () {});
      return true;
    } catch (e2) {
      return false;
    }
  }

  function capture(name, props) {
    var API_KEY = resolveApiKey();
    if (!name || !API_KEY) return;
    var extras = attributionExtras();
    var raw = Object.assign({}, extras, props || {});
    var distinctId = getDistinctId();
    persistAttrCookie(extras);
    var properties = scrub(raw);
    properties.distinct_id = distinctId;
    properties.$lib = 'jcp-posthog';
    properties.$lib_version = LIB_VERSION;
    var internal = isInternalEmail(raw.email || raw.Email || '');
    if (internal || isQaTraffic(raw) || isQaTraffic(properties)) {
      properties.is_qa = true;
      properties.$set = Object.assign({}, properties.$set || {}, { is_qa: true });
    }
    if (internal) {
      properties.is_internal = true;
      properties.$set = Object.assign({}, properties.$set || {}, { is_internal: true, is_qa: true });
    }
    if (typeof location !== 'undefined') {
      if (!properties.$current_url) properties.$current_url = location.href;
      if (!properties.$host) properties.$host = location.host;
      if (!properties.$pathname) properties.$pathname = location.pathname;
    }

    // Prefer the official SDK so this event shares the $pageview person.
    if (officialDistinctId() && window.posthog && typeof window.posthog.capture === 'function') {
      try {
        var sdkProps = Object.assign({}, properties);
        delete sdkProps.distinct_id;
        window.posthog.capture(name, sdkProps);
        return;
      } catch (eSdk) {}
    }

    sendBeaconOrFetch({
      api_key: API_KEY,
      event: name,
      properties: properties,
      timestamp: new Date().toISOString(),
    });
  }

  function register(extra) {
    try {
      if (window.posthog && typeof window.posthog.register === 'function') {
        window.posthog.register(scrub(Object.assign({}, attributionExtras(), extra || {})));
      }
    } catch (e) {}
  }

  window.JCPPostHog = {
    capture: capture,
    register: register,
    identify: identify,
    getDistinctId: getDistinctId,
    isQaTraffic: function (props) {
      props = props || {};
      return isQaTraffic(props) || isInternalEmail(props.email || props.Email || '');
    },
    isInternalEmail: isInternalEmail,
  };

  // Warm cookie/localStorage + adopt posthog-js once GTM injects it.
  try {
    resolveCfg();
    getDistinctId();
  } catch (eWarm) {}

  var adoptPolls = 0;
  var adoptTimer = setInterval(function () {
    adoptPolls += 1;
    var id = '';
    try {
      id = syncOfficialId();
    } catch (ePoll) {}
    if (id || adoptPolls >= 20) clearInterval(adoptTimer);
  }, 500);
})();
