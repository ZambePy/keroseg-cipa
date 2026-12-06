import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CircleAlert, Inbox, WifiOff } from "lucide-react";
import { IconeCirculo } from "@/components/icone-estado";
import { cn } from "@/lib/utils";

/*
 * Estados de tela que toda página precisa ter: vazio, erro e sem conexão.
 * Texto curto, uma ação no máximo.
 */

interface EstadoBaseProps {
  titulo: string;
  descricao?: ReactNode;
  acao?: ReactNode;
  className?: string;
}

function EstadoBase({ Icone, cor, titulo, descricao, acao, className }: EstadoBaseProps & { Icone: LucideIcon; cor?: string }) {
  return (
    <div className={cn("grid justify-items-center gap-3 px-6 py-10 text-center", className)}>
      <IconeCirculo Icone={Icone} tamanho="lg" className={cor} />
      <h3 className="mt-1 text-lg font-bold">{titulo}</h3>
      {descricao ? <p className="max-w-[40ch] text-base text-muted">{descricao}</p> : null}
      {acao ? <div className="mt-2">{acao}</div> : null}
    </div>
  );
}

export function EstadoVazio(props: EstadoBaseProps) {
  return <EstadoBase Icone={Inbox} cor="text-muted" {...props} />;
}

export function EstadoErro(props: EstadoBaseProps) {
  return (
    <div role="alert">
      <EstadoBase Icone={CircleAlert} cor="text-danger" {...props} />
    </div>
  );
}

export function EstadoSemConexao(props: Partial<EstadoBaseProps>) {
  return (
    <div role="status">
      <EstadoBase
        Icone={WifiOff}
        cor="text-warning-text"
        titulo={props.titulo ?? "Sem conexão com a internet"}
        descricao={props.descricao ?? "Confira o sinal ou o Wi-Fi. Quando a conexão voltar, toque em Tentar de novo."}
        acao={props.acao}
        className={props.className}
      />
    </div>
  );
}
