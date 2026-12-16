// Safari can pan the visual viewport above the keyboard without changing 100dvh.
// Keep the chat in that visible area. Let the browser scroll entry/survey forms
// and handle pinch zoom normally.
const mobile = matchMedia('(max-width: 700px), (pointer: coarse) and (max-width: 1024px)');
const viewport = window.visualViewport;
const root = document.documentElement;
let frame = 0;

function fitChat() {
  frame = 0;
  if (!mobile.matches || !viewport || Math.abs(viewport.scale - 1) > 0.01) {
    root.style.removeProperty('--chat-height');
    root.style.removeProperty('--chat-top');
    return;
  }
  const list = document.querySelector('.message-list');
  const atEnd = list && list.scrollHeight - list.clientHeight - list.scrollTop < 36;
  root.style.setProperty('--chat-top', Math.max(0, viewport.offsetTop) + 'px');
  root.style.setProperty('--chat-height', viewport.height + 'px');
  if (atEnd) list.scrollTo({ top: list.scrollHeight, behavior: 'instant' });
}

function scheduleFit() {
  if (!frame) frame = requestAnimationFrame(fitChat);
}

viewport?.addEventListener('resize', scheduleFit);
viewport?.addEventListener('scroll', scheduleFit);
window.addEventListener('resize', scheduleFit);
window.addEventListener('pageshow', scheduleFit);
fitChat();
