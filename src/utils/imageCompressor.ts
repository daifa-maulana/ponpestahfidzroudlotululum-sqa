/**
 * Utility kompresi foto otomatis di sisi client (browser) sebelum upload ke server.
 * Mengecilkan dimensi foto (max width/height) dan mengompres kualitas WebP/JPEG,
 * sehingga file HP berukuran 5MB-10MB menyusut drastis menjadi ~120KB-250KB tanpa
 * mengurangi ketajaman visual saat dilihat di layar.
 */
export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 - 1.0 (default 0.82)
  targetFormat?: 'image/webp' | 'image/jpeg';
}

export async function compressImage(file: File, options: CompressOptions = {}): Promise<File> {
  // Hanya proses jika file gambar (abaikan video atau svg atau pdf)
  if (!file.type.startsWith('image/') || file.type.includes('svg')) {
    return file;
  }

  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.82,
    targetFormat = 'image/jpeg',
  } = options;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Hitung proporsi baru jika melebihi batas maksimal
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve(file);
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob || blob.size >= file.size) {
              return resolve(file);
            }
            const extension = targetFormat === 'image/webp' ? '.webp' : '.jpg';
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            const compressedFile = new File([blob], `${baseName}${extension}`, {
              type: targetFormat,
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          targetFormat,
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}
