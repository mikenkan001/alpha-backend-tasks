export declare enum SummaryStatus {
    PENDING = "pending",
    PROCESSING = "processing",
    COMPLETED = "completed",
    FAILED = "failed"
}
export declare class Summary {
    id: string;
    candidateId: string;
    workspaceId: string;
    documentIds: string[];
    status: SummaryStatus;
    content: string;
    errorMessage: string;
    modelUsed: string;
    createdAt: Date;
    updatedAt: Date;
}
