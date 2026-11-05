"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { readArtwork, downloadMockup, sampleArtwork, type UploadedArtwork } from "@/lib/custom-preview";
import { SHOE_PATHS, shoeBounds } from "@/lib/shoe-regions";
import ColourWheel from "./ColourWheel";

type Foot = "Left" | "Right";
type Panel = "Upper" | "Swoosh";
type Design = UploadedArtwork & { x: number; y: number; width: number; rotation: number };
type Colours = { Swoosh: string; Sole: string; Laces: string };
const defaultColours: Colours = { Swoosh: "#ffffff", Sole: "#ffffff", Laces: "#ffffff" };
const colourRegions = ["Swoosh", "Sole", "Laces"] as const;
const panels: Panel[] = ["Upper", "Swoosh"];
const feet: Foot[] = ["Left", "Right"];

function bounds(foot: Foot, panel: Panel) {
    return shoeBounds(foot, panel);
}
function fit(art: Design, foot: Foot, panel: Panel): Design {
    const box = bounds(foot, panel);
    const width = Math.min(Math.max(art.width, 8), 600);
    return { ...art, width, x: Math.max(box.x, Math.min(box.x + box.width, art.x)), y: Math.max(box.y, Math.min(box.y + box.height, art.y)) };
}
function placeArtwork(uploaded: UploadedArtwork, foot: Foot, panel: Panel): Design {
    const box = bounds(foot, panel);
    const position = panel === "Swoosh"
        ? (foot === "Left" ? { x: 355, y: 229 } : { x: 266, y: 218 })
        : { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    return fit({ ...uploaded, ...position, width: panel === "Swoosh" ? 100 : 140, rotation: 0 }, foot, panel);
}

export default function ShoeStudio() {
    const [foot, setFoot] = useState<Foot>("Left");
    const [panel, setPanel] = useState<Panel>("Upper");
    const [colours, setColours] = useState<Record<Foot, Colours>>({ Left: { ...defaultColours }, Right: { ...defaultColours } });
    const [designs, setDesigns] = useState<Record<string, Design | undefined>>({});
    const [guides, setGuides] = useState(false);
    const [size, setSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [supply, setSupply] = useState("New white Nike Air Force 1 pair");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [orderError, setOrderError] = useState("");
    const svg = useRef<SVGSVGElement>(null);
    const originals = useRef<Record<string, Design>>({});
    const drag = useRef<{ pointer: number; x: number; y: number; art: Design; key: string; foot: Foot; panel: Panel; mode: "move" | "rotate"; angle: number } | null>(null);
    const id = useId().replace(/:/g, "");
    const key = `${foot}-${panel}`;
    const art = designs[key];
    const photo = { href: foot === "Right" ? "/images/mockups/shoe-right.png" : "/images/mockups/shoe-side.png", width: 600, height: 400 };

    function pointerPosition(event: PointerEvent<SVGElement>) {
        const node = svg.current;
        const matrix = node?.getScreenCTM();
        if (!node || !matrix) return null;
        const point = node.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        return point.matrixTransform(matrix.inverse());
    }
    function startDrag(event: PointerEvent<SVGElement>, mode: "move" | "rotate" = "move") {
        if (!art || drag.current || (event.pointerType === "mouse" && event.button !== 0)) return;
        const point = pointerPosition(event);
        if (!point || !svg.current) return;
        event.preventDefault();
        svg.current.setPointerCapture(event.pointerId);
        drag.current = { pointer: event.pointerId, x: point.x, y: point.y, art: { ...art }, key, foot, panel, mode, angle: Math.atan2(point.y - art.y, point.x - art.x) * 180 / Math.PI };
    }
    function moveDrag(event: PointerEvent<SVGSVGElement>) {
        const active = drag.current;
        if (!active || active.pointer !== event.pointerId) return;
        const point = pointerPosition(event);
        if (!point) return;
        event.preventDefault();
        const next = active.mode === "rotate"
            ? { ...active.art, rotation: ((active.art.rotation + Math.atan2(point.y - active.art.y, point.x - active.art.x) * 180 / Math.PI - active.angle + 540) % 360) - 180 }
            : fit({ ...active.art, x: active.art.x + point.x - active.x, y: active.art.y + point.y - active.y }, active.foot, active.panel);
        setDesigns(old => ({ ...old, [active.key]: next }));
    }
    function endDrag(event: PointerEvent<SVGSVGElement>) {
        if (drag.current?.pointer !== event.pointerId) return;
        drag.current = null;
        if (svg.current?.hasPointerCapture(event.pointerId)) svg.current.releasePointerCapture(event.pointerId);
    }

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        const target = key;
        const targetFoot = foot;
        const targetPanel = panel;
        setError("");
        setBusy(true);
        try {
            const uploaded = await readArtwork(file);
            const initial = placeArtwork(uploaded, targetFoot, targetPanel);
            originals.current[target] = initial;
            setDesigns(old => ({ ...old, [target]: initial }));
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "This file could not be opened.");
        } finally {
            setBusy(false);
        }
    }
    function change(field: "x" | "y" | "width" | "rotation", value: number) {
        setDesigns(old => old[key] ? { ...old, [key]: fit({ ...old[key]!, [field]: value }, foot, panel) } : old);
    }
    async function download() {
        if (!svg.current) return;
        setBusy(true);
        setError("");
        try {
            await downloadMockup(svg.current, `CustomizeLK-${foot}-shoe-preview.png`, 1800, 1200);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Preview download failed. Please try again.");
        } finally {
            setBusy(false);
        }
    }
    function order(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setOrderError("");
        const entries = Object.entries(designs).filter((entry): entry is [string, Design] => Boolean(entry[1]));
        if (!entries.length && feet.every(value => colourRegions.every(region => colours[value][region] === defaultColours[region]))) { setOrderError("Add artwork or choose a custom colour before requesting an order."); return; }
        const fields = new FormData(event.currentTarget);
        const message = [
            "Hi CustomizeLK! I'd like to request custom shoes.",
            `Base: ${supply}`, `Requested size: ${size}`, `Pairs: ${quantity}`,
            ...feet.map(value => `${value} colours: Nike logo ${colours[value].Swoosh}, sole ${colours[value].Sole}, laces ${colours[value].Laces}`),
            ...entries.map(([placement, image]) => `${placement}: ${image.name}; centre ${Math.round(image.x / 6)}% across, ${Math.round(image.y / 4)}% down; width ${Math.round(image.width / 6)}% of preview; rotation ${image.rotation.toFixed(1)} degrees`),
            `Name: ${fields.get("name")}`, `Delivery address: ${fields.get("address")}`, `Notes: ${fields.get("notes") || "None"}`,
            "I'll attach the original artwork and both shoe previews. Please confirm the base shoe, sizing, final price, print or paint method, payment and delivery before confirming my order.",
        ].join("\n");
        window.open(`https://wa.me/94784770089?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    }

    return <div className="custom-studio space-y-10">
        <section className="rounded-2xl bg-zinc-950 p-8 md:p-12 text-white">
            <p className="text-xs tracking-[0.25em] uppercase text-blue-200">CustomizeLK / Custom shoes</p>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">Make every step yours.</h2>
            <p className="mt-5 max-w-xl text-zinc-300">Upload your design, find its place on each shoe, and send us your pair. Start with a white Nike Air Force 1 canvas.</p>
            <p className="mt-4 text-sm text-zinc-400">Final pricing depends on the shoes and artwork. Our team confirms the details before your order.</p>
        </section>
        <section className="grid lg:grid-cols-[1.25fr_1fr] gap-8" aria-label="Shoe customization studio">
            <div className="studio-preview rounded-2xl overflow-hidden bg-[#eceae5] lg:sticky lg:top-24 self-start">
                <div className="p-5 flex items-center justify-between gap-3"><span className="text-xs uppercase tracking-widest text-zinc-500">Nike Air Force 1 / {foot} shoe</span><span className="rounded-full bg-white px-3 py-1 text-xs">Live preview</span></div>
                <svg key={foot} ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" role="img" aria-label={`Realistic ${foot.toLowerCase()} shoe artwork preview`} className="w-full" style={{ isolation: "isolate" }} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={() => { drag.current = null; }}>
                    <defs>
                        {(["Upper", ...colourRegions] as const).map(zone => <clipPath key={zone} id={`${id}-${zone}`} clipPathUnits="userSpaceOnUse"><path d={SHOE_PATHS[foot][zone]} transform="scale(0.390625)" /></clipPath>)}
                        {colourRegions.map(zone => {
                            const hex = colours[foot][zone];
                            const channels = [1, 3, 5].map(offset => Math.max(0.06, parseInt(hex.slice(offset, offset + 2), 16) / 255));
                            return <filter key={zone} id={`${id}-tint-${zone}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
                                <feColorMatrix type="matrix" values={`${channels.map(c => `${0.2126 * c} ${0.7152 * c} ${0.0722 * c} 0 0`).join(" ")} 0 0 0 1 0`} />
                            </filter>;
                        })}
                        <radialGradient id={`${id}-bg`}><stop stopColor="#faf9f6" /><stop offset="1" stopColor="#e8e5de" /></radialGradient>
                    </defs>
                    <rect width="600" height="400" fill={`url(#${id}-bg)`} />
                    <image {...photo} />
                    {panels.map(zone => <g key={zone} clipPath={`url(#${id}-${zone})`}>
                        {zone === "Swoosh" && colours[foot].Swoosh !== "#ffffff" && <image {...photo} filter={`url(#${id}-tint-Swoosh)`} />}
                        {designs[`${foot}-${zone}`] && (() => { const image = designs[`${foot}-${zone}`]!; return <>
                            <image href={image.data} x={image.x - image.width / 2} y={image.y - image.width / image.ratio / 2} width={image.width} height={image.width / image.ratio} transform={`rotate(${image.rotation} ${image.x} ${image.y})`} preserveAspectRatio="xMidYMid meet" style={{ mixBlendMode: "multiply" }} />
                            <image {...photo} opacity="0.35" style={{ mixBlendMode: "multiply" }} />
                        </>; })()}
                    </g>)}
                    {(["Sole", "Laces"] as const).map(zone => <image key={zone} {...photo} clipPath={`url(#${id}-${zone})`} filter={colours[foot][zone] === "#ffffff" ? undefined : `url(#${id}-tint-${zone})`} />)}
                    {guides && <path data-preview-guide="true" d={SHOE_PATHS[foot][panel]} transform="scale(0.390625)" fill="none" stroke="#2563eb" strokeWidth="3" strokeDasharray="8 10" />}
                    {art && <g data-preview-guide="true" transform={`rotate(${art.rotation} ${art.x} ${art.y})`}>
                        <rect role="button" tabIndex={0} aria-label="Drag shoe artwork to position it" x={art.x - Math.max(art.width, 80) / 2} y={art.y - Math.max(art.width / art.ratio, 80) / 2} width={Math.max(art.width, 80)} height={Math.max(art.width / art.ratio, 80)} fill="transparent" style={{ touchAction: "none", cursor: "grab" }} onPointerDown={event => startDrag(event)} onKeyDown={event => {
                            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                            event.preventDefault();
                            const step = event.shiftKey ? 10 : 2;
                            setDesigns(old => ({ ...old, [key]: fit({ ...art, x: art.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0), y: art.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0) }, foot, panel) }));
                        }} />
                        <rect x={art.x - art.width / 2} y={art.y - art.width / art.ratio / 2} width={art.width} height={art.width / art.ratio} fill="none" stroke="#2563eb" strokeDasharray="3 3" pointerEvents="none" />
                        <circle role="button" tabIndex={0} aria-label="Rotate shoe artwork" cx={art.x} cy={art.y - art.width / art.ratio / 2 - 24} r="32" fill="transparent" style={{ touchAction: "none", cursor: "crosshair" }} onPointerDown={event => startDrag(event, "rotate")} onKeyDown={event => { if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); change("rotation", Math.max(-180, Math.min(180, art.rotation + (event.key === "ArrowLeft" ? -5 : 5)))); } }} />
                        <circle cx={art.x} cy={art.y - art.width / art.ratio / 2 - 24} r="10" fill="white" stroke="#2563eb" pointerEvents="none" />
                        <text x={art.x} y={art.y - art.width / art.ratio / 2 - 20} textAnchor="middle" fontSize="12" fill="#2563eb" pointerEvents="none">↻</text>
                    </g>}
                </svg>
                <div className="p-5 flex flex-wrap items-center justify-between gap-3">
                    <label className="text-xs flex gap-2 items-center"><input type="checkbox" checked={guides} onChange={e => setGuides(e.target.checked)} /> Show artwork area</label>
                    <Button variant="outline" size="sm" disabled={busy || (!panels.some(zone => designs[`${foot}-${zone}`]) && colourRegions.every(zone => colours[foot][zone] === "#ffffff"))} onClick={download}>Download {foot.toLowerCase()} preview</Button>
                </div>
                <p className="px-5 pb-5 text-xs text-zinc-500">A placement mockup on a Nike Air Force 1 reference shoe. The actual shoe, colour and finish are confirmed with our team.</p>
            </div>
            <div className="space-y-5">
                <h3 className="text-2xl font-semibold">Design your pair</h3>
                <div className="flex gap-3">{feet.map(value => <Button key={value} variant={foot === value ? "default" : "outline"} aria-pressed={foot === value} disabled={busy} onClick={() => { setFoot(value); setError(""); }}>{value} shoe{panels.some(zone => designs[`${value}-${zone}`]) ? " •" : ""}</Button>)}</div>
                <div className="rounded-xl border p-4 space-y-3">
                    <h4 className="font-semibold">Colours / {foot} shoe</h4>
                    {colourRegions.map(zone => <div key={zone} className="space-y-2">
                        <ColourWheel key={`${foot}-${zone}`} label={zone === "Swoosh" ? "Nike logo" : zone === "Sole" ? "Bottom sole edge" : "Laces"} value={colours[foot][zone]} onChange={value => setColours(old => ({ ...old, [foot]: { ...old[foot], [zone]: value } }))} />
                        <div className="flex flex-wrap gap-2">{[{ name: "White", hex: "#ffffff" }, { name: "Black", hex: "#18181b" }, { name: "Pink", hex: "#ec4899" }, { name: "Blue", hex: "#2563eb" }, { name: "Yellow", hex: "#facc15" }].map(swatch => <button key={swatch.name} type="button" aria-label={`${zone} ${swatch.name}`} aria-pressed={colours[foot][zone] === swatch.hex} className="h-11 w-11 rounded-full border-2 p-1" style={{ borderColor: colours[foot][zone] === swatch.hex ? "#2563eb" : "#d4d4d8" }} onClick={() => setColours(old => ({ ...old, [foot]: { ...old[foot], [zone]: swatch.hex } }))}><span className="block h-full w-full rounded-full border" style={{ background: swatch.hex }} /></button>)}</div>
                    </div>)}
                    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setColours(old => ({ ...old, [foot]: { ...defaultColours } }))}>Reset colours</Button><Button variant="outline" onClick={() => setColours(old => ({ ...old, [foot === "Left" ? "Right" : "Left"]: { ...old[foot] } }))}>Match other shoe colours</Button></div>
                </div>
                <label className="block text-sm font-medium">Artwork placement<select value={panel} disabled={busy} onChange={e => { setPanel(e.target.value as Panel); setError(""); }} className="mt-2 block w-full border rounded-lg p-3"><option value="Upper">Shoe upper</option><option value="Swoosh">Nike logo only</option></select></label>
                <p className="text-xs text-muted-foreground">Artwork stays inside the selected shape. Drag it to find the right crop; laces and the sole stay separate.</p>
                <label className="block border border-dashed rounded-xl p-5 text-sm font-medium">Upload {foot.toLowerCase()} shoe / {panel.toLowerCase()} artwork<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={upload} className="block w-full mt-3 text-sm" /><span className="block mt-3 text-xs text-muted-foreground">PNG, JPG or WebP, up to 10 MB. Transparent PNGs work best. Files stay in your browser until you share them.</span></label>
                {!art && <Button variant="outline" disabled={busy} onClick={async () => {
                    const target = key;
                    const targetFoot = foot;
                    const targetPanel = panel;
                    setBusy(true);
                    setError("");
                    try {
                        const sample = await sampleArtwork();
                        const initial = placeArtwork(sample, targetFoot, targetPanel);
                        originals.current[target] = initial;
                        setDesigns(old => ({ ...old, [target]: initial }));
                    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sample unavailable."); }
                    finally { setBusy(false); }
                }}>Try a sample design</Button>}
                {busy && <p role="status" className="text-sm">Preparing your preview…</p>}
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                {art && <>
                    <p className="text-sm text-muted-foreground">Drag the artwork to position it. Drag the round handle to rotate, or use the sliders below.</p>
                    <p className="text-sm break-all">{art.name}</p>
                    {([
                        { field: "width", label: "Artwork size", min: 8, max: 600 },
                        { field: "rotation", label: "Rotation", min: -180, max: 180 },
                    ] as const).map(control => <label key={control.field} className="block text-sm">{control.label}<input type="range" step="0.1" min={control.min} max={control.max} value={art[control.field]} onChange={e => change(control.field, Number(e.target.value))} className="block w-full mt-3 accent-blue-600" /></label>)}
                    <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => { const initial = originals.current[key]; if (initial) setDesigns(old => ({ ...old, [key]: { ...initial } })); }}>Reset placement</Button><Button variant="ghost" onClick={() => setDesigns(old => ({ ...old, [key]: undefined }))}>Remove this artwork</Button></div>
                    <Button variant="outline" onClick={() => { const other = foot === "Left" ? "Right" : "Left"; const target = bounds(other, panel); const copied = fit({ ...art, x: target.x + target.width / 2, y: target.y + target.height / 2 }, other, panel); originals.current[`${other}-${panel}`] = { ...copied }; setDesigns(old => ({ ...old, [`${other}-${panel}`]: copied })); }}>Use this design on the other shoe</Button>
                </>}
            </div>
        </section>
        <section className="rounded-2xl border p-6 md:p-8 grid md:grid-cols-2 gap-8">
            <div className="space-y-4"><h3 className="text-2xl font-bold">Request your custom pair</h3><p className="text-muted-foreground">You can design each shoe differently. Download each shoe preview and attach it with your original artwork in WhatsApp.</p><p className="rounded-lg bg-blue-50 p-4 text-sm text-blue-950">Images are not attached automatically. Our team reviews your design and confirms the final price, base shoes and delivery before payment.</p></div>
            <form onSubmit={order} className="space-y-4">
                <label className="block text-sm font-medium">Base shoes<select value={supply} onChange={e => setSupply(e.target.value)} className="mt-2 block w-full border rounded-lg p-3"><option>New white Nike Air Force 1 pair</option><option>I will send my own shoes</option></select></label>
                <div className="grid grid-cols-2 gap-4"><label className="text-sm font-medium">Requested shoe size<select value={size} required onChange={e => setSize(e.target.value)} className="mt-2 block w-full border rounded-lg p-3"><option value="">Choose size</option>{["US 5", "US 6", "US 7", "US 8", "US 9", "US 10", "US 11", "US 12", "Other — see notes"].map(value => <option key={value}>{value}</option>)}</select></label><label className="text-sm font-medium">Pairs<input type="number" min="1" max="20" required value={quantity} onChange={e => setQuantity(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} className="mt-2 block w-full border rounded-lg p-3" /></label></div>
                <label className="block text-sm font-medium">Your name<input name="name" required maxLength={100} autoComplete="name" className="mt-2 block w-full border rounded-lg p-3" /></label>
                <label className="block text-sm font-medium">Delivery address<textarea name="address" required maxLength={500} autoComplete="street-address" className="mt-2 block w-full border rounded-lg p-3" /></label>
                <label className="block text-sm font-medium">Notes (optional)<textarea name="notes" maxLength={1000} placeholder="Shoe model, fit or special requests" className="mt-2 block w-full border rounded-lg p-3" /></label>
                {orderError && <p role="alert" className="text-sm text-red-600">{orderError}</p>}
                <Button disabled={busy} type="submit" className="w-full bg-green-700 hover:bg-green-800">Request shoe order on WhatsApp</Button>
            </form>
        </section>
    </div>;
}
