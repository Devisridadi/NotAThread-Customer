/**
 * Sends a customer's picture straight to private storage: asks for a signed address, sends the file
 * there, confirms, then waits until the server has checked and resized it. It never passes through the API.
 */
import type { FileStatus, PresignResponse } from '@nat/contracts/files';
import { shopPaths } from '@nat/contracts/paths';
import { apiRequest, ApiError } from './api-client';

const POLL_MS = 800;
const POLL_TRIES = 40;

export async function uploadPrivatePicture(file: File, purpose: 'request' | 'review'): Promise<string> {
  const asked = await apiRequest<PresignResponse>(shopPaths.files.presign, {
    method: 'POST',
    body: { purpose, mimeType: file.type, sizeBytes: file.size },
  });
  let sent: Response;
  try {
    sent = await fetch(asked.uploadUrl, { method: asked.method, headers: asked.headers, body: file });
  } catch {
    throw new ApiError(0, 'UNAVAILABLE', 'The photo could not be sent. Please try again.');
  }
  if (!sent.ok) throw new ApiError(sent.status, 'UPLOAD_REJECTED', 'The photo could not be sent. Please try again.');
  let status = await apiRequest<FileStatus>(shopPaths.files.confirm(asked.fileId), { method: 'POST' });
  for (let attempt = 0; status.status === 'pending' && attempt < POLL_TRIES; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    status = await apiRequest<FileStatus>(shopPaths.files.status(asked.fileId));
  }
  if (status.status === 'rejected') throw new ApiError(422, 'UPLOAD_REJECTED', `${file.name} is not a usable JPG, PNG or WebP picture.`);
  if (status.status !== 'ready') throw new ApiError(0, 'UNAVAILABLE', 'The photo is still being prepared. Please try again in a moment.');
  return asked.fileId;
}

/** Uploads each file once: a second try after a failed send reuses what already arrived. */
export function createUploader(purpose: 'request' | 'review') {
  const done = new Map<File, string>();
  return async function uploadAll(files: File[]): Promise<string[]> {
    const ids: string[] = [];
    for (const file of files) {
      const known = done.get(file) ?? (await uploadPrivatePicture(file, purpose));
      done.set(file, known);
      ids.push(known);
    }
    return ids;
  };
}

/** The same key for the same content, so sending it again never makes a second record. */
export function createAttemptKey() {
  let last: { content: string; key: string } | null = null;
  return (content: unknown): string => {
    const text = JSON.stringify(content);
    if (last?.content !== text) last = { content: text, key: crypto.randomUUID() };
    return last.key;
  };
}
