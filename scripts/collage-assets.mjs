#!/usr/bin/env node
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "/Volumes/Ayanami/Graphics & Resources";
const OUT = path.resolve(import.meta.dirname, "../src/assets/collage");
const write = process.argv.includes("--write");

const PENS = "Indieground Pens Kit/PNG Elements/Lines/Straight & Underlines";
const TAPE = "Indieground Tapes Paperclips/Masking Tape";

const pieces = [
	{ from: `${PENS}/Line-Straight-03.png`, to: "underline-1.webp", width: 640, mask: true },
	{ from: `${PENS}/Line-Underline-10.png`, to: "underline-2.webp", width: 640, mask: true },
	{ from: `${PENS}/Line-Underline-20.png`, to: "underline-3.webp", width: 640, mask: true },
	{ from: `${TAPE}/MaskingTape-03.png`, to: "tape-1.webp", width: 360 },
	{ from: `${TAPE}/MaskingTape-15.png`, to: "tape-2.webp", width: 360 },
	{ from: `${TAPE}/MaskingTape-21.png`, to: "tape-3.webp", width: 360 },
];

if (write) await mkdir(OUT, { recursive: true });

for (const piece of pieces) {
	const image = sharp(path.join(SOURCE, piece.from)).trim().resize({ width: piece.width });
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
