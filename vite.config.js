import { defineConfig } from "vite";

// Le port est fixe : la progression est rangée par le navigateur pour une adresse précise.
// Si le port changeait d'un lancement à l'autre, tes réponses sembleraient avoir disparu.
const PORT = 5190;

export default defineConfig({
  base: "./", // le site construit fonctionne dans n'importe quel dossier d'un hébergeur
  // 127.0.0.1 : accessible seulement depuis cet ordinateur, et trouvé par tous les navigateurs sous le nom localhost
  server: { host: "127.0.0.1", port: PORT, strictPort: true },
  preview: { host: "127.0.0.1", port: PORT, strictPort: true },
  build: { chunkSizeWarningLimit: 900 }
});
