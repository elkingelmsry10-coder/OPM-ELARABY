(() => {
  "use strict";

  const maxXMLBytes = 4 * 1024 * 1024;
  const decoder = new TextDecoder("utf-8", { fatal: true });

  function workbookEntries(buffer) {
    const zip = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const entries = new Map();
    let end = zip.byteLength - 22;
    const minimum = Math.max(0, end - 65535);
    while (end >= minimum && (zip.getUint32(end, true) !== 0x06054b50
      || end + 22 + zip.getUint16(end + 20, true) !== zip.byteLength)) end--;
    if (end < minimum || zip.getUint16(end + 4, true) || zip.getUint16(end + 6, true)) {
      throw new Error("xlsx");
    }
    const count = zip.getUint16(end + 10, true);
    const directoryEnd = zip.getUint32(end + 12, true) + zip.getUint32(end + 16, true);
    let position = zip.getUint32(end + 16, true);
    if (directoryEnd > end) throw new Error("xlsx");
    for (let i = 0; i < count; i++) {
      if (position + 46 > directoryEnd || zip.getUint32(position, true) !== 0x02014b50) throw new Error("xlsx");
      const length = zip.getUint16(position + 28, true);
      const nameEnd = position + 46 + length;
      if (nameEnd > directoryEnd) throw new Error("xlsx");
      const name = decoder.decode(bytes.subarray(position + 46, nameEnd));
      entries.set(name, {
        flag: zip.getUint16(position + 8, true),
        method: zip.getUint16(position + 10, true),
        size: zip.getUint32(position + 20, true),
        expanded: zip.getUint32(position + 24, true),
        start: zip.getUint32(position + 42, true)
      });
      position = nameEnd + zip.getUint16(position + 30, true) + zip.getUint16(position + 32, true);
      if (position > directoryEnd) throw new Error("xlsx");
    }

    return async name => {
      const entry = entries.get(name);
      if (!entry || entry.expanded > maxXMLBytes || entry.flag & 1 || ![0, 8].includes(entry.method)
        || entry.start + 30 > end || zip.getUint32(entry.start, true) !== 0x04034b50) throw new Error("xlsx");
      const start = entry.start + 30 + zip.getUint16(entry.start + 26, true) + zip.getUint16(entry.start + 28, true);
      if (start + entry.size > end) throw new Error("xlsx");
      const packed = bytes.subarray(start, start + entry.size);
      let unpacked = packed;
      if (entry.method === 8) {
        const reader = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
        unpacked = new Uint8Array(entry.expanded);
        let offset = 0;
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (offset + value.byteLength > unpacked.byteLength) throw new Error("xlsx");
            unpacked.set(value, offset);
            offset += value.byteLength;
          }
        } finally {
          await reader.cancel();
        }
        if (offset !== entry.expanded) throw new Error("xlsx");
      }
      if (unpacked.byteLength !== entry.expanded) throw new Error("xlsx");
      const xml = decoder.decode(unpacked);
      if (/<!DOCTYPE/i.test(xml)) throw new Error("xlsx");
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      if (doc.getElementsByTagName("parsererror").length) throw new Error("xlsx");
      return doc;
    };
  }

  const nodes = (root, name) => [...root.getElementsByTagNameNS("*", name)];

  function textContent(root) {
    if (!root) return "";
    return nodes(root, "t").filter(node => node.parentNode?.localName !== "rPh").map(node => node.textContent).join("");
  }

  function workbookPath(relationship, kind) {
    const target = relationship?.getAttribute("Target") || "";
    const url = new URL(target, "https://xlsx.invalid/xl/workbook.xml");
    if (url.origin !== "https://xlsx.invalid" || url.search || url.hash || !kind.test(url.pathname)) throw new Error("xlsx");
    return url.pathname.slice(1);
  }

  async function readSheets(file, names) {
    const entry = workbookEntries(await file.arrayBuffer());
    const [workbook, rels] = await Promise.all([entry("xl/workbook.xml"), entry("xl/_rels/workbook.xml.rels")]);
    const sheets = nodes(workbook, "sheet").filter(sheet => names.includes(sheet.getAttribute("name")?.trim()));
    const relationships = nodes(rels, "Relationship");
    const sharedRel = relationships.find(rel => rel.getAttribute("Type")?.endsWith("/sharedStrings"));
    const shared = sharedRel ? await entry(workbookPath(sharedRel, /^\/xl\/[^/]+\.xml$/)) : null;
    const strings = shared ? nodes(shared, "si").map(textContent) : [];
    const data = await Promise.all(sheets.map(async sheet => {
      const id = sheet.getAttribute("r:id");
      const rel = relationships.find(r => r.getAttribute("Id") === id && r.getAttribute("Type")?.endsWith("/worksheet"));
      const document = await entry(workbookPath(rel, /^\/xl\/worksheets\/[^/]+\.xml$/));
      return [sheet.getAttribute("name").trim(), readRows(document, strings)];
    }));
    return Object.fromEntries(data);
  }

  function readRows(document, strings) {
    return nodes(document, "row").map(row => {
      const values = [];
      for (const cell of nodes(row, "c")) {
        const letters = cell.getAttribute("r")?.match(/^([A-Z]{1,2})\d+$/)?.[1];
        if (!letters) continue;
        const column = [...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
        const type = cell.getAttribute("t");
        const value = nodes(cell, "v")[0]?.textContent || "";
        values[column] = type === "s" && value !== "" ? strings[Number(value)] || ""
          : type === "inlineStr" ? textContent(nodes(cell, "is")[0]) : value;
      }
      return values;
    });
  }

  window.__opmReadTeamWorkbook = readSheets;
})();
