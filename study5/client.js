import { db as client } from "/ui3/assets/index-CGcTZU8Z.js?v=bridge4";
export { client };
const fragment = location.hash.slice(1);
export const staff = new URLSearchParams(location.search).has("staff");
if (fragment) {
  sessionStorage.removeItem("study5");
  if (/^[a-f0-9]{64}$/.test(fragment))
    sessionStorage.setItem("study5", fragment);
  history.replaceState(null, "", location.pathname);
}
const key = staff ? null : sessionStorage.getItem("study5");
export let session;
export async function api(op, data = {}, channel = session?.channel) {
  if (!staff && !key) throw Error("expired");
  const { data: r, error } = await client.rpc("study5_run", {
    op,
    k: key,
    room_key: channel ?? null,
    data,
  });
  if (error)
    throw Error(/expired|forbidden/.test(error.message) ? "expired" : "retry");
  return r;
}
export async function boot() {
  session = await api("status");
  return session;
}
export function reload() {
  location.replace(location.pathname + (staff ? "?staff" : ""));
}
