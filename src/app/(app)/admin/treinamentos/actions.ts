"use server";

import { revalidatePath } from "next/cache";
import { lerSessaoPainel } from "@/lib/sessao";
import { mudarFase, type FaseTurma } from "@/lib/treinamentos";

const FASES: FaseTurma[] = ["agendada", "presenca", "avaliacao", "encerrada"];

/** Só a KeroSeg, que conduz a turma, muda a fase. */
export async function definirFase(turmaId: string, fase: FaseTurma): Promise<void> {
  const sessao = await lerSessaoPainel();
  if (!sessao || sessao.papel !== "keroseg" || !FASES.includes(fase)) return;
  mudarFase(turmaId, fase);
  revalidatePath(`/admin/treinamentos/${turmaId}`);
  revalidatePath("/admin/treinamentos");
}
