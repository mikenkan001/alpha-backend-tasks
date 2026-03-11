"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateCandidateTables1700000000000 = void 0;
class CreateCandidateTables1700000000000 {
    constructor() {
        this.name = 'CreateCandidateTables1700000000000';
    }
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TYPE document_type_enum AS ENUM ('resume', 'cover_letter', 'portfolio', 'transcript', 'reference', 'other')
    `);
        await queryRunner.query(`
      CREATE TYPE summary_status_enum AS ENUM ('pending', 'processing', 'completed', 'failed')
    `);
        await queryRunner.query(`
      CREATE TABLE candidate_documents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        candidate_id VARCHAR NOT NULL,
        workspace_id VARCHAR NOT NULL,
        file_name VARCHAR NOT NULL,
        mime_type VARCHAR NOT NULL,
        file_size INTEGER NOT NULL,
        file_data BYTEA NOT NULL,
        document_type document_type_enum NOT NULL DEFAULT 'other',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
        await queryRunner.query(`
      CREATE INDEX idx_documents_candidate_workspace ON candidate_documents (candidate_id, workspace_id)
    `);
        await queryRunner.query(`
      CREATE TABLE candidate_summaries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        candidate_id VARCHAR NOT NULL,
        workspace_id VARCHAR NOT NULL,
        document_ids TEXT NOT NULL,
        status summary_status_enum NOT NULL DEFAULT 'pending',
        content TEXT,
        error_message TEXT,
        model_used VARCHAR,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
        await queryRunner.query(`
      CREATE INDEX idx_summaries_candidate_workspace ON candidate_summaries (candidate_id, workspace_id)
    `);
    }
    async down(queryRunner) {
        await queryRunner.query(`DROP INDEX IF EXISTS idx_summaries_candidate_workspace`);
        await queryRunner.query(`DROP TABLE IF EXISTS candidate_summaries`);
        await queryRunner.query(`DROP INDEX IF EXISTS idx_documents_candidate_workspace`);
        await queryRunner.query(`DROP TABLE IF EXISTS candidate_documents`);
        await queryRunner.query(`DROP TYPE IF EXISTS summary_status_enum`);
        await queryRunner.query(`DROP TYPE IF EXISTS document_type_enum`);
    }
}
exports.CreateCandidateTables1700000000000 = CreateCandidateTables1700000000000;
//# sourceMappingURL=1700000000000-CreateCandidateTables.js.map