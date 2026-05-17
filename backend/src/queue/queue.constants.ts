export const QUEUE_IMAGE_PROCESSING = 'image-processing';

export const JOB_PROCESS_MEDIA = 'process-media';

export interface ProcessMediaJobData {
  mediaId: string;
  bucket: string;
  originalPath: string;
  baseStoragePath: string;
}
