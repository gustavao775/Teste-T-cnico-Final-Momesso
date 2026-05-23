import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

type DriverError = {
  code?: string;
  detail?: string;
  message?: string;
};

export function handleDatabaseError(error: unknown): never {
  if (!(error instanceof QueryFailedError)) {
    throw error;
  }

  const driverError = error.driverError as DriverError;

  switch (driverError.code) {
    case '22P02':
      throw new BadRequestException('Valor informado em formato inválido.');
    case '23503':
      throw new BadRequestException('Relacionamento informado não existe.');
    case '23505':
      throw new ConflictException('Registro com valor único já cadastrado.');
    case '42501':
      throw new ForbiddenException('Operação bloqueada pelas regras de acesso.');
    default:
      throw new BadRequestException(driverError.detail ?? driverError.message ?? 'Erro de banco.');
  }
}
