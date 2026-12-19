import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Writes /ads.txt at build time when VITE_ADSENSE_CLIENT is set (ca-pub-… → pub-…). */
function adsTxt(env) {
  return {
    name: 'ads-txt',
    generateBundle() {
      const client = env.VITE_ADSENSE_CLIENT;
      if (!client) return;
      const pub = client.replace(/^ca-/, '');
      this.emitFile({ type: 'asset', fileName: 'ads.txt', source: `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...process.env };
  return { plugins: [react(), tailwindcss(), adsTxt(env)] };
});
