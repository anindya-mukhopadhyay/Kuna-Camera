// Professional Export & Sharing Service

export const EXPORT_FORMATS = [
  { id: 'image/jpeg', label: 'JPEG', ext: 'jpg', supportsQuality: true },
  { id: 'image/png', label: 'PNG', ext: 'png', supportsQuality: false },
  { id: 'image/webp', label: 'WebP', ext: 'webp', supportsQuality: true }
];

export const RESOLUTION_PRESETS = [
  { id: 'original', label: 'Original Resolution', maxWidth: null },
  { id: 'high', label: 'High (1920px)', maxWidth: 1920 },
  { id: 'medium', label: 'Medium (1280px)', maxWidth: 1280 },
  { id: 'compressed', label: 'Compressed (800px)', maxWidth: 800 }
];

export function downloadDataUrl(dataUrl, filename = 'SnapStudio_photo.jpg') {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function bulkDownloadPhotos(photos) {
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    downloadDataUrl(p.dataUrl, `${p.name || p.id}.jpg`);
    // Small stagger so browsers don't block multiple simultaneous downloads
    await new Promise((r) => setTimeout(r, 180));
  }
}

export async function sharePhoto(dataUrl, title = 'SnapStudio Photo') {
  if (!navigator.share) {
    return { supported: false };
  }
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  const file = new File([blob], `SnapStudio.${ext}`, { type: blob.type || 'image/jpeg' });

  await navigator.share({
    title,
    text: 'Created with SnapStudio',
    files: [file]
  });
  return { supported: true };
}

export async function copyImageToClipboard(dataUrl) {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported in this browser.');
  }
  // ClipboardItem requires image/png in most browsers
  const img = new Image();
  img.src = dataUrl;
  await new Promise((r) => { img.onload = r; });

  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext('2d').drawImage(img, 0, 0);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}
