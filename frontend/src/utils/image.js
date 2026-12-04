const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const validateImage = (file, maxMb = 5) => {
  if (!file) return 'No file selected.';
  if (!TYPES.includes(file.type)) return 'Please choose a JPG, PNG or WEBP image.';
  if (file.size > maxMb * 1024 * 1024) return `Image must be smaller than ${maxMb} MB.`;
  return null;
};

/** Resizes an image in the browser and returns a high-resolution JPEG data URL. */
export const compressImage = (file, maxSize = 1200, quality = 0.94) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Could not read the file.'));
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => reject(new Error('The file is not a valid image.'));
    img.onload = () => {
      const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});
