import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CandidatesController } from './candidates.controller';
import { CandidatesService } from './candidates.service';
import { Document } from '../entities/document.entity';
import { Summary } from '../entities/summary.entity';
import { SummaryQueueService } from './services/summary-queue.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document, Summary]),
  ],
  controllers: [CandidatesController],
  providers: [CandidatesService, SummaryQueueService],
})
export class CandidatesModule {}