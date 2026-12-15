declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}
declare module 'cloudflare:node' {
  export function httpServerHandler(options: { port: number }): unknown;
}
declare module './cf-hot-content.json' {
  const hot: { files: Record<string, string>; dirs: Record<string, string[]> };
  export default hot;
}
