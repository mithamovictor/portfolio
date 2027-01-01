import 'reflect-metadata';
import { DataSource, EntityTarget, ObjectLiteral, Repository } from 'typeorm';
interface TypeORMCache {
  dataSource: DataSource | null;
  promise: Promise<DataSource> | null;
}
declare global {
  var portfolioTypeORM: TypeORMCache | undefined;
}
declare function connectDB(): Promise<DataSource>;
export declare function isUuid(value: string): boolean;
export declare function getRepository<Entity extends ObjectLiteral>(
  entity: EntityTarget<Entity>,
): Promise<Repository<Entity>>;
export default connectDB;
