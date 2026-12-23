import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #F5EFE2 0%, #FBF6EE 52%, #F3E4E6 100%)",
          color: "#2B241E",
          padding: "64px",
          border: "16px solid #2E1C28",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#7B6D5F",
            fontFamily: "sans-serif",
          }}
        >
          FOR HELENA · HAPPY NEW YEAR 2027
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: 84,
            fontStyle: "italic",
            color: "#2B241E",
            textAlign: "center",
            lineHeight: 1.08,
          }}
        >
          Flowers, Letters &amp; Songs for You
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 28,
            color: "#5E5146",
            textAlign: "center",
            maxWidth: 820,
          }}
        >
          A digital keepsake filled with watercolor blooms, interactive 3D
          Pingu, our Spotify playlist, and a 2027 memory book.
        </div>
        <div
          style={{
            marginTop: 42,
            padding: "14px 32px",
            borderRadius: 999,
            background: "#24422C",
            color: "#FBF6EE",
            fontSize: 20,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            fontFamily: "sans-serif",
          }}
        >
          TAP TO OPEN
        </div>
      </div>
    ),
    { ...size }
  );
}
