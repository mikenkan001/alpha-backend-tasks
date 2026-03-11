import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Headers,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CandidatesService } from './candidates.service';
import { GenerateSummaryDto } from './dto/generate-summary.dto';
import { DocumentType } from '../entities/document.entity';

@Controller('candidates')
export class CandidatesController {
  constructor(private readonly candidatesService: CandidatesService) {}

  private validateWorkspace(headers: any): string {
    const workspaceId = headers['x-workspace-id'];
    if (!workspaceId) {
      throw new BadRequestException('Missing x-workspace-id header');
    }
    return workspaceId;
  }

  @Post(':candidateId/documents')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @Param('candidateId') candidateId: string,
    @Headers() headers: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('documentType') documentType?: DocumentType,
  ) {
    const workspaceId = this.validateWorkspace(headers);

    if (!file) {
      throw new BadRequestException('File is required');
    }

    const document = await this.candidatesService.uploadDocument(
      candidateId,
      workspaceId,
      file,
      documentType,
    );

    return {
      id: document.id,
      fileName: document.fileName,
      documentType: document.documentType,
      createdAt: document.createdAt,
    };
  }

  @Post(':candidateId/summaries/generate')
  @HttpCode(HttpStatus.ACCEPTED)
  async generateSummary(
    @Param('candidateId') candidateId: string,
    @Headers() headers: any,
    @Body() dto: GenerateSummaryDto,
  ) {
    const workspaceId = this.validateWorkspace(headers);

    const summary = await this.candidatesService.generateSummary(
      candidateId,
      workspaceId,
      dto,
    );

    return {
      id: summary.id,
      status: summary.status,
      message: 'Summary generation queued',
    };
  }

  @Get(':candidateId/summaries')
  async getSummaries(
    @Param('candidateId') candidateId: string,
    @Headers() headers: any,
  ) {
    const workspaceId = this.validateWorkspace(headers);
    const summaries = await this.candidatesService.getSummaries(candidateId, workspaceId);
    
    return summaries.map(s => ({
      id: s.id,
      status: s.status,
      createdAt: s.createdAt,
      content: s.content,
    }));
  }

  @Get(':candidateId/summaries/:summaryId')
  async getSummary(
    @Param('candidateId') candidateId: string,
    @Param('summaryId') summaryId: string,
    @Headers() headers: any,
  ) {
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

  @Get(':candidateId/documents')
  async getDocuments(
    @Param('candidateId') candidateId: string,
    @Headers() headers: any,
  ) {
    const workspaceId = this.validateWorkspace(headers);
    const documents = await this.candidatesService.getDocuments(candidateId, workspaceId);
    
    return documents.map(d => ({
      id: d.id,
      fileName: d.fileName,
      documentType: d.documentType,
      createdAt: d.createdAt,
    }));
  }
}