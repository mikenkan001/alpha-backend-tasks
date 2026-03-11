import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document, DocumentType } from '../entities/document.entity';
import { Summary, SummaryStatus } from '../entities/summary.entity';
import { SummaryQueueService } from './services/summary-queue.service';
import { GenerateSummaryDto } from './dto/generate-summary.dto';

@Injectable()
export class CandidatesService {
  constructor(
    @InjectRepository(Document)
    private documentRepo: Repository<Document>,
    @InjectRepository(Summary)
    private summaryRepo: Repository<Summary>,
    private queueService: SummaryQueueService,
  ) {}

  async uploadDocument(
    candidateId: string,
    workspaceId: string,
    file: Express.Multer.File,
    documentType: DocumentType,
  ): Promise<Document> {
    const document = this.documentRepo.create({
      candidateId,
      workspaceId,
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      fileData: file.buffer,
      documentType: documentType || DocumentType.OTHER,
    });

    return await this.documentRepo.save(document);
  }

  async generateSummary(
    candidateId: string,
    workspaceId: string,
    dto: GenerateSummaryDto,
  ): Promise<Summary> {
    // Verify documents exist and belong to this candidate/workspace
    const documents = await this.documentRepo.findByIds(dto.documentIds);
    
    if (documents.length !== dto.documentIds.length) {
      throw new BadRequestException('One or more documents not found');
    }

    for (const doc of documents) {
      if (doc.candidateId !== candidateId || doc.workspaceId !== workspaceId) {
        throw new BadRequestException('Document does not belong to this candidate/workspace');
      }
    }

    // Create summary record
    const summary = this.summaryRepo.create({
      candidateId,
      workspaceId,
      documentIds: JSON.stringify(dto.documentIds),
      status: SummaryStatus.PENDING,
    });

    const savedSummary = await this.summaryRepo.save(summary);

    // Add to queue for processing
    await this.queueService.addToQueue(
      savedSummary.id,
      candidateId,
      workspaceId,
      dto.documentIds,
    );

    return savedSummary;
  }

  async getSummaries(candidateId: string, workspaceId: string): Promise<Summary[]> {
    return await this.summaryRepo.find({
      where: { candidateId, workspaceId },
      order: { createdAt: 'DESC' },
    });
  }

  async getSummary(id: string, candidateId: string, workspaceId: string): Promise<Summary> {
    const summary = await this.summaryRepo.findOne({
      where: { id, candidateId, workspaceId },
    });

    if (!summary) {
      throw new NotFoundException('Summary not found');
    }

    return summary;
  }

  async getDocuments(candidateId: string, workspaceId: string): Promise<Document[]> {
    return await this.documentRepo.find({
      where: { candidateId, workspaceId },
      order: { createdAt: 'DESC' },
    });
  }
}