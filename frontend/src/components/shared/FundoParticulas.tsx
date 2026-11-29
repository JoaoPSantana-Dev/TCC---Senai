"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface FundoParticulasProps {
  quantidade?: number; // partículas numa tela Full HD (ajusta pelo tamanho da tela)
  distancia?: number; // distância máxima (px) para ligar duas partículas com linha
  velocidade?: number; // multiplicador de velocidade (1 = padrão)
  interativo?: boolean; // o cursor/toque liga linhas às partículas próximas
  respeitarMovimentoReduzido?: boolean; // true: fica parado se o sistema pedir
}

interface Particula {
  x: number;
  y: number;
  vx: number; // velocidade em px por segundo
  vy: number;
  raio: number;
  cor: string; // "r,g,b"
  opacidade: number;
}

const AREA_REFERENCIA = 1920 * 1080;
const MARGEM = 20; // quanto a partícula pode sair da tela antes de reaparecer
const RAIO_INTERACAO = 200; // alcance do cursor, em px

// paleta do SENAI: vermelho e laranja, com pontos brancos para contraste
const CORES = ["255,74,31", "255,122,26", "255,194,58", "255,255,255"];
const COR_LINHA = "255,90,40";
const COR_CURSOR = "255,194,58";

function criarParticula(
  largura: number,
  altura: number,
  velocidade: number,
): Particula {
  const raio = 1 + Math.random() * 2.5;
  const angulo = Math.random() * Math.PI * 2;
  // as maiores parecem mais "perto": andam mais rápido e são mais opacas
  // (dá profundidade sem nenhum movimento de onda)
  const vel = (12 + raio * 8) * velocidade;

  return {
    x: Math.random() * largura,
    y: Math.random() * altura,
    vx: Math.cos(angulo) * vel,
    vy: Math.sin(angulo) * vel,
    raio,
    cor: CORES[Math.floor(Math.random() * CORES.length)],
    opacidade: 0.35 + (raio / 3.5) * 0.55,
  };
}

// fundo animado no estilo particles.js: pontos à deriva ligados por linhas
export function FundoParticulas({
  quantidade = 140,
  distancia = 170,
  velocidade = 1,
  interativo = true,
  respeitarMovimentoReduzido = false,
}: FundoParticulasProps) {
  const tela = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = tela.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduzirMovimento =
      respeitarMovimentoReduzido &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let largura = canvas.clientWidth;
    let altura = canvas.clientHeight;
    let particulas: Particula[] = [];
    const cursor = { x: 0, y: 0, ativo: false };

    // mantém a densidade parecida em qualquer tamanho de tela
    const alvo = () =>
      Math.min(
        220,
        Math.max(25, Math.round((quantidade * largura * altura) / AREA_REFERENCIA)),
      );

    const dimensionar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const novaLargura = canvas.clientWidth;
      const novaAltura = canvas.clientHeight;

      // reaproveita as partículas existentes, reposicionando na nova escala
      if (largura > 0 && altura > 0) {
        for (const p of particulas) {
          p.x *= novaLargura / largura;
          p.y *= novaAltura / altura;
        }
      }
      largura = novaLargura;
      altura = novaAltura;

      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // desenha em px de CSS

      const total = alvo();
      while (particulas.length < total) {
        particulas.push(criarParticula(largura, altura, velocidade));
      }
      particulas.length = Math.min(particulas.length, total);
    };

    const desenhar = () => {
      ctx.clearRect(0, 0, largura, altura);

      const maxDist2 = distancia * distancia;

      // linhas entre partículas próximas: quanto mais perto, mais fortes
      ctx.lineWidth = 1;
      for (let i = 0; i < particulas.length; i++) {
        const a = particulas[i];
        for (let j = i + 1; j < particulas.length; j++) {
          const b = particulas[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxDist2) continue;

          const alfa = (1 - Math.sqrt(d2) / distancia) * 0.6;
          ctx.strokeStyle = `rgba(${COR_LINHA},${alfa.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // cursor/toque "agarra" as partículas ao alcance (efeito grab)
      if (interativo && cursor.ativo) {
        ctx.lineWidth = 1.2;
        for (const p of particulas) {
          const d = Math.hypot(p.x - cursor.x, p.y - cursor.y);
          if (d > RAIO_INTERACAO) continue;

          const alfa = (1 - d / RAIO_INTERACAO) * 0.8;
          ctx.strokeStyle = `rgba(${COR_CURSOR},${alfa.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(cursor.x, cursor.y);
          ctx.stroke();
        }
      }

      // pontos (as maiores ganham um halo suave)
      for (const p of particulas) {
        if (p.raio > 2.2) {
          ctx.fillStyle = `rgba(${p.cor},${(p.opacidade * 0.14).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.raio * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${p.cor},${p.opacidade.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const mover = (dt: number) => {
      for (const p of particulas) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        // ao sair por um lado, reaparece pelo lado oposto
        if (p.x < -MARGEM) p.x = largura + MARGEM;
        else if (p.x > largura + MARGEM) p.x = -MARGEM;
        if (p.y < -MARGEM) p.y = altura + MARGEM;
        else if (p.y > altura + MARGEM) p.y = -MARGEM;
      }
    };

    dimensionar();
    desenhar();

    const observador = new ResizeObserver(() => {
      dimensionar();
      desenhar();
    });
    observador.observe(canvas);

    // se o sistema pede menos movimento, fica o desenho inicial (parado)
    if (reduzirMovimento) return () => observador.disconnect();

    // o container tem pointer-events-none, então escutamos na janela
    const aoMover = (e: PointerEvent) => {
      cursor.x = e.clientX;
      cursor.y = e.clientY;
      cursor.ativo = true;
    };
    const aoSair = (e: PointerEvent) => {
      // relatedTarget nulo = o ponteiro saiu da janela
      if (e.relatedTarget === null) cursor.ativo = false;
    };
    const aoSoltar = (e: PointerEvent) => {
      // no toque não existe "pairar": some quando o dedo sai da tela
      if (e.pointerType !== "mouse") cursor.ativo = false;
    };

    if (interativo) {
      window.addEventListener("pointermove", aoMover);
      window.addEventListener("pointerdown", aoMover);
      window.addEventListener("pointerout", aoSair);
      window.addEventListener("pointerup", aoSoltar);
      window.addEventListener("pointercancel", aoSoltar);
    }

    // o ticker do gsap pausa com a aba oculta e limita saltos após travadas
    const quadro = (_tempo: number, deltaMs: number) => {
      mover(Math.min(deltaMs, 50) / 1000);
      desenhar();
    };
    gsap.ticker.add(quadro);

    return () => {
      gsap.ticker.remove(quadro);
      observador.disconnect();
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("pointerdown", aoMover);
      window.removeEventListener("pointerout", aoSair);
      window.removeEventListener("pointerup", aoSoltar);
      window.removeEventListener("pointercancel", aoSoltar);
    };
  }, [quantidade, distancia, velocidade, interativo, respeitarMovimentoReduzido]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden"
      // zIndex -1 deixa o fundo ATRÁS do conteúdo da página
      style={{
        zIndex: -1,
        background:
          "linear-gradient(135deg, #2a2630 0%, #1a1216 55%, #0d0a0c 100%)",
      }}
    >
      {/* brilho vermelho na base, mantém a identidade do SENAI */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 110%, rgba(227,6,19,0.35) 0%, transparent 60%)",
        }}
      />

      <canvas ref={tela} className="absolute inset-0 h-full w-full" />

      {/* vinheta: escurece as bordas e dá profundidade */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.5) 100%)",
        }}
      />
    </div>
  );
}