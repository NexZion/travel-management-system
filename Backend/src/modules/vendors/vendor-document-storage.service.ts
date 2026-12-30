import { Injectable, UnsupportedMediaTypeException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, readFile, unlink, writeFile } from 'fs/promises';
import { join, resolve } from 'path';

const DOCUMENT_TYPES = {
  'application/pdf': {
    extension: 'pdf',
    matches: (buffer: Buffer) => buffer.subarray(0, 5).toString() === '%PDF-',
  },
  'image/jpeg': {
    extension: 'jpg',
    matches: (buffer: Buffer) =>
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    matches: (buffer: Buffer) =>
      buffer.length >= 8 &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
} as const;

const STORAGE_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(pdf|jpg|png)$/i;

@Injectable()
export class VendorDocumentStorageService {
  private readonly directory = resolve(
    process.env.VENDOR_DOCUMENTS_DIR ??
      join(process.cwd(), 'vendor-document-storage'),
  );

  async store(buffer: Buffer) {
    const detectedType = Object.entries(DOCUMENT_TYPES).find(([, definition]) =>
      definition.matches(buffer),
    );

    if (!detectedType) {
      throw new UnsupportedMediaTypeException(
        'Only valid PDF, JPEG, and PNG documents are accepted',
      );
    }

    const [mimeType, definition] = detectedType;
    const filePath = `${randomUUID()}.${definition.extension}`;
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    await writeFile(join(this.directory, filePath), buffer, {
      flag: 'wx',
      mode: 0o600,
    });

    return { filePath, mimeType };
  }

  async read(filePath: string) {
    return readFile(this.resolvePath(filePath));
  }

  async remove(filePath: string) {
    await unlink(this.resolvePath(filePath));
  }

  private resolvePath(filePath: string) {
    if (!STORAGE_KEY_PATTERN.test(filePath)) {
      throw new Error('Invalid vendor document storage key');
    }

    return join(this.directory, filePath);
  }
}
