import { API_V1, fetchWithTimeout } from './client';

export async function pingBackend(timeoutMs = 5000) {
  const resp = await fetchWithTimeout(`${API_V1}/history?limit=1`, { method: 'GET', timeoutMs });
  return resp;
}

export async function uploadForAnalysis(file: File, timeoutMs = 15000) {
  const form = new FormData();
  form.append('file', file);
  const resp = await fetchWithTimeout(`${API_V1}/analyze`, { method: 'POST', body: form, timeoutMs });
  return resp;
}

export async function pollStatus(jobId: string, timeoutMs = 8000) {
  const resp = await fetchWithTimeout(`${API_V1}/analyze/${jobId}/status`, { method: 'GET', timeoutMs });
  return resp;
}

export async function fetchResult(jobId: string, timeoutMs = 10000) {
  const resp = await fetchWithTimeout(`${API_V1}/analyze/${jobId}/result`, { method: 'GET', timeoutMs });
  return resp;
}
