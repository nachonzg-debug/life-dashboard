export function iconArt(size: number, maskable: boolean) {
  const pad = maskable ? Math.round(size * 0.2) : Math.round(size * 0.08);
  const frame = maskable ? 0 : Math.max(2, Math.round(size * 0.02));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0a0a0d 0%, #2a0a10 55%, #0a0a0d 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: pad * 0.5,
          border: frame ? `${frame}px solid #d4af37` : undefined,
          borderRadius: Math.round(size * 0.08),
        }}
      />
      <div
        style={{
          display: "flex",
          fontSize: size * 0.5,
          fontWeight: 900,
          color: "#f3d675",
          fontFamily: "sans-serif",
        }}
      >
        V
      </div>
      <div
        style={{
          position: "absolute",
          bottom: pad,
          left: pad * 1.4,
          right: pad * 1.4,
          height: Math.max(2, Math.round(size * 0.02)),
          background: "linear-gradient(90deg, #2de3e0, #ff2bd6)",
          borderRadius: 999,
        }}
      />
    </div>
  );
}
