import { EstruturaTotem } from "@/components/shared/EstruturaTotem";
import { Titulo } from "@/components/shared/TituloTotem";
import { ehAdministrador } from "@/lib/sessao";
import { HorariosAula } from "./components/HorariosAula";
import { PainelAdminHorarios } from "./components/PainelAdminHorarios";

// tela de horário das aulas das turmas
// o painel de importar/editar só é montado para administrador
// a rota /api/horarios-aula e o backend também conferem, essa é só a camada da tela
export default async function HorarioAulas() {
  const administrador = await ehAdministrador();

  return (
    <EstruturaTotem mostrarNoticias={false}>
      <Titulo texto="Horário das aulas">
        <div className="flex w-full max-w-7xl flex-col gap-8 px-4 pb-12">
          <HorariosAula />
          {administrador && <PainelAdminHorarios />}
        </div>
      </Titulo>
    </EstruturaTotem>
  );
}
