/**
 * Compression d'un GLB dans le navigateur : dédoublonnage, textures PNG réduites à 256 couleurs
 * (si le résultat est plus léger) et géométrie Draco. Ce module et ses bibliothèques ne sont
 * chargés (import()) qu'au premier fichier ajouté.
 *
 * Les encodeur/décodeur Draco sont servis depuis `public/draco/` et chargés par balises <script>
 * (ils définissent `window.DracoEncoderModule` et `window.DracoDecoderModule`).
 */
import { WebIO, type Document } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, draco } from "@gltf-transform/functions";
import * as UPNGModule from "upng-js";

type DracoFactory = (options: { locateFile: (file: string) => string }) => Promise<unknown>;

declare global {
  interface Window {
    DracoEncoderModule?: DracoFactory;
    DracoDecoderModule?: DracoFactory;
  }
}

// upng-js est un module CommonJS : selon l'interopérabilité du bundler, ses fonctions sont
// exposées directement ou sous `default`.
const UPNG =
  (UPNGModule as typeof UPNGModule & { default?: typeof UPNGModule }).default ?? UPNGModule;

const DRACO_PATH = "/draco/";
const locateFile = (file: string) => `${DRACO_PATH}${file}`;

const scripts = new Map<string, Promise<void>>();

/** Ajoute une balise <script> une seule fois par adresse. */
function loadScript(src: string): Promise<void> {
  let promise = scripts.get(src);
  if (!promise) {
    promise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        scripts.delete(src);
        script.remove();
        reject(new Error("Le module de compression Draco n'a pas pu être chargé."));
      };
      document.head.append(script);
    });
    scripts.set(src, promise);
  }
  return promise;
}

let ioPromise: Promise<WebIO> | undefined;

function getIO(): Promise<WebIO> {
  ioPromise ??= (async () => {
    await Promise.all([
      loadScript(`${DRACO_PATH}draco_encoder_gltf_nodejs.js`),
      loadScript(`${DRACO_PATH}draco_decoder_gltf_nodejs.js`),
    ]);
    const { DracoEncoderModule, DracoDecoderModule } = window;
    if (!DracoEncoderModule || !DracoDecoderModule) {
      throw new Error("Le module de compression Draco n'a pas pu être initialisé.");
    }
    const [encoder, decoder] = await Promise.all([
      DracoEncoderModule({ locateFile }),
      DracoDecoderModule({ locateFile }),
    ]);
    return new WebIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ "draco3d.encoder": encoder, "draco3d.decoder": decoder });
  })();
  // En cas d'échec (réseau…), on retentera au prochain fichier.
  ioPromise.catch(() => (ioPromise = undefined));
  return ioPromise;
}

/** Réduit une image PNG à 256 couleurs ; renvoie `null` si ce n'est pas plus léger. */
function quantizePng(image: Uint8Array): Uint8Array | null {
  try {
    const decoded = UPNG.decode(image.slice().buffer);
    const frames = UPNG.toRGBA8(decoded);
    const first = frames[0];
    if (!first) return null;
    const reduced = new Uint8Array(UPNG.encode([first], decoded.width, decoded.height, 256));
    return reduced.byteLength < image.byteLength ? reduced : null;
  } catch {
    // PNG illisible par upng-js : on garde l'image d'origine.
    return null;
  }
}

function quantizePngTextures(doc: Document): void {
  for (const texture of doc.getRoot().listTextures()) {
    if (texture.getMimeType() !== "image/png") continue;
    const image = texture.getImage();
    if (!image) continue;
    const reduced = quantizePng(image);
    if (reduced) texture.setImage(reduced);
  }
}

async function compress(glb: Uint8Array): Promise<Uint8Array> {
  const io = await getIO();
  const doc = await io.readBinary(glb);
  await doc.transform(dedup());
  quantizePngTextures(doc);
  await doc.transform(
    draco({
      quantizePosition: 12,
      quantizeNormal: 7,
      quantizeTexcoord: 12,
      encodeSpeed: 0,
      decodeSpeed: 0,
    }),
  );
  return io.writeBinary(doc);
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Compresse un GLB. Les fichiers sont traités l'un après l'autre pour limiter
 * la mémoire utilisée par le navigateur.
 */
export function compressGlb(glb: Uint8Array): Promise<Uint8Array> {
  const result = queue.then(() => compress(glb));
  queue = result.catch(() => undefined);
  return result;
}
