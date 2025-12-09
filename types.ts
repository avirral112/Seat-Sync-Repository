export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
}

export type MergeStatus = 'idle' | 'processing' | 'success' | 'error';
