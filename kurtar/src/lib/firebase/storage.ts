import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';

import { DEMO_MODE } from './config';

// Resize + compress a picked image so uploads stay small. Wrapped defensively:
// if the manipulator API isn't available we fall back to the original URI so the
// photo still uploads.
async function compressImage(uri: string): Promise<string> {
  try {
    const context = ImageManipulator.manipulate(uri);
    context.resize({ width: 1280 });
    const rendered = await context.renderAsync();
    const result = await rendered.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
    return result.uri;
  } catch {
    return uri;
  }
}

/**
 * Upload an offer photo and return a displayable URL.
 *
 * In DEMO mode (no Firebase) we return the (compressed) local URI — it renders
 * fine for the session. Real builds upload to Firebase Storage under
 * offers/<ownerId>/<timestamp>.jpg and return the public download URL.
 */
export async function uploadOfferImage(localUri: string, ownerId: string): Promise<string> {
  const compressed = await compressImage(localUri);
  if (DEMO_MODE) return compressed;

  const storage = getStorage();
  const objectRef = ref(storage, `offers/${ownerId}/${Date.now()}.jpg`);
  const res = await fetch(compressed);
  const blob = await res.blob();
  await uploadBytes(objectRef, blob);
  return getDownloadURL(objectRef);
}
