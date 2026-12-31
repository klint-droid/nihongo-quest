export interface ApiErrorResponse {
  status: number;
  code: string;
  message: string;
  timestamp?: string;
}

export interface PaginatedResponse<TItem> {
  items: TItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export type SyncOperationType = 'lesson_completed' | 'vocab_reviewed' | 'xp_earned' | 'settings_updated';

export interface PendingSyncOperation {
  id: string;
  type: SyncOperationType;
  payloadJson: string;
  createdAt: string;
  retryCount: number;
}
