// Turn any photo into an 8-bit Mac image (256-colour System palette, Floyd–Steinberg dithering).
//
//   npm run retro -- path/to/photo.jpg            -> public/images/photo-8bit.png, 300 px wide
//   npm run retro -- path/to/photo.jpg 200        -> 200 px wide
//
// A post is 600 px wide, so a 300 px image fills it at exactly 2x. The "-8bit" in the name
// makes global.css draw it with square pixels instead of blurring it.
import sharp from "sharp";
import { basename, extname } from "node:path";

const [src, widthArg = "300"] = process.argv.slice(2);
if (!src) {
	console.error("usage: npm run retro -- <image> [width]");
	process.exit(1);
}
const width = Number(widthArg);
const out = `public/images/${basename(src, extname(src))}-8bit.png`;

// Classic Mac 8-bit palette: 6x6x6 colour cube, then 10-step red, green, blue and grey ramps, then black.
const levels = [255, 204, 153, 102, 51, 0];
const ramp = [238, 221, 187, 170, 136, 119, 85, 68, 34, 17];
const palette = [
	...levels.flatMap((r) => levels.flatMap((g) => levels.map((b) => [r, g, b]))).slice(0, -1),
	...ramp.map((v) => [v, 0, 0]),
	...ramp.map((v) => [0, v, 0]),
	...ramp.map((v) => [0, 0, v]),
	...ramp.map((v) => [v, v, v]),
	[0, 0, 0],
];

const nearest = (r, g, b) => {
	let best = palette[0];
	let bestDist = Infinity;
	for (const c of palette) {
		const d = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2;
		if (d < bestDist) [best, bestDist] = [c, d];
	}
	return best;
};

const { data, info } = await sharp(src).rotate().resize({ width }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const px = Float32Array.from(data);
const { width: w, height: h } = info;

// Floyd–Steinberg: push each pixel's rounding error onto its unvisited neighbours.
const spread = (x, y, err, k) => {
	if (x < 0 || x >= w || y >= h) return;
	const i = (y * w + x) * 3;
	for (let c = 0; c < 3; c++) px[i + c] += err[c] * k;
};
for (let y = 0; y < h; y++) {
	for (let x = 0; x < w; x++) {
		const i = (y * w + x) * 3;
		const old = [px[i], px[i + 1], px[i + 2]];
		const next = nearest(...old);
		px.set(next, i);
		const err = old.map((v, c) => v - next[c]);
		spread(x + 1, y, err, 7 / 16);
		spread(x - 1, y + 1, err, 3 / 16);
		spread(x, y + 1, err, 5 / 16);
		spread(x + 1, y + 1, err, 1 / 16);
	}
}

await sharp(Buffer.from(Uint8Array.from(px)), { raw: { width: w, height: h, channels: 3 } }).png().toFile(out);
console.log(`${out}  ${w}x${h}  (show it at ${w * 2}x${h * 2})`);
