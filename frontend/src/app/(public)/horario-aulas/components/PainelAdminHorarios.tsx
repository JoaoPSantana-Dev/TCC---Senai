"use client";

import { useState } from "react";
import { FileSpreadsheet, Pencil } from "lucide-react";
import { botaoPrimario, botaoSecundario } from "./estilos";
import { EditarHorariosModal } from "./EditarHorariosModal";
import { ImportarPlanilhaModal } from "./ImportarPlanilhaModal";

type Janela = "importar" | "editar" | null;

// só aparece para administrador, quem decide isso é o page.tsx
// depois de importar ou editar, as janelas avisam a grade da tela para recarregar
export function PainelAdminHorarios() {
  const [janela, setJanela] = useState<Janela>(null);
  const fechar = () => setJanela(null);

  return (
    <section
      aria-labelledby="titulo-admin-horarios"
      className="w-full rounded-2xl border border-zinc-200 bg-white p-6 shadow-md"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2
            id="titulo-admin-horarios"
            className="text-lg font-semibold text-zinc-800"
          >
            Gerenciar horários
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Importe a planilha do Excel ou ajuste as aulas uma a uma
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            aria-expanded={janela === "importar"}
            onClick={() => setJanela("importar")}
            className={botaoPrimario}
          >
            <FileSpreadsheet aria-hidden="true" className="size-4" />
            Importar planilha
          </button>
          <button
            type="button"
            aria-expanded={janela === "editar"}
            onClick={() => setJanela("editar")}
            className={botaoSecundario}
          >
            <Pencil aria-hidden="true" className="size-4" />
            Editar horários
          </button>
        </div>
      </div>

      {janela === "importar" && <ImportarPlanilhaModal aoFechar={fechar} />}
      {janela === "editar" && <EditarHorariosModal aoFechar={fechar} />}
    </section>
  );
}
