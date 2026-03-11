import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';

@Injectable()
export class WorkspaceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const workspaceId = request.headers['x-workspace-id'];
    if (!workspaceId || typeof workspaceId !== 'string' || !workspaceId.trim()) {
      throw new BadRequestException('x-workspace-id header is required');
    }
    request.workspaceId = workspaceId.trim();
    return true;
  }
}
