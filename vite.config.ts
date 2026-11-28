import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// VITE_BASE=/secretary-dashboard/ 처럼 하위 경로에 배포할 때(GitHub Pages 등)만 지정한다.
// Vercel 루트 배포에서는 비워 두면 '/' 로 빌드된다.
const base = process.env.VITE_BASE || '/';

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  server: { host: '0.0.0.0', port: 5178 },
  preview: { host: '0.0.0.0', port: 5179 },
});
