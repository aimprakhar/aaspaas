import { supabase } from './supabaseClient.js'
import { fileToCompressedBlob, uid } from '../utils/image.js'

// Uploads an image file to the `media` bucket under the current user's own
// folder (required by the storage RLS policies in schema.sql) and returns
// its public URL. `folder` is just a sub-path for organisation, e.g.
// 'avatars', 'gallery', 'posts'.
export async function uploadImage(userId, file, folder, { maxDim = 700, quality = 0.75 } = {}) {
  const blob = await fileToCompressedBlob(file, maxDim, quality)
  const path = `${userId}/${folder}/${uid('img')}.jpg`

  const { error: uploadError } = await supabase.storage.from('media').upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  })
  if (uploadError) throw uploadError

  const { data } = supabase.storage.from('media').getPublicUrl(path)
  return data.publicUrl
}
