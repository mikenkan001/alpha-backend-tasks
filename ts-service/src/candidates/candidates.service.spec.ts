import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CandidatesService } from './candidates.service';
import { Document, DocumentType } from './entities/document.entity';
import { Summary, SummaryStatus } from './entities/summary.entity';
import { SummaryQueueService } from './services/summary-queue.service';

const mockDocumentRepo = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
};

const mockSummaryRepo = {
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
};

const mockQueueService = { enqueue: jest.fn() };

describe('CandidatesService', () => {
  let service: CandidatesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CandidatesService,
        { provide: getRepositoryToken(Document), useValue: mockDocumentRepo },
        { provide: getRepositoryToken(Summary), useValue: mockSummaryRepo },
        { provide: SummaryQueueService, useValue: mockQueueService },
      ],
    }).compile();

    service = module.get<CandidatesService>(CandidatesService);
    jest.clearAllMocks();
  });

  describe('uploadDocument', () => {
    it('saves document and strips fileData from response', async () => {
      const file = { originalname: 'cv.pdf', mimetype: 'application/pdf', size: 102400, buffer: Buffer.from('pdf-content') } as Express.Multer.File;
      const savedDoc = { id: 'doc-1', candidateId: 'cand-1', workspaceId: 'ws-1', fileName: 'cv.pdf', mimeType: 'application/pdf', fileSize: 102400, fileData: Buffer.from('pdf-content'), documentType: DocumentType.RESUME, createdAt: new Date(), updatedAt: new Date() };
      mockDocumentRepo.create.mockReturnValue(savedDoc);
      mockDocumentRepo.save.mockResolvedValue(savedDoc);

      const result = await service.uploadDocument('cand-1', 'ws-1', file, DocumentType.RESUME);
      expect(result).not.toHaveProperty('fileData');
      expect(result).toHaveProperty('id');
    });
  });

  describe('generateSummary', () => {
    it('creates pending summary and enqueues job', async () => {
      mockDocumentRepo.find.mockResolvedValue([{ id: 'doc-1' }]);
      const pendingSummary = { id: 'sum-1', candidateId: 'cand-1', workspaceId: 'ws-1', documentIds: ['doc-1'], status: SummaryStatus.PENDING };
      mockSummaryRepo.create.mockReturnValue(pendingSummary);
      mockSummaryRepo.save.mockResolvedValue(pendingSummary);

      const result = await service.generateSummary('cand-1', 'ws-1', { documentIds: ['doc-1'] });
      expect(result.status).toBe(SummaryStatus.PENDING);
      expect(mockQueueService.enqueue).toHaveBeenCalledTimes(1);
    });

    it('throws BadRequestException when no documents found', async () => {
      mockDocumentRepo.find.mockResolvedValue([]);
      await expect(service.generateSummary('cand-1', 'ws-1', { documentIds: ['nonexistent'] })).rejects.toThrow(BadRequestException);
    });
  });

  describe('getSummary', () => {
    it('returns summary when found', async () => {
      const summary = { id: 'sum-1', candidateId: 'cand-1', workspaceId: 'ws-1', status: SummaryStatus.COMPLETED };
      mockSummaryRepo.findOne.mockResolvedValue(summary);

      const result = await service.getSummary('cand-1', 'ws-1', 'sum-1');
      expect(result).toEqual(summary);
    });

    it('throws NotFoundException when summary not found', async () => {
      mockSummaryRepo.findOne.mockResolvedValue(null);
      await expect(service.getSummary('cand-1', 'ws-1', 'nonexistent')).rejects.toThrow(NotFoundException);
    });

    it('does not return summaries from other workspaces', async () => {
      mockSummaryRepo.findOne.mockResolvedValue(null);
      await expect(service.getSummary('cand-1', 'ws-other', 'sum-1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('listSummaries', () => {
    it('returns summaries filtered by candidate and workspace', async () => {
      const summaries = [{ id: 'sum-1' }, { id: 'sum-2' }];
      mockSummaryRepo.find.mockResolvedValue(summaries);

      const result = await service.listSummaries('cand-1', 'ws-1');
      expect(result).toHaveLength(2);
      expect(mockSummaryRepo.find).toHaveBeenCalledWith(expect.objectContaining({ where: { candidateId: 'cand-1', workspaceId: 'ws-1' } }));
    });
  });
});
