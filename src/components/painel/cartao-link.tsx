import QRCode from "qrcode";
import { Bloco } from "@/components/shell/bloco";
import { CopiarLink } from "./copiar-link";

/*
 * Link da votação com QR code para imprimir e colar no mural.
 * O QR é gerado no servidor como SVG; não depende de serviço externo.
 */
export async function CartaoLink({ url, className }: { url: string; className?: string }) {
  const svg = await QRCode.toString(url, { type: "svg", margin: 1, width: 160, color: { dark: "#001C44", light: "#FFFFFF" } });

  return (
    <Bloco tom="marca" className={className}>
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1">
          <h2 className="text-base font-bold">Link da votação</h2>
          <p className="text-sm opacity-85">Envie no grupo da empresa ou imprima o QR code para o mural.</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <span className="shrink-0 rounded-xl bg-white p-2 shadow-card [&_svg]:block [&_svg]:size-28" dangerouslySetInnerHTML={{ __html: svg }} aria-label="QR code do link da votação" role="img" />
        <div className="grid min-w-0 flex-1 gap-2">
          <code className="truncate rounded-lg bg-white/15 px-3 py-2 text-sm">{url}</code>
          <CopiarLink url={url} />
        </div>
      </div>
    </Bloco>
  );
}
