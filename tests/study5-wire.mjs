import { protect } from "../study5/wire.js";
import assert from "node:assert/strict";
const make = () => ({ on(_, filter, cb) { this[filter.event] = cb; return this; }, send(v) {return v;} });
const sender = protect(make(),"01".repeat(32));
const peer = protect(make(),"01".repeat(32));
const other = protect(make(),"02".repeat(32));
const events = [];
for (const event of ["typing","message"]) {
  peer.on("broadcast",{event}, v => events.push(v.payload));
  other.on("broadcast",{event}, () => assert.fail("unexpected read"));
}
const payload = {text:"架空の文章",seq:1};
const frame = await sender.send({type:"broadcast",event:"typing",payload});
assert.ok(!JSON.stringify(frame).includes(payload.text));
await peer.typing(frame);
await other.typing(frame);
await peer.message(frame);
await peer.typing({payload});
frame.payload.box[0] ^= 1;
await peer.typing(frame);
assert.deepEqual(events,[payload]);
console.log("Encrypted broadcast checks passed");
