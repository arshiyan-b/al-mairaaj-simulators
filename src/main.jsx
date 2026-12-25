import React, { Suspense, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, useParams } from "react-router-dom";
import "./index.css";

import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import SIMULATORS from "./simulatorRegistry";

function Loading() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center text-sm text-haze">
      Loading simulator&hellip;
    </div>
  );
}

function SimulatorRoute() {
  const { uuid } = useParams();
  const sim = SIMULATORS[uuid];

  useEffect(() => {
    if (!sim) return;
    document.title = `${sim.title} | Al Mairaaj`;
    return () => {
      document.title = "Al Mairaaj Simulators";
    };
  }, [sim]);

  return sim ? <sim.Component /> : <NotFound />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/:uuid" element={<SimulatorRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);
