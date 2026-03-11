import { Repository } from 'typeorm';
import { Document, DocumentType } from '../entities/document.entity';
import { Summary } from '../entities/summary.entity';
import { SummaryQueueService } from './services/summary-queue.service';
import { GenerateSummaryDto } from './dto/generate-summary.dto';
export declare class CandidatesService {
    private documentRepo;
    private summaryRepo;
    private queueService;
    constructor(documentRepo: Repository<Document>, summaryRepo: Repository<Summary>, queueService: SummaryQueueService);
    uploadDocument(candidateId: string, workspaceId: string, file: Express.Multer.File, documentType: DocumentType): Promise<Document>;
    generateSummary(candidateId: string, workspaceId: string, dto: GenerateSummaryDto): Promise<Summary>;
    getSummaries(candidateId: string, workspaceId: string): Promise<Summary[]>;
    getSummary(id: string, candidateId: string, workspaceId: string): Promise<Summary>;
    getDocuments(candidateId: string, workspaceId: string): Promise<Document[]>;
}
