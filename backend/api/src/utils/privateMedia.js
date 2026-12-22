import fs from 'node:fs';
import path from 'node:path';
import AppError from '../errors/AppError.js';

export const privateMediaFolders = new Set(['invoices', 'payment-proofs', 'company-documents', 'cod-cash-proof', 'delivery-proofs']);
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif']);

export const safeMediaSegment = (value) => typeof value === 'string'
  && /^[\w.-]+$/.test(value) && !value.startsWith('.') && !value.endsWith('.');

function contained(root, target) {
  const relative = path.relative(root, target);
  return Boolean(relative) && relative !== '..'
    && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

export function findLocalMedia(roots, segments) {
  if (!segments.length || !segments.every(safeMediaSegment)) return null;
  for (const root of roots) {
    const candidate = path.resolve(root, ...segments);
    if (!contained(path.resolve(root), candidate)) continue;
    try {
      const realRoot = fs.realpathSync(root);
      const file = fs.realpathSync(candidate);
      // Reject symlink/junction aliases, including aliases into a private directory.
      if (path.relative(path.resolve(realRoot, ...segments), file)) continue;
      if (contained(realRoot, file) && fs.statSync(file).isFile()) return file;
    } catch (error) {
      if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
    }
  }
  return null;
}

export function findPublicImage(roots, segments) {
  if (!segments.length || segments.some((segment) => privateMediaFolders.has(segment.toLowerCase()))) return null;
  if (!imageExtensions.has(path.extname(segments.at(-1)).toLowerCase())) return null;
  return findLocalMedia(roots, segments);
}

export function findPrivateMedia(reference, folder) {
  const parts = typeof reference === 'string' ? reference.split('/') : [];
  const file = parts.length === 4 && parts[0] === '' && parts[1] === 'uploads'
    && parts[2] === folder ? parts[3] : null;
  return findLocalMedia(
    [path.resolve('uploads'), path.resolve('src/uploads')],
    [folder, file]
  );
}

export function privateMediaHeaders(res) {
  res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
}

export function sendPrivateFile(res, file, filename = path.basename(file || 'download')) {
  if (!file) throw new AppError('Document not found', 404);
  privateMediaHeaders(res);
  return res.download(file, filename);
}
