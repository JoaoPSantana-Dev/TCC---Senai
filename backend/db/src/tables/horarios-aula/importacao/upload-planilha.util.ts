import { BadRequestException } from '@nestjs/common';
import { memoryStorage } from 'multer';

// o vercel recusa requisições acima de 4,5mb, então o limite fica um pouco abaixo
export const tamanhoMaximoPlanilha = 4 * 1024 * 1024;

export const opcoesUploadPlanilha = {
  storage: memoryStorage(),
  limits: { fileSize: tamanhoMaximoPlanilha, files: 1 },
  fileFilter: (
    _req: unknown,
    arquivo: { originalname: string },
    cb: (erro: Error | null, aceitar: boolean) => void,
  ) =>
    /\.(xlsx|csv)$/i.test(arquivo.originalname)
      ? cb(null, true)
      : cb(
          new BadRequestException(
            'Envie um arquivo .xlsx ou .csv (arquivos .xls antigos precisam ser salvos como .xlsx)',
          ),
          false,
        ),
};
