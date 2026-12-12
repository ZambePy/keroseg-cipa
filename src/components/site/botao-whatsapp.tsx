import { MessageCircle } from "lucide-react";
import { linkWhatsapp } from "@/lib/site/contato";

/* Atalho fixo para o WhatsApp no celular e no tablet; no computador o botão da barra já resolve. */
export function BotaoWhatsapp() {
  return (
    <a
      href={linkWhatsapp("Olá, KeroSeg! Vim pelo site.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a KeroSeg no WhatsApp"
      className="pressable fixed right-4 bottom-4 z-30 grid size-14 place-items-center rounded-full bg-kero-verde text-white shadow-lift lg:hidden"
    >
      <MessageCircle aria-hidden className="size-7" strokeWidth={2} />
    </a>
  );
}
