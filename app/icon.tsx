import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#0a0a0a",
          borderRadius: 6,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1.5px solid #d4a853",
        }}
      >
        <span
          style={{
            color: "#d4a853",
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: "-0.5px",
            fontFamily: "serif",
          }}
        >
          AA
        </span>
      </div>
    ),
    { ...size }
  );
}
