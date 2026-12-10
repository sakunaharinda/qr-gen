import QRCode from 'qrcode';

export const palettes = [
  { id: 'black', label: 'Black', color: '#171717' },
  { id: 'navy', label: 'Navy', color: '#183450' },
  { id: 'forest', label: 'Forest', color: '#214f3c' },
  { id: 'burgundy', label: 'Burgundy', color: '#9f1239' },
  { id: 'charcoal', label: 'Charcoal', color: '#45414a' },
] as const;

export const backgrounds = [
  { id: 'white', label: 'White', color: '#ffffff' },
  { id: 'ivory', label: 'Ivory', color: '#faf9f6' },
  { id: 'transparent', label: 'Transparent', color: null },
] as const;

export type Pattern = 'square' | 'rounded' | 'dots' | 'extra-rounded';
export type Frame = 'square' | 'rounded' | 'soft';
export type Center = 'square' | 'rounded' | 'soft';
export type LogoSize = 'none' | 'small' | 'medium' | 'large';
export type LogoBacking = 'square' | 'rounded' | 'none';
export type QrSettings = {
  palette: typeof palettes[number]['id'];
  background: typeof backgrounds[number]['id'];
  pattern: Pattern;
  frame: Frame;
  center: Center;
  cornerColor: 'match' | 'black' | 'navy' | 'forest' | 'burgundy';
  margin: 4 | 6 | 8;
  logoSize: LogoSize;
  logoBacking: LogoBacking;
  resolution: 512 | 1024 | 2048 | 4096;
};

export const defaults: QrSettings = {
  palette: 'black', background: 'white', pattern: 'square', frame: 'square',
  center: 'square', cornerColor: 'match', margin: 4, logoSize: 'none',
  logoBacking: 'rounded', resolution: 2048,
};

export type Logo = { dataUrl: string; name: string };
export type ValidatedUrl = { valid: true; url: string; hostname: string } | { valid: false; message: string };

export function validateUrl(input: string): ValidatedUrl {
  const value = input.trim();
  if (!value) return { valid: false, message: 'Enter a website URL to create your QR code' };
  if (/\s/.test(value)) return { valid: false, message: 'Remove spaces from your website URL' };
  if (value.length > 2000) return { valid: false, message: 'Use a shorter URL (up to 2,000 characters)' };
  try {
    const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
    const url = new URL(hasScheme ? value : `https://${value}`);
    if (!['https:', 'http:'].includes(url.protocol)) {
      return { valid: false, message: 'Use a website URL starting with https:// or http://' };
    }
    if (!url.hostname || (!url.hostname.includes('.') && url.hostname !== 'localhost')) {
      return { valid: false, message: 'Enter a complete website address, like example.com' };
    }
    if (url.username || url.password) return { valid: false, message: 'Use a URL without a username or password' };
    if (new TextEncoder().encode(url.href).length > 1200) {
      return { valid: false, message: 'This URL is too long for a styled QR code. Try a shorter link' };
    }
    return { valid: true, url: url.href, hostname: url.hostname };
  } catch {
    return { valid: false, message: 'Enter a valid website URL, like https://example.com' };
  }
}

function rectPath(x: number, y: number, size: number, radius: number): string {
  if (!radius) return `M${x} ${y}h${size}v${size}h-${size}Z`;
  const d = size - radius * 2;
  return `M${x + radius} ${y}h${d}a${radius} ${radius} 0 0 1 ${radius} ${radius}v${d}a${radius} ${radius} 0 0 1 -${radius} ${radius}h-${d}a${radius} ${radius} 0 0 1 -${radius} -${radius}v-${d}a${radius} ${radius} 0 0 1 ${radius} -${radius}Z`;
}

export function makeQrSvg(url: string, settings: QrSettings, logo: Logo | null = null): string {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: 'H' });
  const n = modules.size;
  const m = settings.margin;
  const size = n + m * 2;
  const ink = palettes.find(p => p.id === settings.palette)!.color;
  const background = backgrounds.find(p => p.id === settings.background)!.color;
  const corner = settings.cornerColor === 'match' ? ink : palettes.find(p => p.id === settings.cornerColor)!.color;
  const frames = [[0, 0], [n - 7, 0], [0, n - 7]];
  const pieces: string[] = [];
  if (background) pieces.push(`<rect width="${size}" height="${size}" fill="${background}"/>`);
  const logoFraction = { none: 0, small: 0.12, medium: 0.16, large: 0.20 }[settings.logoSize];
  const logoWidth = logo ? n * logoFraction : 0;
  const logoPadding = logoWidth ? 0.65 : 0;
  const cutoutSize = logoWidth + logoPadding * 2;
  const cutoutMin = (n - cutoutSize) / 2;
  const clearBehind = logoWidth > 0 && settings.logoBacking !== 'none';
  let body = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!modules.get(y, x)) continue;
      if (frames.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)) continue;
      if (clearBehind && x + 1 > cutoutMin && x < cutoutMin + cutoutSize && y + 1 > cutoutMin && y < cutoutMin + cutoutSize) continue;
      // Structural timing and alignment modules retain their exact square geometry.
      const radius = modules.isReserved(y, x) ? 0 : { square: 0, rounded: 0.24, dots: 0.5, 'extra-rounded': 0.42 }[settings.pattern];
      body += rectPath(x + m, y + m, 1, radius);
    }
  }
  pieces.push(`<path d="${body}" fill="${ink}"/>`);
  for (const [fx, fy] of frames) {
    const x = fx + m;
    const y = fy + m;
    const r = { square: 0, rounded: 1.4, soft: 2 }[settings.frame];
    const outer = rectPath(x, y, 7, r);
    const inner = rectPath(x + 1, y + 1, 5, Math.max(0, r - 1));
    pieces.push(`<path d="${outer}${inner}" fill-rule="evenodd" fill="${corner}"/>`);
    // Finder rounding stays conservative so mixed styles retain scanner ratios.
    const centerR = { square: 0, rounded: 0.375, soft: 0.75 }[settings.center];
    pieces.push(`<path d="${rectPath(x + 2, y + 2, 3, centerR)}" fill="${corner}"/>`);
  }
  if (logo && logoWidth) {
    const pos = m + (n - logoWidth) / 2;
    if (clearBehind) pieces.push(`<rect x="${pos - logoPadding}" y="${pos - logoPadding}" width="${cutoutSize}" height="${cutoutSize}" rx="${settings.logoBacking === 'rounded' ? 0.7 : 0}" fill="#ffffff"/>`);
    // Uploaded files are rasterized to PNG before reaching this renderer.
    pieces.push(`<image href="${logo.dataUrl}" x="${pos}" y="${pos}" width="${logoWidth}" height="${logoWidth}" preserveAspectRatio="xMidYMid meet"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 ${size} ${size}">${pieces.join('')}</svg>`;
}

export async function svgToPng(svg: string, resolution: number): Promise<Blob> {
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = await loadImage(source);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = resolution;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not create an image. Try a different browser');
    context.drawImage(image, 0, 0, resolution, resolution);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create the PNG. Please try again')), 'image/png'));
  } finally {
    URL.revokeObjectURL(source);
  }
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('This image could not be read. Try a PNG, JPEG, WebP, or SVG'));
    image.src = source;
  });
}

export async function readLogo(file: File): Promise<Logo> {
  const typeOk = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'].includes(file.type);
  if (!typeOk) throw new Error('Choose a PNG, JPEG, WebP, or SVG image');
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose an image smaller than 5 MB');
  const source = URL.createObjectURL(file);
  try {
    const image = await loadImage(source);
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('This image is empty. Choose a different file');
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1024 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not read this image');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { dataUrl: canvas.toDataURL('image/png'), name: file.name };
  } finally {
    URL.revokeObjectURL(source);
  }
}
