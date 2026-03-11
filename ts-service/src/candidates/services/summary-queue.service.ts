import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Summary, SummaryStatus } from '../../entities/summary.entity';
import { Document } from '../../entities/document.entity';

@Injectable()
export class SummaryQueueService {
  private readonly logger = new Logger(SummaryQueueService.name);
  private queue: any[] = [];
  private processing = false;

  constructor(
    @InjectRepository(Summary)
    private summaryRepo: Repository<Summary>,
    @InjectRepository(Document)
    private documentRepo: Repository<Document>,
  ) {
    this.processQueue();
  }

  async addToQueue(summaryId: string, candidateId: string, workspaceId: string, documentIds: string[]) {
    this.queue.push({
      summaryId,
      candidateId,
      workspaceId,
      documentIds
    });
    this.logger.log(`Added summary ${summaryId} to queue`);
  }

  private async processQueue() {
    setInterval(async () => {
      if (this.processing || this.queue.length === 0) return;

      this.processing = true;
      const job = this.queue.shift();

      try {
        await this.processJob(job);
      } catch (error) {
        this.logger.error(`Failed to process job: ${error.message}`);
      } finally {
        this.processing = false;
      }
    }, 5000);
  }

  private async processJob(job: any) {
    this.logger.log(`Processing summary ${job.summaryId}`);

    // Update status to processing
    await this.summaryRepo.update(job.summaryId, { status: SummaryStatus.PROCESSING });

    try {
      // Get documents
      const documents = await this.documentRepo.findByIds(job.documentIds);

      if (!documents.length) {
        throw new Error('No documents found');
      }

      // Simulate AI processing (replace with actual Gemini call later)
      const content = this.generateMockSummary(documents);

      // Update summary with result
      await this.summaryRepo.update(job.summaryId, {
        status: SummaryStatus.COMPLETED,
        content,
        modelUsed: 'mock-ai',
      });

      this.logger.log(`Summary ${job.summaryId} completed`);
    } catch (error) {
      this.logger.error(`Error processing summary ${job.summaryId}: ${error.message}`);
      await this.summaryRepo.update(job.summaryId, {
        status: SummaryStatus.FAILED,
        errorMessage: error.message,
      });
    }
  }

  private generateMockSummary(documents: Document[]): string {
    const docNames = documents.map(d => d.fileName).join(', ');
    return `This is a mock summary for documents: ${docNames}. The AI would analyze these documents and provide a real summary when you add your Gemini API key.`;
  }
}