import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { SHOE_PATHS } from '../src/lib/shoe-regions.ts';

test('each photo has independent masks that isolate logo, sole and laces', async () => {
    const points = {
        Left: { Swoosh: [920, 590], Sole: [1000, 850], Laces: [820, 297], Upper: [1100, 630] },
        Right: { Swoosh: [650, 570], Sole: [600, 850], Laces: [700, 266], Upper: [380, 600] },
    };
    for (const foot of ['Left', 'Right']) {
        for (const region of ['Upper', 'Swoosh', 'Sole', 'Laces']) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024"><path d="${SHOE_PATHS[foot][region]}" fill="white"/></svg>`;
            const { data, info } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
            const alpha = ([x, y]) => data[(y * info.width + x) * info.channels + 3];
            assert.equal(alpha(points[foot][region]), 255, `${foot} ${region} includes its photographed region`);
            assert.equal(alpha([20, 20]), 0, `${foot} ${region} excludes background`);
            if (region === 'Sole') {
                assert.equal(alpha(foot === 'Left' ? [1000, 780] : [600, 760]), 0, `${foot} sole preserves the white midsole`);
            }
            if (region !== 'Upper') {
                for (const other of ['Swoosh', 'Sole', 'Laces'].filter(value => value !== region)) {
                    assert.equal(alpha(points[foot][other]), 0, `${foot} ${region} excludes ${other}`);
                }
            }
        }
    }
});
