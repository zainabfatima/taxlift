"use client";

import { useEffect, useRef } from "react";

type Pin = {
  lat: number;
  lng: number;
  label: string;
  subject?: boolean;
};

type GoogleMapsNamespace = {
  maps: {
    Map: new (el: HTMLElement, opts: object) => {
      fitBounds: (bounds: object, padding?: number) => void;
    };
    Marker: new (opts: object) => unknown;
    LatLngBounds: new () => { extend: (pos: { lat: number; lng: number }) => void };
  };
};

declare global {
  interface Window {
    google?: GoogleMapsNamespace;
  }
}

let mapsLoader: Promise<void> | null = null;

function loadMaps(key: string) {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps) return Promise.resolve();
  if (!mapsLoader) {
    mapsLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly`;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        mapsLoader = null;
        reject(new Error("Google Maps failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return mapsLoader;
}

function usable(pin: Pin) {
  return Number.isFinite(pin.lat) && Number.isFinite(pin.lng) && !(pin.lat === 0 && pin.lng === 0);
}

export function PropertyMap({ pins }: { pins: Pin[] }) {
  const node = useRef<HTMLDivElement>(null);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const plotted = pins.filter(usable);
  const signature = plotted.map((pin) => `${pin.lat},${pin.lng},${pin.subject ? 1 : 0}`).join("|");

  useEffect(() => {
    if (!key || !node.current || plotted.length === 0) return;
    let cancelled = false;
    const host = node.current;

    void loadMaps(key)
      .then(() => {
        const maps = window.google?.maps;
        if (cancelled || !maps || !host) return;
        const first = plotted[0];
        const map = new maps.Map(host, {
          center: { lat: first.lat, lng: first.lng },
          zoom: 15,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        const bounds = new maps.LatLngBounds();
        for (const pin of plotted) {
          const position = { lat: pin.lat, lng: pin.lng };
          new maps.Marker({
            map,
            position,
            title: pin.label,
            icon: pin.subject
              ? "https://maps.google.com/mapfiles/ms/icons/red-dot.png"
              : "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          });
          bounds.extend(position);
        }
        if (plotted.length > 1) map.fitBounds(bounds, 48);
      })
      .catch(() => {
        // The map area stays empty if the Maps JavaScript API is blocked.
      });

    return () => {
      cancelled = true;
    };
    // plotted is derived from the signature so the map reloads when pins change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, signature]);

  if (!key || plotted.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-white">
      <div className="px-5 py-4">
        <h2 className="font-heading text-lg font-semibold text-primary">Property map</h2>
        <p className="mt-1 text-sm text-muted">Red is this home. Blue pins are the comparable properties.</p>
      </div>
      <div ref={node} className="h-72 w-full" />
    </section>
  );
}
