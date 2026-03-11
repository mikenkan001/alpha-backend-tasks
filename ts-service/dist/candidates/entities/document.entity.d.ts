export declare enum DocumentType {
    RESUME = "resume",
    COVER_LETTER = "cover_letter",
    PORTFOLIO = "portfolio",
    TRANSCRIPT = "transcript",
    REFERENCE = "reference",
    OTHER = "other"
}
export declare class Document {
    id: string;
    candidateId: string;
    workspaceId: string;
    fileName: string;
    mimeType: string;
    fileSize: number;
    fileData: Buffer;
    documentType: DocumentType;
    createdAt: Date;
    updatedAt: Date;
}
