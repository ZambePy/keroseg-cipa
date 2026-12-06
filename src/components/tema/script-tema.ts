/** Chave no localStorage com a escolha da pessoa: "claro", "escuro", "sistema" ou ausente (= escuro). */
export const CHAVE_TEMA = "keroseg-tema";

/**
 * Roda inline no <head>, antes da pintura: lê a escolha salva e marca <html data-theme>.
 * O padrão da plataforma é o tema escuro (azul-marinho da marca com a aurora atrás);
 * "claro" troca para o tema claro e "sistema" segue o aparelho. Sem dependências, curto de propósito.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE_TEMA}");var e=t==="claro"?false:t==="sistema"?window.matchMedia("(prefers-color-scheme: dark)").matches:true;document.documentElement.dataset.theme=e?"dark":"light"}catch(_){}})();`;
