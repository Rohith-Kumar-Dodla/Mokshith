import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findLocalMedia, findPublicImage } from '../../src/utils/privateMedia.js';

describe('private and public media file selection', () => {
  let uploadRoot;

  beforeEach(() => {
    uploadRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dailydropp-media-fixture-'));
    for (const folder of ['products', 'payment-proofs', 'invoices']) {
      fs.mkdirSync(path.join(uploadRoot, folder));
    }
    fs.writeFileSync(path.join(uploadRoot, 'products', 'fixture.png'), 'image fixture');
    fs.writeFileSync(path.join(uploadRoot, 'payment-proofs', 'fixture.png'), 'proof fixture');
    fs.writeFileSync(path.join(uploadRoot, 'invoices', 'fixture.pdf'), 'invoice fixture');
  });

  afterEach(() => fs.rmSync(uploadRoot, { recursive: true, force: true }));

  it('preserves nested catalog images and excludes private documents from public delivery', () => {
    expect(findPublicImage([uploadRoot], ['products', 'fixture.png'])).toBe(fs.realpathSync(path.join(uploadRoot, 'products', 'fixture.png')));
    expect(findPublicImage([uploadRoot], ['payment-proofs', 'fixture.png'])).toBeNull();
    expect(findPublicImage([uploadRoot], ['invoices', 'fixture.pdf'])).toBeNull();
  });

  it('requires a contained file with valid filename segments', () => {
    const privateRoot = path.join(uploadRoot, 'payment-proofs');
    expect(findLocalMedia([privateRoot], ['fixture.png'])).toBe(fs.realpathSync(path.join(privateRoot, 'fixture.png')));
    expect(findLocalMedia([privateRoot], ['missing.png'])).toBeNull();
    expect(findLocalMedia([privateRoot], ['..', 'products', 'fixture.png'])).toBeNull();
  });

  it('keeps a private subdirectory private when a public directory is an alias', () => {
    fs.symlinkSync(path.join(uploadRoot, 'payment-proofs'), path.join(uploadRoot, 'alias'), process.platform === 'win32' ? 'junction' : 'dir');
    expect(findPublicImage([uploadRoot], ['alias', 'fixture.png'])).toBeNull();
  });
});
