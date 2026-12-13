import { db } from "suite-runtime";
import type { Snapshot } from "./quickDateAdapter";
export const params = new URLSearchParams(location.search);
export const room = params.get("room") || "";
export const researcher = params.get("side") === "researcher";
export const token = researcher ? null : params.get("k");
export const sync = researcher && params.has("sync");
export type Action =
  | "read"
  | "invite"
  | "confirm"
  | "chat"
  | "day"
  | "notify"
  | "finish"
  | "reset"
  | "interrupt"
  | "seen";
export async function request(
  action: Action,
  prev: Snapshot | null,
  data: object = {},
  version = prev?.plan?.version,
) {
  const result = await db.rpc<Snapshot | { reset: true }>("quick_date", {
    p_room: room,
    p_token: token,
    p_epoch: prev?.epoch ?? null,
    p_version: version ?? null,
    p_action: action,
    p_data: data,
  });
  if (result.error || !result.data) throw Error("sync");
  return result.data;
}
