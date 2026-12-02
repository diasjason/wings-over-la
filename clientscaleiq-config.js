/* ClientScaleIQ Browser SDK bootstrap. Public siteKey only; no server secrets. */
// This site uses the live SDK chat exclusively; the older sample widget is not a chatbot.
const wolaChatGuard = document.createElement('style');
wolaChatGuard.textContent = '#wings-chat-launcher, #wings-chat, #wings-chat-teaser, #chat-live-status { display: none !important; }';
document.head.appendChild(wolaChatGuard);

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

// The SDK exposes an open shadow root. Scope the WOLA treatment to its chat
// so its own live messaging, controls, and lead capture remain unchanged.
function styleWolaChat(host) {
  const root = host.shadowRoot;
  if (!root || root.querySelector('[data-wola-chat-style]')) return;
  const style = document.createElement('style');
  style.setAttribute('data-wola-chat-style', '');
  style.textContent = `
    .shell { font-family: 'DM Sans', Arial, sans-serif; }
    .panel { width: min(395px, calc(100vw - 32px)); height: min(665px, calc(100dvh - 110px));
      background: #07182B; color: #F7F8FA; border: 1px solid rgba(198,164,103,.55);
      border-radius: 24px; box-shadow: 0 18px 70px rgba(0,0,0,.48); }
    .head { justify-content: flex-start; gap: 12px; padding: 16px; background: #183653; color: #F7F8FA;
      border-bottom: 1px solid rgba(170,184,197,.28); }
    .head .wola-logo { width: 70px; height: 45px; object-fit: contain; flex: 0 0 auto; }
    .head .wola-title { flex: 1; font-size: 17px; line-height: 1.2; }
    .head .wola-title small { display: block; margin-top: 4px; color: #AAB8C5; font-size: 10px; font-weight: 400; }
    .head .icon { width: 36px; height: 36px; border: 1px solid rgba(170,184,197,.35);
      border-radius: 50%; background: #07182B; color: #F7F8FA; }
    .log { padding: 18px; gap: 12px; }
    .msg { max-width: 90%; padding: 13px 15px; border-radius: 15px; line-height: 1.55; }
    .msg.assistant { background: #183653; color: #F7F8FA; border: 1px solid rgba(170,184,197,.24); }
    .msg.user { background: #C6A467; color: #07182B; }
    .msg.system { color: #DCE7F0; }
    .chip { background: #183653; color: #F7F8FA; border-color: rgba(170,184,197,.4); }
    .composer { background: #183653; border-top: 1px solid rgba(170,184,197,.3); }
    .composer input, .cf input { min-width: 0; color: #F7F8FA; background: #07182B; border-color: #64788C; }
    .composer input::placeholder { color: #AAB8C5; }
    .composer button, .capture button { background: #C6A467; color: #07182B; }
    .wola-chat-credit { padding: 0 12px 10px; background: #183653; color: #AAB8C5;
      text-align: center; font-size: 10px; line-height: 1.4; }
    .wola-chat-credit a { color: inherit; text-decoration: none; }
    .wola-chat-credit a:hover { color: #F7F8FA; text-decoration: underline; }
    .capture { background: #183653; color: #F7F8FA; border-color: rgba(170,184,197,.3); }
    .err { color: #FFB4AB; }
    .launcher { background: #C6A467; color: #07182B; border: 1px solid rgba(247,248,250,.6); }
    :focus-visible { outline-color: #DCE7F0; }
  `;
  root.appendChild(style);
  const head = root.querySelector('.head');
  const title = head?.querySelector('span');
  if (head && title) {
    const logo = document.createElement('img');
    logo.className = 'wola-logo';
    logo.src = '/assets/wings-over-la-bold-outline.svg';
    logo.alt = '';
    title.classList.add('wola-title');
    title.textContent = 'Wings AI Assistant';
    const subtitle = document.createElement('small');
    subtitle.textContent = 'Flight training & aircraft rentals';
    title.appendChild(subtitle);
    head.insertBefore(logo, title);
  }
  const panel = root.querySelector('.panel');
  if (panel) {
    const credit = document.createElement('div');
    credit.className = 'wola-chat-credit';
    const link = document.createElement('a');
    link.href = 'https://www.clientscaleiq.com/';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Powered by ClientScaleIQ';
    credit.appendChild(link);
    panel.appendChild(credit);
  }
}

// Keep the existing form fallback available until the SDK is actually ready.
window.ClientScaleIQ.push(['on', 'ready', function () {
  function activate() {
    const chat = document.querySelector('#clientscaleiq-floating-stack [data-csiq-slot="launcher"]');
    if (window.__CSIQ_SDK.chat && chat) {
      styleWolaChat(chat);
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
