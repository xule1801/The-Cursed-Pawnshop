import { describe, expect, it } from 'vitest';
import { unpackFace } from '../src/world/head';

// Đọc qua import.meta.glob để không cần kiểu của Node.
const files = import.meta.glob('../public/nhan-vat/*.bin', { query: '?inline', import: 'default', eager: true }) as Record<string, string>;
const bytes = (id: string): ArrayBuffer => {
  const url = files[`../public/nhan-vat/${id}.bin`]!;
  return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
};

describe('tệp khuôn mặt', () => {
  it.each(['luc-phi', 'ta-dao', 'quy-da-anh'])('%s: đủ hai phần, chỉ số hợp lệ, cỡ đầu người thật', (id) => {
    const f = unpackFace(bytes(id));
    expect(f.skin).toMatch(/^#[0-9a-f]{6}$/);
    expect(f.meshes).toHaveLength(2);
    for (const g of f.meshes) {
      const n = g.attributes.position!.count;
      expect(Math.max(...g.index!.array)).toBeLessThan(n);
      expect(g.morphAttributes.position![0]!.count).toBe(n);
    }
    f.meshes[0]!.computeBoundingBox();
    const b = f.meshes[0]!.boundingBox!;
    expect(b.max.y).toBeGreaterThan(0.2);
    expect(b.max.y).toBeLessThan(0.3);
  });
  it('người có chuyển động chớp mắt', () => {
    for (const id of ['luc-phi', 'ta-dao']) expect(Math.min(...unpackFace(bytes(id)).meshes[0]!.morphAttributes.position![0]!.array)).toBeLessThan(-0.005);
  });
});
