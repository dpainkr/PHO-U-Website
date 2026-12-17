// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  // Địa chỉ trang. Bản demo trên GitHub Pages được đặt qua biến môi trường SITE_URL và BASE_PATH (xem .github/workflows/deploy.yml).
  // Khi có tên miền thật, ví dụ "https://phou.kr", điền vào SITE_URL và để BASE_PATH là "/".
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || "/",
  build: { assets: "assets" },
});
