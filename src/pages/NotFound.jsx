import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">There's no simulator at this address</h1>
      <Link to="/" className="btn-primary">See all simulators</Link>
    </div>
  );
}
