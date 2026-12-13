import type { Metadata } from "next";
import { contextoRh } from "@/lib/painel-rh";
import { TelaPerfil } from "@/components/perfil/tela-perfil";

export const metadata: Metadata = { title: "Perfil" };

export default async function PerfilRh() {
  const { sessao, empresa } = await contextoRh();
  return <TelaPerfil sessao={sessao} empresa={empresa} />;
}
