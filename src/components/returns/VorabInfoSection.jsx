import React, { useState } from 'react';
import { ClipboardList, Camera, FileText, Clock, X, Download } from 'lucide-react';

function PhotoModal({ url, fileName, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl max-w-3xl max-h-[90vh] w-[90%] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 className="font-semibold text-gray-900">Kundenfoto</h3>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-auto flex-1">
          <img src={url} alt="Kundenfoto" className="w-full h-auto rounded-lg" />
        </div>
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <a
            href={url}
            download={fileName || 'foto'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
          >
            <Download className="w-4 h-4" />
            Herunterladen
          </a>
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 rounded-lg">
            Schließen
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VorabInfoSection({ returnData, flowConfig }) {
  const [photoModal, setPhotoModal] = useState(null);

  const cfg = flowConfig || {};
  const info = returnData?.preCheckInfo;

  // Don't render if nothing was configured to be asked
  const hasAnyConfig = cfg.requireReason || cfg.requirePhoto || cfg.requireDescription;
  if (!hasAnyConfig) return null;

  // Check if we have any actual data
  const hasAnyData = info?.reason || info?.photoUrl || info?.description;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100">
        <ClipboardList className="w-5 h-5 text-gray-400" />
        <h2 className="text-lg font-semibold text-gray-900">Vorab-Informationen</h2>
      </div>

      {!hasAnyData ? (
        /* Waiting state */
        <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <Clock className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-800">Warte auf Kundenantwort…</p>
            {info?.emailSentAt && (
              <p className="text-xs text-amber-600 mt-0.5">E-Mail verschickt am {info.emailSentAt}</p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Rückgabegrund */}
          {cfg.requireReason && info?.reason && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rückgabegrund</span>
              <p className="text-sm text-gray-900">{info.reason}</p>
            </div>
          )}

          {/* Foto/Video */}
          {cfg.requirePhoto && info?.photoUrl && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Foto / Video</span>
              {Array.isArray(info.photoUrl) ? (
                <div className="flex flex-wrap gap-2">
                  {info.photoUrl.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setPhotoModal({ url, fileName: `foto-${i + 1}` })}
                      className="inline-flex items-center gap-2 px-3 py-2 bg-violet-50 text-violet-700 rounded-lg text-sm font-medium hover:bg-violet-100 transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      Foto {i + 1}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  onClick={() => setPhotoModal({ url: info.photoUrl, fileName: info.photoFileName })}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-violet-50 text-violet-700 rounded-lg text-sm font-medium hover:bg-violet-100 transition-colors self-start"
                >
                  <Camera className="w-4 h-4" />
                  {info.photoFileName || 'Foto anzeigen'}
                </button>
              )}
            </div>
          )}

          {/* Beschreibung */}
          {cfg.requireDescription && info?.description && (
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Beschreibung</span>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 italic leading-relaxed">"{info.description}"</p>
              </div>
            </div>
          )}

          {/* Pending items */}
          {cfg.requireReason && !info?.reason && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Rückgabegrund</span>
              <span className="text-sm text-amber-600">⚠️ Ausstehend</span>
            </div>
          )}
          {cfg.requirePhoto && !info?.photoUrl && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Foto / Video</span>
              <span className="text-sm text-amber-600">⚠️ Ausstehend</span>
            </div>
          )}
          {cfg.requireDescription && !info?.description && (
            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Beschreibung</span>
              <span className="text-sm text-amber-600">⚠️ Ausstehend</span>
            </div>
          )}
        </div>
      )}

      {photoModal && (
        <PhotoModal url={photoModal.url} fileName={photoModal.fileName} onClose={() => setPhotoModal(null)} />
      )}
    </div>
  );
}