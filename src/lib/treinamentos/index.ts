import "server-only";

/*
 * Porta dos treinamentos. Hoje só existe a demonstração em memória (mock.ts);
 * quando o banco entrar, a troca acontece aqui, como em @/lib/dados.
 */
export * from "./mock";
export { CURSOS } from "./cursos";
export * from "./tipos";
