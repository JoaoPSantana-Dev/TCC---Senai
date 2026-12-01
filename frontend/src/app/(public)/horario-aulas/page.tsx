import { EstruturaTotem } from "@/components/shared/EstruturaTotem";
import { Titulo } from "@/components/shared/TituloTotem";
import { FiltroTurmas } from "./components/FiltroTurmas";

export default function HorariosAula() {
  return (
    <EstruturaTotem mostrarNoticias={false}>
      <Titulo texto="Aulas">
        <FiltroTurmas />
        </Titulo>
    </EstruturaTotem>
  );
}
