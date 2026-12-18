// Each 16 × 8 tile in the WebP is either part of the starting exposure or
// the next change in one of the 94 following exposures. Tile 0 is clear.
// Keep a single page table and an undo entry per change, rather than a full
// texture (or even a full table) per frame.
export function sectionIndex(source: ArrayBuffer) {
  const header = new DataView(source);
  if (header.getUint32(0) !== 0x48465331) throw Error("Invalid section sequence");
  const size = header.getUint16(4, true);
  const count = header.getUint16(6, true);
  const width = header.getUint16(8, true);
  const height = header.getUint16(10, true);
  const image = header.getUint32(12, true);
  if (
    !size ||
    size % 16 ||
    size > 1536 ||
    count !== 95 ||
    width !== 2048 ||
    height % 8 ||
    !height ||
    height > 4096 ||
    image % 2 ||
    image < 16 + 4 * count ||
    image > 16 + (65535 + count) * 2 ||
    image >= source.byteLength
  )
    throw Error("Invalid section dimensions");
  const cells = new Uint16Array((image - 16) / 2 - count);
  const before = new Uint16Array(cells.length);
  const ends = new Uint16Array(count);
  const table = new Uint16Array((size / 16) * (size / 8));
  let frame = 0,
    cursor = 0;
  for (let at = 16; at < image; at += 2) {
    const cell = header.getUint16(at, true);
    if (cell === 65535) {
      if (frame >= count || cursor === (ends[frame - 1] ?? 0)) throw Error("Empty section frame");
      ends[frame++] = cursor;
    } else {
      if (cell >= table.length || cursor >= cells.length) throw Error("Invalid section change");
      cells[cursor] = cell;
      before[cursor] = table[cell];
      cursor++;
      table[cell] = cursor;
    }
  }
  if (
    frame !== count ||
    cursor !== cells.length ||
    ends[count - 1] !== cursor ||
    (cursor + 1) * 128 > width * height
  )
    throw Error("Truncated section sequence");

  function seek(index: number) {
    const target = ends[index - 3];
    if (target === undefined) throw RangeError("Section depth outside 3–97%");
    if (cursor === target) return false;
    while (cursor < target) {
      const cell = cells[cursor];
      table[cell] = ++cursor;
    }
    while (cursor > target) {
      cursor--;
      table[cells[cursor]] = before[cursor];
    }
    return true;
  }
  return {
    size,
    width,
    height,
    image,
    table,
    seek,
    bytes: table.byteLength + cells.byteLength + before.byteLength + ends.byteLength,
  };
}
