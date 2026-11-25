import type { NextConfig } from "next";

// No GitHub Pages o site é gerado como arquivos estáticos (pasta out/)
// e servido em https://<usuario>.github.io/keep-clin-app
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  compiler: { styledComponents: true },
  // Esconde o ícone "N" do Next.js, que ficava por cima da barra de navegação no celular
  devIndicators: false,
  // Libera abrir o modo de desenvolvimento pelo celular na mesma rede Wi-Fi
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  ...(isPages
    ? { output: "export", basePath, trailingSlash: true, images: { unoptimized: true } }
    : { images: { formats: ["image/avif", "image/webp"] } }),
};

export default nextConfig;
