import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Gera _headers e robots.txt no build, porque a CSP e o sitemap dependem dos endereços configurados.
function publicFiles(env: Record<string, string>) {
  const api = env.VITE_SUPABASE_URL ? new URL(env.VITE_SUPABASE_URL).origin : '';
  const site = (env.VITE_SITE_URL ?? '').replace(/\/$/, '');
  return {
    name: 'relivro-public-files',
    generateBundle(this: { emitFile(f: { type: 'asset'; fileName: string; source: string }): void }) {
      const csp = [
        "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "font-src 'self'",
        `img-src 'self' data: blob: ${api}`, `connect-src 'self' ${api}`,
        "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
      ].join('; ');
      this.emitFile({ type: 'asset', fileName: '_headers', source:
`/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), payment=()
/assets/*
  Cache-Control: public, max-age=31536000, immutable
` });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source:
        `User-agent: *\nDisallow: /admin\nDisallow: /conta\nDisallow: /meus-anuncios\nDisallow: /favoritos\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}` });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), publicFiles(loadEnv(mode, process.cwd(), 'VITE_'))],
  build: { target: 'es2022', assetsInlineLimit: 0 }, // a CSP não aceita fontes embutidas como data:,
}));
