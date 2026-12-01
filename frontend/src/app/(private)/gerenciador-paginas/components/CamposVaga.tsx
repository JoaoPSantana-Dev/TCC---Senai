"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  capitalizarPrimeira,
  digitosDigitados,
  formatarHoras,
  formatarMoeda,
  formatarTelefone,
  limparLista,
  normalizarLista,
} from "@/lib/mascarasVagas";
import { classeCampoJanela } from "./JanelaEditor";

// campos especiais dos formulários de vagas, estágios e cursos

interface BaseCampo {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  invalido?: boolean;
  placeholder?: string;
}

// ---------- telefone, carga horária e salário ----------

export function CampoMascara({
  id,
  value,
  onChange,
  invalido,
  placeholder,
  tipo,
}: BaseCampo & { tipo: "telefone" | "horas" | "moeda" }) {
  const ref = useRef<HTMLInputElement>(null);

  function formatar(digitos: string) {
    if (tipo === "telefone") return formatarTelefone(digitos);
    if (tipo === "horas") return formatarHoras(digitos);
    return formatarMoeda(digitos);
  }

  // o "h" fica sempre depois do cursor
  const limiteDoCursor = tipo === "horas" && value ? value.length - 1 : null;

  useLayoutEffect(() => {
    const campo = ref.current;
    if (limiteDoCursor === null || !campo) return;
    if (document.activeElement === campo) {
      campo.setSelectionRange(limiteDoCursor, limiteDoCursor);
    }
  }, [value, limiteDoCursor]);

  return (
    <input
      ref={ref}
      id={id}
      type="text"
      inputMode={tipo === "telefone" ? "tel" : "numeric"}
      autoComplete="off"
      placeholder={placeholder}
      value={value}
      aria-invalid={invalido ? true : undefined}
      onChange={(e) =>
        onChange(formatar(digitosDigitados(e.target.value, value)))
      }
      onSelect={(e) => {
        if (limiteDoCursor === null) return;
        const campo = e.currentTarget;
        if ((campo.selectionStart ?? 0) > limiteDoCursor) {
          campo.setSelectionRange(limiteDoCursor, limiteDoCursor);
        }
      }}
      className={classeCampoJanela}
    />
  );
}

// ---------- salário "A combinar" ou um valor em reais ----------

const textoACombinar = "A combinar";

export function CampoSalario({ id, value, onChange, invalido }: BaseCampo) {
  // valor já cadastrado que não é "A combinar" abre como "Outro" com o valor na máscara
  const [modo, setModo] = useState<"" | "combinar" | "outro">(() =>
    value === textoACombinar ? "combinar" : value ? "outro" : "",
  );

  function aoEscolher(escolhido: "" | "combinar" | "outro") {
    if (escolhido === modo) return;
    setModo(escolhido);
    onChange(escolhido === "combinar" ? textoACombinar : "");
  }

  return (
    <div className="flex flex-col gap-2">
      <select
        id={id}
        value={modo}
        aria-invalid={invalido && modo !== "outro" ? true : undefined}
        onChange={(e) =>
          aoEscolher(e.target.value as "" | "combinar" | "outro")
        }
        className={`${classeCampoJanela} cursor-pointer`}
      >
        <option value="">Selecione...</option>
        <option value="combinar">{textoACombinar}</option>
        <option value="outro">Outro</option>
      </select>

      {modo === "outro" && (
        <CampoMascara
          id={`${id}-valor`}
          tipo="moeda"
          value={value}
          onChange={onChange}
          invalido={invalido}
          placeholder="R$ 0,00"
        />
      )}
    </div>
  );
}

// ---------- contato escolhe entre telefone e e-mail ----------

export function CampoContato({ id, value, onChange, invalido }: BaseCampo) {
  // contato já cadastrado com @ abre como e-mail
  const [tipo, setTipo] = useState<"telefone" | "email">(() =>
    value.includes("@") ? "email" : "telefone",
  );

  function trocar(novo: "telefone" | "email") {
    if (novo === tipo) return;
    setTipo(novo);
    onChange("");
  }

  return (
    <div className="flex gap-2">
      <div className="w-32 shrink-0">
        <select
          aria-label="Tipo de contato"
          value={tipo}
          onChange={(e) => trocar(e.target.value as "telefone" | "email")}
          className={`${classeCampoJanela} cursor-pointer`}
        >
          <option value="telefone">Telefone</option>
          <option value="email">E-mail</option>
        </select>
      </div>

      <div className="min-w-0 flex-1">
        {tipo === "telefone" ? (
          <CampoMascara
            id={id}
            tipo="telefone"
            value={value}
            onChange={onChange}
            invalido={invalido}
            placeholder="(11) 91234-5678"
          />
        ) : (
          <input
            id={id}
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="nome@empresa.com"
            value={value}
            aria-invalid={invalido ? true : undefined}
            onChange={(e) =>
              onChange(e.target.value.replace(/\s/g, "").toLowerCase())
            }
            className={classeCampoJanela}
          />
        )}
      </div>
    </div>
  );
}

// ---------- select com opção "Outro" que abre um campo de texto ----------

const textoOutro = "Outro";

export function CampoSelecao({
  id,
  value,
  onChange,
  invalido,
  opcoes,
  permiteOutro,
}: BaseCampo & { opcoes: string[]; permiteOutro: boolean }) {
  // valor salvo que não está na lista abre direto como "Outro"
  const [modoOutro, setModoOutro] = useState(
    () => permiteOutro && value !== "" && !opcoes.includes(value),
  );
  const campoOutro = useRef<HTMLInputElement>(null);

  function aoEscolher(escolhida: string) {
    if (escolhida === textoOutro) {
      setModoOutro(true);
      onChange("");
      setTimeout(() => campoOutro.current?.focus(), 0);
      return;
    }
    setModoOutro(false);
    onChange(escolhida);
  }

  return (
    <div className="flex flex-col gap-2">
      <select
        id={id}
        value={modoOutro ? textoOutro : value}
        aria-invalid={invalido && !modoOutro ? true : undefined}
        onChange={(e) => aoEscolher(e.target.value)}
        className={`${classeCampoJanela} cursor-pointer`}
      >
        <option value="">Selecione...</option>
        {opcoes.map((opcao) => (
          <option key={opcao} value={opcao}>
            {opcao}
          </option>
        ))}
        {permiteOutro && <option value={textoOutro}>{textoOutro}</option>}
      </select>

      {modoOutro && (
        <input
          ref={campoOutro}
          type="text"
          autoComplete="off"
          aria-label="Escreva a área"
          placeholder="Escreva a área"
          value={value}
          aria-invalid={invalido ? true : undefined}
          onChange={(e) => onChange(capitalizarPrimeira(e.target.value))}
          className={classeCampoJanela}
        />
      )}
    </div>
  );
}

// ---------- lista com bolinhas ----------

export function CampoLista({
  id,
  value,
  onChange,
  invalido,
  placeholder,
}: BaseCampo) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const cursorPendente = useRef<number | null>(null);

  // depois que o React troca o texto, coloca o cursor onde deve ficar
  useLayoutEffect(() => {
    if (cursorPendente.current === null || !ref.current) return;
    ref.current.setSelectionRange(
      cursorPendente.current,
      cursorPendente.current,
    );
    cursorPendente.current = null;
  });

  function definir(novo: string, cursor: number) {
    cursorPendente.current = cursor;
    onChange(novo);
  }

  function aoTeclar(evento: KeyboardEvent<HTMLTextAreaElement>) {
    const campo = evento.currentTarget;
    const inicio = campo.selectionStart;
    const fim = campo.selectionEnd;
    const inicioDaLinha = value.lastIndexOf("\n", inicio - 1) + 1;
    let fimDaLinha = value.indexOf("\n", inicio);
    if (fimDaLinha === -1) fimDaLinha = value.length;

    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();

      // enter numa bolinha vazia encerra a lista em vez de criar outra
      if (inicio === fim && value.slice(inicioDaLinha, fimDaLinha) === "• ") {
        if (inicioDaLinha === 0) {
          definir(value.slice(fimDaLinha).replace(/^\n/, ""), 0);
        } else {
          const antes = value.slice(0, inicioDaLinha - 1);
          definir(antes + value.slice(fimDaLinha), antes.length);
        }
        return;
      }

      definir(`${value.slice(0, inicio)}\n• ${value.slice(fim)}`, inicio + 3);
      return;
    }

    // backspace logo depois da bolinha apaga a bolinha e junta com a linha de cima
    if (
      evento.key === "Backspace" &&
      inicio === fim &&
      inicio === inicioDaLinha + 2 &&
      value.startsWith("• ", inicioDaLinha)
    ) {
      evento.preventDefault();
      if (inicioDaLinha === 0) {
        if (value === "• ") definir("", 0);
        return;
      }
      definir(
        value.slice(0, inicioDaLinha - 1) + value.slice(inicio),
        inicioDaLinha - 1,
      );
    }
  }

  return (
    <textarea
      ref={ref}
      id={id}
      rows={3}
      placeholder={placeholder}
      value={value}
      aria-invalid={invalido ? true : undefined}
      onFocus={() => {
        if (!value) definir("• ", 2);
      }}
      onChange={(e) => {
        const normalizado = normalizarLista(e.target.value);
        if (normalizado !== e.target.value) {
          // só a letra mudou de caixa, o cursor fica onde estava, senão vai para o fim
          cursorPendente.current =
            normalizado.length === e.target.value.length
              ? e.target.selectionStart
              : normalizado.length;
        }
        onChange(normalizado);
      }}
      onKeyDown={aoTeclar}
      onBlur={() => onChange(limparLista(value))}
      className={classeCampoJanela}
    />
  );
}
