import path from 'node:path';

// En algunas computadoras con Windows, el "Control de aplicaciones" (Smart App Control)
// bloquea el compilador nativo de Next.js. Si eso pasa, Next.js usará esta versión
// WebAssembly del compilador. En Vercel no se usa porque el compilador nativo funciona.
if (process.platform === 'win32') {
  process.env.NEXT_TEST_WASM_DIR = path.resolve('node_modules/@next/swc-wasm-nodejs');
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
