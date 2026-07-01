import { ImageResponse } from "next/og";

export const alt = "Kurtar — Great food at last-minute prices";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(135deg, #FF7A47 0%, #F23E00 55%, #B82E00 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              width: 68,
              height: 68,
              borderRadius: 20,
              background: "rgba(255,255,255,0.22)",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 38,
              fontWeight: 800,
            }}
          >
            K
          </div>
          <div style={{ display: "flex", fontSize: 42, fontWeight: 700 }}>Kurtar</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 800, lineHeight: 1.05, maxWidth: 980 }}>
            Great food, last-minute prices.
          </div>
          <div style={{ display: "flex", fontSize: 36, opacity: 0.92 }}>
            Last-minute meals near you, up to 70% off.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, opacity: 0.85 }}>
          <div style={{ display: "flex" }}>kurtar.app</div>
          <div style={{ display: "flex" }}>Eat well for less</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
