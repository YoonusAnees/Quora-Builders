const PLACEHOLDER_CLOUD_NAMES = new Set(['', 'your_cloud_name', 'undefined', 'null']);

/**
 * Injects Cloudinary automatic format, quality, and width transformations
 * into a Cloudinary delivery URL.
 *
 * @param {string} url - Original Cloudinary secure_url.
 * @param {number} [width=800] - Target width in pixels.
 * @returns {string} Optimized Cloudinary URL or original URL if not applicable.
 */
export function getOptimizedImageUrl(url, width = 800) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('/upload/')) return url;

  if (/\/upload\/[^/]*f_auto/.test(url)) {
    return url;
  }

  const parsedWidth = Number(width);
  const safeWidth = Number.isFinite(parsedWidth) && parsedWidth > 0 ? Math.round(parsedWidth) : 800;

  return url.replace('/upload/', `/upload/f_auto,q_auto,w_${safeWidth}/`);
}

/**
 * Uploads an image or video file directly from the browser to Cloudinary using an unsigned preset.
 *
 * @param {File} file - Local image or video File selected by the user.
 * @param {{ allowVideo?: boolean }} [options]
 * @returns {Promise<{ url: string, publicId: string, displayName: string, resourceType: 'image' | 'video' }>}
 */
export async function uploadToCloudinary(file, options = {}) {
  const { allowVideo = false } = options;

  if (!file) {
    throw new Error('No file provided for upload.');
  }

  const isImage = file.type?.startsWith('image/');
  const isVideo = file.type?.startsWith('video/');

  if (file.type && !isImage && !(allowVideo && isVideo)) {
    throw new Error(
      allowVideo
        ? `"${file.name}" is not a valid image or video file.`
        : `"${file.name}" is not a valid image file.`
    );
  }

  const cloudName = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const uploadPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

  if (PLACEHOLDER_CLOUD_NAMES.has(cloudName)) {
    throw new Error(
      'Cloudinary cloud name is not configured. Set VITE_CLOUDINARY_CLOUD_NAME in your .env file and restart the dev server.'
    );
  }

  if (!uploadPreset) {
    throw new Error(
      'Cloudinary upload preset is missing. Set VITE_CLOUDINARY_UPLOAD_PRESET in your .env file.'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const resourceSegment = isVideo ? 'video' : 'image';
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceSegment}/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Response was not JSON; handled below via !res.ok
  }

  if (!res.ok) {
    const message =
      data?.error?.message ||
      `Cloudinary upload failed with status ${res.status} (${res.statusText || 'Unknown error'}).`;
    throw new Error(message);
  }

  if (!data?.secure_url) {
    throw new Error('Cloudinary response did not include a secure_url.');
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    displayName: data.display_name || file.name,
    resourceType: data.resource_type === 'video' || isVideo ? 'video' : 'image',
  };
}
