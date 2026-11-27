export type AnalysisStatus = "queued" | "running" | "completed" | "failed";

export interface Analysis {
  id: string;
  repositoryId: string;
  status: AnalysisStatus;
}
