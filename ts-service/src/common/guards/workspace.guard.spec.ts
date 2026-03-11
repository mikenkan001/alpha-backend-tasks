import { WorkspaceGuard } from './workspace.guard';
import { BadRequestException } from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common';

function makeContext(headers: Record<string, string>): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as unknown as ExecutionContext;
}

describe('WorkspaceGuard', () => {
  const guard = new WorkspaceGuard();

  it('allows requests with x-workspace-id header', () => {
    const ctx = makeContext({ 'x-workspace-id': 'workspace-abc' });
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('throws BadRequestException when x-workspace-id is missing', () => {
    const ctx = makeContext({});
    expect(() => guard.canActivate(ctx)).toThrow(BadRequestException);
  });

  it('throws BadRequestException when x-workspace-id is empty', () => {
    const ctx = makeContext({ 'x-workspace-id': '   ' });
    expect(() => guard.canActivate(ctx)).toThrow(BadRequestException);
  });
});
