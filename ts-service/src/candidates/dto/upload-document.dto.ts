import { IsEnum, IsOptional } from 'class-validator';
import { DocumentType } from '../entities/document.entity';

export class UploadDocumentDto {
  @IsOptional()
  @IsEnum(DocumentType, { message: `documentType must be one of: ${Object.values(DocumentType).join(', ')}` })
  documentType?: DocumentType;
}
