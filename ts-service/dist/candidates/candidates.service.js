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
Object.defineProperty(exports, "__esModule", { value: true });
exports.CandidatesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const document_entity_1 = require("../entities/document.entity");
const summary_entity_1 = require("../entities/summary.entity");
const summary_queue_service_1 = require("./services/summary-queue.service");
let CandidatesService = class CandidatesService {
    constructor(documentRepo, summaryRepo, queueService) {
        this.documentRepo = documentRepo;
        this.summaryRepo = summaryRepo;
        this.queueService = queueService;
    }
    async uploadDocument(candidateId, workspaceId, file, documentType) {
        const document = this.documentRepo.create({
            candidateId,
            workspaceId,
            fileName: file.originalname,
            mimeType: file.mimetype,
            fileSize: file.size,
            fileData: file.buffer,
            documentType: documentType || document_entity_1.DocumentType.OTHER,
        });
        return await this.documentRepo.save(document);
    }
    async generateSummary(candidateId, workspaceId, dto) {
        const documents = await this.documentRepo.findByIds(dto.documentIds);
        if (documents.length !== dto.documentIds.length) {
            throw new common_1.BadRequestException('One or more documents not found');
        }
        for (const doc of documents) {
            if (doc.candidateId !== candidateId || doc.workspaceId !== workspaceId) {
                throw new common_1.BadRequestException('Document does not belong to this candidate/workspace');
            }
        }
        const summary = this.summaryRepo.create({
            candidateId,
            workspaceId,
            documentIds: JSON.stringify(dto.documentIds),
            status: summary_entity_1.SummaryStatus.PENDING,
        });
        const savedSummary = await this.summaryRepo.save(summary);
        await this.queueService.addToQueue(savedSummary.id, candidateId, workspaceId, dto.documentIds);
        return savedSummary;
    }
    async getSummaries(candidateId, workspaceId) {
        return await this.summaryRepo.find({
            where: { candidateId, workspaceId },
            order: { createdAt: 'DESC' },
        });
    }
    async getSummary(id, candidateId, workspaceId) {
        const summary = await this.summaryRepo.findOne({
            where: { id, candidateId, workspaceId },
        });
        if (!summary) {
            throw new common_1.NotFoundException('Summary not found');
        }
        return summary;
    }
    async getDocuments(candidateId, workspaceId) {
        return await this.documentRepo.find({
            where: { candidateId, workspaceId },
            order: { createdAt: 'DESC' },
        });
    }
};
exports.CandidatesService = CandidatesService;
exports.CandidatesService = CandidatesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __param(1, (0, typeorm_1.InjectRepository)(summary_entity_1.Summary)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        summary_queue_service_1.SummaryQueueService])
], CandidatesService);
//# sourceMappingURL=candidates.service.js.map