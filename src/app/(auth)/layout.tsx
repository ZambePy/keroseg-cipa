import { FundoMarca } from "@/components/marca/fundo-marca";

/* Login: mantém a aurora da marca atrás da tela (saiu do layout raiz). */
export default function LayoutAuth({ children }: LayoutProps<"/">) {
  return (
    <>
      <FundoMarca tom="auto" intensidade="forte" className="fixed -z-10" />
      {children}
    </>
  );
}
