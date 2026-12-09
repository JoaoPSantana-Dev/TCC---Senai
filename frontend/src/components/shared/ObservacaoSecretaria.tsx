const textoPadrao = "Obs.: Para mais informações vá para a secretaria.";

export function ObservacaoSecretaria({
  texto = textoPadrao,
}: {
  texto?: string;
}) {
  return (
    <p className="mx-auto w-full max-w-4xl px-4 pb-8 text-lg font-semibold text-zinc-800">
      {texto || textoPadrao}
    </p>
  );
}
