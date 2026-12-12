export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ACCEPT_ATTR = ACCEPTED_TYPES.join(',');
export const MAX_FILES = 8;
export const MAX_FILE_BYTES = 15 * 1024 * 1024;

export interface UploadRejection {
  name: string;
  reason: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Decide which newly picked files can be added, given how many are already attached.
 * Pure function: no object URLs are created here.
 */
export function validateFiles(existingCount: number, incoming: readonly File[]): { accepted: File[]; rejected: UploadRejection[] } {
  const accepted: File[] = [];
  const rejected: UploadRejection[] = [];
  for (const file of incoming) {
    if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
      rejected.push({ name: file.name, reason: 'Only JPEG, PNG or WebP photos can be added.' });
    } else if (file.size === 0) {
      rejected.push({ name: file.name, reason: 'This file is empty.' });
    } else if (file.size > MAX_FILE_BYTES) {
      rejected.push({ name: file.name, reason: `This photo is ${formatBytes(file.size)}; the limit is ${formatBytes(MAX_FILE_BYTES)}.` });
    } else if (existingCount + accepted.length >= MAX_FILES) {
      rejected.push({ name: file.name, reason: `You can add up to ${MAX_FILES} photos.` });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}
