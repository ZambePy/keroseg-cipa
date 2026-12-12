/* Contato da KeroSeg usado pelo site institucional. */
export const WHATSAPP = "5511925029640";

export function linkWhatsapp(texto: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
}
