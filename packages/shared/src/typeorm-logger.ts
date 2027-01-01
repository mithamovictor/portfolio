import { Logger as TypeORMLogger, QueryRunner } from 'typeorm';
import { logDebug, logError, logInfo, logWarn } from './logger';

/**
 * Routes TypeORM's internal logs through the structured JSON logger so SQL
 * queries, slow queries, schema builds and migrations show up in Loki/Grafana
 * alongside application logs. Enabled via TYPEORM_LOGGING=true.
 */
export class StructuredTypeOrmLogger implements TypeORMLogger {
  logQuery(query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    logDebug('typeorm.query', {
      query: truncateSql(query),
      parameters: parameters ?? [],
      connection: queryRunner?.connection?.name,
    });
  }

  logQueryError(error: string, query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    logError('typeorm.query.error', {
      error,
      query: truncateSql(query),
      parameters: parameters ?? [],
      connection: queryRunner?.connection?.name,
    });
  }

  logQuerySlow(time: number, query: string, parameters?: unknown[], queryRunner?: QueryRunner) {
    logWarn('typeorm.query.slow', {
      durationMs: time,
      query: truncateSql(query),
      parameters: parameters ?? [],
      connection: queryRunner?.connection?.name,
    });
  }

  logSchemaBuild(message: string) {
    logDebug('typeorm.schema', { message });
  }

  logMigration(message: string) {
    logInfo('typeorm.migration', { message });
  }

  log(level: 'log' | 'info' | 'warn', message: unknown) {
    if (level === 'warn') logWarn('typeorm', { message: String(message) });
    else if (level === 'info') logInfo('typeorm', { message: String(message) });
    else logDebug('typeorm', { message: String(message) });
  }
}

function truncateSql(query: string, max = 4000): string {
  return query.length <= max ? query : `${query.slice(0, max)}…[truncated ${query.length - max} chars]`;
}
