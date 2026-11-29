import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "solum",
    compatibilityDate: "2026-10-23",
    observability: {
      enabled: true,
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
    // Dominio público del prototipo. La zona alinedlabs.co vive en la misma cuenta.
    domains: ["solum.alinedlabs.co"],
  },
});
