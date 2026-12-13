#!/usr/bin/env node
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "/Volumes/Ayanami/Graphics & Resources";
const OUT = path.resolve(import.meta.dirname, "../src/assets/collage");
const write = process.argv.includes("--write");

const PENS = "Indieground Pens Kit/PNG Elements";
const LINES = `${PENS}/Lines/Straight & Underlines`;
const TAPE = "Indieground Tapes Paperclips/Masking Tape";
const CLIPPINGS = "Indieground Newspaper Clippings/Articles & Pieces";

const pieces = [
	{ from: `${LINES}/Line-Straight-03.png`, to: "underline-1.webp", width: 640, mask: true },
	{ from: `${LINES}/Line-Underline-10.png`, to: "underline-2.webp", width: 640, mask: true },
	{ from: `${LINES}/Line-Underline-20.png`, to: "underline-3.webp", width: 640, mask: true },
	{ from: `${LINES}/Line-Straight-07.png`, to: "rule-1.webp", width: 1200, mask: true },
	{
		from: `${LINES}/Line-Straight-09.png`,
		to: "rule-vertical.webp",
		width: 900,
		mask: true,
		rotate: 90,
	},
	{
		from: `${PENS}/Lines/Scribbled/Line-Scribble-01.png`,
		to: "divider-1.webp",
		width: 720,
		mask: true,
	},
	{ from: `${PENS}/Frames/Circles/Circle-13.png`, to: "circle-1.webp", width: 480, mask: true },
	{ from: `${TAPE}/MaskingTape-03.png`, to: "tape-1.webp", width: 360 },
	{ from: `${TAPE}/MaskingTape-15.png`, to: "tape-2.webp", width: 360 },
	{ from: `${TAPE}/MaskingTape-21.png`, to: "tape-3.webp", width: 360 },
	{
		from: "Indieground Tapes Paperclips/Paper Clips/Metal-PaperClips-02.png",
		to: "paperclip-1.webp",
		width: 96,
	},
	{
		from: `${CLIPPINGS}/articles-003.png`,
		to: "torn-edge-1.webp",
		width: 900,
		mask: true,
		tornEdge: true,
	},
	{
		from: `${CLIPPINGS}/articles-005.png`,
		to: "cut-1.webp",
		width: 800,
		mask: true,
		silhouette: true,
	},
	{
		from: `${CLIPPINGS}/articles-013.png`,
		to: "cut-2.webp",
		width: 800,
		mask: true,
		silhouette: true,
	},
	{
		from: `${CLIPPINGS}/articles-011.png`,
		to: "cut-3.webp",
		width: 800,
		mask: true,
		silhouette: true,
	},
	{
		from: "Indieground Grunge Textures/Overlay & Noise/OverlayNoise-GrungeTextures-009.jpg",
		to: "worn-ink.webp",
		width: 400,
		mask: true,
		lumaToAlpha: true,
		dropout: 0.25,
	},
];

async function toMask(alpha, width, height) {
	const rgba = Buffer.alloc(width * height * 4);
	for (let i = 0; i < width * height; i++) rgba[i * 4 + 3] = alpha[i];
	return sharp(rgba, { raw: { width, height, channels: 4 } });
}

async function load(piece) {
	const source = path.join(SOURCE, piece.from);
	if (piece.tornEdge) {
		const trimmed = await sharp(source).trim().resize({ width: piece.width }).png().toBuffer();
		const { data, info } = await sharp(trimmed)
			.extractChannel("alpha")
			.raw()
			.toBuffer({ resolveWithObject: true });
		let first = info.height - 1;
		for (; first > 0; first--) {
			const row = data.subarray(first * info.width, (first + 1) * info.width);
			if (row.reduce((sum, value) => sum + value, 0) / info.width >= 250) break;
		}
		return toMask(data.subarray(first * info.width), info.width, info.height - first);
	}
	if (piece.silhouette) {
		const { data, info } = await sharp(source)
			.trim()
			.resize({ width: piece.width, height: piece.width, fit: "fill" })
			.extractChannel("alpha")
			.raw()
			.toBuffer({ resolveWithObject: true });
		return toMask(data, info.width, info.height);
	}
	if (piece.lumaToAlpha) {
		const { data, info } = await sharp(source)
			.resize({ width: piece.width, height: piece.width, fit: "cover" })
			.greyscale()
			.erode(1)
			.raw()
			.toBuffer({ resolveWithObject: true });
		const floor = [...data].sort((a, b) => a - b)[Math.floor(data.length * piece.dropout)];
		for (let i = 0; i < data.length; i++) {
			data[i] = data[i] >= floor ? 255 : Math.round(255 * (data[i] / floor) ** 4);
		}
		return toMask(data, info.width, info.height);
	}
	let image = sharp(source).trim();
	if (piece.rotate)
		image = image.rotate(piece.rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } });
	const size = piece.rotate ? { height: piece.width } : { width: piece.width };
	return image.resize(size);
}

if (write) await mkdir(OUT, { recursive: true });

for (const piece of pieces) {
	const image = await load(piece);
	const options = piece.mask ? { alphaQuality: 90, quality: 1 } : { quality: 82 };
	const target = path.join(OUT, piece.to);
	if (write) {
		const info = await image.webp(options).toFile(target);
		console.log(`wrote ${piece.to} ${info.width}x${info.height} ${(await stat(target)).size} B`);
	} else {
		const { data, info } = await image.webp(options).toBuffer({ resolveWithObject: true });
		console.log(`would write ${piece.to} ${info.width}x${info.height} ${data.length} B`);
	}
}

if (!write) console.log("Dry run. Pass --write to save the files.");
