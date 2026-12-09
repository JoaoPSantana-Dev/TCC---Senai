import type { ReactNode } from "react";
import { HeaderHub } from "./HeaderHub";
import { Footer } from "./Footer";

interface EstruturaHubProps {
  children: ReactNode;
  mostrarNoticias?: boolean;
  ocultarMenu?: boolean;
  headerSemMargem?: boolean;
}

export function EstruturaHub({
  children,
  ocultarMenu = false,
  headerSemMargem = false,
}: EstruturaHubProps) {
  return (
    <div className="w-full min-h-screen flex flex-col">
      <HeaderHub ocultarMenu={ocultarMenu} semMargem={headerSemMargem} />

      <main className="flex w-full flex-1 flex-col">{children}</main>

      <Footer />
    </div>
  );
}
