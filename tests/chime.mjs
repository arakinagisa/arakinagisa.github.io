// Node 24+. Simulate browser audio interruptions without a real device.
import assert from 'node:assert/strict';
import {playChime, prepareChime} from '../ui3-source/src/chime.ts';

const timers = new Set();
globalThis.window = {
  setInterval(fn) { timers.add(fn); return fn; },
  clearInterval: fn => timers.delete(fn),
};
const tick = () => timers.forEach(fn => fn());
globalThis.document = {hidden: false};
const stored = new Map();
Object.defineProperty(globalThis, 'sessionStorage', {value: {
  getItem: key => stored.get(key),
  setItem: (key, id) => stored.set(key, id),
}});
let starts = 0;
let resumes = 0;
let fail = false;
globalThis.AudioContext = class {
  state = 'suspended';
  currentTime = 1;
  resume() { resumes++; return new Promise(() => {}); }
  createOscillator() {
    return {
      frequency: {}, connect: node => node, disconnect() {}, stop() {},
      start() {
        if (fail) throw Error('Device unavailable');
        starts++;
      },
    };
  }
  createGain() {
    return {connect() {}, gain: {
      setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
    }};
  }
};

const audio = prepareChime();
assert.equal(resumes, 1);
audio.state = 'interrupted';
const close = playChime('first');
assert.equal(resumes, 2);
assert.equal(stored.size, 0);
audio.state = 'running';
fail = true;
tick();
assert.equal(stored.size, 0);
fail = false;
tick();
assert.equal(stored.get('quick-chime'), 'first');
assert.equal(timers.size, 0);
close();
playChime('first');
assert.equal(starts, 2);

audio.state = 'closed';
const replacement = prepareChime();
assert.notEqual(replacement, audio);
const dismiss = playChime('second');
dismiss();
replacement.state = 'running';
tick();
assert.equal(timers.size, 0);
assert.equal(starts, 2);
assert.equal(stored.get('quick-chime'), 'first');

document.hidden = true;
const hide = playChime('third');
tick();
assert.equal(starts, 2);
hide();
document.hidden = false;
playChime('third');
assert.equal(starts, 4);
assert.equal(stored.get('quick-chime'), 'third');
console.log('Chime recovery, failed start, deduplication and dismissal passed.');
