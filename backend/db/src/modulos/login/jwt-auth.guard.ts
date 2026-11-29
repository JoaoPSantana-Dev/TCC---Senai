import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { PayloadToken } from './login.service';
import { PrismaService } from '../../prisma/prisma.service';

export interface RequisicaoAutenticada extends Request {
  usuario: { id: number; funcao: string };
}

function extrairToken(requisicao: Request) {
  const [tipo, token] = (requisicao.headers.authorization ?? '').split(' ');
  return tipo === 'Bearer' && token ? token : null;
}

// confere o token de sessão e devolve quem é, ou null se o token não vale
// a função é lida do banco a cada requisição, então rebaixar ou apagar um usuário vale na hora
async function identificarUsuario(
  jwtService: JwtService,
  prisma: PrismaService,
  token: string,
): Promise<{ id: number; funcao: string } | null> {
  try {
    const payload = await jwtService.verifyAsync<PayloadToken>(token);
    if (payload.tipo !== 'sessao') return null;

    const usuario = await prisma.usuario.findUnique({
      where: { idUsuario: Number(payload.sub) },
      select: { idUsuario: true, funcao: true },
    });
    return usuario ? { id: usuario.idUsuario, funcao: usuario.funcao } : null;
  } catch {
    return null;
  }
}

// exige "Authorization: Bearer <token de sessão>"
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const requisicao = contexto
      .switchToHttp()
      .getRequest<RequisicaoAutenticada>();
    const token = extrairToken(requisicao);

    if (!token) throw new UnauthorizedException('Faça login para continuar');

    const usuario = await identificarUsuario(
      this.jwtService,
      this.prisma,
      token,
    );
    if (!usuario)
      throw new UnauthorizedException('Sessão inválida ou expirada');

    requisicao.usuario = usuario;
    return true;
  }
}

// para rotas que qualquer pessoa abre, mas que mostram mais coisas para quem está logado
// nunca bloqueia, sem token, ou com token inválido, a pessoa segue como anônima e req.usuario fica vazio
@Injectable()
export class JwtAuthOpcionalGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const requisicao = contexto
      .switchToHttp()
      .getRequest<Partial<RequisicaoAutenticada>>();
    const token = extrairToken(requisicao as Request);

    if (token) {
      const usuario = await identificarUsuario(
        this.jwtService,
        this.prisma,
        token,
      );
      if (usuario) requisicao.usuario = usuario;
    }
    return true;
  }
}

// usar depois do JwtAuthGuard: @UseGuards(JwtAuthGuard, AdministradorGuard)
@Injectable()
export class AdministradorGuard implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const requisicao = contexto
      .switchToHttp()
      .getRequest<RequisicaoAutenticada>();
    if (requisicao.usuario?.funcao !== 'Administrador') {
      throw new ForbiddenException('Apenas administradores podem fazer isso');
    }
    return true;
  }
}
