import React from "react";

export default function PortalPreviewMock({ settings }) {
  const logo = settings?.logo_url;
  const title = settings?.subdomain || "mein-shop";
  const imprint = settings?.footer_links?.imprint;
  const privacy = settings?.footer_links?.privacy;
  const cancellation = settings?.footer_links?.cancellation;
  const bg = settings?.background_image_url;

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-6" style={bg?{ backgroundImage:`url(${bg})`, backgroundSize:'cover' }:undefined}>
      <div className="flex items-center justify-center">
        <div className="w-full max-w-md mx-auto">
          <div className="bg-white/90 border border-slate-200 rounded-2xl p-6">
            {logo ? <img src={logo} alt="logo" className="h-10 mx-auto mb-2"/> : <div className="w-12 h-12 rounded-md bg-slate-100 mx-auto mb-2" />}
            <div className="text-sm font-semibold text-slate-900 text-center">{title}</div>
            <h2 className="text-lg font-semibold text-slate-900 text-center mt-1">Retoure anmelden</h2>
            <p className="text-sm text-slate-500 text-center mb-5">Bitte geben Sie Ihre Daten ein</p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">E-Mail-Adresse</label>
                <div className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">kunde@mail.de</div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Bestellnummer</label>
                <div className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">#123456</div>
              </div>
              <div>
                <div className="rounded-lg border-2 border-dashed border-slate-200 h-16 flex items-center justify-center text-xs text-slate-500">Captcha (Platzhalter)</div>
              </div>
              <div className="w-full rounded-lg text-white text-center py-2.5 text-sm" style={{ backgroundColor: settings?.primary_color || '#3B82F6' }}>Starten</div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400">
              {imprint ? <a href={imprint} target="_blank">Impressum</a> : <span>Impressum</span>}
              {privacy ? <a href={privacy} target="_blank">Datenschutz</a> : <span>Datenschutz</span>}
              {cancellation ? <a href={cancellation} target="_blank">Widerruf</a> : <span>Widerruf</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}