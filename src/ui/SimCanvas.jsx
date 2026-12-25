import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { getQuality } from "../lib/quality";

class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div className="max-w-sm">
          <p className="text-lg font-semibold">The 3D view can't start in this browser</p>
          <p className="mt-2 text-sm text-haze">
            Turn on hardware acceleration in your browser settings, or open this page in an up-to-date
            version of Chrome, Edge, Firefox or Safari.
          </p>
        </div>
      </div>
    );
  }
}

// Every 3D simulator renders through this, so they all share the same
// resolution scaling and the same message when WebGL is unavailable.
export default function SimCanvas({ children, frameloop = "always", ...props }) {
  const { maxDpr, shadows } = getQuality();
  const top = Math.min(window.devicePixelRatio || 1, maxDpr);
  const [dpr, setDpr] = useState(top);

  return (
    <SceneBoundary>
      <Canvas
        dpr={dpr}
        shadows={shadows}
        frameloop={frameloop}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        {...props}
      >
        {frameloop === "always" && (
          <PerformanceMonitor
            flipflops={3}
            onChange={({ factor }) => setDpr(Math.round((0.75 + (top - 0.75) * factor) * 4) / 4)}
            factor={1}
            onFallback={() => setDpr(Math.min(1, top))}
          />
        )}
        {children}
      </Canvas>
    </SceneBoundary>
  );
}
