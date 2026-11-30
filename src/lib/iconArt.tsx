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
        background: "linear-gradient(135deg, #17171d 0%, #0c0c10 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: pad * 0.5,
          border: frame ? `${frame}px solid #6366f1` : undefined,
          borderRadius: Math.round(size * 0.08),
        }}
      />
      <div
        style={{
          display: "flex",
          fontSize: size * 0.5,
          fontWeight: 900,
          color: "#818cf8",
          fontFamily: "sans-serif",
        }}
      >
        V
      </div>
    </div>
  );
}
