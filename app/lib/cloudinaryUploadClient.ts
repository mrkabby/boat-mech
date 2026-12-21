export async function uploadProductImage(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', 'products');

  const response = await fetch('/api/upload', { method: 'POST', body: formData });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error(result.error || 'Failed to upload image');

  return { url: result.url as string, publicId: result.public_id as string };
}
