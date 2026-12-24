import { ensureOriginalAudioAssets } from "@/lib/audio-storage";

function main() {
  const result = ensureOriginalAudioAssets();
  console.log(
    `Aset audio orisinal siap di ${result.rootDir}: ${result.effectFiles.length} berkas efek suara (.wav) dan manifest narasi.`
  );
}

main();
