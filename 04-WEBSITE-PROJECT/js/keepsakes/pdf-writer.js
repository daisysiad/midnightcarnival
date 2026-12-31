/**
 * MIDNIGHT CARNIVAL - Zero-Dependency Client-Side Multi-Page PDF 1.4 Writer
 * Assembles spec-compliant A4 PDF documents from high-DPI JPEG page streams
 * with exact byte-accurate xref tables, metadata Info dictionary, and instant download.
 * Compatible with all modern desktop & mobile PDF viewers without external libraries.
 */

const textEncoder = new TextEncoder();

function encodeAscii(str) {
  return textEncoder.encode(str);
}

/**
 * Escapes PDF literal string characters and normalizes non-ASCII metadata safely.
 */
function pdfLiteralString(value) {
  const clean = String(value || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const normalized = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
      return /^[\x20-\x7E]+$/.test(normalized) ? normalized : '-';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
  return `(${clean})`;
}

function formatPdfDate(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `D:${y}${m}${d}${hh}${mm}${ss}+07'00'`;
}

/**
 * Converts an HTMLCanvasElement into raw JPEG bytes (Uint8Array) without base64 overhead.
 */
export function canvasToJpegBytes(canvas, quality = 0.9) {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            reject(new Error('Failed to encode PDF page image.'));
            return;
          }
          try {
            const buf = await blob.arrayBuffer();
            resolve(new Uint8Array(buf));
          } catch (err) {
            reject(err);
          }
        },
        'image/jpeg',
        quality
      );
      return;
    }

    try {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = dataUrl.split(',')[1] || '';
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      resolve(bytes);
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Builds a complete multi-page PDF 1.4 Blob from an array of JPEG page payloads.
 * @param {Array<{jpegBytes: Uint8Array, widthPx: number, heightPx: number, widthPt?: number, heightPt?: number}>} pages
 * @param {{title?: string, author?: string, subject?: string, creator?: string}} metadata
 * @returns {Blob}
 */
export function buildMultiPagePdf(pages, metadata = {}) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error('Cannot build PDF with zero pages.');
  }

  const chunks = [];
  let offset = 0;

  const pushBytes = (bytes) => {
    chunks.push(bytes);
    offset += bytes.length;
  };
  const pushStr = (str) => pushBytes(encodeAscii(str));

  // Header + binary comment (required by PDF spec for binary streams)
  pushBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));

  // Object allocation plan:
  // 1: Catalog
  // 2: Pages
  // 3: Info
  // Per page i (0..N-1):
  //   imgObjId     = 4 + i * 3
  //   contentObjId = 5 + i * 3
  //   pageObjId    = 6 + i * 3
  const totalObjects = 3 + pages.length * 3;
  const offsets = new Array(totalObjects + 1).fill(0);

  const beginObj = (id) => {
    offsets[id] = offset;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => {
    pushStr('endobj\n');
  };

  // 1: Catalog
  beginObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>\n');
  endObj();

  // 2: Pages
  const kidsRefs = pages.map((_, i) => `${6 + i * 3} 0 R`).join(' ');
  beginObj(2);
  pushStr(`<< /Type /Pages /Count ${pages.length} /Kids [ ${kidsRefs} ] >>\n`);
  endObj();

  // 3: Document Info Metadata
  beginObj(3);
  pushStr(
    `<< /Title ${pdfLiteralString(metadata.title || 'My Midnight Carnival Record')}` +
      ` /Author ${pdfLiteralString(metadata.author || 'MIDNIGHT CARNIVAL')}` +
      ` /Subject ${pdfLiteralString(metadata.subject || 'Personalized Visitor Archive 2026-2027')}` +
      ` /Creator ${pdfLiteralString(metadata.creator || 'MIDNIGHT CARNIVAL 2026-2027')}` +
      ` /CreationDate (${formatPdfDate()}) >>\n`
  );
  endObj();

  // Page triples
  pages.forEach((pg, i) => {
    const imgId = 4 + i * 3;
    const contentId = 5 + i * 3;
    const pageId = 6 + i * 3;
    const wPt = (pg.widthPt || 595.28).toFixed(2);
    const hPt = (pg.heightPt || 841.89).toFixed(2);
    const imgBytes = pg.jpegBytes;

    // Image XObject
    beginObj(imgId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${pg.widthPx} /Height ${pg.heightPx}` +
        ` /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
    );
    pushBytes(imgBytes);
    pushStr('\nendstream\n');
    endObj();

    // Content stream drawing the full-bleed high-DPI page image onto A4 coordinates
    const streamBody = `q\n${wPt} 0 0 ${hPt} 0 0 cm\n/Im0 Do\nQ\n`;
    const streamBytes = encodeAscii(streamBody);
    beginObj(contentId);
    pushStr(`<< /Length ${streamBytes.length} >>\nstream\n`);
    pushBytes(streamBytes);
    pushStr('endstream\n');
    endObj();

    // Page dictionary
    beginObj(pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${wPt} ${hPt} ]` +
        ` /Resources << /XObject << /Im0 ${imgId} 0 R >> /ProcSet [ /PDF /ImageC ] >>` +
        ` /Contents ${contentId} 0 R >>\n`
    );
    endObj();
  });

  // Cross-reference table
  const xrefOffset = offset;
  pushStr(`xref\n0 ${totalObjects + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id <= totalObjects; id += 1) {
    pushStr(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }

  // Trailer
  pushStr(
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  return new Blob(chunks, { type: 'application/pdf' });
}

/**
 * Triggers a clean browser download for a generated PDF Blob.
 */
export function triggerPdfDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);
}
