import { ExtractedContent } from "@/types";

export async function extractTextFromFile(
  buffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<ExtractedContent> {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf" || mimeType === "application/pdf") {
    return extractFromPDF(buffer);
  } else if (
    ext === "pptx" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.presentationml.presentation"
  ) {
    return extractFromPPTX(buffer);
  } else if (
    ext === "docx" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return extractFromDOCX(buffer);
  } else if (ext === "txt" || mimeType === "text/plain") {
    const text = buffer.toString("utf-8");
    return {
      text,
      title: fileName.replace(/\.[^/.]+$/, ""),
      sections: text.split("\n\n").filter((s) => s.trim().length > 20),
    };
  }

  throw new Error(`Unsupported file type: ${ext}`);
}

async function extractFromPDF(buffer: Buffer): Promise<ExtractedContent> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require("pdf-parse");
  const data = await pdfParse(buffer);
  const text: string = data.text;
  const lines = text.split("\n").filter((l: string) => l.trim());
  const title = lines[0] || "Document";
  const sections = text.split(/\n\n+/).filter((s: string) => s.trim().length > 30);
  return { text, title, sections };
}

async function extractFromPPTX(buffer: Buffer): Promise<ExtractedContent> {
  // Use JSZip to parse PPTX (which is a ZIP file)
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);

  const slideFiles = Object.keys(zip.files)
    .filter((name) => name.match(/ppt\/slides\/slide\d+\.xml/))
    .sort();

  const sections: string[] = [];
  let fullText = "";

  for (const slideFile of slideFiles) {
    const xmlContent = await zip.files[slideFile].async("string");
    // Extract text from XML tags
    const textMatches = xmlContent.match(/<a:t[^>]*>([^<]+)<\/a:t>/g) || [];
    const slideText = textMatches
      .map((match) => match.replace(/<[^>]+>/g, "").trim())
      .filter((t) => t.length > 1)
      .join(" ");

    if (slideText.trim()) {
      sections.push(slideText);
      fullText += slideText + "\n\n";
    }
  }

  const titleMatch = fullText.match(/^(.+?)[\n.]/);
  const title = titleMatch ? titleMatch[1].trim() : "Presentation";

  return { text: fullText, title, sections };
}

async function extractFromDOCX(buffer: Buffer): Promise<ExtractedContent> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  const text = result.value;
  const lines = text.split("\n").filter((l) => l.trim());
  const title = lines[0] || "Document";
  const sections = text.split(/\n\n+/).filter((s) => s.trim().length > 30);
  return { text, title, sections };
}
