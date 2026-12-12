import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* Imagem que aparece quando o link do site é mandado no WhatsApp ou nas redes. */
export const alt = "KeroSeg Segurança do Trabalho. Mais que conformidade. Segurança para crescer.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Imagem() {
  const logo = await readFile(join(process.cwd(), "public/marca/keroseg-logo-horizontal-escuro.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, backgroundColor: "#0b1828", position: "relative" }}>
        {/* Faixas diagonais da marca, em cor cheia. */}
        <div style={{ position: "absolute", top: -200, right: 120, width: 150, height: 1100, backgroundColor: "#1b3350", transform: "rotate(14deg)", display: "flex" }} />
        <div style={{ position: "absolute", top: -200, right: 80, width: 14, height: 1100, backgroundColor: "#3da531", transform: "rotate(14deg)", display: "flex" }} />
        <div style={{ position: "absolute", top: -200, right: 52, width: 6, height: 1100, backgroundColor: "#84cd10", transform: "rotate(14deg)", display: "flex" }} />
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- imagem gerada no servidor */}
        <img src={src} height={96} />
        <div style={{ display: "flex", flexDirection: "column", fontSize: 60, fontWeight: 800, lineHeight: 1.1 }}>
          <span style={{ color: "#ffffff" }}>MAIS QUE CONFORMIDADE.</span>
          <span style={{ color: "#5cc24a" }}>SEGURANÇA PARA CRESCER.</span>
          <div style={{ marginTop: 28, width: 96, height: 8, borderRadius: 4, backgroundColor: "#3da531", display: "flex" }} />
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#b8c4d6" }}>Saúde e Segurança do Trabalho para empresas</div>
      </div>
    ),
    size,
  );
}
