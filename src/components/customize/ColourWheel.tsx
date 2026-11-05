"use client";

import { useState, type PointerEvent } from "react";

function hsv(hex: string) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
    const hue = delta === 0 ? 0 : max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
    return { h: (hue * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max };
}
function rgb(h: number, s: number, v: number) {
    const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
    const channels = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return `#${channels.map(value => Math.round((value + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

export default function ColourWheel({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
    const [open, setOpen] = useState(false);
    const [remembered, setRemembered] = useState({ h: 0, s: 0 });
    const current = hsv(value);
    const h = current.v === 0 ? remembered.h : current.h;
    const s = current.v === 0 ? remembered.s : current.s;
    function select(event: PointerEvent<HTMLDivElement>) {
        const box = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) / (box.width / 2);
        const y = (event.clientY - box.top - box.height / 2) / (box.height / 2);
        const hue = (Math.atan2(y, x) * 180 / Math.PI + 90 + 360) % 360;
        const saturation = Math.min(1, Math.hypot(x, y));
        setRemembered({ h: hue, s: saturation });
        onChange(rgb(hue, saturation, current.v || 1));
    }
    return <div>
        <button type="button" aria-expanded={open} aria-label={`Choose ${label.toLowerCase()} colour`} className="flex w-full items-center justify-between gap-3 text-sm" onClick={() => setOpen(!open)}>
            <span>{label}</span><span className="flex items-center gap-2"><span className="text-xs text-muted-foreground">Colour wheel</span><span className="h-11 w-14 rounded-lg border" style={{ background: value }} /></span>
        </button>
        {open && <div className="rounded-lg bg-zinc-50 p-3 mt-2 space-y-3">
            <div role="group" aria-label={`${label} colour wheel`} className="relative mx-auto h-48 w-48 rounded-full border" style={{ background: "radial-gradient(circle closest-side, white 0%, transparent 100%), conic-gradient(red, yellow, lime, cyan, blue, magenta, red)", touchAction: "none" }}
                onPointerDown={event => { if (event.pointerType === "mouse" && event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); select(event); }}
                onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) select(event); }}
                onPointerUp={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
                onPointerCancel={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}>
                <span className="pointer-events-none absolute h-4 w-4 rounded-full border-2 border-white ring-1 ring-black" style={{ left: `calc(${50 + Math.sin(h * Math.PI / 180) * s * 50}% - 8px)`, top: `calc(${50 - Math.cos(h * Math.PI / 180) * s * 50}% - 8px)`, background: value }} />
            </div>
            <label className="block text-xs">Brightness<input aria-label={`${label} brightness`} type="range" min="0" max="100" value={Math.round(current.v * 100)} className="block w-full accent-blue-600" onChange={event => { setRemembered({ h, s }); onChange(rgb(h, s, Number(event.target.value) / 100)); }} /></label>
            <label className="block text-xs">Hue<input aria-label={`${label} hue`} type="range" min="0" max="359" value={Math.round(h)} className="block w-full accent-blue-600" onChange={event => { const hue = Number(event.target.value); setRemembered({ h: hue, s: s || 1 }); onChange(rgb(hue, s || 1, current.v || 1)); }} /></label>
        </div>}
    </div>;
}
