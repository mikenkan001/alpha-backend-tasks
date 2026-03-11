import { CandidatesService } from './candidates.service';
import { GenerateSummaryDto } from './dto/generate-summary.dto';
import { DocumentType } from '../entities/document.entity';
export declare class CandidatesController {
    private readonly candidatesService;
    constructor(candidatesService: CandidatesService);
    private validateWorkspace;
    uploadDocument(candidateId: string, headers: any, file: Express.Multer.File, documentType?: DocumentType): Promise<{
        id: string;
        fileName: string;
        documentType: DocumentType;
        createdAt: Date;
    }>;
    generateSummary(candidateId: string, headers: any, dto: GenerateSummaryDto): Promise<{
        id: string;
        status: import("../entities/summary.entity").SummaryStatus;
        message: string;
    }>;
    getSummaries(candidateId: string, headers: any): Promise<{
        id: string;
        status: import("../entities/summary.entity").SummaryStatus;
        createdAt: Date;
        content: string;
    }[]>;
    getSummary(candidateId: string, summaryId: string, headers: any): Promise<{
        id: string;
        status: import("../entities/summary.entity").SummaryStatus;
        content: string;
        errorMessage: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getDocuments(candidateId: string, headers: any): Promise<{
        id: string;
        fileName: string;
        documentType: DocumentType;
        createdAt: Date;
    }[]>;
}
