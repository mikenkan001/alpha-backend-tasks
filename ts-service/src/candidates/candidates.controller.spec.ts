import { Test, TestingModule } from '@nestjs/testing';
import { CandidatesController } from './candidates.controller';
import { CandidatesService } from './candidates.service';
import { WorkspaceGuard } from '../common/guards/workspace.guard';
import { SummaryStatus } from './entities/summary.entity';
import { DocumentType } from './entities/document.entity';

const mockCandidatesService = {
  uploadDocument: jest.fn(),
  generateSummary: jest.fn(),
  listSummaries: jest.fn(),
  getSummary: jest.fn(),
};

const mockWorkspaceGuard = { canActivate: jest.fn(() => true) };

describe('CandidatesController', () => {
  let controller: CandidatesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CandidatesController],
      providers: [{ provide: CandidatesService, useValue: mockCandidatesService }],
    })
      .overrideGuard(WorkspaceGuard)
      .useValue(mockWorkspaceGuard)
      .compile();

    controller = module.get<CandidatesController>(CandidatesController);
    jest.clearAllMocks();
  });

  describe('uploadDocument', () => {
    it('returns document metadata without fileData', async () => {
      const mockFile = { originalname: 'resume.pdf', mimetype: 'application/pdf', size: 50000, buffer: Buffer.from('') } as Express.Multer.File;
      const expected = { id: 'doc-uuid', candidateId: 'cand-1', workspaceId: 'ws-1', fileName: 'resume.pdf', documentType: DocumentType.RESUME };
      mockCandidatesService.uploadDocument.mockResolvedValue(expected);

      const result = await controller.uploadDocument('cand-1', 'ws-1', mockFile, { documentType: DocumentType.RESUME });
      expect(result).toEqual(expected);
      expect(mockCandidatesService.uploadDocument).toHaveBeenCalledWith('cand-1', 'ws-1', mockFile, DocumentType.RESUME);
    });

    it('returns 400 when no file provided', async () => {
      const result = await controller.uploadDocument('cand-1', 'ws-1', undefined, {});
      expect(result).toEqual({ statusCode: 400, message: 'file is required' });
    });
  });

  describe('generateSummary', () => {
    it('queues a summary job and returns pending summary', async () => {
      const dto = { documentIds: ['doc-uuid-1', 'doc-uuid-2'] };
      const expected = { id: 'sum-uuid', candidateId: 'cand-1', workspaceId: 'ws-1', status: SummaryStatus.PENDING, documentIds: dto.documentIds };
      mockCandidatesService.generateSummary.mockResolvedValue(expected);

      const result = await controller.generateSummary('cand-1', 'ws-1', dto);
      expect(result.status).toBe(SummaryStatus.PENDING);
    });
  });

  describe('listSummaries', () => {
    it('returns summaries for the candidate in the workspace', async () => {
      const summaries = [
        { id: 'sum-1', candidateId: 'cand-1', workspaceId: 'ws-1', status: SummaryStatus.COMPLETED },
        { id: 'sum-2', candidateId: 'cand-1', workspaceId: 'ws-1', status: SummaryStatus.PENDING },
      ];
      mockCandidatesService.listSummaries.mockResolvedValue(summaries);

      const result = await controller.listSummaries('cand-1', 'ws-1');
      expect(result).toHaveLength(2);
      expect(mockCandidatesService.listSummaries).toHaveBeenCalledWith('cand-1', 'ws-1');
    });
  });

  describe('getSummary', () => {
    it('returns a specific summary', async () => {
      const summary = { id: 'sum-1', candidateId: 'cand-1', workspaceId: 'ws-1', status: SummaryStatus.COMPLETED, content: 'Strong candidate.' };
      mockCandidatesService.getSummary.mockResolvedValue(summary);

      const result = await controller.getSummary('cand-1', 'sum-1', 'ws-1');
      expect(result.content).toBe('Strong candidate.');
    });
  });
});
