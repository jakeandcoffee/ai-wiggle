// Fixed deep-space backdrop: nebula glows plus three drifting, twinkling star layers.
// Pure CSS, so it costs almost nothing to render.
export function SpaceBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div
        className="absolute -left-[20%] -top-[25%] h-[75vh] w-[75vw] rounded-full opacity-50 blur-[120px]"
        style={{ background: "radial-gradient(closest-side, #5b3fd6, transparent)", animation: "nebula 26s ease-in-out infinite" }}
      />
      <div
        className="absolute -right-[15%] top-[10%] h-[70vh] w-[60vw] rounded-full opacity-35 blur-[130px]"
        style={{ background: "radial-gradient(closest-side, #1e7fb8, transparent)", animation: "nebula 32s ease-in-out infinite reverse" }}
      />
      <div
        className="absolute -bottom-[30%] left-[25%] h-[70vh] w-[60vw] rounded-full opacity-25 blur-[140px]"
        style={{ background: "radial-gradient(closest-side, #b83a8f, transparent)", animation: "nebula 38s ease-in-out infinite" }}
      />
      <div className="space-stars s1" />
      <div className="space-stars s2" />
      <div className="space-stars s3" />
      {/* vignette keeps text readable at the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(4_5_13/0.75))]" />
    </div>
  );
}
