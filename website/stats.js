/* Click, scroll and AI-visit events for Google Analytics. Same event names as the previous site. No personal data. */
(() => {
  const path = location.pathname.replace(/\/index\.html$|\.html$|\/$/, '') || '/';
  const has = (...l) => l.includes(path);
  const cluster = has('/app', '/ai-outfit-check', '/outfit-second-opinion', '/outfit-check-for-occasions', '/personal-style-intelligence') ? 'consumer'
    : has('/retail', '/retail-pilot', '/smart-fitting-room', '/fitting-room-intelligence', '/fitting-room-analytics', '/in-store-personalization') ? 'retail'
    : path === '/insights' || path.startsWith('/blog/') ? 'journal'
    : has('/', '/about', '/contact', '/privacy') ? 'company' : 'other';
  const store = { get(k) { try { return sessionStorage.getItem(k) } catch { return null } }, set(k, v) { try { sessionStorage.setItem(k, v) } catch {} } };
  let ai = null; try { ai = JSON.parse(store.get('aursa_ai_session_v1')) } catch {}
  const track = (name, props) => { if (typeof window.gtag === 'function') window.gtag('event', name, { content_cluster: cluster, ...(ai && { ai_source: ai.ai_source }), ...props }) };

  /* visits that came from an AI assistant, once per visit */
  if (!ai) {
    let host = ''; try { host = new URL(document.referrer).hostname.toLowerCase() } catch {}
    const is = d => host === d || host.endsWith('.' + d), utm = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase() === 'chatgpt.com';
    const src = utm || is('chatgpt.com') || is('chat.openai.com') ? 'chatgpt' : is('claude.ai') ? 'claude' : is('copilot.microsoft.com') ? 'bing_ai' : '';
    if (src) {
      ai = { ai_source: src, ai_detection_method: utm ? 'utm' : 'referrer', ai_landing_path: path, ai_referrer_host: host || 'chatgpt.com' };
      store.set('aursa_ai_session_v1', JSON.stringify(ai));
      store.set('aursa_ai_event_fired_v1', 'true');
      track('ai_referral_visit', { detection_method: ai.ai_detection_method, landing_path: path, referrer_host: ai.ai_referrer_host });
    }
  }

  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const h = a.href, source = a.closest('header') ? 'navbar' : a.closest('footer') ? 'footer' : (a.closest('section[id]') || {}).id || 'page', at = { source, origin_path: path };
    if (h.includes('apps.apple.com')) track('app_store_click', { store: 'apple', platform: 'ios', store_platform: 'ios', ...at });
    else if (h.includes('play.google.com')) track('play_store_click', { store: 'google', platform: 'android', store_platform: 'android', ...at });
    else if (/contact(\.html|\/)?#pilot$/.test(h)) track('retail_pilot_cta_click', at);
    else if (h.startsWith('mailto:') && /Pilot/.test(h)) track('retail_pilot_contact_open', { contact_method: 'email', channel: a.classList.contains('btn') ? 'primary_button' : 'text_link', origin_path: path });
    else if (h.startsWith('mailto:')) track('contact_email_open', at);
    else if (/\/mirror\/?$/.test(h)) track('personal_style_mirror_click', at);
  }, true);

  const left = [25, 50, 75, 90]; let busy = false;
  const depth = () => {
    busy = false; const room = document.documentElement.scrollHeight - innerHeight; if (room <= 0) return;
    while (left.length && scrollY / room * 100 >= left[0]) track('scroll_depth_reached', { path, depth: left.shift() });
  };
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(depth) } }, { passive: true });
})();
