"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var SummaryQueueService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SummaryQueueService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const summary_entity_1 = require("../../entities/summary.entity");
const document_entity_1 = require("../../entities/document.entity");
let SummaryQueueService = SummaryQueueService_1 = class SummaryQueueService {
    constructor(summaryRepo, documentRepo) {
        this.summaryRepo = summaryRepo;
        this.documentRepo = documentRepo;
        this.logger = new common_1.Logger(SummaryQueueService_1.name);
        this.queue = [];
        this.processing = false;
        this.processQueue();
    }
    async addToQueue(summaryId, candidateId, workspaceId, documentIds) {
        this.queue.push({
            summaryId,
            candidateId,
            workspaceId,
            documentIds
        });
        this.logger.log(`Added summary ${summaryId} to queue`);
    }
    async processQueue() {
        setInterval(async () => {
            if (this.processing || this.queue.length === 0)
                return;
            this.processing = true;
            const job = this.queue.shift();
            try {
                await this.processJob(job);
            }
            catch (error) {
                this.logger.error(`Failed to process job: ${error.message}`);
            }
            finally {
                this.processing = false;
            }
        }, 5000);
    }
    async processJob(job) {
        this.logger.log(`Processing summary ${job.summaryId}`);
        await this.summaryRepo.update(job.summaryId, { status: summary_entity_1.SummaryStatus.PROCESSING });
        try {
            const documents = await this.documentRepo.findByIds(job.documentIds);
            if (!documents.length) {
                throw new Error('No documents found');
            }
            const content = this.generateMockSummary(documents);
            await this.summaryRepo.update(job.summaryId, {
                status: summary_entity_1.SummaryStatus.COMPLETED,
                content,
                modelUsed: 'mock-ai',
            });
            this.logger.log(`Summary ${job.summaryId} completed`);
        }
        catch (error) {
            this.logger.error(`Error processing summary ${job.summaryId}: ${error.message}`);
            await this.summaryRepo.update(job.summaryId, {
                status: summary_entity_1.SummaryStatus.FAILED,
                errorMessage: error.message,
            });
        }
    }
    generateMockSummary(documents) {
        const docNames = documents.map(d => d.fileName).join(', ');
        return `This is a mock summary for documents: ${docNames}. The AI would analyze these documents and provide a real summary when you add your Gemini API key.`;
    }
};
exports.SummaryQueueService = SummaryQueueService;
exports.SummaryQueueService = SummaryQueueService = SummaryQueueService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(summary_entity_1.Summary)),
    __param(1, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], SummaryQueueService);
//# sourceMappingURL=summary-queue.service.js.map