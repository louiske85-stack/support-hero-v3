import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { FileText, ExternalLink, Download, Eye } from "lucide-react";

function getFileName(url) {
  try {
    const clean = decodeURIComponent(url.split('?')[0]);
    const parts = clean.split('/');
    return parts[parts.length - 1] || 'Dokument.pdf';
  } catch {
    return 'Dokument.pdf';
  }
}

export default function PdfPreview({ fileUrl, height = 64 }) {
  const name = getFileName(fileUrl || "");
  const [showPreview, setShowPreview] = useState(true);
  const viewUrl = `https://docs.google.com/viewer?embedded=true&url=${encodeURIComponent(fileUrl || "")}`;
  const isTiny = height <= 80;
  const [useDirect, setUseDirect] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (loaded) return;
    const t = setTimeout(() => setUseDirect(true), 1800);
    return () => clearTimeout(t);
  }, [loaded, fileUrl]);
  const directUrl = (fileUrl || "") + "#toolbar=0&navpanes=0&scrollbar=0&view=FitH";

  // No direct fetch of the PDF to avoid any browser download prompts; use Google Viewer in an iframe.

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center gap-2 text-slate-700">
        <FileText className="w-4 h-4" />
        <span className="text-sm font-medium truncate max-w-[260px]" title={name}>{name}</span>
      </div>

      <div className="relative rounded-xl border bg-slate-50 overflow-hidden group" onClick={(e)=>e.stopPropagation()} style={{ height }}>
        {showPreview ? (
          useDirect ? (
            <object data={directUrl} type="application/pdf" width="100%" height="100%">
              <iframe
                src={directUrl}
                width="100%"
                height="100%"
                className={`block w-full h-full ${isTiny ? "pointer-events-none" : ""}`}
              />
            </object>
          ) : (
            <iframe
              src={viewUrl}
              width="100%"
              height="100%"
              className={`block w-full h-full ${isTiny ? "pointer-events-none" : ""}`}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setUseDirect(true)}
            />
          )
        ) : (
          <div className="h-full w-full grid place-items-center text-slate-600">
            <div className="text-center">
              <div className="text-xs mb-2">PDF-Vorschau ist deaktiviert, um Auto-Downloads zu vermeiden.</div>
              <Button size="sm" onClick={(e) => { e.stopPropagation(); setShowPreview(true); }} className="gap-1">
                <Eye className="w-4 h-4" /> Vorschau anzeigen
              </Button>
            </div>
          </div>
        )}
        <div className="absolute bottom-2 left-2 text-[10px] px-1.5 py-0.5 rounded bg-black/70 text-white">PDF</div>
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <a href={viewUrl} target="_blank" rel="noopener noreferrer" onClick={(e)=>e.stopPropagation()} className="inline-flex">
            <Button size="icon" variant="outline" className="h-8 w-8 bg-white/90 hover:bg-white">
              <ExternalLink className="w-4 h-4" />
            </Button>
          </a>
          <a href={fileUrl} download onClick={(e)=>e.stopPropagation()} className="inline-flex">
            <Button size="icon" variant="outline" className="h-8 w-8 bg-white/90 hover:bg-white">
              <Download className="w-4 h-4" />
            </Button>
          </a>
        </div>
        <div className="sr-only">PDF Vorschau</div>
      </div>
    </div>
  );
}