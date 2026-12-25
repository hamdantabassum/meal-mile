// Photos are shrunk in the browser and saved inside the donation, so no file storage
// (and no paid plan) is needed. firestore.rules rejects anything 300,000 characters or more.
const MAX_LENGTH = 280000;

export async function shrinkPhoto(file) {
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('Please choose a picture file.');
  }
  for (let side = 640; side >= 160; side = Math.round(side * 0.7)) {
    const scale = Math.min(1, side / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL('image/jpeg', 0.7);
    if (url.length < MAX_LENGTH) return url;
  }
  throw new Error('Please choose a picture file.');
}
