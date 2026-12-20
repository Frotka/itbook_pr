import sharp from 'sharp';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

const dir = process.argv[2] || '../server/uploads';
let totalBefore = 0, totalAfter = 0;

for (const f of readdirSync(dir)) {
  const p = join(dir, f);
  if (!statSync(p).isFile() || !/\.(jpe?g|png)$/i.test(f)) continue;
  const before = statSync(p).size;
  const out = p.replace(/\.(jpe?g|png)$/i, '.webp');
  await sharp(p).webp({ quality: 80 }).toFile(out);
  const after = statSync(out).size;
  totalBefore += before; totalAfter += after;
  console.log(`${f}: ${(before/1024).toFixed(1)}KB → ${(after/1024).toFixed(1)}KB (−${(100 - after/before*100).toFixed(0)}%)`);
}
console.log(`ИТОГО: ${(totalBefore/1024).toFixed(1)}KB → ${(totalAfter/1024).toFixed(1)}KB`);