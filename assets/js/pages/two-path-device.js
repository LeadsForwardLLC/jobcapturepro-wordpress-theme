(function () {
  var root = document.documentElement;
  setTimeout(function () {
    root.classList.remove('tp-pending');
  }, 800);
  function detect() {
    var ua = navigator.userAgent || '';
    var platform = navigator.platform || '';
    var iPad = /iPad/.test(ua) || (/Mac/.test(platform) && navigator.maxTouchPoints > 1);
    if (iPad || /iPhone|iPod/.test(ua)) return 'ios';
    if (/Android/i.test(ua)) return 'android';
    var uad = navigator.userAgentData;
    if (uad && uad.mobile) {
      var name = String(uad.platform || '').toLowerCase();
      if (name.indexOf('android') !== -1) return 'android';
      return 'ios';
    }
    return 'desktop';
  }
  var device = 'desktop';
  try {
    device = detect();
  } catch (err) {
    device = 'desktop';
  }
  root.dataset.jcpDevice = device;
  root.classList.remove('tp-pending');
  var api = window.JCPTwoPath || {};
  api.device = device;
  api.storeUrl = function () {
    var current = window.JCPTwoPath || {};
    if (current.device === 'android') return current.playUrl || '';
    if (current.device === 'ios') return current.iosUrl || '';
    return '';
  };
  window.JCPTwoPath = api;
})();
