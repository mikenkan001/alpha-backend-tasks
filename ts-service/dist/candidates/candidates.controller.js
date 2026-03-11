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
exports.CandidatesController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const candidates_service_1 = require("./candidates.service");
const generate_summary_dto_1 = require("./dto/generate-summary.dto");
const document_entity_1 = require("../entities/document.entity");
let CandidatesController = class CandidatesController {
    constructor(candidatesService) {
        this.candidatesService = candidatesService;
    }
    validateWorkspace(headers) {
        const workspaceId = headers['x-workspace-id'];
        if (!workspaceId) {
            throw new common_1.BadRequestException('Missing x-workspace-id header');
        }
        return workspaceId;
    }
    async uploadDocument(candidateId, headers, file, documentType) {
        const workspaceId = this.validateWorkspace(headers);
        if (!file) {
            throw new common_1.BadRequestException('File is required');
        }
        const document = await this.candidatesService.uploadDocument(candidateId, workspaceId, file, documentType);
        return {
            id: document.id,
            fileName: document.fileName,
            documentType: document.documentType,
            createdAt: document.createdAt,
        };
    }
    async generateSummary(candidateId, headers, dto) {
        const workspaceId = this.validateWorkspace(headers);
        const summary = await this.candidatesService.generateSummary(candidateId, workspaceId, dto);
        return {
            id: summary.id,
            status: summary.status,
            message: 'Summary generation queued',
        };
    }
    async getSummaries(candidateId, headers) {
        const workspaceId = this.validateWorkspace(headers);
        const summaries = await this.candidatesService.getSummaries(candidateId, workspaceId);
        return summaries.map(s => ({
            id: s.id,
            status: s.status,
            createdAt: s.createdAt,
            content: s.content,
        }));
    }
    async getSummary(candidateId, summaryId, headers) {
        const workspaceId = this.validateWorkspace(headers);
        const summary = await this.candidatesService.getSummary(summaryId, candidateId, workspaceId);
        return {
            id: summary.id,
            status: summary.status,
            content: summary.content,
            errorMessage: summary.errorMessage,
            createdAt: summary.createdAt,
            updatedAt: summary.updatedAt,
        };
    }
    async getDocuments(candidateId, headers) {
        const workspaceId = this.validateWorkspace(headers);
        const documents = await this.candidatesService.getDocuments(candidateId, workspaceId);
        return documents.map(d => ({
            id: d.id,
            fileName: d.fileName,
            documentType: d.documentType,
            createdAt: d.createdAt,
        }));
    }
};
exports.CandidatesController = CandidatesController;
__decorate([
    (0, common_1.Post)(':candidateId/documents'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('candidateId')),
    __param(1, (0, common_1.Headers)()),
    __param(2, (0, common_1.UploadedFile)()),
    __param(3, (0, common_1.Body)('documentType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "uploadDocument", null);
__decorate([
    (0, common_1.Post)(':candidateId/summaries/generate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.ACCEPTED),
    __param(0, (0, common_1.Param)('candidateId')),
    __param(1, (0, common_1.Headers)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, generate_summary_dto_1.GenerateSummaryDto]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "generateSummary", null);
__decorate([
    (0, common_1.Get)(':candidateId/summaries'),
    __param(0, (0, common_1.Param)('candidateId')),
    __param(1, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "getSummaries", null);
__decorate([
    (0, common_1.Get)(':candidateId/summaries/:summaryId'),
    __param(0, (0, common_1.Param)('candidateId')),
    __param(1, (0, common_1.Param)('summaryId')),
    __param(2, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "getSummary", null);
__decorate([
    (0, common_1.Get)(':candidateId/documents'),
    __param(0, (0, common_1.Param)('candidateId')),
    __param(1, (0, common_1.Headers)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CandidatesController.prototype, "getDocuments", null);
exports.CandidatesController = CandidatesController = __decorate([
    (0, common_1.Controller)('candidates'),
    __metadata("design:paramtypes", [candidates_service_1.CandidatesService])
], CandidatesController);
//# sourceMappingURL=candidates.controller.js.map