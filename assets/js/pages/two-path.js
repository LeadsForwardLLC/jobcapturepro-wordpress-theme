/**
 * Tracking and actions for the two-path pages.
 * Events go through window.JCPPostHog.capture. None is a primary conversion.
 */
(function () {
  var body = document.body;
  if (!body || !body.getAttribute('data-tp-surface')) return;

  var surface = body.getAttribute('data-tp-surface') || '';
  var freeTier = body.getAttribute('data-tp-free-tier') === '1';
  var platforms = ['companycam', 'housecall_pro', 'jobber', 'other'];

  function device() {
    return (document.documentElement.dataset && document.documentElement.dataset.jcpDevice) || (window.JCPTwoPath && window.JCPTwoPath.device) || 'unknown';
  }

  function utms() {
    var out = {};
    var payload = window.JCPLeadAttribution && window.JCPLeadAttribution.getPayload ? window.JCPLeadAttribution.getPayload() : {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (key) {
      if (payload[key]) out[key] = payload[key];
    });
    return out;
  }

  function safeSrc() {
    var src = '';
    try {
      src = new URLSearchParams(window.location.search).get('src') || '';
    } catch (err) {
      src = '';
    }
    if (!src || src.length > 64 || /[@\s]/.test(src)) return '';
    return src;
  }

  function baseProps(extra) {
    var props = {
      surface: surface,
      device: device(),
      free_tier_live: freeTier,
    };
    var merged = Object.assign(props, utms(), extra || {});
    Object.keys(merged).forEach(function (key) {
      if (merged[key] === '' || merged[key] == null) delete merged[key];
    });
    return merged;
  }

  function capture(name, extra) {
    if (!window.JCPPostHog || typeof window.JCPPostHog.capture !== 'function') return;
    window.JCPPostHog.capture(name, baseProps(extra));
  }

  function platformFromQuery() {
    var value = '';
    try {
      value = (new URLSearchParams(window.location.search).get('platform') || '').toLowerCase();
    } catch (err) {
      value = '';
    }
    return platforms.indexOf(value) === -1 ? '' : value;
  }

  function showPlatform() {
    var platform = platformFromQuery();
    if (!platform) return;
    document.documentElement.dataset.jcpPlatform = platform;
    var panels = document.querySelectorAll('.tp-platform-panel');
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-platform') !== platform;
    });
  }

  function storeClicked(anchor) {
    var store = anchor.getAttribute('data-tp-store') || '';
    var placement = anchor.getAttribute('data-tp-placement') || '';
    capture('app_store_clicked', { store: store, placement: placement });
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'AppStoreClick', store: store, surface: surface, placement: placement });
    } catch (err) {}
  }

  document.addEventListener('click', function (event) {
    var node = event.target && event.target.closest ? event.target : null;
    if (!node || !node.closest) return;

    var store = node.closest('[data-tp-track="app_store"]');
    if (store) storeClicked(store);

    var path = node.closest('[data-tp-track="path"]');
    if (path) {
      capture('path_selected', {
        path: path.getAttribute('data-tp-path') || '',
        platform: path.getAttribute('data-tp-platform') || '',
      });
    }

    var trial = node.closest('[data-tp-track="trial"]');
    if (trial) {
      capture('trial_cta_clicked', {
        source: surface === 'connect' ? 'two_path_connect' : 'two_path_' + surface,
        placement: trial.getAttribute('data-tp-placement') || '',
        platform: trial.getAttribute('data-tp-platform') || platformFromQuery(),
      });
      if (trial.getAttribute('data-tp-action')) {
        capture('integration_interest_clicked', {
          platform: trial.getAttribute('data-tp-platform') || platformFromQuery(),
          action: trial.getAttribute('data-tp-action'),
        });
      }
    }

    var interest = node.closest('[data-tp-track="interest"]');
    if (interest) {
      capture('integration_interest_clicked', {
        platform: interest.getAttribute('data-tp-platform') || platformFromQuery(),
        action: interest.getAttribute('data-tp-action') || '',
      });
    }

    var share = node.closest('[data-tp-share]');
    if (share) {
      event.preventDefault();
      var sharePlatform = share.getAttribute('data-tp-platform') || platformFromQuery();
      var shareUrl = window.location.href;
      if (navigator.share) {
        navigator.share({ title: document.title, url: shareUrl }).then(function () {
          capture('integration_interest_clicked', { platform: sharePlatform, action: 'share' });
        }).catch(function () {});
        return;
      }
      copyLink(sharePlatform);
    }

    var copy = node.closest('[data-tp-copy]');
    if (copy) {
      event.preventDefault();
      copyLink(copy.getAttribute('data-tp-platform') || platformFromQuery());
    }
  });

  function copyLink(platform) {
    var url = window.location.href;
    var done = function () {
      capture('integration_interest_clicked', { platform: platform, action: 'copy_link' });
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () {});
      return;
    }
    var field = document.createElement('textarea');
    field.value = url;
    document.body.appendChild(field);
    field.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {}
    field.remove();
  }

  function maybeRedirect() {
    if (surface !== 'get_app') return;
    var kind = device();
    if (kind !== 'ios' && kind !== 'android') return;
    var store = kind === 'ios' ? 'app_store' : 'play_store';
    var target = window.JCPTwoPath && typeof window.JCPTwoPath.storeUrl === 'function' ? window.JCPTwoPath.storeUrl() : '';
    if (!target) return;
    capture('app_redirect', { store: store, src: safeSrc() });
    window.setTimeout(function () {
      window.location.href = target;
    }, 300);
  }

  showPlatform();
  if (surface === 'start' || surface === 'free_app' || surface === 'connect' || surface === 'free') {
    capture('paid_landing_viewed', { platform: platformFromQuery() });
  }
  maybeRedirect();
})();
