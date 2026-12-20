import type { DecideRequest } from "@shared/types";

export * from "@shared/types";

export interface CaseFile {
  key: string;
  name: string;
  category: string;
  data: DecideRequest;
}

export interface CaseListResponse {
  cases: CaseFile[];
}
