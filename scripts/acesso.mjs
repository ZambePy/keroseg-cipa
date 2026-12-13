// Gera um link de acesso de uso único para o painel, sem depender de e-mail.
// Se a conta não existir, cria e liga ao papel pedido.
//
//   node scripts/acesso.mjs <email>                      link para uma conta que já existe
//   node scripts/acesso.mjs <email> keroseg [nome]       cria (se preciso) uma conta da KeroSeg
//   node scripts/acesso.mjs <email> rh <cnpj> [nome]     cria (se preciso) o RH de uma empresa
//   ... --base https://endereco                          troca o endereço do app (padrão: http://localhost:3000)
//
// Só para teste e apresentação, na máquina do desenvolvedor. O link vale uma vez e por pouco tempo.
import { banco, lerEnv } from "./_base.mjs";

const args = process.argv.slice(2);
const iBase = args.indexOf("--base");
const base = iBase >= 0 ? args.splice(iBase, 2)[1] : "http://localhost:3000";
const [email, papel, ...resto] = args;
if (!email || !email.includes("@") || (papel && papel !== "keroseg" && papel !== "rh")) {
  console.error("Uso: node scripts/acesso.mjs <email> [keroseg [nome] | rh <cnpj> [nome]] [--base https://endereco]");
  process.exit(1);
}

const { rest, auth } = banco(lerEnv());

const usuarios = (await auth("admin/users?per_page=1000")).users ?? [];
let usuario = usuarios.find((u) => u.email?.toLowerCase() === email.toLowerCase());

if (papel) {
  let empresaId = null;
  let nome = resto.join(" ").trim();
  if (papel === "rh") {
    const cnpj = (resto[0] ?? "").replace(/\D/g, "");
    nome = resto.slice(1).join(" ").trim();
    const [empresa] = await rest(`empresas?select=id,razao_social&cnpj=eq.${cnpj}`);
    if (!empresa) {
      console.error("Não achei empresa com esse CNPJ. Cadastre a empresa antes.");
      process.exit(1);
    }
    empresaId = empresa.id;
    console.log(`Empresa: ${empresa.razao_social}`);
  }
  if (!usuario) {
    usuario = await auth("admin/users", { method: "POST", body: JSON.stringify({ email, email_confirm: true }) });
    console.log("Conta criada.");
  }
  await rest("perfis?on_conflict=user_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: usuario.id, papel, empresa_id: empresaId, nome: nome || null }),
  });
  console.log(`Perfil: ${papel === "rh" ? "RH da empresa" : "KeroSeg"}.`);
}

if (!usuario) {
  console.error("Essa conta não existe. Informe o papel para criar: keroseg ou rh <cnpj>.");
  process.exit(1);
}
const [perfil] = await rest(`perfis?select=papel&user_id=eq.${usuario.id}`);
if (!perfil) {
  console.error("A conta existe, mas não tem perfil. Informe o papel: keroseg ou rh <cnpj>.");
  process.exit(1);
}

const link = await auth("admin/generate_link", { method: "POST", body: JSON.stringify({ type: "magiclink", email }) });
console.log(`\nAbra este link (vale uma vez):\n${base}/auth/confirmar?token_hash=${link.hashed_token}&type=magiclink\n`);
