import type { UploadedArtwork } from "./custom-preview";

export type PrintArea = { preset: "a3" | "a4" | "a5" | "logo" | "custom"; widthCm: number; heightCm: number };
export type TeeSide = "Front" | "Back";
export type TeeArtwork = UploadedArtwork & { x: number; y: number; width: number; rotation: number };
export const PRINT_PRESETS: Record<Exclude<PrintArea["preset"], "custom">, PrintArea> = {
    a3: { preset: "a3", widthCm: 29.7, heightCm: 42 },
    a4: { preset: "a4", widthCm: 21, heightCm: 29.7 },
    a5: { preset: "a5", widthCm: 14.8, heightCm: 21 },
    logo: { preset: "logo", widthCm: 10, heightCm: 10 },
};
export const PREVIEW_PIXELS_PER_CM = 177 / 42;

export function printBounds(area: PrintArea, side: TeeSide = "Front") {
    const width = area.widthCm * PREVIEW_PIXELS_PER_CM;
    const height = area.heightCm * PREVIEW_PIXELS_PER_CM;
    return { x: 150 - width / 2, y: side === "Back" ? 82 : 191 - height / 2, width, height };
}

export function normalizeRotation(angle: number) {
    return ((angle + 180) % 360 + 360) % 360 - 180;
}

export function maxArtworkWidth(ratio: number, rotation: number, area: PrintArea, side: TeeSide = "Front") {
    const box = printBounds(area, side);
    const angle = rotation * Math.PI / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    return Math.min(box.width / (cos + sin / ratio), box.height / (sin + cos / ratio));
}

export function fitArtwork(art: TeeArtwork, area: PrintArea, side: TeeSide = "Front"): TeeArtwork {
    const box = printBounds(area, side);
    const rotation = normalizeRotation(art.rotation);
    const width = Math.min(Math.max(art.width, 0.001), maxArtworkWidth(art.ratio, rotation, area, side));
    const angle = rotation * Math.PI / 180;
    const halfWidth = (Math.abs(Math.cos(angle)) * width + Math.abs(Math.sin(angle)) * width / art.ratio) / 2;
    const halfHeight = (Math.abs(Math.sin(angle)) * width + Math.abs(Math.cos(angle)) * width / art.ratio) / 2;
    return { ...art, rotation, width,
        x: Math.max(box.x + halfWidth, Math.min(box.x + box.width - halfWidth, art.x)),
        y: Math.max(box.y + halfHeight, Math.min(box.y + box.height - halfHeight, art.y)),
    };
}

export function initialPlacement(art: UploadedArtwork, area: PrintArea, side: TeeSide = "Front"): TeeArtwork {
    const box = printBounds(area, side);
    return fitArtwork({ ...art, x: box.x + box.width / 2, y: box.y + box.height / 2, width: maxArtworkWidth(art.ratio, 0, area, side) * 0.8, rotation: 0 }, area, side);
}

export function printAreaLabel(area: PrintArea) {
    const name = area.preset === "custom" ? "Custom" : area.preset === "logo" ? "Logo" : area.preset.toUpperCase();
    return `${name} / ${area.widthCm} × ${area.heightCm} cm`;
}
