import { env } from 'cloudflare:workers';
import { httpServerHandler } from 'cloudflare:node';
// @ts-ignore gerado em build por scripts/preparar-cf.mjs
import hotBundle from './cf-hot-content.json';
import { configurarCloudflare, type CfAssetsBinding, type CfR2BucketBinding } from './cf-fs';
import { criarApp } from './app';

const cfEnv = env as unknown as Record<string, unknown>;
for (const [k, v] of Object.entries(cfEnv)) {
  if (typeof v === 'string') {
    process.env[k] = v;
  }
}

configurarCloudflare(
  {
    ASSETS: cfEnv.ASSETS as CfAssetsBinding | undefined,
    CONTENT_BUCKET: cfEnv.CONTENT_BUCKET as CfR2BucketBinding | undefined,
    LIVROS_BUCKET: cfEnv.LIVROS_BUCKET as CfR2BucketBinding | undefined,
    AUDIO_BUCKET: cfEnv.AUDIO_BUCKET as CfR2BucketBinding | undefined,
  },
  hotBundle as { files: Record<string, string>; dirs: Record<string, string[]> },
);

const app = criarApp();
app.listen(3000);

export default httpServerHandler({ port: 3000 });
