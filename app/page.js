"use client";

import dynamic from "next/dynamic";

const PdfReader = dynamic(
  () => import("@/App"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center">
        Cargando lector PDF...
      </div>
    ),
  }
);

export default function App() {
  return <PdfReader />;
}