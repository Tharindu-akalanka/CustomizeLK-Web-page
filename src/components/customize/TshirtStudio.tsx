"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";
import TshirtMockup from "./TshirtMockup";
import { readArtwork, downloadMockup, sampleArtwork } from "@/lib/custom-preview";
import { PRINT_PRESETS, PREVIEW_PIXELS_PER_CM, fitArtwork, initialPlacement, maxArtworkWidth, printBounds, printAreaLabel, type PrintArea, type TeeArtwork } from "@/lib/tshirt-placement";

const designs = [
    { id: "resilience", name: "Resilience", colour: "White" },
    { id: "blue-owl", name: "Blue Owl", colour: "White" },
    { id: "soul-07", name: "Soul 07", colour: "White" },
    { id: "colour-pop-cat", name: "Colour Pop Cat", colour: "Black" },
    { id: "crane-wave", name: "Crane & Wave", colour: "Black" },
    { id: "samurai", name: "Samurai Sleeveless", colour: "Black" },
    { id: "minimal-white", name: "Minimal Logo / White", colour: "White" },
    { id: "minimal-black", name: "Minimal Logo / Black", colour: "Black" },
];
const mockups: Record<string, { sheet: string; view: string; width: number; height: number }> = {
    resilience: { sheet: "collection", view: "0 0 374 660", width: 1122, height: 1402 },
    "blue-owl": { sheet: "collection", view: "374 0 374 660", width: 1122, height: 1402 },
    "soul-07": { sheet: "collection", view: "748 0 374 660", width: 1122, height: 1402 },
    "colour-pop-cat": { sheet: "collection", view: "0 665 560 737", width: 1122, height: 1402 },
    "crane-wave": { sheet: "collection", view: "565 665 557 737", width: 1122, height: 1402 },
    samurai: { sheet: "essentials", view: "0 0 510 1024", width: 1536, height: 1024 },
    "minimal-white": { sheet: "essentials", view: "514 0 508 1024", width: 1536, height: 1024 },
    "minimal-black": { sheet: "essentials", view: "1026 0 510 1024", width: 1536, height: 1024 },
};
type Side = "Front" | "Back";
type Artwork = TeeArtwork;
const basePrice = 2500;
const money = (value: number) => `Rs. ${value.toLocaleString("en-LK")}`;

function ProductMockup({ id, name, colour }: { id: string; name: string; colour: string }) {
    const mockup = mockups[id];
    const [x, y, width, height] = mockup.view.split(" ").map(Number);
    return <svg viewBox={mockup.view} role="img" aria-label={`${name} ${colour} shirt mockup`} className="h-full w-full">
        <defs><clipPath id={`mockup-${id}`}><rect x={x} y={y} width={width} height={height} /></clipPath></defs>
        <image href={`/images/tshirts/${mockup.sheet}-mockups.png`} width={mockup.width} height={mockup.height} clipPath={`url(#mockup-${id})`} />
    </svg>;
}

export default function TshirtStudio({ initialMode = "collection" }: { initialMode?: "collection" | "custom" }) {
    const [mode, setMode] = useState<"collection" | "custom">(initialMode);
    const [design, setDesign] = useState(designs[0]);
    const [colour, setColour] = useState("White");
    const [size, setSize] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [side, setSide] = useState<Side>("Front");
    const [artworks, setArtworks] = useState<Partial<Record<Side, Artwork>>>({});
    const [error, setError] = useState("");
    const [uploadError, setUploadError] = useState("");
    const [guides, setGuides] = useState(true);
    const [printAreas, setPrintAreas] = useState<Record<Side, PrintArea>>({ Front: { ...PRINT_PRESETS.a4 }, Back: { ...PRINT_PRESETS.a4 } });
    const [draftAreas, setDraftAreas] = useState<Record<Side, PrintArea>>({ Front: { ...PRINT_PRESETS.a4 }, Back: { ...PRINT_PRESETS.a4 } });
    const [areaMessage, setAreaMessage] = useState("");
    const [uploading, setUploading] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [cartMessage, setCartMessage] = useState("");
    const addItem = useCartStore(state => state.addItem);
    const preview = useRef<SVGSVGElement>(null);
    const uploadVersion = useRef(0);
    const originalPlacements = useRef<Partial<Record<Side, Artwork>>>({});
    const orderSection = useRef<HTMLDivElement>(null);
    const artwork = artworks[side];
    const printArea = printAreas[side];
    const draftArea = draftAreas[side];

    function applyPrintArea() {
        if (!Number.isFinite(draftArea.widthCm) || !Number.isFinite(draftArea.heightCm) || draftArea.widthCm <= 0 || draftArea.heightCm <= 0 || draftArea.widthCm > 29.7 || draftArea.heightCm > 42) {
            setUploadError("Enter a print size up to 29.7 cm wide and 42 cm high (A3 maximum).");
            return;
        }
        setUploadError("");
        setPrintAreas(old => ({ ...old, [side]: { ...draftArea } }));
        setArtworks(old => old[side] ? { ...old, [side]: fitArtwork(old[side]!, draftArea, side) } : old);
        setGuides(true);
        setAreaMessage(`${printAreaLabel(draftArea)} applied to the ${side.toLowerCase()}.`);
    }

    async function upload(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setUploadError("");
        if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
            setUploadError("Choose a PNG, JPG or WebP image under 10 MB.");
            return;
        }
        const targetSide = side;
        const targetArea = printArea;
        const version = ++uploadVersion.current;
        setUploading(true);
        try {
            const uploaded = await readArtwork(file);
            if (version === uploadVersion.current) {
                const initial = initialPlacement(uploaded, targetArea, targetSide);
                originalPlacements.current[targetSide] = initial;
                setArtworks(old => ({ ...old, [targetSide]: initial }));
            }
        } catch (cause) {
            setUploadError(cause instanceof Error ? cause.message : "This image could not be opened.");
        } finally {
            if (version === uploadVersion.current) setUploading(false);
        }
    }

    function changeArtwork(next: Artwork) {
        setArtworks(old => ({ ...old, [side]: fitArtwork(next, printArea, side) }));
    }

    async function downloadPreview() {
        if (!preview.current || !artwork) return;
        setExporting(true);
        setError("");
        try {
            await downloadMockup(preview.current, `CustomizeLK-${colour}-${side}-preview.png`, 1200, 1440);
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "The preview could not be downloaded. Please try again.");
        } finally {
            setExporting(false);
        }
    }

    function order(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        if (mode === "custom" && !artworks.Front && !artworks.Back) {
            setError("Upload your artwork before requesting a custom order.");
            return;
        }
        if (mode === "custom" && (["Front", "Back"] as Side[]).some(view => artworks[view] && (
            draftAreas[view].preset !== printAreas[view].preset || draftAreas[view].widthCm !== printAreas[view].widthCm || draftAreas[view].heightCm !== printAreas[view].heightCm
        ))) {
            setError("Apply your selected DTF print area before sending the order request.");
            return;
        }
        const fields = new FormData(event.currentTarget);
        const artDetails = (["Front", "Back"] as Side[]).flatMap(view => {
            const art = artworks[view];
            const area = printAreas[view];
            const box = printBounds(area, view);
            return art ? [
                `${view} DTF area: ${printAreaLabel(area)}`,
                `${view} artwork: ${art.name}; print ${(art.width / PREVIEW_PIXELS_PER_CM).toFixed(1)} x ${(art.width / art.ratio / PREVIEW_PIXELS_PER_CM).toFixed(1)} cm; rotation ${art.rotation.toFixed(1)} degrees; centre ${((art.x - box.x) / PREVIEW_PIXELS_PER_CM).toFixed(1)} cm from left and ${((art.y - box.y) / PREVIEW_PIXELS_PER_CM).toFixed(1)} cm from top of print area`,
            ] : [];
        });
        const message = [
            "Hi CustomizeLK! I'd like to request a T-shirt order.",
            `Design: ${mode === "custom" ? "My own uploaded artwork" : `${design.name} (${design.id})`}`,
            `Colour: ${mode === "custom" ? colour : design.colour}`,
            `Requested size: ${size}`,
            `Quantity: ${quantity}`,
            `Estimated item total: ${money(basePrice * quantity)} (delivery excluded)`,
            ...(mode === "custom" ? artDetails : []),
            `Name: ${fields.get("name")}`,
            `Delivery address: ${fields.get("address")}`,
            `Notes: ${fields.get("notes") || "None"}`,
            "Please confirm availability, final price, payment and delivery.",
            ...(mode === "custom" ? ["I'll attach my original artwork files and previews in this chat."] : []),
        ].join("\n");
        window.open(`https://wa.me/94784770089?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    }

    return (
        <div className="custom-studio space-y-12">
            <section className="rounded-2xl bg-zinc-950 text-white p-8 md:p-12">
                <p className="text-xs uppercase tracking-[0.25em] text-blue-200 mb-4">CustomizeLK / T-shirts</p>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight">Pick a design.<br />Or make it yours.</h1>
                <p className="mt-5 max-w-xl text-zinc-300">Explore our ready-designed collection, or upload your own artwork and create a T-shirt that feels like you.</p>
                <p className="mt-5 font-semibold">Around {money(basePrice)} per tee</p>
                <p className="mt-2 text-xs text-zinc-400">Final price, size availability and delivery are confirmed before your order. Custom print details may affect the price.</p>
            </section>
            <div className="flex flex-wrap gap-3" aria-label="Choose a T-shirt option">
                <Button variant={mode === "collection" ? "default" : "outline"} aria-pressed={mode === "collection"} onClick={() => { setMode("collection"); setError(""); }}>Shop ready designs</Button>
                <Button variant={mode === "custom" ? "default" : "outline"} aria-pressed={mode === "custom"} onClick={() => { setMode("custom"); setError(""); }}>Upload & customize</Button>
            </div>
            {mode === "collection" ? (
                <section aria-label="Ready-designed collection" className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                    {designs.map(item => (
                        <button key={item.id} type="button" aria-pressed={design.id === item.id} className={`text-left rounded-xl overflow-hidden border-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary ${design.id === item.id ? "border-primary" : "border-transparent bg-muted/30 hover:border-border"}`} onClick={() => { setDesign(item); setSize(""); orderSection.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                            <div className="aspect-[4/5] bg-[#e8e7e4]">
                                <ProductMockup id={item.id} name={item.name} colour={item.colour} />
                            </div>
                            <div className="p-4"><h2 className="font-semibold">{item.name}</h2><p className="text-sm text-muted-foreground mt-1">{item.colour} · Approx. {money(basePrice)}</p><p className="mt-3 text-sm text-primary">{design.id === item.id ? "Selected for order" : "Choose this design"}</p></div>
                        </button>
                    ))}
                </section>
            ) : (
                <section className="grid md:grid-cols-2 gap-8" aria-label="T-shirt customization studio">
                    <div className="studio-preview rounded-2xl bg-zinc-100 p-4 self-start md:sticky md:top-24">
                        <TshirtMockup ref={preview} colour={colour} side={side} artwork={artwork} guides={guides} printArea={printArea} onArtworkChange={changeArtwork} />
                        <div className="flex items-center justify-between gap-3 px-3 py-3">
                            <span className="text-xs uppercase tracking-widest text-zinc-500">{colour} / {side}</span>
                            <label className="text-xs flex items-center gap-2"><input type="checkbox" checked={guides} onChange={e => setGuides(e.target.checked)} /> Show DTF area</label>
                        </div>
                        <p className="text-center text-xs text-muted-foreground">Preview is a guide. Print scale and colours are confirmed with our team.</p>
                    </div>
                    <div className="space-y-5">
                        <h2 className="text-2xl font-bold">Your artwork. Your tee.</h2>
                        <div className="flex gap-3">{(["Front", "Back"] as Side[]).map(view => <Button key={view} variant={side === view ? "default" : "outline"} aria-pressed={side === view} onClick={() => { setSide(view); setAreaMessage(""); }}>{view}{artworks[view] ? " •" : ""}</Button>)}</div>
                        <label className="block text-sm font-medium">T-shirt colour<select value={colour} onChange={e => setColour(e.target.value)} className="mt-2 block w-full border rounded-md p-3"><option>White</option><option>Black</option></select></label>
                        <div className="rounded-xl border p-5 space-y-4">
                            <label className="block text-sm font-medium">DTF print area
                                <select value={draftArea.preset} onChange={e => {
                                    const preset = e.target.value as PrintArea["preset"];
                                    setDraftAreas(old => ({ ...old, [side]: preset === "custom" ? { ...old[side], preset } : { ...PRINT_PRESETS[preset] } }));
                                    setAreaMessage("");
                                }} className="mt-2 block w-full border rounded-md p-3">
                                    <option value="a3">A3 — 29.7 × 42 cm (maximum)</option>
                                    <option value="a4">A4 — 21 × 29.7 cm</option>
                                    <option value="a5">A5 — 14.8 × 21 cm</option>
                                    <option value="logo">Logo — 10 × 10 cm</option>
                                    <option value="custom">Custom size</option>
                                </select>
                            </label>
                            {draftArea.preset === "custom" && <div className="grid grid-cols-2 gap-3">
                                <label className="text-sm">Width (cm)<input type="number" min="0.1" max="29.7" step="0.1" value={draftArea.widthCm || ""} onChange={e => setDraftAreas(old => ({ ...old, [side]: { ...old[side], widthCm: Number(e.target.value) } }))} className="mt-2 block w-full border rounded-md p-3" /></label>
                                <label className="text-sm">Height (cm)<input type="number" min="0.1" max="42" step="0.1" value={draftArea.heightCm || ""} onChange={e => setDraftAreas(old => ({ ...old, [side]: { ...old[side], heightCm: Number(e.target.value) } }))} className="mt-2 block w-full border rounded-md p-3" /></label>
                            </div>}
                            <div className="flex flex-wrap items-center gap-3"><Button variant="outline" onClick={applyPrintArea}>Apply print area</Button><span className="text-xs text-muted-foreground">Applied: {printAreaLabel(printArea)}</span></div>
                            <p className="text-xs text-muted-foreground">Maximum A3. Choose any smaller size. The mockup shows approximate placement; garment fit and final print measurements are confirmed before printing.</p>
                            {areaMessage && <p role="status" className="text-sm text-green-700">{areaMessage}</p>}
                        </div>
                        <label className="block rounded-xl border border-dashed p-5 text-sm font-medium">Upload {side.toLowerCase()} artwork<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} onChange={upload} className="block w-full mt-3 text-sm" /><span className="block mt-3 text-xs text-muted-foreground">PNG, JPG or WebP · up to 10 MB. A transparent PNG gives the cleanest preview. Your image stays in this browser until you share it.</span></label>
                        {!artwork && <Button variant="outline" disabled={uploading} onClick={async () => {
                            const target = side;
                            const targetArea = printArea;
                            setUploading(true);
                            setUploadError("");
                            try {
                                const sample = await sampleArtwork();
                                setColour("White");
                                const initial = initialPlacement(sample, targetArea, target);
                                originalPlacements.current[target] = initial;
                                setArtworks(old => ({ ...old, [target]: initial }));
                            } catch (cause) { setUploadError(cause instanceof Error ? cause.message : "Sample unavailable."); }
                            finally { setUploading(false); }
                        }}>Try a sample design</Button>}
                        {uploading && <p role="status" className="text-sm">Opening your artwork…</p>}
                        {uploadError && <p role="alert" className="text-sm text-red-600">{uploadError}</p>}
                        {artwork && <>
                            <p className="text-sm break-all">{artwork.name}</p>
                            <p className="text-sm text-muted-foreground">Drag the artwork to move it. Drag the round handle above it to rotate. Use arrow keys to move, or Alt + arrow keys to rotate.</p>
                            <label className="block text-sm">Artwork scale ({Math.round(artwork.width / maxArtworkWidth(artwork.ratio, artwork.rotation, printArea) * 100)}%)<input aria-label="Artwork scale" type="range" step="0.1" min="10" max="100" value={artwork.width / maxArtworkWidth(artwork.ratio, artwork.rotation, printArea) * 100} onChange={e => changeArtwork({ ...artwork, width: maxArtworkWidth(artwork.ratio, artwork.rotation, printArea) * Number(e.target.value) / 100 })} className="block w-full mt-3 accent-blue-600" /></label>
                            <div className="flex flex-wrap items-center gap-3 text-sm">
                                <span>Print: {(artwork.width / PREVIEW_PIXELS_PER_CM).toFixed(1)} × {(artwork.width / artwork.ratio / PREVIEW_PIXELS_PER_CM).toFixed(1)} cm · {Math.round(artwork.rotation)}°</span>
                                <Button variant="outline" size="sm" aria-label="Rotate artwork left 15 degrees" onClick={() => changeArtwork({ ...artwork, rotation: artwork.rotation - 15 })}>↶ 15°</Button>
                                <Button variant="outline" size="sm" aria-label="Rotate artwork right 15 degrees" onClick={() => changeArtwork({ ...artwork, rotation: artwork.rotation + 15 })}>↷ 15°</Button>
                            </div>
                            <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={exporting} onClick={downloadPreview}>{exporting ? "Preparing…" : `Download ${side.toLowerCase()} preview`}</Button><Button variant="ghost" onClick={() => setArtworks(old => ({ ...old, [side]: undefined }))}>Remove artwork</Button></div>
                            <Button variant="ghost" onClick={() => {
                                const initial = originalPlacements.current[side];
                                if (initial) setArtworks(old => ({ ...old, [side]: fitArtwork(initial, printArea, side) }));
                            }}>Reset artwork</Button>
                            <p className="text-xs text-muted-foreground">Reset restores the uploaded artwork’s initial position, scale and rotation, fitted inside the applied DTF area. Your file stays uploaded.</p>
                        </>}
                    </div>
                </section>
            )}
            <div ref={orderSection} className="scroll-mt-24 grid md:grid-cols-2 gap-8 rounded-2xl border p-6 md:p-8">
                <div className="space-y-4">
                    <h2 className="text-2xl font-bold">{mode === "custom" ? "Request your custom tee" : `Order ${design.name}`}</h2>
                    <p className="text-muted-foreground">{mode === "custom" ? "Upload on the front, back, or both. Download each preview, then send them with your original artwork in WhatsApp." : `${design.colour} shirt with the design shown. Select your preferred size and send your order request.`}</p>
                    <p className="text-xl font-semibold">Estimated total: {money(basePrice * quantity)}</p>
                    <p className="text-sm text-muted-foreground">Delivery is extra. Our team confirms stock, sizing, print details and the final price before payment. Sending this request does not confirm an order.</p>
                    {mode === "collection" && <>
                        <Button variant="outline" disabled={!size} onClick={() => {
                            addItem({ id: `tee-${design.id}`, title: `${design.name} T-shirt / ${design.colour}`, price: basePrice, image: `/images/tshirts/${design.id}.jpg`, size, quantity, sizes: ["XS", "S", "M", "L", "XL", "XXL"], estimated: true });
                            setCartMessage(`${quantity} × ${design.name}, size ${size}, added to your cart.`);
                        }}>Add selected tee to cart</Button>
                        <p className="text-xs text-muted-foreground">Choose a size below, then add to cart to order shoes and T-shirts together.</p>
                        {cartMessage && <p role="status" className="text-sm text-green-700">{cartMessage}</p>}
                    </>}
                    {mode === "custom" && <p className="rounded-lg bg-blue-50 p-4 text-sm text-blue-950">WhatsApp opens with your selections. Images are not attached automatically: attach your original artwork and downloaded preview files in the chat. Keep this page open until you have saved your previews.</p>}
                </div>
                <form onSubmit={order} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <label className="text-sm font-medium">Requested size<select required value={size} onChange={e => setSize(e.target.value)} className="mt-2 block w-full border rounded-md p-3"><option value="">Choose size</option>{["XS", "S", "M", "L", "XL", "XXL"].map(value => <option key={value}>{value}</option>)}</select></label>
                        <label className="text-sm font-medium">Quantity<input required type="number" min="1" max="50" value={quantity} onChange={e => setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className="mt-2 block w-full border rounded-md p-3" /></label>
                    </div>
                    <label className="block text-sm font-medium">Your name<input name="name" required maxLength={100} autoComplete="name" className="mt-2 block w-full border rounded-md p-3" /></label>
                    <label className="block text-sm font-medium">Delivery address<textarea name="address" required maxLength={500} autoComplete="street-address" className="mt-2 block w-full border rounded-md p-3" /></label>
                    <label className="block text-sm font-medium">Notes (optional)<textarea name="notes" maxLength={1000} placeholder="Fit, print placement or special requests" className="mt-2 block w-full border rounded-md p-3" /></label>
                    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                    <Button type="submit" disabled={uploading || exporting} className="w-full bg-green-700 hover:bg-green-800">Send order request on WhatsApp</Button>
                </form>
            </div>
        </div>
    );
}
