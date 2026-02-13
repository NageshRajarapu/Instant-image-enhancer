
export interface EnhancedImage {
  id: string;
  file: File;
  originalUrl: string;
  enhancedUrl?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  error?: string;
  progress: number;
}

export enum ProcessingStep {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ENHANCING = 'ENHANCING',
  FINALIZING = 'FINALIZING'
}
