import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
  plugins: [angular()],
  server: {
    port: 8081,
    allowedHosts: ['8081-cdfadbeecfe332086607cdbaeceone.premiumproject.examly.io'],
    host: '0.0.0.0'
  }
});
