import { buscarItensMenu } from "@/lib/menuTotem";
import { ehAdministrador, obterToken } from "@/lib/sessao";
import { NextResponse } from "next/server";

export async function GET() {
  const [administrador, token] = await Promise.all([
    ehAdministrador(),
    obterToken(),
  ]);
  return NextResponse.json(await buscarItensMenu(administrador, token));
}
