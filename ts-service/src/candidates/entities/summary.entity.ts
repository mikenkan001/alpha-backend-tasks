import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum SummaryStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

@Entity('candidate_summaries')
@Index(['candidateId', 'workspaceId'])
export class Summary {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'candidate_id' })
  candidateId: string;

  @Column({ name: 'workspace_id' })
  workspaceId: string;

  @Column({ name: 'document_ids', type: 'simple-array' })
  documentIds: string[];

  @Column({ type: 'enum', enum: SummaryStatus, default: SummaryStatus.PENDING })
  status: SummaryStatus;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string;

  @Column({ name: 'model_used', nullable: true })
  modelUsed: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
