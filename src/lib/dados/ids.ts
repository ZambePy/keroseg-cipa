import { createHash } from "node:crypto";

/** UUID fixo a partir do id curto do seed ("e1", "e1f0", "el1", "c0"), usado no seed do banco. */
export function uuidDe(id: string): string {
  const h = createHash("md5").update(`keroseg:${id}`).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}
