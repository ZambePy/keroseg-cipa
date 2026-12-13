import "server-only";
import { cookies } from "next/headers";

/* Sessão do participante: cookie httpOnly, com escopo no link da turma. */
const nome = (token: string) => `keroseg-treino-${token}`;

export async function guardarSessaoTreino(token: string, sessaoId: string, expiraEm: string): Promise<void> {
  (await cookies()).set(nome(token), sessaoId, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: `/t/${token}`,
    expires: new Date(expiraEm),
  });
}

export async function lerSessaoTreino(token: string): Promise<string | null> {
  return (await cookies()).get(nome(token))?.value ?? null;
}

export async function limparSessaoTreino(token: string): Promise<void> {
  (await cookies()).set(nome(token), "", { path: `/t/${token}`, maxAge: 0 });
}
