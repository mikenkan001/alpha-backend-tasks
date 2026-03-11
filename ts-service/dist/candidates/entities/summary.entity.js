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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Summary = exports.SummaryStatus = void 0;
const typeorm_1 = require("typeorm");
var SummaryStatus;
(function (SummaryStatus) {
    SummaryStatus["PENDING"] = "pending";
    SummaryStatus["PROCESSING"] = "processing";
    SummaryStatus["COMPLETED"] = "completed";
    SummaryStatus["FAILED"] = "failed";
})(SummaryStatus || (exports.SummaryStatus = SummaryStatus = {}));
let Summary = class Summary {
};
exports.Summary = Summary;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Summary.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'candidate_id' }),
    __metadata("design:type", String)
], Summary.prototype, "candidateId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'workspace_id' }),
    __metadata("design:type", String)
], Summary.prototype, "workspaceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_ids', type: 'simple-array' }),
    __metadata("design:type", Array)
], Summary.prototype, "documentIds", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: SummaryStatus, default: SummaryStatus.PENDING }),
    __metadata("design:type", String)
], Summary.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Summary.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'error_message', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Summary.prototype, "errorMessage", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model_used', nullable: true }),
    __metadata("design:type", String)
], Summary.prototype, "modelUsed", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Summary.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Summary.prototype, "updatedAt", void 0);
exports.Summary = Summary = __decorate([
    (0, typeorm_1.Entity)('candidate_summaries'),
    (0, typeorm_1.Index)(['candidateId', 'workspaceId'])
], Summary);
//# sourceMappingURL=summary.entity.js.map