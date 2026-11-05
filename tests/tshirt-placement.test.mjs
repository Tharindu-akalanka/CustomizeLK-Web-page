import test from "node:test";
import assert from "node:assert/strict";
import { fitArtwork, initialPlacement, printBounds, PRINT_PRESETS, PREVIEW_PIXELS_PER_CM } from "../src/lib/tshirt-placement.ts";

const image = { data: "data:image/png;base64,test", name: "art.png", ratio: 2 };

function assertCornersInside(art, area) {
    const box = printBounds(area);
    const angle = art.rotation * Math.PI / 180;
    for (const dx of [-art.width / 2, art.width / 2]) {
        for (const dy of [-art.width / art.ratio / 2, art.width / art.ratio / 2]) {
            const x = art.x + dx * Math.cos(angle) - dy * Math.sin(angle);
            const y = art.y + dx * Math.sin(angle) + dy * Math.cos(angle);
            assert.ok(x >= box.x - 1e-8 && x <= box.x + box.width + 1e-8, `x=${x} outside print area`);
            assert.ok(y >= box.y - 1e-8 && y <= box.y + box.height + 1e-8, `y=${y} outside print area`);
        }
    }
}

test("rotated artwork remains fully printable at all edges and aspect ratios", () => {
    for (const area of Object.values(PRINT_PRESETS)) {
        for (const ratio of [0.05, 0.5, 1, 2, 20]) {
            for (const rotation of [-720, -179, -135, -90, -45, 0, 30, 45, 90, 135, 179, 720]) {
                for (const [x, y] of [[-100, -100], [150, 191], [1000, 1000]]) {
                    const result = fitArtwork({ ...image, ratio, x, y, width: 500, rotation }, area);
                    assertCornersInside(result, area);
                }
            }
        }
    }
});

test("switching to a smaller print area fits an already rotated design", () => {
    const large = fitArtwork({ ...image, x: 210, y: 270, width: 100, rotation: 37 }, PRINT_PRESETS.a3);
    const small = fitArtwork(large, PRINT_PRESETS.logo);
    assert.equal(small.rotation, 37);
    assert.equal(small.data, image.data);
    assertCornersInside(small, PRINT_PRESETS.logo);
});

test("reset restores upload placement and angle without losing the artwork", () => {
    const original = initialPlacement(image, PRINT_PRESETS.a4);
    const edited = fitArtwork({ ...original, width: 20, x: 100, y: 230, rotation: 60 }, PRINT_PRESETS.a3);
    assert.notDeepEqual(edited, original);
    assert.deepEqual(fitArtwork(original, PRINT_PRESETS.a3), original);
});

test("A3 area has the confirmed physical dimensions and custom small sizes remain valid", () => {
    const a3 = printBounds(PRINT_PRESETS.a3);
    assert.ok(Math.abs(a3.width / PREVIEW_PIXELS_PER_CM - 29.7) < 1e-8);
    assert.ok(Math.abs(a3.height / PREVIEW_PIXELS_PER_CM - 42) < 1e-8);
    const tiny = { preset: "custom", widthCm: 0.5, heightCm: 0.8 };
    assertCornersInside(initialPlacement(image, tiny), tiny);
});
