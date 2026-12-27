import React, { Suspense, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Routes, Route, useParams } from "react-router-dom";
import "./index.css";

import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { findSimulator } from "./simulatorRegistry";

function Loading() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center text-sm text-haze">
      Loading simulator&hellip;
    </div>
  );
}

function SimulatorRoute() {
  const { address } = useParams();
  const sim = findSimulator(address);

  useEffect(() => {
    if (!sim) return;
    document.title = `${sim.title} | Al Mairaaj`;
    return () => {
      document.title = "Al Mairaaj Simulators";
    };
  }, [sim]);

  if (!sim) return <NotFound />;
  if (address !== sim.slug) return <Navigate to={`/${sim.slug}`} replace />;
  return <sim.Component />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:address" element={<SimulatorRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);
