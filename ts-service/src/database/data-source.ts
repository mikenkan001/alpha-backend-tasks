import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { Document } from '../candidates/entities/document.entity';
import { Summary } from '../candidates/entities/summary.entity';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [Document, Summary],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
});
