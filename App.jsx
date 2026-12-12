"use client";

import { useState, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

export default function PdfReader() {
  const [file, setFile] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [width, setWidth] = useState(0);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      const newWidth = entries[0].contentRect.width;
      setWidth(newWidth);
    });

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [file]);

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      alert("Seleccioná un PDF válido.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setNumPages(0);
  }

  function handleClose() {
    setFile(null);
    setNumPages(0);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-100 p-2 sm:p-6">
      <div className="mx-auto w-full max-w-4xl space-y-3">

        {!file ? (
          <div className="flex min-h-[70vh] flex-col items-center justify-center rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 text-5xl">📄</div>

            <h1 className="mb-2 text-xl font-semibold">
              Lector de PDF
            </h1>

            <p className="mb-6 text-center text-sm text-gray-500">
              Seleccioná un documento para visualizarlo.
            </p>

            <button
              onClick={() => inputRef.current?.click()}
              className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white active:scale-95"
            >
              Seleccionar PDF
            </button>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        ) : (
          <>
            <div className="flex w-full items-center justify-between rounded-xl bg-white p-3 shadow-sm">
              <div className="min-w-0 flex-1">
                <h1 className="truncate text-sm font-semibold">
                  {file.name}
                </h1>

                <p className="text-xs text-gray-500">
                  {numPages > 0
                    ? `${numPages} páginas`
                    : "Cargando documento..."}
                </p>
              </div>

              <button
                onClick={handleClose}
                className="ml-3 shrink-0 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium"
              >
                Cerrar
              </button>
            </div>

            <div
              ref={containerRef}
              className="w-full overflow-hidden rounded-xl bg-gray-300 p-1 sm:p-3"
            >
              {width > 0 && (
                <Document
                  file={file}
                  onLoadSuccess={({ numPages }) => {
                    setNumPages(numPages);
                  }}
                  onLoadError={(error) => {
                    console.error(error);
                    alert("No se pudo abrir el PDF.");
                    handleClose();
                  }}
                  loading={
                    <p className="p-8 text-center text-gray-600">
                      Cargando PDF...
                    </p>
                  }
                >
                  {Array.from({ length: numPages }, (_, index) => (
                    <div
                      key={index}
                      className="mb-2 flex w-full justify-center overflow-hidden"
                    >
                      <Page
                        pageNumber={index + 1}
                        width={Math.floor(width - 8)}
                        renderTextLayer={true}
                        renderAnnotationLayer={false}
                        className="max-w-full"
                        loading={
                          <div className="h-96 w-full animate-pulse bg-white" />
                        }
                      />
                    </div>
                  ))}
                </Document>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}