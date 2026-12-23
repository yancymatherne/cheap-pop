import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { createElement } from "react";
import {
  PREVIEW_PAGES,
  previewFile,
  PREVIEW_SIZE,
  PREVIEWS,
  previewColor,
  type PreviewPage,
} from "@/lib/page-preview";
import { PAGES } from "@/lib/pages";

// Drawn once, at build time, for the static site: preview/card.png and the like, real PNG files
// (an opengraph-image.tsx is written without .png, and without the base path in its address).
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return PREVIEW_PAGES.map((page) => ({ image: previewFile(page) }));
}

export async function GET(_request: Request, { params }: RouteContext<"/preview/[image]">) {
  const { image } = await params;
  const page = PREVIEW_PAGES.find((key) => previewFile(key) === image);
  return page ? pagePreview(page) : new Response(null, { status: 404 });
}

/** A font file from its package, read at build time. */
const font = (file: string) => readFile(join(process.cwd(), "node_modules/@fontsource", file));

/**
 * A page's preview, in the site's look: its name large over its line, and its icon in a card.
 */
async function pagePreview(page: PreviewPage): Promise<ImageResponse> {
  const { title } = PAGES[page];
  const { line, Icon } = PREVIEWS[page];
  const color = previewColor(page);
  const [heading, body] = await Promise.all([
    font("space-grotesk/files/space-grotesk-latin-700-normal.woff"),
    font("inter/files/inter-latin-500-normal.woff"),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 64,
        padding: "0 96px",
        background: "#f6f5f1",
        color: "#16181d",
        fontFamily: "Inter",
      }}
    >
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ fontFamily: "Space Grotesk", fontSize: 36, color: "#5e6168" }}>Cheap Pop</div>
        <div
          style={{
            fontFamily: "Space Grotesk",
            fontSize: 92,
            lineHeight: 1,
            letterSpacing: -3,
            marginTop: 12,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.3, color: "#5e6168", marginTop: 28 }}>{line}</div>
      </div>
      <div
        style={{
          width: 320,
          height: 320,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          border: "2px solid #e4e2dc",
          borderRadius: 32,
        }}
      >
        <svg
          width={180}
          height={180}
          viewBox="0 0 24 24"
          fill="none"
          stroke={color}
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {Icon.map(([tag, attributes]) => createElement(tag, attributes))}
        </svg>
      </div>
    </div>,
    {
      ...PREVIEW_SIZE,
      fonts: [
        { name: "Space Grotesk", data: heading, weight: 700, style: "normal" },
        { name: "Inter", data: body, weight: 500, style: "normal" },
      ],
    },
  );
}
