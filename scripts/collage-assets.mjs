#!/usr/bin/env node
import { mkdir, readFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "/Volumes/Ayanami/Graphics & Resources";
const OUT = path.resolve(import.meta.dirname, "../src/assets/collage");
const write = process.argv.includes("--write");

const PENS = "Indieground Pens Kit/PNG Elements";
const LINES = `${PENS}/Lines/Straight & Underlines`;
const TAPE = "Indieground Tapes Paperclips/Masking Tape";
const CLIPPINGS = "Indieground Newspaper Clippings/Articles & Pieces";
const CUTOUTS = "Indieground Collage Elements";

const STICKER = {
	threshold: 0.5,
	grain: 0.2,
	dropout: 0.2,
	dropoutSize: 6,
	specks: 0.003,
	streaks: 0,
	paper: [255, 255, 255],
};

const pieces = [
	{
		grain:
			"Photoshop Addons/Bracken - Miss Printed/02 - Paper Textures/MP - Printmakers Paper - Velvet.jpg",
		to: "paper-1.webp",
		width: 640,
	},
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
		from: `${CUTOUTS}/Body Parts/hands-13.png`,
		to: "cutouts/hand.webp",
		width: 220,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Buildings & Monuments/statue-liberty-01.png`,
		to: "cutouts/statue-of-liberty.webp",
		photocopy: true,
		width: 300,
	},
	{
		from: "src/assets/collage/sources/tybalt.jpg",
		to: "cutouts/tybalt.webp",
		photocopy: true,
		width: 300,
		local: true,
		polygon: [
			[0.533, 0.243],
			[0.62, 0.25],
			[0.7, 0.3],
			[0.745, 0.37],
			[0.765, 0.46],
			[0.762, 0.535],
			[0.7, 0.6],
			[0.6, 0.625],
			[0.5, 0.625],
			[0.4, 0.6],
			[0.3, 0.555],
			[0.245, 0.47],
			[0.25, 0.385],
			[0.3, 0.32],
			[0.38, 0.275],
			[0.46, 0.25],
		],
	},
	{
		from: "src/assets/collage/sources/dante.jpg",
		to: "cutouts/dante.webp",
		photocopy: true,
		width: 300,
		local: true,
		polygon: [
			[0.345, 0.47],
			[0.4, 0.505],
			[0.465, 0.54],
			[0.555, 0.537],
			[0.6, 0.5],
			[0.645, 0.468],
			[0.66, 0.55],
			[0.662, 0.625],
			[0.635, 0.7],
			[0.575, 0.752],
			[0.507, 0.767],
			[0.44, 0.752],
			[0.38, 0.7],
			[0.348, 0.625],
			[0.34, 0.54],
		],
	},
	{ sticker: "mdi:github", to: "stickers/github.webp", width: 176, photocopy: STICKER },
	{
		sticker: "src/assets/icons/bluesky.svg",
		to: "stickers/bluesky.webp",
		width: 176,
		photocopy: STICKER,
	},
	{ sticker: "mdi:mastodon", to: "stickers/mastodon.webp", width: 176, photocopy: STICKER },
	{ sticker: "mdi:linkedin", to: "stickers/linkedin.webp", width: 176, photocopy: STICKER },
	{ sticker: "mdi:email", to: "stickers/email.webp", width: 176, photocopy: STICKER },
	{
		from: "src/assets/collage/sources/cats-napping.jpg",
		to: "cutouts/dante-and-tybalt.webp",
		width: 560,
		local: true,
		photocopy: { ink: 0.5, local: 0.7, localSize: 30 },
		polygon: [
			[0.083, 0.263],
			[0.17, 0.27],
			[0.27, 0.18],
			[0.288, 0.093],
			[0.325, 0.2],
			[0.35, 0.22],
			[0.5, 0.265],
			[0.64, 0.22],
			[0.722, 0.043],
			[0.74, 0.167],
			[0.78, 0.22],
			[0.9, 0.173],
			[1, 0.127],
			[1, 0.851],
			[0.822, 0.831],
			[0.635, 0.785],
			[0.485, 0.723],
			[0.447, 0.677],
			[0.397, 0.647],
			[0.341, 0.66],
			[0.31, 0.697],
			[0.291, 0.823],
			[0.275, 0.93],
			[0.21, 0.98],
			[0.12, 0.96],
			[0.08, 0.887],
			[0.1, 0.767],
			[0.13, 0.66],
			[0.03, 0.667],
			[0.01, 0.6],
			[0.03, 0.527],
			[0.125, 0.48],
			[0.118, 0.4],
			[0.145, 0.36],
		],
	},
	{
		from: "src/assets/collage/sources/squirrel.webp",
		to: "cutouts/squirrel.webp",
		width: 340,
		local: true,
		photocopy: true,
		polygon: [
			[0.195, 0.455],
			[0.22, 0.38],
			[0.28, 0.32],
			[0.33, 0.215],
			[0.365, 0.23],
			[0.375, 0.29],
			[0.4, 0.22],
			[0.46, 0.165],
			[0.55, 0.175],
			[0.66, 0.245],
			[0.76, 0.335],
			[0.84, 0.42],
			[0.865, 0.52],
			[0.855, 0.63],
			[0.82, 0.72],
			[0.75, 0.79],
			[0.66, 0.83],
			[0.55, 0.84],
			[0.5, 0.87],
			[0.47, 0.885],
			[0.43, 0.89],
			[0.42, 0.86],
			[0.44, 0.81],
			[0.4, 0.73],
			[0.36, 0.62],
			[0.28, 0.56],
			[0.22, 0.545],
			[0.19, 0.51],
			[0.19, 0.48],
		],
	},
	{
		from: "src/assets/collage/sources/christopher-and-nahi.jpg",
		to: "cutouts/christopher-and-nahi.webp",
		width: 360,
		local: true,
		photocopy: { ink: 0.72, local: 0.3, localSize: 40, grain: 0.1 },
		polygon: [
			[0.49, 0.235],
			[0.55, 0.23],
			[0.585, 0.25],
			[0.6, 0.27],
			[0.61, 0.235],
			[0.65, 0.225],
			[0.69, 0.235],
			[0.7, 0.26],
			[0.7, 0.3],
			[0.665, 0.305],
			[0.7, 0.305],
			[0.705, 0.34],
			[0.735, 0.36],
			[0.76, 0.38],
			[0.772, 0.43],
			[0.772, 0.45],
			[0.37, 0.45],
			[0.37, 0.43],
			[0.39, 0.39],
			[0.43, 0.35],
			[0.46, 0.33],
			[0.48, 0.3],
			[0.48, 0.26],
		],
	},
	{
		from: "src/assets/collage/sources/christopher.jpg",
		to: "cutouts/christopher.webp",
		width: 520,
		local: true,
		photocopy: { ink: 0.5, local: 0.6, localSize: 28 },
		polygon: [
			[0.275, 0.33],
			[0.28, 0.29],
			[0.31, 0.25],
			[0.33, 0.215],
			[0.36, 0.19],
			[0.45, 0.145],
			[0.55, 0.125],
			[0.64, 0.135],
			[0.7, 0.165],
			[0.725, 0.205],
			[0.732, 0.243],
			[0.69, 0.31],
			[0.685, 0.345],
			[0.67, 0.385],
			[0.645, 0.42],
			[0.625, 0.46],
			[0.62, 0.5],
			[0.612, 0.53],
			[0.655, 0.55],
			[0.705, 0.595],
			[0.705, 0.578],
			[0.74, 0.575],
			[0.795, 0.685],
			[0.805, 0.575],
			[0.845, 0.572],
			[0.872, 0.7],
			[0.97, 0.76],
			[1, 0.8],
			[1, 0.88],
			[0.86, 0.925],
			[0.8, 0.9],
			[0.76, 1],
			[0, 1],
			[0, 0.655],
			[0.1, 0.57],
			[0.19, 0.48],
			[0.225, 0.435],
			[0.24, 0.41],
			[0.255, 0.39],
			[0.255, 0.355],
		],
	},
	{
		from: "src/assets/collage/sources/nahi.jpg",
		to: "cutouts/nahi.webp",
		width: 520,
		local: true,
		photocopy: { ink: 0.5, local: 0.6, localSize: 28 },
		polygon: [
			[0.47, 0.15],
			[0.52, 0.145],
			[0.6, 0.17],
			[0.67, 0.23],
			[0.7, 0.27],
			[0.71, 0.33],
			[0.69, 0.36],
			[0.675, 0.375],
			[0.72, 0.385],
			[0.8, 0.42],
			[0.86, 0.47],
			[0.905, 0.53],
			[0.92, 0.575],
			[0.925, 0.615],
			[0.9, 0.635],
			[0.83, 0.65],
			[0.7, 0.67],
			[0.61, 0.69],
			[0.57, 0.72],
			[0.51, 0.765],
			[0.47, 0.83],
			[0.44, 0.9],
			[0.4, 1],
			[0, 1],
			[0, 0.775],
			[0.04, 0.75],
			[0.12, 0.715],
			[0.195, 0.685],
			[0.2, 0.64],
			[0.19, 0.58],
			[0.175, 0.5],
			[0.17, 0.47],
			[0.2, 0.455],
			[0.26, 0.425],
			[0.3, 0.405],
			[0.36, 0.39],
			[0.4, 0.385],
			[0.395, 0.36],
			[0.385, 0.3],
			[0.4, 0.21],
		],
	},
	{
		from: "src/assets/collage/sources/christopher-and-aditya.jpg",
		to: "cutouts/christopher-and-aditya.webp",
		width: 420,
		local: true,
		photocopy: { ink: 0.5, local: 0.6, localSize: 28 },
		polygon: [
			[0, 0.86],
			[0.12, 0.79],
			[0.22, 0.7],
			[0.3, 0.64],
			[0.3, 0.55],
			[0.3, 0.45],
			[0.3, 0.37],
			[0.32, 0.33],
			[0.4, 0.3],
			[0.48, 0.3],
			[0.52, 0.34],
			[0.52, 0.4],
			[0.55, 0.42],
			[0.62, 0.42],
			[0.67, 0.45],
			[0.69, 0.55],
			[0.68, 0.7],
			[0.66, 0.78],
			[0.73, 0.76],
			[0.75, 0.8],
			[0.75, 0.95],
			[0.73, 1],
			[0, 1],
		],
	},
	{
		from: "Indieground Word Clippings/Words/gender-01.png",
		to: "cutouts/word-gender.webp",
		width: 360,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Word Clippings/Words/gay-01.png",
		to: "cutouts/word-gay.webp",
		width: 260,
		photocopy: { threshold: 0.38, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Word Clippings/Words/nervous-01.png",
		to: "cutouts/word-nervous.webp",
		width: 360,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Newspaper Clippings/Words & Titles/words-082.png",
		to: "cutouts/word-panic.webp",
		width: 300,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: `${PENS}/Shapes & Symbols/Crosses & Ticks/Cross-10.png`,
		to: "cross-1.webp",
		width: 300,
		mask: true,
	},
	{
		from: "src/assets/collage/sources/printer.webp",
		to: "cutouts/printer.webp",
		width: 300,
		local: true,
		photocopy: { ink: 0.6 },
		polygon: [
			[0.331, 0.243],
			[0.342, 0.181],
			[0.373, 0.173],
			[0.673, 0.172],
			[0.696, 0.217],
			[0.7, 0.269],
			[0.7, 0.373],
			[0.715, 0.38],
			[0.715, 0.776],
			[0.585, 0.8],
			[0.282, 0.795],
			[0.282, 0.38],
			[0.313, 0.37],
			[0.313, 0.269],
		],
	},
	{
		from: "src/assets/collage/sources/mtg-cards.webp",
		to: "cutouts/mtg-card-left.webp",
		width: 440,
		local: true,
		keepCanvas: true,
		photocopy: true,
		polygon: [
			[0.038, 0.19],
			[0.33, 0.07],
			[0.33, 0.9],
			[0.155, 0.955],
		],
	},
	{
		from: "src/assets/collage/sources/mtg-cards.webp",
		to: "cutouts/mtg-card-center.webp",
		width: 440,
		local: true,
		keepCanvas: true,
		photocopy: true,
		polygon: [
			[0.326, 0.03],
			[0.687, 0.03],
			[0.687, 0.972],
			[0.326, 0.972],
		],
	},
	{
		from: "src/assets/collage/sources/mtg-cards.webp",
		to: "cutouts/mtg-card-right.webp",
		width: 440,
		local: true,
		keepCanvas: true,
		photocopy: true,
		polygon: [
			[0.688, 0.05],
			[0.97, 0.195],
			[0.865, 0.955],
			[0.688, 0.89],
		],
	},
	{
		from: `${CUTOUTS}/Technology/vinyl-01.png`,
		to: "cutouts/vinyl.webp",
		width: 440,
		photocopy: { ink: 0.8 },
	},
	{
		from: "src/assets/collage/sources/n-train.webp",
		to: "cutouts/n-train.webp",
		width: 440,
		local: true,
		photocopy: true,
		polygon: [
			[0.09, 0.364],
			[0.15, 0.321],
			[0.248, 0.326],
			[0.3, 0.343],
			[0.586, 0.393],
			[0.752, 0.417],
			[0.962, 0.46],
			[0.965, 0.54],
			[0.865, 0.564],
			[0.752, 0.597],
			[0.6, 0.657],
			[0.526, 0.7],
			[0.42, 0.743],
			[0.338, 0.8],
			[0.316, 0.857],
			[0.158, 0.864],
			[0.135, 0.757],
			[0.081, 0.75],
			[0.079, 0.429],
		],
	},
	{
		from: `${CUTOUTS}/Technology/keyboard-01.png`,
		to: "cutouts/keyboard.webp",
		width: 440,
		photocopy: { ink: 0.35 },
	},
	{
		from: `${CUTOUTS}/Objects/padlock-01.png`,
		to: "cutouts/padlock.webp",
		width: 160,
		photocopy: true,
	},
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
		from: `${CUTOUTS}/Landscapes/road-04.png`,
		to: "scene-404/road.webp",
		width: 760,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/People Vintage/vintage-people-29.png`,
		to: "scene-404/searcher.webp",
		width: 520,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Mixed/sign-road-02.png`,
		to: "scene-404/sign-dead-end.webp",
		width: 280,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Mixed/sign-road-05.png`,
		to: "scene-404/sign-wrong-way.webp",
		width: 240,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Mixed/sign-road-21.png`,
		to: "scene-404/sign-detour.webp",
		width: 280,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Body Parts/eyeball-01.png`,
		to: "scene-404/eyeball.webp",
		width: 240,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Body Parts/hands-11.png`,
		to: "scene-404/hand-pointing.webp",
		width: 360,
		photocopy: true,
	},
	{
		from: `${CUTOUTS}/Objects/globe-01.png`,
		to: "scene-404/globe.webp",
		width: 220,
		photocopy: true,
	},
	{
		from: "Indieground Word Clippings/Words/lost-03.png",
		to: "scene-404/word-lost.webp",
		width: 420,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Word Clippings/Words/look-01.png",
		to: "scene-404/word-look.webp",
		width: 320,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Word Clippings/Words/where-01.png",
		to: "scene-404/word-where.webp",
		width: 340,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "Indieground Word Clippings/Words/nope-01.png",
		to: "scene-404/word-nope.webp",
		width: 300,
		photocopy: { threshold: 0.5, dropout: 0.15, streaks: 0 },
	},
	{
		from: "src/assets/collage/sources/label-maker.png",
		to: "cutouts/label-maker.webp",
		width: 560,
		local: true,
		photocopy: { ink: 0.36 },
		paint: [
			{
				color: "#a3332b",
				points: [
					[0.1, 0.562],
					[0.375, 0.508],
					[0.375, 0.588],
					[0.105, 0.632],
				],
			},
		],
		polygon: [
			[0.078, 0.556],
			[0.25, 0.524],
			[0.25, 0.455],
			[0.3, 0.435],
			[0.385, 0.42],
			[0.395, 0.37],
			[0.42, 0.32],
			[0.455, 0.28],
			[0.49, 0.25],
			[0.53, 0.232],
			[0.58, 0.225],
			[0.63, 0.24],
			[0.67, 0.27],
			[0.7, 0.31],
			[0.72, 0.36],
			[0.735, 0.4],
			[0.76, 0.41],
			[0.8, 0.425],
			[0.812, 0.45],
			[0.82, 0.55],
			[0.8, 0.575],
			[0.76, 0.59],
			[0.765, 0.62],
			[0.755, 0.68],
			[0.735, 0.74],
			[0.7, 0.79],
			[0.66, 0.825],
			[0.61, 0.845],
			[0.57, 0.845],
			[0.53, 0.838],
			[0.49, 0.805],
			[0.455, 0.758],
			[0.425, 0.708],
			[0.405, 0.668],
			[0.33, 0.655],
			[0.265, 0.645],
			[0.25, 0.63],
			[0.25, 0.612],
			[0.085, 0.645],
		],
	},
	{
		from: `${CUTOUTS}/Technology/recordplayer-01.png`,
		to: "cutouts/turntable.webp",
		width: 520,
		photocopy: true,
	},
];

const BONUS = "Indieground Word Clippings/Bonus Characters";
for (const variant of ["01", "02", "03", "04"]) {
	pieces.push({
		from: `${BONUS}/esclamation-${variant}.png`,
		to: `letters/exclamation-${variant}.webp`,
		height: 168,
		photocopy: { threshold: 0.45, dropout: 0.12, streaks: 0, specks: 0.0008 },
	});
}

for (const [source, variant] of [
	["01", "03"],
	["02", "04"],
]) {
	pieces.push({
		from: `${BONUS}/U-${source}.png`,
		to: `letters/U-${variant}.webp`,
		height: 168,
		photocopy: { threshold: 0.45, dropout: 0.12, streaks: 0, specks: 0.0008 },
	});
}

const PUNK = "Indieground Freebies Punkletters/Punk Letters";
for (const glyph of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") {
	for (const variant of ["01", "02"]) {
		pieces.push({
			from: `${PUNK}/${glyph}-${variant}.png`,
			to: `letters/${glyph}-${variant}.webp`,
			height: 168,
		});
	}
}

async function toMask(alpha, width, height) {
	const rgba = Buffer.alloc(width * height * 4);
	for (let i = 0; i < width * height; i++) rgba[i * 4 + 3] = alpha[i];
	return sharp(rgba, { raw: { width, height, channels: 4 } });
}

async function sticker(piece) {
	const next = random(piece.to);
	const size = piece.width;
	const corner = (x, y) =>
		`${x + (next() - 0.5) * size * 0.09},${y + (next() - 0.5) * size * 0.09}`;
	const inset = size * 0.07;
	const far = size - inset;
	const mid = size / 2;
	const outline = [
		corner(inset, inset),
		corner(mid, inset * 0.8),
		corner(far, inset),
		corner(far * 1.01, mid),
		corner(far, far),
		corner(mid, far * 1.01),
		corner(inset, far),
		corner(inset * 0.8, mid),
	].join(" ");
	let viewBox = "0 0 24 24";
	let body;
	if (piece.sticker.startsWith("mdi:")) {
		const icons = createRequire(import.meta.url)("@iconify-json/mdi/icons.json").icons;
		body = icons[piece.sticker.slice(4)].body;
	} else {
		const file = await readFile(path.resolve(import.meta.dirname, "..", piece.sticker), "utf8");
		viewBox = file.match(/viewBox="([^"]+)"/)[1];
		body = file.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>[\s\S]*$/, "");
	}
	const icon = size * 0.58;
	const offset = (size - icon) / 2;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
		<polygon points="${outline}" fill="#f4f1ea"/>
		<svg x="${offset}" y="${offset}" width="${icon}" height="${icon}" viewBox="${viewBox}" fill="#17141a" color="#17141a">${body}</svg>
	</svg>`;
	return sharp(Buffer.from(svg));
}

async function grain(piece) {
	const half = piece.width / 2;
	const crop = sharp(path.join(SOURCE, piece.grain))
		.extract({ left: 800, top: 800, width: 1600, height: 1600 })
		.resize(half, half)
		.grayscale();
	const { mean, stdev } = (await crop.clone().stats()).channels[0];
	const gain = 9 / stdev;
	const tile = await crop
		.linear(gain, 128 - gain * mean)
		.png()
		.toBuffer();
	const turned = (flip, flop) => {
		let copy = sharp(tile);
		if (flip) copy = copy.flip();
		if (flop) copy = copy.flop();
		return copy.toBuffer();
	};
	const sheet = await sharp({
		create: { width: piece.width, height: piece.width, channels: 3, background: "#808080" },
	})
		.composite([
			{ input: tile, left: 0, top: 0 },
			{ input: await turned(false, true), left: half, top: 0 },
			{ input: await turned(true, false), left: 0, top: half },
			{ input: await turned(true, true), left: half, top: half },
		])
		.png()
		.toBuffer();
	return sharp(sheet).grayscale();
}

async function load(piece) {
	if (piece.grain) return grain(piece);
	if (piece.sticker) return sticker(piece);
	const source = piece.local
		? path.resolve(import.meta.dirname, "..", piece.from)
		: path.join(SOURCE, piece.from);
	if (piece.polygon) {
		const upright = await sharp(source).rotate().toBuffer({ resolveWithObject: true });
		const { width, height } = upright.info;
		const points = piece.polygon.map(([x, y]) => `${x * width},${y * height}`).join(" ");
		const shape = Buffer.from(
			`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${points}"/></svg>`,
		);
		const paint = (piece.paint ?? []).map(({ color, points: area }) => ({
			input: Buffer.from(
				`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><polygon points="${area.map(([x, y]) => `${x * width},${y * height}`).join(" ")}" fill="${color}"/></svg>`,
			),
		}));
		const cut = await sharp(upright.data)
			.ensureAlpha()
			.composite([...paint, { input: shape, blend: "dest-in" }])
			.png()
			.toBuffer();
		return (piece.keepCanvas ? sharp(cut) : sharp(cut).trim()).resize({ width: piece.width });
	}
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
	let image = sharp(source).trim();
	if (piece.rotate)
		image = image.rotate(piece.rotate, { background: { r: 0, g: 0, b: 0, alpha: 0 } });
	const size = piece.height
		? { height: piece.height }
		: piece.rotate
			? { height: piece.width }
			: { width: piece.width };
	return image.resize(size);
}

if (write) await mkdir(OUT, { recursive: true });

const PHOTOCOPY = {
	ink: 0.45,
	softness: 0.1,
	edge: 1.2,
	grain: 0.16,
	grainSize: 1.1,
	dropout: 0.3,
	dropoutSize: 9,
	local: 0,
	localSize: 24,
	specks: 0.0015,
	streaks: 3,
	toner: [23, 20, 26],
	paper: [244, 241, 234],
};

function random(seedText) {
	let seed = [...seedText].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);
	return () => {
		seed = (seed + 0x6d2b79f5) >>> 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

async function blurred(values, width, height, sigma) {
	const bytes = Buffer.from(
		values.map((value) => Math.round(Math.min(1, Math.max(0, value)) * 255)),
	);
	const out = await sharp(bytes, { raw: { width, height, channels: 1 } })
		.blur(sigma)
		.toColourspace("b-w")
		.raw()
		.toBuffer();
	if (out.length !== values.length)
		throw new Error(`blur returned ${out.length} values for ${values.length}`);
	return Float32Array.from(out, (value) => value / 255);
}

async function cloud(next, width, height, sigma) {
	const noise = Float32Array.from({ length: width * height }, () => next());
	const soft = await blurred(noise, width, height, sigma);
	let min = 1;
	let max = 0;
	for (const value of soft) {
		min = Math.min(min, value);
		max = Math.max(max, value);
	}
	return soft.map((value) => (value - min) / (max - min || 1));
}

async function photocopy(image, settings, seedText) {
	const { data, info } = await image.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
	const { width, height } = info;
	const count = width * height;
	const next = random(seedText);

	const light = new Float32Array(count);
	const opaque = [];
	for (let i = 0; i < count; i++) {
		light[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
		if (data[i * 4 + 3] > 128) opaque.push(light[i]);
	}

	const area = settings.local ? await blurred(light, width, height, settings.localSize) : null;
	const soft = await blurred(light, width, height, 2);
	const grain = await cloud(next, width, height, settings.grainSize);
	for (let i = 0; i < count; i++) {
		light[i] += settings.edge * (light[i] - soft[i]) + settings.grain * (grain[i] - 0.5);
	}

	opaque.sort((a, b) => a - b);
	const threshold = settings.threshold ?? opaque[Math.floor(opaque.length * settings.ink)] ?? 0.5;
	const patches = await cloud(next, width, height, settings.dropoutSize);
	const streakAt = Array.from({ length: settings.streaks }, () => Math.floor(next() * width));

	const out = Buffer.alloc(count * 4);
	for (let i = 0; i < count; i++) {
		const cut = area ? threshold + settings.local * (area[i] - threshold) : threshold;
		const edge = (light[i] - (cut - settings.softness)) / (2 * settings.softness);
		let paper = Math.min(1, Math.max(0, edge));
		paper = paper * paper * (3 - 2 * paper);
		const thin = Math.max(0, patches[i] - 0.62) / 0.38;
		paper = Math.max(paper, settings.dropout * thin * (0.6 + 0.8 * grain[i]));
		const x = i % width;
		if (streakAt.some((column) => Math.abs(column - x) < 1)) paper = Math.max(paper, 0.22);
		if (next() < settings.specks) paper = Math.min(paper, 0.15);
		for (let channel = 0; channel < 3; channel++) {
			const mixed =
				settings.toner[channel] + (settings.paper[channel] - settings.toner[channel]) * paper;
			out[i * 4 + channel] = Math.round(mixed);
		}
		out[i * 4 + 3] = data[i * 4 + 3];
	}
	return sharp(out, { raw: { width, height, channels: 4 } });
}

for (const piece of pieces) {
	let image = await load(piece);
	if (piece.photocopy) {
		const settings = { ...PHOTOCOPY, ...(piece.photocopy === true ? {} : piece.photocopy) };
		image = await photocopy(image, settings, piece.to);
	}
	const options = piece.mask ? { alphaQuality: 90, quality: 1 } : { quality: 82 };
	const target = path.join(OUT, piece.to);
	if (write) await mkdir(path.dirname(target), { recursive: true });
	if (write) {
		const info = await image.webp(options).toFile(target);
		console.log(`wrote ${piece.to} ${info.width}x${info.height} ${(await stat(target)).size} B`);
	} else {
		const { data, info } = await image.webp(options).toBuffer({ resolveWithObject: true });
		console.log(`would write ${piece.to} ${info.width}x${info.height} ${data.length} B`);
	}
}

if (!write) console.log("Dry run. Pass --write to save the files.");
