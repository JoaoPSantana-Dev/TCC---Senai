import type { LinhaPlanilha } from './normalizar-aulas';

// leitor de CSV simples
// aspas, vírgula/ponto e vírgula/tab, BOM e acentos do Excel windows-1252
export function lerCsv(buffer: Buffer): LinhaPlanilha[] {
  let texto = buffer.toString('utf8');
  if (texto.includes('\uFFFD')) {
    texto = new TextDecoder('windows-1252').decode(buffer);
  }
  texto = texto.replace(/^\uFEFF/, '');

  // o excel em português salva com ";", então descobre pelo cabeçalho
  const primeira = texto.split(/\r?\n/, 1)[0] ?? '';
  const delimitador = [';', '\t', ','].reduce((melhor, atual) =>
    primeira.split(atual).length > primeira.split(melhor).length
      ? atual
      : melhor,
  );

  const linhas: LinhaPlanilha[] = [];
  let celulas: string[] = [];
  let campo = '';
  let entreAspas = false;
  let numero = 0;

  const fecharLinha = () => {
    celulas.push(campo);
    numero++;
    if (celulas.some((c) => c.trim() !== '')) {
      linhas.push({ numero, celulas });
    }
    celulas = [];
    campo = '';
  };

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entreAspas) {
      if (c === '"') {
        if (texto[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          entreAspas = false;
        }
      } else {
        campo += c;
      }
    } else if (c === '"' && campo === '') {
      entreAspas = true;
    } else if (c === delimitador) {
      celulas.push(campo);
      campo = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fecharLinha();
    } else {
      campo += c;
    }
  }
  if (campo !== '' || celulas.length > 0) fecharLinha();

  return linhas;
}
