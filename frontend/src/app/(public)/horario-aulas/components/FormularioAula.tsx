"use client";

import { useId, useState, type FormEvent } from "react";
import {
  limites,
  nomesDias,
  regexHora,
  turnoDaHora,
  turnos,
  validarAula,
  type DadosAula,
  type ErrosAula,
  type Turno,
} from "@/lib/horariosAula";
import {
  botaoPrimario,
  botaoSecundario,
  classeCampo,
  classeErro,
  classeRotulo,
} from "./estilos";

interface FormularioAulaProps {
  inicial: DadosAula;
  turmasExistentes: string[];
  salvando: boolean;
  rotuloSalvar: string;
  aoSalvar: (dados: DadosAula) => void;
  aoCancelar: () => void;
}

// ordem dos campos na tela, para focar o primeiro com erro
const ordemCampos: (keyof DadosAula)[] = [
  "turma",
  "diaSemana",
  "horaInicio",
  "horaFim",
  "turno",
  "disciplina",
  "professor",
  "salaNome",
];

export function FormularioAula({
  inicial,
  turmasExistentes,
  salvando,
  rotuloSalvar,
  aoSalvar,
  aoCancelar,
}: FormularioAulaProps) {
  const base = useId();
  const idCampo = (campo: keyof DadosAula) => `${base}-${campo}`;
  const idListaTurmas = `${base}-turmas`;

  const [dados, setDados] = useState<DadosAula>(inicial);
  const [erros, setErros] = useState<ErrosAula>({});

  // o turno acompanha a hora de início até a pessoa escolher outro à mão
  const [turnoManual, setTurnoManual] = useState(
    () =>
      regexHora.test(inicial.horaInicio) &&
      inicial.turno !== turnoDaHora(inicial.horaInicio),
  );

  function alterar<C extends keyof DadosAula>(campo: C, valor: DadosAula[C]) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    if (erros[campo]) setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  function alterarInicio(hora: string) {
    setDados((atual) => ({
      ...atual,
      horaInicio: hora,
      turno:
        !turnoManual && regexHora.test(hora) ? turnoDaHora(hora) : atual.turno,
    }));
    if (erros.horaInicio)
      setErros((atual) => ({ ...atual, horaInicio: undefined }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const encontrados = validarAula(dados);
    setErros(encontrados);

    const primeiro = ordemCampos.find((campo) => encontrados[campo]);
    if (primeiro) {
      document.getElementById(idCampo(primeiro))?.focus();
      return;
    }
    aoSalvar(dados);
  }

  function propsCampo(campo: keyof DadosAula) {
    return {
      id: idCampo(campo),
      "aria-invalid": erros[campo] ? true : undefined,
      "aria-describedby": erros[campo] ? `${idCampo(campo)}-erro` : undefined,
      className: classeCampo,
    };
  }

  function mensagemErro(campo: keyof DadosAula) {
    return erros[campo] ? (
      <p id={`${idCampo(campo)}-erro`} className={classeErro}>
        {erros[campo]}
      </p>
    ) : null;
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("turma")} className={classeRotulo}>
            Turma
          </label>
          <input
            {...propsCampo("turma")}
            type="text"
            list={idListaTurmas}
            maxLength={limites.turma}
            placeholder="Ex.: TDS-03"
            value={dados.turma}
            onChange={(e) => alterar("turma", e.target.value)}
          />
          <datalist id={idListaTurmas}>
            {turmasExistentes.map((turma) => (
              <option key={turma} value={turma} />
            ))}
          </datalist>
          {mensagemErro("turma")}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("diaSemana")} className={classeRotulo}>
            Dia da semana
          </label>
          <select
            {...propsCampo("diaSemana")}
            value={dados.diaSemana}
            onChange={(e) => alterar("diaSemana", Number(e.target.value))}
          >
            {nomesDias.slice(1).map((nome, indice) => (
              <option key={nome} value={indice + 1}>
                {nome}
              </option>
            ))}
          </select>
          {mensagemErro("diaSemana")}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("horaInicio")} className={classeRotulo}>
            Início
          </label>
          <input
            {...propsCampo("horaInicio")}
            type="time"
            value={dados.horaInicio}
            onChange={(e) => alterarInicio(e.target.value)}
          />
          {mensagemErro("horaInicio")}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("horaFim")} className={classeRotulo}>
            Término
          </label>
          <input
            {...propsCampo("horaFim")}
            type="time"
            value={dados.horaFim}
            onChange={(e) => alterar("horaFim", e.target.value)}
          />
          {mensagemErro("horaFim")}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("turno")} className={classeRotulo}>
            Turno
          </label>
          <select
            {...propsCampo("turno")}
            value={dados.turno}
            onChange={(e) => {
              setTurnoManual(true);
              alterar("turno", e.target.value as Turno);
            }}
          >
            {turnos.map((turno) => (
              <option key={turno} value={turno}>
                {turno}
              </option>
            ))}
          </select>
          {mensagemErro("turno")}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={idCampo("salaNome")} className={classeRotulo}>
            Sala (opcional)
          </label>
          <input
            {...propsCampo("salaNome")}
            type="text"
            maxLength={limites.sala}
            value={dados.salaNome}
            onChange={(e) => alterar("salaNome", e.target.value)}
          />
          {mensagemErro("salaNome")}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={idCampo("disciplina")} className={classeRotulo}>
          Disciplina
        </label>
        <input
          {...propsCampo("disciplina")}
          type="text"
          maxLength={limites.disciplina}
          value={dados.disciplina}
          onChange={(e) => alterar("disciplina", e.target.value)}
        />
        {mensagemErro("disciplina")}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={idCampo("professor")} className={classeRotulo}>
          Professor (opcional)
        </label>
        <input
          {...propsCampo("professor")}
          type="text"
          maxLength={limites.professor}
          value={dados.professor}
          onChange={(e) => alterar("professor", e.target.value)}
        />
        {mensagemErro("professor")}
      </div>

      <div className="flex flex-wrap justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={aoCancelar}
          disabled={salvando}
          className={botaoSecundario}
        >
          Cancelar
        </button>
        <button type="submit" disabled={salvando} className={botaoPrimario}>
          {salvando ? "Salvando..." : rotuloSalvar}
        </button>
      </div>
    </form>
  );
}
