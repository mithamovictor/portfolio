import { Injectable } from '@nestjs/common';
import { DataSource, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
import { connectDB, getRepository as sharedGetRepository } from '@portfolio/shared';

/**
 * Thin wrapper over the shared TypeORM DataSource so controllers can
 * inject repositories without touching the connection singleton.
 */
@Injectable()
export class DbService {
  async dataSource(): Promise<DataSource> {
    return connectDB();
  }

  async getRepository<Entity extends ObjectLiteral>(entity: EntityTarget<Entity>): Promise<Repository<Entity>> {
    return sharedGetRepository(entity);
  }
}
