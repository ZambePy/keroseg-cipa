import { cn } from "@/lib/utils";
import { Logo } from "./logo";

/** Rodapé discreto das telas públicas: logo pequeno, contato e slogan. */
export function RodapeKeroseg({ className, completo = false }: { className?: string; completo?: boolean }) {
  return (
    <footer className={cn("grid justify-items-center gap-2 text-center text-sm text-muted", className)}>
      <Logo altura={22} />
      <p>Mais que conformidade. Segurança para crescer.</p>
      {completo ? (
        <p className="text-xs">
          (11) 92502-9640 · comercial@keroseg.com.br · www.keroseg.com.br
        </p>
      ) : null}
    </footer>
  );
}
