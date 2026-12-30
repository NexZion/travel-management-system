import { UnsupportedMediaTypeException } from '@nestjs/common';
import { mkdtemp, rm } from 'fs/promises';
import { tmpdir } from 'os';
import { join } from 'path';
import { VendorDocumentStorageService } from './vendor-document-storage.service';

describe('VendorDocumentStorageService', () => {
  let directory: string;
  let previousDirectory: string | undefined;
  let storage: VendorDocumentStorageService;

  beforeEach(async () => {
    previousDirectory = process.env.VENDOR_DOCUMENTS_DIR;
    directory = await mkdtemp(join(tmpdir(), 'vendor-documents-'));
    process.env.VENDOR_DOCUMENTS_DIR = directory;
    storage = new VendorDocumentStorageService();
  });

  afterEach(async () => {
    if (previousDirectory === undefined) {
      delete process.env.VENDOR_DOCUMENTS_DIR;
    } else {
      process.env.VENDOR_DOCUMENTS_DIR = previousDirectory;
    }
    await rm(directory, { recursive: true, force: true });
  });

  it('stores and reads a document under an opaque generated key', async () => {
    const content = Buffer.from('%PDF-test document');
    const stored = await storage.store(content);

    expect(stored.filePath).toMatch(/^[0-9a-f-]{36}\.pdf$/i);
    expect(stored.mimeType).toBe('application/pdf');
    await expect(storage.read(stored.filePath)).resolves.toEqual(content);

    await storage.remove(stored.filePath);
    await expect(storage.read(stored.filePath)).rejects.toMatchObject({
      code: 'ENOENT',
    });
  });

  it('rejects content that does not match an allowed document signature', async () => {
    await expect(
      storage.store(Buffer.from('not a document')),
    ).rejects.toBeInstanceOf(UnsupportedMediaTypeException);
  });

  it('rejects paths that are not generated storage keys', async () => {
    await expect(storage.read('..\\private.pdf')).rejects.toThrow(
      'Invalid vendor document storage key',
    );
  });
});
