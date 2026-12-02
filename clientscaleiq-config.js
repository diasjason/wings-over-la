/* ClientScaleIQ Browser SDK bootstrap. Public siteKey only; no server secrets. */
window.ClientScaleIQ = window.ClientScaleIQ || [];
window.__CSIQ_SDK = {
  siteKey: 'sk_f575f41e0bf2160e51926ec9a30281a66c033b94f372a71b',
  connectInquiry: true,
  chat: true
};

window.ClientScaleIQ.push(['init', {
  siteKey: window.__CSIQ_SDK.siteKey,
  chat: { enabled: true }
}]);

// Do not disable the existing form or sample chat until the SDK is actually ready.
window.ClientScaleIQ.push(['on', 'ready', function () {
  function activate() {
    const chat = document.querySelector('#clientscaleiq-floating-stack [data-csiq-slot="launcher"]');
    if (window.__CSIQ_SDK.chat && chat) {
      window.__CSIQ_CHAT_READY = true;
      ['wings-chat-launcher', 'wings-chat', 'wings-chat-teaser', 'chat-live-status'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      });
    }
    const form = document.querySelector('#inquiry-form');
    if (!form || !window.__CSIQ_SDK.connectInquiry) return;
    const oldStatuses = new Set(form.querySelectorAll('[role="status"][aria-live="assertive"]'));
    Promise.resolve().then(function () { return window.ClientScaleIQ.forms.connect({
      target: '#inquiry-form',
      mapping: {
        name: '#name', email: '#email', phone: '#phone', message: '#message',
        cust_1795546410166: '#goal', sms_service_consent: '#sms-service-consent',
        sms_marketing_consent: '#sms-marketing-consent'
      }
    }); }).then(function () {
      // The SDK's connect method can resolve without connecting when schema loading fails.
      // Its connected form includes a new status region; preserve the fallback otherwise.
      const connected = [...form.querySelectorAll('[role="status"][aria-live="assertive"]')]
        .some(function (node) { return !oldStatuses.has(node); });
      if (connected) window.__CSIQ_INQUIRY_CONNECTED = true;
    }).catch(function (error) {
      console.warn('[WOLA] ClientScaleIQ form unavailable; retaining inquiry fallback.', error);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activate, {once: true});
  else activate();
}]);
