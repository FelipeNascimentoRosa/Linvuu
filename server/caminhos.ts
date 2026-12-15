import path from 'node:path';
import { ehCloudflareWorker } from './cf-fs';

export function raizDoProjeto(): string {
  if (ehCloudflareWorker()) return '/';
  if (process.env.VERCEL) return process.cwd();
  return path.resolve(import.meta.dirname, '..');
}
