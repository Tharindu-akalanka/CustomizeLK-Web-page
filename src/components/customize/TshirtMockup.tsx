"use client";

import { forwardRef, useId, useRef, type PointerEvent, type KeyboardEvent } from "react";
import { printBounds, printAreaLabel, type PrintArea, type TeeArtwork, type TeeSide } from "@/lib/tshirt-placement";

type Props = {
    colour: string;
    side: TeeSide;
    artwork?: TeeArtwork;
    guides: boolean;
    printArea: PrintArea;
    onArtworkChange: (art: TeeArtwork) => void;
};
type Gesture = { pointer: number; mode: "move" | "rotate"; startX: number; startY: number; angleOffset: number; original: TeeArtwork };

const TshirtMockup = forwardRef<SVGSVGElement, Props>(function TshirtMockup({ colour, side, artwork, guides, printArea, onArtworkChange }, ref) {
    const id = useId().replace(/:/g, "");
    const svg = useRef<SVGSVGElement | null>(null);
    const gesture = useRef<Gesture | null>(null);
    const box = printBounds(printArea, side);
    // Align each photographed torso to the same horizontal centre (150).
    // These centres were measured from the atlas alpha silhouettes at chest height.
    const torsoCentre = side === "Back"
        ? (colour === "Black" ? 145.94 : 157.21)
        : (colour === "Black" ? 145.41 : 156.68);
    const x = (colour === "Black" ? -300 : 0) + 150 - torsoCentre;
    const y = side === "Back" ? -360 : 0;
    const photo = { href: "/images/mockups/tshirt-atlas.png", x, y, width: 600, height: 720 };

    function point(clientX: number, clientY: number) {
        const node = svg.current;
        const matrix = node?.getScreenCTM();
        if (!node || !matrix) return null;
        const value = node.createSVGPoint();
        value.x = clientX;
        value.y = clientY;
        return value.matrixTransform(matrix.inverse());
    }
    function start(event: PointerEvent<SVGElement>, mode: Gesture["mode"]) {
        if (!artwork || (event.pointerType === "mouse" && event.button !== 0)) return;
        const p = point(event.clientX, event.clientY);
        if (!p || !svg.current || gesture.current) return;
        event.preventDefault();
        event.stopPropagation();
        svg.current.setPointerCapture(event.pointerId);
        gesture.current = { pointer: event.pointerId, mode, startX: p.x, startY: p.y,
            angleOffset: artwork.rotation - Math.atan2(p.y - artwork.y, p.x - artwork.x) * 180 / Math.PI,
            original: { ...artwork },
        };
    }
    function move(event: PointerEvent<SVGSVGElement>) {
        const active = gesture.current;
        if (!active || active.pointer !== event.pointerId) return;
        const p = point(event.clientX, event.clientY);
        if (!p) return;
        event.preventDefault();
        if (active.mode === "move") {
            onArtworkChange({ ...active.original, x: active.original.x + p.x - active.startX, y: active.original.y + p.y - active.startY });
        } else {
            const angle = Math.atan2(p.y - active.original.y, p.x - active.original.x) * 180 / Math.PI + active.angleOffset;
            onArtworkChange({ ...active.original, rotation: angle });
        }
    }
    function finish(event: PointerEvent<SVGSVGElement>) {
        if (gesture.current?.pointer !== event.pointerId) return;
        gesture.current = null;
        if (svg.current?.hasPointerCapture(event.pointerId)) svg.current.releasePointerCapture(event.pointerId);
    }
    function keyboard(event: KeyboardEvent<SVGElement>, rotateOnly = false) {
        if (!artwork || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        if (rotateOnly || event.altKey) {
            const direction = event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 1;
            onArtworkChange({ ...artwork, rotation: artwork.rotation + direction * (event.shiftKey ? 15 : 1) });
        } else {
            const step = event.shiftKey ? 5 : 1;
            onArtworkChange({ ...artwork, x: artwork.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0), y: artwork.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0) });
        }
    }
    const artworkTop = artwork ? artwork.y - artwork.width / artwork.ratio / 2 : 0;

    return (
        <svg ref={node => { svg.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" role="group" aria-label={`${colour} T-shirt ${side.toLowerCase()} interactive artwork preview`}
            className="w-full max-h-[620px]" style={{ isolation: "isolate" }}
            onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={() => { gesture.current = null; }}>
            <defs>
                <clipPath id={`${id}-frame`}><rect width="300" height="360" /></clipPath>
                <clipPath id={`${id}-print`}><rect {...box} /></clipPath>
                <radialGradient id={`${id}-bg`}><stop stopColor="#faf9f6" /><stop offset="1" stopColor="#e9e7e2" /></radialGradient>
            </defs>
            <rect width="300" height="360" fill={`url(#${id}-bg)`} />
            <g clipPath={`url(#${id}-frame)`}>
                <image {...photo} pointerEvents="none" />
                {artwork && <g clipPath={`url(#${id}-print)`} pointerEvents="none">
                    <g transform={`rotate(${artwork.rotation} ${artwork.x} ${artwork.y})`}>
                        <image href={artwork.data} x={artwork.x - artwork.width / 2} y={artworkTop} width={artwork.width} height={artwork.width / artwork.ratio} preserveAspectRatio="xMidYMid meet" style={{ mixBlendMode: colour === "White" ? "multiply" : "normal" }} />
                    </g>
                    <image {...photo} opacity={colour === "White" ? 0.4 : 0.25} style={{ mixBlendMode: colour === "White" ? "multiply" : "screen" }} />
                </g>}
                {guides && <g data-preview-guide="true" pointerEvents="none">
                    <rect {...box} fill="none" stroke={colour === "Black" ? "#d4d4d8" : "#64748b"} strokeWidth="0.7" strokeDasharray="3 4" opacity="0.7" />
                    <text x={box.x} y={box.y - 5} fontFamily="Arial" fontSize="5" fill={colour === "Black" ? "#e4e4e7" : "#475569"}>{printAreaLabel(printArea)}</text>
                </g>}
                {artwork && <g data-preview-guide="true" transform={`rotate(${artwork.rotation} ${artwork.x} ${artwork.y})`}>
                    <rect x={artwork.x - Math.max(artwork.width, 64) / 2} y={artwork.y - Math.max(artwork.width / artwork.ratio, 64) / 2}
                        width={Math.max(artwork.width, 64)} height={Math.max(artwork.width / artwork.ratio, 64)} fill="transparent"
                        style={{ cursor: "grab", touchAction: "none" }} onPointerDown={event => start(event, "move")} />
                    <rect role="button" tabIndex={0} aria-label="Move artwork. Use arrow keys to move or Alt plus arrow keys to rotate."
                        x={artwork.x - artwork.width / 2} y={artworkTop} width={artwork.width} height={artwork.width / artwork.ratio}
                        fill="transparent" stroke="#2563eb" strokeWidth="0.8" strokeDasharray="2 2" style={{ cursor: "grab", touchAction: "none" }}
                        onPointerDown={event => start(event, "move")} onKeyDown={event => keyboard(event)} />
                    <line x1={artwork.x} y1={artworkTop} x2={artwork.x} y2={artworkTop - 16} stroke="#2563eb" strokeWidth="0.8" pointerEvents="none" />
                    <circle role="button" tabIndex={0} aria-label="Rotate artwork. Drag this handle or use arrow keys."
                        cx={artwork.x} cy={artworkTop - 16} r="16" fill="transparent" style={{ cursor: "crosshair", touchAction: "none" }}
                        onPointerDown={event => start(event, "rotate")} onKeyDown={event => keyboard(event, true)} />
                    <circle cx={artwork.x} cy={artworkTop - 16} r="6" fill="#ffffff" stroke="#2563eb" strokeWidth="1" pointerEvents="none" />
                    <text x={artwork.x} y={artworkTop - 13} textAnchor="middle" fontSize="8" fontFamily="Arial" fill="#2563eb" pointerEvents="none">↻</text>
                </g>}
            </g>
        </svg>
    );
});

export default TshirtMockup;
