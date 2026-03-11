import { IsArray, IsUUID, ArrayNotEmpty } from 'class-validator';

export class GenerateSummaryDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  documentIds: string[];
}