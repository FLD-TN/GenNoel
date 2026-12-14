import { defineConfig } from 'vite';

// three.js (cảnh 3D) được tải riêng sau khi trang hiện, nên gói đó lớn cũng không chặn trang
export default defineConfig({
  build: { chunkSizeWarningLimit: 700 },
});
