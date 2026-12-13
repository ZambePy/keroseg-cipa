import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { lerSessaoPainel } from "@/lib/sessao";
import { TelaPerfil } from "@/components/perfil/tela-perfil";

export const metadata: Metadata = { title: "Perfil" };

export default async function PerfilKeroseg() {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg") redirect("/entrar");
  return <TelaPerfil sessao={sessao} />;
}
