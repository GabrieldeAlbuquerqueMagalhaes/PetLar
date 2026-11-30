import { Injectable, inject } from '@angular/core';
import { FirebaseService } from './firebase.service';
export const cloudinaryConfig = { cloudName: 'v0vzfsoo', uploadPreset: 'petlar_fotos' };
export async function uploadPhoto(file: File, request: typeof fetch = fetch): Promise<string> {
  if (!file.size || file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Escolha uma foto JPG, PNG ou WebP de até 5 MB.');
  }
  const body = new FormData(); body.append('file', file); body.append('upload_preset', cloudinaryConfig.uploadPreset);
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await request(`https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
      { method: 'POST', body, signal: controller.signal });
    if (!response.ok) throw new Error('Não foi possível enviar a foto. Tente novamente.');
    const data = await response.json(); const url = new URL(data.secure_url);
    if (url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com' ||
        !url.pathname.startsWith(`/${cloudinaryConfig.cloudName}/image/upload/`)) {
      throw new Error('O serviço de fotos retornou uma imagem inválida.');
    }
    return url.href;
  } finally { clearTimeout(timer); }
}
@Injectable({ providedIn: 'root' })
export class PhotoService {
  private firebase = inject(FirebaseService);
  upload(file: File) {
    if (!this.firebase.auth.currentUser) throw new Error('Entre na conta para enviar fotos.');
    return uploadPhoto(file);
  }
}
