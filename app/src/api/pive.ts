/**
 * PIVE (Precision Home Improvement Visualization Engine) API client.
 *
 * Connects VIVELLA ATLAS to the local PIVE backend for AI-powered
 * exterior/roof detection and before/after rendering.
 */

const PIVE_BASE_URL = import.meta.env.VITE_PIVE_API_URL || 'http://localhost:8000';

export interface DetectedRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
}

export interface Layer {
  layerId: string;
  category: string;
  label: string;
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface SceneResponse {
  sceneId: string;
  uploadId: string;
  signedUrl: string;
  layers: Layer[];
  detectedRegions: Record<string, DetectedRegion>;
}

export interface JobResponse {
  jobId: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  result?: {
    beforeUrl: string;
    afterUrl: string;
    sources: Array<{
      innovation: string;
      placement: string;
      sourceUrl: string | null;
    }>;
  };
}

export async function uploadScene(file: File): Promise<SceneResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${PIVE_BASE_URL}/api/v1/scenes`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Scene upload failed: ${res.statusText}`);
  }

  return res.json();
}

export async function submitRoofJob(
  uploadId: string,
  prompt: string,
  style?: string
): Promise<JobResponse> {
  const res = await fetch(`${PIVE_BASE_URL}/api/v1/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uploadId,
      prompt,
      style: style || prompt,
      options: { clientRequestId: `roof-scope-${Date.now()}` },
    }),
  });

  if (!res.ok) {
    throw new Error(`Job submission failed: ${res.statusText}`);
  }

  return res.json();
}

export async function pollJob(jobId: string, maxAttempts = 30): Promise<JobResponse> {
  for (let i = 0; i < maxAttempts; i++) {
    const res = await fetch(`${PIVE_BASE_URL}/api/v1/jobs/${jobId}`);
    if (!res.ok) {
      throw new Error(`Job poll failed: ${res.statusText}`);
    }

    const job: JobResponse = await res.json();
    if (job.status === 'done' || job.status === 'failed') {
      return job;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error('Job polling timed out');
}

/**
 * Returns a URL for the after image rendered by the PIVE backend.
 */
export function getAfterImageUrl(uploadId: string): string {
  return `${PIVE_BASE_URL}/internal/asset/${uploadId}?after=1`;
}
