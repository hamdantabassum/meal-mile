import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  // two separate pages: the public site and the admin site
  build: { rolldownOptions: { input: ['index.html', 'admin.html'] } },
});
