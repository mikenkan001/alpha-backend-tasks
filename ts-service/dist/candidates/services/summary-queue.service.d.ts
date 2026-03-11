import { Repository } from 'typeorm';
import { Summary } from '../../entities/summary.entity';
import { Document } from '../../entities/document.entity';
export declare class SummaryQueueService {
    private summaryRepo;
    private documentRepo;
    private readonly logger;
    private queue;
    private processing;
    constructor(summaryRepo: Repository<Summary>, documentRepo: Repository<Document>);
    addToQueue(summaryId: string, candidateId: string, workspaceId: string, documentIds: string[]): Promise<void>;
    private processQueue;
    private processJob;
    private generateMockSummary;
}
