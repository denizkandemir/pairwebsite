#!/usr/bin/env node
/**
 * PDF → blok tabanlı JSON dönüştürücü (tek seferlik, elle çalıştırılır).
 *
 * Kullanım:
 *   node scripts/pdf-to-json.mjs <pdf-yolu> <makale-id> [--skip-pages=1,2] [--out=yol] [--force]
 *
 * Örnek:
 *   node scripts/pdf-to-json.mjs public/article3.pdf 3
 *   → src/objects/articles/article-3.json
 *
 * Çıktı yapısı:
 *   { "id": 3, "blocks": [ { "type": "heading" | "paragraph" | "list" | "quote" | "references", ... } ] }
 *
 * Notlar:
 * - Büyük görseller (sayfanın ~%8'inden büyük) figür kabul edilir. Üzerlerindeki metin
 *   (genelde bozuk OCR katmanı) atılır ve yerine "[Figure: ...]" paragrafı konur.
 *   Bu notları JSON'da elle düzenlemek gerekir.
 * - Var olan bir JSON dosyası, elle yapılan düzeltmeler kaybolmasın diye --force
 *   verilmeden üzerine yazılmaz.
 */
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";
import fs from "node:fs";
import path from "node:path";

// ---- Argümanlar ----
const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const flag = (name) => args.find((a) => a.startsWith(`--${name}`));
const [pdfPath, idArg] = positional;

if (!pdfPath || !idArg) {
    console.error("Kullanım: node scripts/pdf-to-json.mjs <pdf-yolu> <makale-id> [--skip-pages=1,2] [--out=yol] [--force]");
    process.exit(1);
}

const articleId = Number(idArg);
const skipPages = new Set(
    (flag("skip-pages")?.split("=")[1] || "")
        .split(",")
        .filter(Boolean)
        .map(Number)
);
const outPath = flag("out")?.split("=")[1] || `src/objects/articles/article-${articleId}.json`;
const force = Boolean(flag("force"));

if (fs.existsSync(outPath) && !force) {
    console.error(`${outPath} zaten var. Elle yapılan düzeltmeler silinmesin diye durduruldu; üzerine yazmak için --force ekleyin.`);
    process.exit(1);
}

// Figür sayılacak minimum görsel alanı (sayfa alanına oranla)
const FIGURE_MIN_AREA_RATIO = 0.08;
const BULLET_RE = /^\s*([•▪◦●‣∙·]|[-–]\s)\s*/;
const ORDERED_RE = /^\s*(\d{1,2})[.)]\s+/;

// ---- Yardımcılar ----
const median = (nums) => {
    if (!nums.length) return 0;
    const s = [...nums].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
};
const mode = (nums) => {
    const counts = new Map();
    nums.forEach((n) => counts.set(n, (counts.get(n) || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
};
const round1 = (n) => Math.round(n * 10) / 10;
const multiply = (m, n) => [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// Sayfadaki büyük görsellerin kutularını bulur (CTM'i takip ederek)
const findFigureBoxes = (opList, pageArea) => {
    const boxes = [];
    let ctm = [1, 0, 0, 1, 0, 0];
    const stack = [];
    const imageOps = new Set([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject]);

    opList.fnArray.forEach((fn, i) => {
        const a = opList.argsArray[i];
        if (fn === OPS.save) stack.push(ctm.slice());
        else if (fn === OPS.restore) ctm = stack.pop() || ctm;
        else if (fn === OPS.transform) ctm = multiply(ctm, a);
        else if (imageOps.has(fn)) {
            const [x0, y0] = apply(ctm, 0, 0);
            const [x1, y1] = apply(ctm, 1, 1);
            const box = {
                x: Math.min(x0, x1),
                y: Math.min(y0, y1),
                w: Math.abs(x1 - x0),
                h: Math.abs(y1 - y0),
            };
            if ((box.w * box.h) / pageArea >= FIGURE_MIN_AREA_RATIO) boxes.push(box);
        }
    });
    return boxes;
};

const insideBox = (line, box) =>
    line.y >= box.y - 2 && line.y <= box.y + box.h + 2 && line.x >= box.x - 2 && line.x <= box.x + box.w + 2;

// ---- PDF'i oku, satırlara ayır ----
const doc = await getDocument({
    data: new Uint8Array(fs.readFileSync(pdfPath)),
    useSystemFonts: true,
    verbosity: 0,
}).promise;

// Her öğe: { kind: "line", page, x, y, endX, size, bold, text } ya da { kind: "figure", page }
const items = [];

for (let p = 1; p <= doc.numPages; p++) {
    if (skipPages.has(p)) continue;
    const page = await doc.getPage(p);
    const [, , pw, ph] = page.view;
    const opList = await page.getOperatorList(); // fontların commonObjs'a yüklenmesi için de gerekli
    const figureBoxes = findFigureBoxes(opList, pw * ph);
    const content = await page.getTextContent();

    const lines = [];
    for (const it of content.items) {
        if (!it.str) continue;
        const [a, b, c, d, x, y] = it.transform;
        const size = round1(Math.hypot(c, d) || Math.hypot(a, b));
        let fontName = "";
        try {
            fontName = page.commonObjs.get(it.fontName)?.name || "";
        } catch {
            // font bilgisi yoksa kalın sayılmaz
        }
        const bold = /bold|black|heavy|semibold/i.test(fontName);

        let line = lines.find((l) => Math.abs(l.y - y) < 2.5);
        if (!line) {
            line = { kind: "line", page: p, y, x, endX: x, size, bold: true, parts: [] };
            lines.push(line);
        }
        line.parts.push({ x, str: it.str });
        line.x = Math.min(line.x, x);
        line.endX = Math.max(line.endX, x + it.width);
        line.size = Math.max(line.size, size);
        if (it.str.trim()) line.bold = line.bold && bold;
    }

    lines.sort((l1, l2) => l2.y - l1.y);

    // Figür kutularındaki metni at, her figür için tek yer tutucu bırak
    const placedFigures = new Set();
    for (const line of lines) {
        line.text = line.parts
            .sort((p1, p2) => p1.x - p2.x)
            .map((part) => part.str)
            .join("")
            .replace(/\s+/g, " ")
            .trim();
        delete line.parts;
        if (!line.text) continue;

        const box = figureBoxes.find((b) => insideBox(line, b));
        if (box) {
            if (!placedFigures.has(box)) {
                placedFigures.add(box);
                items.push({ kind: "figure", page: p, y: box.y + box.h });
            }
            continue;
        }
        items.push(line);
    }

    // Metin satırı içermeyen figürler de yer tutucu alsın
    figureBoxes
        .filter((b) => !placedFigures.has(b))
        .forEach((b) => items.push({ kind: "figure", page: p, y: b.y + b.h }));

    // Sayfa içi sıralamayı (yukarıdan aşağıya) koru
    const pageItems = items.filter((i) => i.page === p).sort((i1, i2) => i2.y - i1.y);
    items.splice(items.length - pageItems.length, pageItems.length, ...pageItems);
}

// ---- Üst/alt bilgi ve sayfa numaralarını temizle ----
const pageCount = new Set(items.map((i) => i.page)).size;
const textLines = items.filter((i) => i.kind === "line");
const repeatKey = (l) => `${l.text.replace(/\d+/g, "#")}@${Math.round(l.y / 5)}`;
const repeatCounts = new Map();
textLines.forEach((l) => repeatCounts.set(repeatKey(l), (repeatCounts.get(repeatKey(l)) || 0) + 1));

const cleaned = items.filter((i) => {
    if (i.kind !== "line") return true;
    if (/^(page\s*)?\d{1,3}(\s*(\/|of)\s*\d{1,3})?$/i.test(i.text)) return false; // sayfa numarası
    if (pageCount >= 3 && repeatCounts.get(repeatKey(i)) >= Math.max(3, pageCount * 0.5)) return false; // tekrar eden üst/alt bilgi
    return true;
});

// ---- Ölçüler: gövde puntosu, satır aralığı, sol kenar ----
const bodyLines = cleaned.filter((i) => i.kind === "line");
const bodySize = mode(bodyLines.map((l) => l.size));
const leftMargin = mode(bodyLines.filter((l) => l.size === bodySize).map((l) => Math.round(l.x)));
const maxEndX = Math.max(...bodyLines.filter((l) => l.size === bodySize).map((l) => l.endX));

const gaps = [];
for (let i = 1; i < cleaned.length; i++) {
    const a = cleaned[i - 1];
    const b = cleaned[i];
    if (a.kind === "line" && b.kind === "line" && a.page === b.page && a.size === bodySize && b.size === bodySize) {
        gaps.push(a.y - b.y);
    }
}
const lineGap = median(gaps.filter((g) => g > 0)) || bodySize * 1.2;

const isHeadingLine = (l) => l.size >= bodySize * 1.2 || (l.bold && l.text.length < 90 && !/[.,;:]$/.test(l.text));
const isReferencesTitle = (l) => /^(references|bibliography|sources|works cited|kaynakça|kaynaklar)$/i.test(l.text);

// ---- Tire birleştirme ----
const allText = bodyLines.map((l) => l.text).join(" ");
const joinLines = (prev, next) => {
    if (!prev) return next;
    const hyphenEnd = prev.match(/(\S*?)([A-Za-zÀ-ž0-9]+)-$/);
    if (hyphenEnd) {
        const before = hyphenEnd[2];
        const nextWord = next.match(/^[^\s]+/)?.[0] || "";
        // URL/DOI ya da rakam: tireyi koru, boşluk ekleme
        if (/https?:|doi\.org|\/\S*$/.test(prev.split(" ").pop()) || /\d$/.test(before)) return prev + next;
        // "AI-based" gibi büyük harfle biten ön ek ya da büyük harfle başlayan devam: gerçek tire
        if (/[A-Z]$/.test(before) || /^[A-Z]/.test(nextWord)) return prev + next;
        // Belgede tireli hali geçiyorsa koru, yoksa satır sonu bölmesi say
        const cleanNext = nextWord.replace(/[^\p{L}]+$/u, "");
        if (allText.includes(`${before}-${cleanNext}`) && !allText.includes(`${before}${cleanNext}`)) {
            return prev + next;
        }
        return prev.slice(0, -1) + next;
    }
    return `${prev} ${next}`;
};

// ---- Blokları oluştur ----
const blocks = [];
let current = null; // { type, text } ya da { type: "list", items }
let inReferences = false;
let refState = null; // { items, minX, minGap, prevX }
let titleSkipped = false;
let prev = null;

const flush = () => {
    if (current) {
        if (current.type === "list") blocks.push({ type: "list", ordered: current.ordered, items: current.items });
        else if (current.text.trim()) blocks.push({ type: current.type, text: current.text.trim() });
    }
    current = null;
};

const refLines = cleaned.filter((i) => i.kind === "line");
const refStartIndex = refLines.findIndex(isReferencesTitle);
const refCandidates = refStartIndex >= 0 ? refLines.slice(refStartIndex + 1) : [];
const refMinX = refCandidates.length ? Math.min(...refCandidates.map((l) => Math.round(l.x))) : 0;
const refGaps = [];
for (let i = 1; i < refCandidates.length; i++) {
    const g = refCandidates[i - 1].y - refCandidates[i].y;
    if (refCandidates[i - 1].page === refCandidates[i].page && g > 0) refGaps.push(g);
}
const refMinGap = refGaps.length ? Math.min(...refGaps) : lineGap;

for (const item of cleaned) {
    if (item.kind === "figure") {
        flush();
        blocks.push({ type: "paragraph", text: `[Figure: PDF page ${item.page} – image content, needs manual review]` });
        prev = null;
        continue;
    }

    const line = item;

    // Kaynakça bölümü
    if (!inReferences && isReferencesTitle(line)) {
        flush();
        inReferences = true;
        refState = { items: [], prevX: null };
        prev = line;
        continue;
    }
    if (inReferences) {
        const x = Math.round(line.x);
        const gap = prev && prev.page === line.page ? prev.y - line.y : null;
        const atMinX = x <= refMinX + 2;
        const prevIndented = refState.prevX !== null && refState.prevX > refMinX + 2;
        const looksLikeAuthor = /^[\p{Lu}][\p{L}'’-]+,\s*(\p{Lu}\.|[\p{Lu}][\p{L}]+)/u.test(line.text);
        const isNew =
            !refState.items.length ||
            (atMinX && (prevIndented || (gap !== null && gap >= refMinGap * 1.2) || (gap === null && looksLikeAuthor)));

        if (isNew) refState.items.push(line.text);
        else refState.items[refState.items.length - 1] = joinLines(refState.items[refState.items.length - 1], line.text);
        refState.prevX = x;
        prev = line;
        continue;
    }

    // Başlık
    if (isHeadingLine(line)) {
        // Belgenin ilk ve en büyük başlığı makale başlığıdır; sayfada zaten h1 olarak var
        if (!titleSkipped && !blocks.length && !current && line.size >= bodySize * 1.8) {
            titleSkipped = true;
            prev = null;
            continue;
        }
        // Birden çok satıra bölünmüş başlığı birleştir
        if (prev && isHeadingLine(prev) && blocks.at(-1)?.type === "heading" && prev.page === line.page && prev.y - line.y < line.size * 1.6) {
            blocks.at(-1).text = `${blocks.at(-1).text} ${line.text}`;
            prev = line;
            continue;
        }
        flush();
        blocks.push({ type: "heading", level: line.size >= bodySize * 1.2 ? 2 : 3, text: line.text });
        prev = line;
        continue;
    }

    // Madde işaretli satırlar
    const bullet = line.text.match(BULLET_RE);
    const ordered = line.text.match(ORDERED_RE);
    if (bullet || ordered) {
        const text = line.text.replace(bullet ? BULLET_RE : ORDERED_RE, "");
        if (!current || current.type !== "list" || current.ordered !== Boolean(ordered)) {
            flush();
            current = { type: "list", ordered: Boolean(ordered), items: [] };
        }
        current.items.push(text);
        prev = line;
        continue;
    }
    if (current?.type === "list") {
        // Madde devam satırı: girintili ve boşluksuz ise son maddeye ekle
        const gap = prev && prev.page === line.page ? prev.y - line.y : Infinity;
        if (gap < lineGap * 1.3 && line.x > leftMargin + 4) {
            current.items[current.items.length - 1] = joinLines(current.items.at(-1), line.text);
            prev = line;
            continue;
        }
        flush();
    }

    // Paragraf: yeni paragraf mı, devam mı?
    let newParagraph = !current;
    if (current && prev) {
        const samePage = prev.page === line.page;
        const gap = samePage ? prev.y - line.y : null;
        const bigGap = gap !== null && gap > lineGap * 1.35;
        const indented = line.x > leftMargin + 8 && line.x < leftMargin + 80;
        const prevEndsSentence = /[.!?:]["”’)]?$/.test(prev.text);
        const prevShort = prev.endX < maxEndX - 40;
        newParagraph = bigGap || indented || (prevEndsSentence && prevShort);
    }

    if (newParagraph) {
        flush();
        current = { type: "paragraph", text: line.text };
    } else {
        current.text = joinLines(current.text, line.text);
    }
    prev = line;
}
flush();
if (refState?.items.length) blocks.push({ type: "references", items: refState.items });

// ---- Yaz ----
const output = { id: articleId, blocks };
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(output, null, 4)}\n`, "utf8");

const figures = blocks.filter((b) => b.type === "paragraph" && b.text.startsWith("[Figure"));
console.log(`✓ ${outPath} yazıldı: ${blocks.length} blok (${doc.numPages} sayfa).`);
if (figures.length) {
    console.log(`! ${figures.length} figür yer tutucusu var, elle gözden geçirin:`);
    figures.forEach((f) => console.log(`  - ${f.text}`));
}
