export function getPreferredAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  for (const type of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return undefined;
}

export function normalizeAudioMimeType(mimeType?: string): string {
  const base = (mimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (!base || base === 'application/octet-stream') {
    return 'audio/webm';
  }
  return base;
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Failed to read recorded audio.'));
        return;
      }
      const parts = reader.result.split(',');
      const base64 = parts[1] || '';
      if (!base64) {
        reject(new Error('Recorded audio was empty.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => {
      reject(new Error('Failed to process recorded audio.'));
    };
    reader.readAsDataURL(blob);
  });
}
