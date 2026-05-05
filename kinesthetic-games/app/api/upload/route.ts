import { NextRequest, NextResponse } from "next/server";
import { extractTextFromFile } from "@/lib/extract";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_FILE_SIZE_MB = 20;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const SUPPORTED_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // File size guard
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: `File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.` },
        { status: 413 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "The uploaded file is empty." }, { status: 400 });
    }

    // Extension check
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!SUPPORTED_TYPES[ext]) {
      return NextResponse.json(
        { error: `Unsupported file type ".${ext}". Please upload a PDF, PPTX, DOCX, or TXT file.` },
        { status: 415 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const content = await extractTextFromFile(buffer, file.type, file.name);

    if (!content.text || content.text.trim().length < 20) {
      return NextResponse.json(
        { error: "Could not extract text from this file. It may be image-only or password-protected." },
        { status: 422 }
      );
    }

    return NextResponse.json({ success: true, content });
  } catch (error) {
    console.error("Upload error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { error: `Failed to process file: ${msg}` },
      { status: 500 }
    );
  }
}
