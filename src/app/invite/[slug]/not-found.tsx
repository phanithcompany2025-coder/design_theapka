import React from "react";

export default function InviteNotFound() {
  return (
    <main className="min-h-screen bg-[#141a0d] text-[#faf6ec] flex items-center justify-center px-4 py-12">
      <div className="printed-frame max-w-md w-full rounded-3xl border border-[#cfa552]/55 bg-[#1b2311] p-8 sm:p-10 text-center shadow-2xl space-y-4">
        <div className="flex justify-center" aria-hidden="true">
          <svg viewBox="0 0 120 68" fill="none" className="w-14 h-9">
            <path
              d="M60 6C54 21 50 33 60 50C70 33 66 21 60 6Z"
              stroke="#cfa552"
              strokeWidth="1.5"
              fill="#f3dfa6"
              fillOpacity="0.14"
            />
            <path
              d="M60 50C45 45 35 32 33 17C46 23 54 34 60 50Z"
              stroke="#cfa552"
              strokeWidth="1.3"
            />
            <path
              d="M60 50C75 45 85 32 87 17C74 23 66 34 60 50Z"
              stroke="#cfa552"
              strokeWidth="1.3"
            />
            <path d="M28 58C44 54.5 76 54.5 92 58" stroke="#cfa552" strokeWidth="1.1" />
          </svg>
        </div>

        <p className="text-xs tracking-[0.22em] uppercase text-[#cfa552] font-semibold">
          404 · Invitation Not Found
        </p>

        <h1 className="khmer-display text-xl sm:text-2xl gold-foil">
          រកមិនឃើញធៀបការនេះទេ
        </h1>

        <p className="khmer-body text-xs sm:text-sm text-[#c7be98]">
          តំណភ្ជាប់ធៀបការដែលលោកអ្នកបានបើកមិនត្រឹមត្រូវ ឬត្រូវបានដកចេញ។ សូមពិនិត្យតំណភ្ជាប់ឡើងវិញ ឬទាក់ទងម្ចាស់កម្មវិធី។
        </p>

        <p className="text-xs text-[#98a074] leading-relaxed">
          This wedding invitation link is invalid or no longer available. Please check the URL or contact the host for the correct link.
        </p>
      </div>
    </main>
  );
}
