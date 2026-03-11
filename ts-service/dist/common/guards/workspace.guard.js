"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceGuard = void 0;
const common_1 = require("@nestjs/common");
let WorkspaceGuard = class WorkspaceGuard {
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const workspaceId = request.headers['x-workspace-id'];
        if (!workspaceId || typeof workspaceId !== 'string' || !workspaceId.trim()) {
            throw new common_1.BadRequestException('x-workspace-id header is required');
        }
        request.workspaceId = workspaceId.trim();
        return true;
    }
};
exports.WorkspaceGuard = WorkspaceGuard;
exports.WorkspaceGuard = WorkspaceGuard = __decorate([
    (0, common_1.Injectable)()
], WorkspaceGuard);
//# sourceMappingURL=workspace.guard.js.map