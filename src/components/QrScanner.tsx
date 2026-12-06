"use client";

import { useEffect, useRef, useState } from "react";

export default function QrScanner({ onScan }: { onScan: (text: string) => void }) {
  const containerId = "qr-reader";
  const scannerRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, []);

  async function start() {
    setError(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(containerId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          onScan(decodedText);
        },
        () => {
          // per-frame decode failures are expected while aiming the camera
        }
      );
      setActive(true);
    } catch {
      setError("Could not access the camera. Check permissions, or use manual lookup below.");
    }
  }

  async function stop() {
    await scannerRef.current?.stop().catch(() => {});
    setActive(false);
  }

  return (
    <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-slate-800">
      <div id={containerId} className="mx-auto max-w-sm overflow-hidden rounded-lg" />
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      <div className="mt-3 flex justify-center gap-2">
        {!active ? (
          <button
            onClick={start}
            className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500"
          >
            Start Camera
          </button>
        ) : (
          <button
            onClick={stop}
            className="rounded-lg bg-slate-700 px-4 py-2 text-sm text-white hover:bg-slate-600"
          >
            Stop Camera
          </button>
        )}
      </div>
    </div>
  );
}
