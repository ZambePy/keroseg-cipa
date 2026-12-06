/** Chave no localStorage com a escolha da pessoa: "claro", "escuro" ou ausente (segue o sistema). */
export const CHAVE_TEMA = "keroseg-tema";

/**
 * Roda inline no <head>, antes da pintura: lê a escolha salva ou a preferência
 * do sistema e marca <html data-theme>. Sem dependências, curto de propósito.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE_TEMA}");var e=t==="escuro"||(t!=="claro"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=e?"dark":"light"}catch(_){}})();`;
