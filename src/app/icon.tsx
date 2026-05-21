import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #c9a55c, #96782a)",
          borderRadius: "7px",
        }}
      >
        <div
          style={{
            fontSize: "20px",
            fontWeight: 700,
            color: "#030305",
            fontFamily: "serif",
            lineHeight: 1,
            marginTop: "-1px",
          }}
        >
          G
        </div>
      </div>
    ),
    { ...size }
  );
}
