// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  // Địa chỉ trang: đặt qua biến môi trường SITE_URL và BASE_PATH trong .github/workflows/deploy.yml.
  // Có tên miền thật thì không sửa ở đây: chỉ cần tạo biến CUSTOM_DOMAIN trên GitHub (xem đầu file deploy.yml).
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || "/",
  build: { assets: "assets" },
});
