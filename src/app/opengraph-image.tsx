import { ImageResponse } from "next/og";

export const alt = "Chandrashekhar Chaudhari, generative AI engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 64,
          background: "radial-gradient(circle at 74% 32%, #ffd9ab 0%, #ffb56b 9%, #6b4a35 20%, #1b2c37 42%, #0b1a24 70%)",
          color: "#edf3f4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 88, letterSpacing: -3, lineHeight: 1, display: "flex" }}>Chandrashekhar Chaudhari</div>
        <div style={{ fontSize: 34, marginTop: 24, maxWidth: 960, lineHeight: 1.35, display: "flex" }}>
          Generative AI engineer. LLM agents, RAG systems and document intelligence that hold up in production.
        </div>
      </div>
    ),
    size,
  );
}
