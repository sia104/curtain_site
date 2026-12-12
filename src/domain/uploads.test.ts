import { MAX_FILE_BYTES, MAX_FILES, validateFiles } from './uploads';

const file = (name: string, type: string, size = 1000) => {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
};

describe('upload validation', () => {
  it('accepts JPEG, PNG and WebP', () => {
    const r = validateFiles(0, [file('a.jpg', 'image/jpeg'), file('b.png', 'image/png'), file('c.webp', 'image/webp')]);
    expect(r.accepted).toHaveLength(3);
    expect(r.rejected).toHaveLength(0);
  });

  it('rejects other types, empty and oversized files', () => {
    const r = validateFiles(0, [file('a.gif', 'image/gif'), file('b.heic', 'image/heic'), file('c.jpg', 'image/jpeg', 0), file('d.jpg', 'image/jpeg', MAX_FILE_BYTES + 1)]);
    expect(r.accepted).toHaveLength(0);
    expect(r.rejected.map((x) => x.name)).toEqual(['a.gif', 'b.heic', 'c.jpg', 'd.jpg']);
  });

  it('enforces the count limit including existing photos', () => {
    const r = validateFiles(MAX_FILES - 1, [file('a.jpg', 'image/jpeg'), file('b.jpg', 'image/jpeg')]);
    expect(r.accepted.map((f) => f.name)).toEqual(['a.jpg']);
    expect(r.rejected[0]!.reason).toMatch(/up to/);
  });
});
