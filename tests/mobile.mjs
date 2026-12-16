import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

for (const page of ['admin', 'ui1', 'ui2', 'ui3']) {
  const html = readFileSync(new URL('../' + page + '/index.html', import.meta.url), 'utf8');
  if (page === 'ui1') assert.match(html, /<html [^>]*data-ui="1"/);
  assert.match(html, /width=device-width.*interactive-widget=resizes-content/);
  assert.match(html, /href="\/study\/mobile\.css/);
  if (page !== 'admin') assert.match(html, /src="\/study\/mobile\.js/);
}

// Simulate a mobile keyboard opening while the layout viewport stays put.
const style = new Map();
style.setProperty = style.set;
style.removeProperty = style.delete;
const viewport = Object.assign(new EventTarget(), {height: 760, offsetTop: 0, scale: 1});
const media = {matches: true};
let scrolled = 0;
const history = {
  clientHeight: 550, scrollHeight: 1000, scrollTop: 450,
  scrollTo({top}) { assert.equal(top, 1000); scrolled++; }
};
globalThis.matchMedia = () => media;
let survey = false;
globalThis.document = Object.assign(new EventTarget(), {
  documentElement: {style, dataset: {ui: '1'}},
  querySelector: selector => selector === '.suite-survey' ? survey : history
});
globalThis.window = Object.assign(new EventTarget(), {visualViewport: viewport, scrollY: 0});
let frame;
globalThis.requestAnimationFrame = callback => { frame = callback; return 1; };
await import('../study/mobile.js');
assert.equal(style.get('--chat-height'), '760px');
scrolled = 0;
viewport.height = 325;
viewport.offsetTop = 34;
viewport.dispatchEvent(new Event('resize'));
viewport.dispatchEvent(new Event('scroll'));
frame();
assert.equal(style.get('--chat-height'), '325px');
assert.equal(style.get('--chat-top'), '34px');
assert.equal(scrolled, 1);

// Leave readers of earlier messages in place, and release sizing on pinch zoom.
history.scrollTop = 100;
viewport.offsetTop = -4;
viewport.dispatchEvent(new Event('scroll'));
frame();
assert.equal(scrolled, 1);
assert.equal(style.get('--chat-top'), '0px');
viewport.scale = 1.5;
viewport.dispatchEvent(new Event('resize'));
frame();
assert.equal(style.size, 0);
viewport.scale = 1;
media.matches = false;
window.dispatchEvent(new Event('resize'));
frame();
assert.equal(style.size, 0);

// A keyboard on iOS may pan the document, the visual viewport, or both.
// The offsets need to add up for UI① even if only a window scroll fires.
media.matches = true;
Object.assign(viewport, {height: 391, offsetTop: 109});
window.scrollY = 160;
window.dispatchEvent(new Event('scroll'));
frame();
assert.equal(style.get('--chat-top'), '269px');
assert.equal(style.get('--chat-height'), '391px');
window.scrollY = 0;
viewport.offsetTop = 0;
window.dispatchEvent(new Event('scroll'));
frame();
assert.equal(style.get('--chat-top'), '0px');
survey = true;
window.scrollY = 900;
window.dispatchEvent(new Event('scroll'));
frame();
assert.equal(style.get('--chat-top'), '0px');

console.log('Mobile entry, chat viewport, scroll position and zoom checks passed.');
