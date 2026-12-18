import type { Metadata } from "next";

export const metadata: Metadata = { title: "Video" };

export default function VideoPage() {
  return (
    <div className="page-pad" style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}>
      <h1 style={{ fontSize: "2rem", fontWeight: 600, marginBottom: "1rem" }}>Video</h1>
      <p style={{ color: "var(--muted)", maxWidth: "36rem" }}>
        Video page placeholder — drop studio / process films here later.
      </p>
      <div style={{ marginTop: "1.5rem", maxWidth: "56rem" }}>
        <video
          controls
          playsInline
          poster="/art/hero-still.jpg"
          style={{ width: "100%", background: "#111" }}
        >
          <source src="/art/hero-loop.mp4" type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
