export const STUDIO_IMAGE_PRESETS = [
  { label: "Portada Ritual", path: "/images/hero-ritual.jpg" },
  { label: "Pouch 100 g", path: "/images/pouch-wax-melts.jpg" },
  { label: "Discovery 4", path: "/images/discovery-set-4.jpg" },
  { label: "Discovery 8", path: "/images/discovery-set-8.jpg" },
  { label: "Kit Inicio", path: "/images/kit-inicio.jpg" },
  { label: "Quemadores", path: "/images/quemadores-ceramicos.jpg" },
  { label: "Ed. Limitada", path: "/images/edicion-limitada.jpg" },
];

export async function compressImageFile(
  file: File,
  maxSide = 960,
  quality = 0.84
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen no compatible."));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Error al procesar la imagen."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
