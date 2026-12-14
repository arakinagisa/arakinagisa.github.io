// Public transport. The per-session content key comes only from the authorized status RPC.
export function protect(channel, hex) {
  if (!/^[a-f0-9]{64}$/.test(hex) || !crypto.subtle) throw Error("secure context required");
  const enc = new TextEncoder();
  const key = crypto.subtle.importKey("raw",
    Uint8Array.from(hex.match(/../g), x => parseInt(x,16)),
    "AES-GCM", false, ["encrypt","decrypt"]);
  const send = channel.send.bind(channel), on = channel.on.bind(channel);
  const params = (event, iv) => ({ name: "AES-GCM", iv, additionalData: enc.encode(event) });
  channel.send = async (frame,...rest) => {
    if (frame.type !== "broadcast") return send(frame,...rest);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const bytes = await crypto.subtle.encrypt(params(frame.event,iv),await key,
      enc.encode(JSON.stringify(frame.payload)));
    return send({...frame,payload:{iv:[...iv], box:[...new Uint8Array(bytes)]}},...rest);
  };
  channel.on = (type,filter,listener) => {
    if (type !== "broadcast") return on(type,filter,listener);
    return on(type,filter,async frame => {
      let payload;
      try {
        const {iv,box} = frame.payload;
        if (!Array.isArray(iv) || iv.length !== 12 || !Array.isArray(box)) return;
        const bytes = await crypto.subtle.decrypt(params(filter.event,new Uint8Array(iv)),
          await key,new Uint8Array(box));
        payload = JSON.parse(new TextDecoder().decode(bytes));
      } catch { return; }
      listener({...frame,payload});
    });
  };
  return channel;
}
