import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as clsx } from "../_libs/clsx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes--E9PaQM6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PATCH_RADIUS = 8;
function averageRgb(pixels) {
	let r = 0;
	let g = 0;
	let b = 0;
	let count = 0;
	for (let i = 0; i < pixels.length; i += 4) {
		if ((pixels[i + 3] ?? 0) < 128) continue;
		r += pixels[i] ?? 0;
		g += pixels[i + 1] ?? 0;
		b += pixels[i + 2] ?? 0;
		count += 1;
	}
	if (count === 0) return null;
	return {
		r: r / count,
		g: g / count,
		b: b / count
	};
}
function rgbToHsl({ r, g, b }) {
	const red = clamp01(r / 255);
	const green = clamp01(g / 255);
	const blue = clamp01(b / 255);
	const max = Math.max(red, green, blue);
	const min = Math.min(red, green, blue);
	const l = (max + min) / 2;
	const delta = max - min;
	if (delta === 0) return {
		h: 0,
		s: 0,
		l
	};
	const s = delta / (1 - Math.abs(2 * l - 1));
	let h;
	if (max === red) h = (green - blue) / delta % 6;
	else if (max === green) h = (blue - red) / delta + 2;
	else h = (red - green) / delta + 4;
	h *= 60;
	if (h < 0) h += 360;
	return {
		h,
		s,
		l
	};
}
/** Nearest field-kit colour. Plain hues win over brass, gold, silver, and copper. */
function rgbToColorToken(rgb) {
	const { h, s, l } = rgbToHsl(rgb);
	if (l <= .14) return "black";
	if (s <= .16 && l >= .62 && l <= .86 && h >= 190 && h <= 250 && s >= .06) return "silver";
	if (s <= .1) {
		if (l >= .9) return "white";
		if (l >= .75 && s <= .05) return "colorless";
		if (l >= .82) return "white";
		if (l <= .2) return "black";
		return "grey";
	}
	if (h >= 18 && h <= 48 && l < .42) return "brown";
	if ((h <= 18 || h >= 340) && l >= .6 && s <= .78) return "pink";
	if (h >= 12 && h <= 34 && l >= .36 && l <= .58 && s >= .45 && s <= .7) return "copper";
	if (h <= 18 || h >= 345) return "red";
	if (h < 45) return "orange";
	if (h < 72) {
		if (h >= 55 && l >= .42 && l <= .66 && s >= .38 && s < .72) return "brass";
		if (h >= 40 && h < 56 && l >= .45 && l <= .66 && s >= .4 && s <= .75) return "gold";
		return "yellow";
	}
	if (h < 170) return "green";
	if (h < 255) return "blue";
	if (h < 295) return "purple";
	if (l >= .55 && s <= .65) return "pink";
	return "red";
}
/**
* Where a tap lands on an `object-contain` image, as 0–1 across the bitmap.
* Clicks in the letterbox are ignored.
*/
function containPoint(box, image, local) {
	if (box.width < 1 || box.height < 1 || image.width < 1 || image.height < 1) return null;
	const scale = Math.min(box.width / image.width, box.height / image.height);
	const drawnW = image.width * scale;
	const drawnH = image.height * scale;
	const offsetX = (box.width - drawnW) / 2;
	const offsetY = (box.height - drawnH) / 2;
	const x = local.x - offsetX;
	const y = local.y - offsetY;
	if (x < 0 || y < 0 || x > drawnW || y > drawnH) return null;
	return {
		x: x / drawnW,
		y: y / drawnH
	};
}
/** Averages a small patch. Ratios are 0–1 across the bitmap. Null if it cannot be read. */
function sampleImageAt(image, xRatio, yRatio) {
	const width = image.naturalWidth;
	const height = image.naturalHeight;
	if (width < 2 || height < 2) return null;
	if (!Number.isFinite(xRatio) || !Number.isFinite(yRatio)) return null;
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return null;
	try {
		context.drawImage(image, 0, 0, width, height);
		const cx = clampInt(Math.round(xRatio * (width - 1)), 0, width - 1);
		const cy = clampInt(Math.round(yRatio * (height - 1)), 0, height - 1);
		const x0 = Math.max(0, cx - PATCH_RADIUS);
		const y0 = Math.max(0, cy - PATCH_RADIUS);
		const patchW = Math.min(width - x0, 17);
		const patchH = Math.min(height - y0, 17);
		const rgb = averageRgb(context.getImageData(x0, y0, patchW, patchH).data);
		return rgb ? rgbToColorToken(rgb) : null;
	} catch {
		return null;
	}
}
function clamp01(value) {
	if (!Number.isFinite(value)) return 0;
	return Math.min(1, Math.max(0, value));
}
function clampInt(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
var REGION_ORDER = [
	"WA",
	"NT",
	"SA",
	"QLD",
	"NSW",
	"VIC",
	"TAS",
	"ACT"
];
var MAGNETIC_LABEL = {
	Strongly: "Leaps",
	Weakly: "Tugs",
	None: "No pull"
};
var DENSITY_LABEL = {
	Light: "Light",
	Average: "Average",
	Heavy: "Heavy",
	"Very heavy": "Very heavy"
};
var COLOR_LABEL = {
	colorless: "Colourless",
	white: "White",
	grey: "Grey",
	black: "Black",
	brown: "Brown",
	red: "Red",
	pink: "Pink",
	orange: "Orange",
	yellow: "Yellow",
	green: "Green",
	blue: "Blue",
	purple: "Purple",
	brass: "Brass",
	gold: "Gold",
	silver: "Silver",
	copper: "Copper"
};
var STREAK_LABEL = {
	white: "White",
	colorless: "Colourless",
	grey: "Grey",
	black: "Black",
	red: "Red",
	"red-brown": "Red-brown",
	brown: "Brown",
	"yellow-brown": "Yellow-brown",
	"pale-brown": "Pale brown",
	"greenish-black": "Greenish black",
	"pale-green": "Pale green",
	blue: "Blue",
	"lead-grey": "Lead grey",
	copper: "Copper",
	gold: "Gold"
};
var LUSTER_LABEL = {
	vitreous: "Vitreous",
	resinous: "Resinous",
	metallic: "Metallic",
	adamantine: "Adamantine",
	pearly: "Pearly",
	silky: "Silky",
	dull: "Dull",
	earthy: "Earthy",
	waxy: "Waxy",
	greasy: "Greasy",
	submetallic: "Submetallic"
};
var MOHS_STEPS = [
	1,
	1.5,
	2,
	2.5,
	3,
	3.5,
	4,
	4.5,
	5,
	5.5,
	6,
	6.5,
	7,
	7.5,
	8,
	8.5,
	9,
	10
];
var HARDNESS_PRESETS = [
	{
		id: "nail",
		label: "Fingernail scratches it",
		hint: "≤ 2.5",
		min: 1,
		max: 2.5
	},
	{
		id: "copper",
		label: "Copper scratches it",
		hint: "2.5–3.5",
		min: 2.5,
		max: 3.5
	},
	{
		id: "knife",
		label: "Knife scratches it",
		hint: "3.5–5.5",
		min: 3.5,
		max: 5.5
	},
	{
		id: "refuses",
		label: "Refuses a knife, will not mark glass",
		hint: "5.5–6",
		min: 5.5,
		max: 6
	},
	{
		id: "glass",
		label: "Scratches glass, not quartz",
		hint: "5.5–7",
		min: 5.5,
		max: 7
	},
	{
		id: "quartz",
		label: "Scratches quartz",
		hint: "≥ 7",
		min: 7,
		max: 10
	}
];
function formatMohs(min, max) {
	const n = (value) => Number.isInteger(value) ? String(value) : String(value);
	return min === max ? n(min) : `${n(min)}–${n(max)}`;
}
/**
* Eyedropper for one reference photo. A failed read leaves manual colour entry alone.
*/
function ColorSample({ photo, onApply, onClose }) {
	const [token, setToken] = (0, import_react.useState)(null);
	const [point, setPoint] = (0, import_react.useState)(null);
	const [message, setMessage] = (0, import_react.useState)(null);
	function pick(event) {
		const image = event.currentTarget;
		const rect = image.getBoundingClientRect();
		const natural = {
			width: image.naturalWidth,
			height: image.naturalHeight
		};
		const spot = containPoint({
			width: rect.width,
			height: rect.height
		}, natural, {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top
		});
		if (!spot || natural.width < 1 || natural.height < 1) return;
		const scale = Math.min(rect.width / natural.width, rect.height / natural.height);
		const drawnW = natural.width * scale;
		const drawnH = natural.height * scale;
		const offsetX = (rect.width - drawnW) / 2;
		const offsetY = (rect.height - drawnH) / 2;
		setPoint({
			x: (offsetX + spot.x * drawnW) / rect.width,
			y: (offsetY + spot.y * drawnH) / rect.height
		});
		const sampled = sampleImageAt(image, spot.x, spot.y);
		if (!sampled) {
			setToken(null);
			setMessage("This photo could not be sampled. Choose the colour by hand.");
			return;
		}
		setToken(sampled);
		setMessage(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: photo.uri,
					alt: "Reference photo. Tap a spot to sample its colour.",
					draggable: false,
					onPointerDown: pick,
					className: "aspect-[4/3] w-full rounded-2xl bg-surface object-contain"
				}), point ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow",
					style: {
						left: `${point.x * 100}%`,
						top: `${point.y * 100}%`
					}
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				"aria-live": "polite",
				children: message ?? (token ? COLOR_LABEL[token] : "Tap a spot on the photo.")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: !token,
					onClick: () => token && onApply("fresh", token),
					className: "min-h-11 flex-1 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary disabled:opacity-60",
					children: "Fresh face"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: !token,
					onClick: () => token && onApply("weathered", token),
					className: "min-h-11 flex-1 rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg disabled:opacity-60",
					children: "Weathered face"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onClose,
				className: "min-h-11 rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg",
				children: "Close"
			})
		]
	});
}
/**
* Crystal-form hook — Pass 8.
*
* A later shared viewer can call `crystalFormFor` and draw these faces,
* or replace them. This pass only has the seven crystal systems.
* Rocks, amorphous material, and unknown names return null.
* No network, and nothing here is scored.
*/
/** Closed faces, back to front, in a 88×72 space. */
var CRYSTAL_FORMS = {
	Cubic: [
		"M44 12 L66 24 L44 36 L22 24 Z",
		"M22 24 L44 36 L44 60 L22 48 Z",
		"M44 36 L66 24 L66 48 L44 60 Z"
	],
	Tetragonal: [
		"M44 8 L62 18 L44 28 L26 18 Z",
		"M26 18 L44 28 L44 62 L26 52 Z",
		"M44 28 L62 18 L62 52 L44 62 Z"
	],
	Orthorhombic: [
		"M46 16 L74 28 L46 38 L16 26 Z",
		"M16 26 L46 38 L46 56 L16 44 Z",
		"M46 38 L74 28 L74 46 L46 56 Z"
	],
	Hexagonal: [
		"M30 16 L50 12 L66 22 L58 34 L34 36 L18 24 Z",
		"M18 24 L34 36 L34 58 L18 46 Z",
		"M34 36 L58 34 L58 56 L34 58 Z",
		"M58 34 L66 22 L66 44 L58 56 Z"
	],
	Trigonal: [
		"M40 14 L64 20 L52 36 L24 28 Z",
		"M24 28 L52 36 L40 60 L14 48 Z",
		"M52 36 L64 20 L56 44 L40 60 Z"
	],
	Monoclinic: [
		"M48 12 L70 22 L48 34 L22 26 Z",
		"M22 26 L48 34 L40 58 L14 48 Z",
		"M48 34 L70 22 L62 46 L40 58 Z"
	],
	Triclinic: [
		"M46 16 L72 18 L50 34 L20 30 Z",
		"M20 30 L50 34 L38 60 L12 50 Z",
		"M50 34 L72 18 L64 40 L38 60 Z"
	]
};
/** Face paths for a crystal system, or null when this name has no form. */
function crystalFormFor(system) {
	return CRYSTAL_FORMS[system] ?? null;
}
Object.keys(CRYSTAL_FORMS);
/**
* Line drawing for a crystal system. Unknown names, rocks, and amorphous
* material get a short note and do not block the result.
*/
function CrystalForm({ system }) {
	const faces = crystalFormFor(system);
	if (!faces) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm leading-relaxed text-muted",
		children: "No crystal form."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 88 72",
		role: "img",
		"aria-label": `${system} crystal form`,
		className: "h-16 w-20 text-primary",
		children: faces.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d,
			fill: "currentColor",
			fillOpacity: "0.18",
			stroke: "currentColor",
			strokeWidth: "1.6",
			strokeLinejoin: "round"
		}, d))
	});
}
/** Mineral & rock field-kit models. Offline. No network types. */
var AUSTRALIAN_REGIONS = [
	"WA",
	"SA",
	"QLD",
	"NT",
	"VIC",
	"TAS",
	"NSW",
	"ACT"
];
var MAGNETIC_RESPONSES = [
	"Strongly",
	"Weakly",
	"None"
];
/** Field heft, not a measured specific gravity. */
var DENSITY_CLASSES = [
	"Light",
	"Average",
	"Heavy",
	"Very heavy"
];
var COLOR_TOKENS = [
	"colorless",
	"white",
	"grey",
	"black",
	"brown",
	"red",
	"pink",
	"orange",
	"yellow",
	"green",
	"blue",
	"purple",
	"brass",
	"gold",
	"silver",
	"copper"
];
var STREAK_TOKENS = [
	"white",
	"colorless",
	"grey",
	"black",
	"red",
	"red-brown",
	"brown",
	"yellow-brown",
	"pale-brown",
	"greenish-black",
	"pale-green",
	"blue",
	"lead-grey",
	"copper",
	"gold"
];
var LUSTER_TOKENS = [
	"vitreous",
	"resinous",
	"metallic",
	"adamantine",
	"pearly",
	"silky",
	"dull",
	"earthy",
	"waxy",
	"greasy",
	"submetallic"
];
/** Named field brackets. Numeric Mohs bounds, when set, take priority. */
var HARDNESS_BRACKETS = [
	"fingernail",
	"copper",
	"steel",
	"glass",
	"quartz"
];
/** Inclusive Mohs window each bracket stands for. Endpoints count as overlap. */
var HARDNESS_BRACKET_BOUNDS = {
	fingernail: {
		min: 1,
		max: 2.5
	},
	copper: {
		min: 2.5,
		max: 3.5
	},
	steel: {
		min: 3.5,
		max: 5.5
	},
	glass: {
		min: 5.5,
		max: 7
	},
	quartz: {
		min: 7,
		max: 10
	}
};
/**
* What a hand specimen actually shows. "Cubic" covers a blocky three-way break
* (galena, halite, anhydrite). It is not a claim about the crystal system.
*/
var CLEAVAGE_CLASSES = [
	"none",
	"poor",
	"one",
	"two-right",
	"two-oblique",
	"cubic",
	"rhombic",
	"octahedral"
];
var FRACTURE_CLASSES = [
	"conchoidal",
	"uneven",
	"splintery",
	"earthy",
	"hackly",
	"granular"
];
var CRYSTAL_HABITS = [
	"massive",
	"granular",
	"prismatic",
	"bladed",
	"platy",
	"fibrous",
	"cubic",
	"botryoidal",
	"earthy",
	"dendritic",
	"banded"
];
/**
* Practical field order. Location is last on purpose: it only reorders,
* and it never removes a candidate. Fracture is asked with cleavage.
*/
var OBSERVATION_FLOW = [
	"magnetic",
	"hardness",
	"streak",
	"luster",
	"cleavage",
	"density",
	"color",
	"habit",
	"location"
];
/** Reference photo only. Not sampled for colour, and not used in scoring. */
var PHOTO_LIGHTS = [
	"ambient",
	"shade",
	"flash"
];
/**
* Local field log — Pass 6.
*
* A saved entry is the observation the engine already scored, plus the time
* and an optional note. Photos are copied in as data URLs so they outlive
* the session. IndexedDB is the on-device store. Nothing leaves the device.
* A failed write returns null and leaves identification alone.
*/
var DB_NAME = "fieldkit-log";
var STORE = "entries";
var NOTES_LIMIT = 400;
function createEntry(observation, notes, savedAt = Date.now(), id = newId()) {
	return {
		id,
		savedAt,
		notes: cleanNotes(notes),
		observation: copyObservation(observation)
	};
}
/** Drops a record that is not a field entry. Bad photos are skipped, not fatal. */
function parseEntry(value) {
	if (!value || typeof value !== "object") return null;
	const record = value;
	const id = typeof record.id === "string" ? record.id.trim() : "";
	if (id.length < 1 || id.length > 80) return null;
	const savedAt = record.savedAt;
	if (typeof savedAt !== "number" || !Number.isFinite(savedAt)) return null;
	if (!record.observation || typeof record.observation !== "object") return null;
	return {
		id,
		savedAt,
		notes: cleanNotes(typeof record.notes === "string" ? record.notes : ""),
		observation: parseObservation(record.observation)
	};
}
function summarize(entry) {
	return {
		id: entry.id,
		savedAt: entry.savedAt,
		notes: entry.notes,
		photoCount: entry.observation.photos?.length ?? 0,
		magnetic: entry.observation.magnetic,
		streak: entry.observation.streak,
		region: entry.observation.region,
		color: entry.observation.color,
		colorFresh: entry.observation.colorFresh,
		colorWeathered: entry.observation.colorWeathered
	};
}
/** Null when the store throws. The caller keeps identifying. */
async function rememberObservation(log, observation, notes) {
	try {
		return await log.save(observation, notes);
	} catch {
		return null;
	}
}
function createBrowserLog() {
	return {
		async list() {
			const db = await openDb();
			try {
				return (await getAll(db)).flatMap((row) => {
					const entry = parseEntry(row);
					return entry ? [summarize(entry)] : [];
				}).sort((a, b) => b.savedAt - a.savedAt || a.id.localeCompare(b.id));
			} finally {
				db.close();
			}
		},
		async read(id) {
			const db = await openDb();
			try {
				return parseEntry(await getOne(db, id));
			} finally {
				db.close();
			}
		},
		async save(observation, notes, savedAt) {
			const entry = parseEntry(createEntry(observation, notes, savedAt));
			if (!entry) throw new Error("field log");
			const db = await openDb();
			try {
				const tx = db.transaction(STORE, "readwrite");
				tx.objectStore(STORE).put(entry);
				await transactionDone(tx);
				return entry;
			} finally {
				db.close();
			}
		},
		async remove(id) {
			const db = await openDb();
			try {
				const tx = db.transaction(STORE, "readwrite");
				tx.objectStore(STORE).delete(id);
				await transactionDone(tx);
			} finally {
				db.close();
			}
		}
	};
}
function copyObservation(observation) {
	const photos = observation.photos?.map((photo) => ({ ...photo }));
	return {
		...observation,
		photos: photos && photos.length > 0 ? photos : void 0
	};
}
function parseObservation(record) {
	const hardnessMin = oneNumber$1(record.hardnessMin);
	const hardnessMax = oneNumber$1(record.hardnessMax);
	return {
		magnetic: oneOf$1(record.magnetic, MAGNETIC_RESPONSES),
		hardnessMin,
		hardnessMax,
		hardnessBracket: hardnessMin == null && hardnessMax == null ? oneOf$1(record.hardnessBracket, HARDNESS_BRACKETS) : void 0,
		streak: oneOf$1(record.streak, STREAK_TOKENS),
		luster: oneOf$1(record.luster, LUSTER_TOKENS),
		cleavage: oneOf$1(record.cleavage, CLEAVAGE_CLASSES),
		fracture: oneOf$1(record.fracture, FRACTURE_CLASSES),
		densityClass: oneOf$1(record.densityClass, DENSITY_CLASSES),
		color: oneOf$1(record.color, COLOR_TOKENS),
		colorFresh: oneOf$1(record.colorFresh, COLOR_TOKENS),
		colorWeathered: oneOf$1(record.colorWeathered, COLOR_TOKENS),
		weathered: record.weathered === true ? true : void 0,
		habit: oneOf$1(record.habit, CRYSTAL_HABITS),
		region: oneOf$1(record.region, AUSTRALIAN_REGIONS),
		isRock: record.isRock === true ? true : record.isRock === false ? false : void 0,
		photos: parsePhotos(record.photos)
	};
}
function parsePhotos(value) {
	if (!Array.isArray(value)) return void 0;
	const photos = [];
	for (const item of value) {
		if (!item || typeof item !== "object") continue;
		const photo = item;
		const id = typeof photo.id === "string" ? photo.id.trim() : "";
		const uri = typeof photo.uri === "string" ? photo.uri : "";
		const light = oneOf$1(photo.light, PHOTO_LIGHTS);
		const takenAt = photo.takenAt;
		if (id.length < 1 || id.length > 80) continue;
		if (!uri.startsWith("data:image/") || uri.length > 8e6) continue;
		if (!light) continue;
		if (typeof takenAt !== "number" || !Number.isFinite(takenAt)) continue;
		photos.push({
			id,
			uri,
			light,
			takenAt
		});
	}
	return photos.length > 0 ? photos : void 0;
}
function cleanNotes(notes) {
	return notes.trim().slice(0, NOTES_LIMIT);
}
function oneOf$1(value, allowed) {
	return typeof value === "string" && allowed.includes(value) ? value : void 0;
}
function oneNumber$1(value) {
	return typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 10 ? value : void 0;
}
function newId() {
	const random = globalThis.crypto?.randomUUID?.();
	if (random) return random;
	return `log-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function openDb() {
	if (typeof indexedDB === "undefined") return Promise.reject(/* @__PURE__ */ new Error("field log"));
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? /* @__PURE__ */ new Error("field log"));
	});
}
function getAll(db) {
	return new Promise((resolve, reject) => {
		const request = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
		request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
		request.onerror = () => reject(request.error ?? /* @__PURE__ */ new Error("field log"));
	});
}
function getOne(db, id) {
	return new Promise((resolve, reject) => {
		const request = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error ?? /* @__PURE__ */ new Error("field log"));
	});
}
function transactionDone(tx) {
	return new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error ?? /* @__PURE__ */ new Error("field log"));
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("field log"));
	});
}
var fieldLog = createBrowserLog();
/**
* Save and reopen observations already on this device.
* A storage failure is a message. Identification is left running.
*/
function FieldLogPanel({ observation, notes, onNotes, onOpen }) {
	const [entries, setEntries] = (0, import_react.useState)([]);
	const [message, setMessage] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [pendingDelete, setPendingDelete] = (0, import_react.useState)(null);
	async function refresh() {
		try {
			setEntries(await fieldLog.list());
		} catch {
			setMessage("The field log could not be read. Identification still works.");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, []);
	async function save() {
		if (busy) return;
		setBusy(true);
		if (!await rememberObservation(fieldLog, observation, notes)) {
			setMessage("The field log could not be saved. Identification still works.");
			setBusy(false);
			return;
		}
		try {
			setEntries(await fieldLog.list());
			setMessage("Saved on this device.");
		} catch {
			setMessage("Saved, but the list could not be refreshed.");
		}
		setBusy(false);
	}
	async function open(id) {
		try {
			const entry = await fieldLog.read(id);
			if (!entry) {
				setMessage("That entry is no longer on this device.");
				await refresh();
				return;
			}
			onOpen(entry);
			setMessage(null);
		} catch {
			setMessage("That entry could not be opened. Identification still works.");
		}
	}
	async function remove(id) {
		try {
			await fieldLog.remove(id);
			setPendingDelete(null);
			await refresh();
		} catch {
			setMessage("That entry could not be deleted. Identification still works.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm text-muted",
					children: "Notes"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: notes,
					maxLength: 400,
					rows: 3,
					onChange: (event) => onNotes(event.target.value),
					placeholder: "Optional. Creek bank, north side.",
					className: "min-h-11 w-full resize-y rounded-2xl border border-line bg-surface px-3 py-2 text-sm text-fg"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void save(),
				disabled: busy,
				className: "min-h-11 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary disabled:opacity-60",
				children: busy ? "Saving…" : "Save to field log"
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				"aria-live": "polite",
				children: message
			}) : null,
			entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				children: "Nothing saved yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: entries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-line bg-surface px-3 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-fg",
							children: formatSaved(entry.savedAt)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm leading-relaxed break-words text-muted",
							children: summaryLine(entry)
						}),
						entry.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm leading-relaxed break-words text-fg",
							children: entry.notes
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void open(entry.id),
								className: "min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg",
								children: "Open"
							}), pendingDelete === entry.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void remove(entry.id),
								className: "min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg",
								children: "Confirm delete"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setPendingDelete(entry.id),
								className: "min-h-11 flex-1 rounded-2xl border border-line bg-bg px-3 text-sm font-medium text-fg",
								children: "Delete"
							})]
						})
					]
				}, entry.id))
			})
		]
	});
}
function summaryLine(entry) {
	const parts = [];
	if (entry.magnetic) parts.push(MAGNETIC_LABEL[entry.magnetic]);
	if (entry.streak) parts.push(`${STREAK_LABEL[entry.streak]} streak`);
	if (entry.colorFresh) parts.push(COLOR_LABEL[entry.colorFresh]);
	else if (entry.color) parts.push(COLOR_LABEL[entry.color]);
	if (entry.colorWeathered && entry.colorWeathered !== entry.colorFresh) parts.push(`${COLOR_LABEL[entry.colorWeathered]} weathered`);
	if (entry.region) parts.push(entry.region);
	if (entry.photoCount === 1) parts.push("1 photo");
	else if (entry.photoCount > 1) parts.push(`${entry.photoCount} photos`);
	return parts.join(" · ") || "No tests recorded";
}
function formatSaved(savedAt) {
	return new Date(savedAt).toLocaleString("en-AU", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "numeric",
		minute: "2-digit"
	});
}
function magnitudeUt(vector) {
	return Math.hypot(vector.x, vector.y, vector.z);
}
function mapMagneticDeviation(deviationUt) {
	if (!Number.isFinite(deviationUt)) return "None";
	const deviation = Math.abs(deviationUt);
	if (deviation >= 65) return "Strongly";
	if (deviation >= 12) return "Weakly";
	return "None";
}
function classifyMagneticWindows(baseline, sample) {
	const baselineProblem = windowProblem(baseline);
	const sampleProblem = windowProblem(sample);
	const problem = baselineProblem ?? sampleProblem;
	if (problem) return {
		ok: false,
		reason: problem
	};
	const baselineUt = meanMagnitude(baseline);
	const sampleUt = meanMagnitude(sample);
	const deviationUt = Math.abs(sampleUt - baselineUt);
	return {
		ok: true,
		reading: {
			response: mapMagneticDeviation(deviationUt),
			deviationUt,
			baselineUt,
			sampleUt
		}
	};
}
function collectMagneticWindow(port, durationMs, signal) {
	if (signal?.aborted) return Promise.reject(abortError());
	if (!port.available()) return Promise.reject(/* @__PURE__ */ new Error("unavailable"));
	return new Promise((resolve, reject) => {
		const samples = [];
		let settled = false;
		let stop = () => {};
		const close = () => {
			signal?.removeEventListener("abort", onAbort);
			stop();
		};
		const finish = (fn) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			close();
			fn();
		};
		const onAbort = () => finish(() => reject(abortError()));
		const timer = setTimeout(() => finish(() => resolve(samples)), durationMs);
		signal?.addEventListener("abort", onAbort, { once: true });
		try {
			stop = port.listen((vector) => {
				if (!finiteVector(vector)) return;
				samples.push(vector);
			}, () => finish(() => reject(/* @__PURE__ */ new Error("unavailable"))));
		} catch {
			finish(() => reject(/* @__PURE__ */ new Error("unavailable")));
		}
	});
}
/**
* Live device sensor. Returns an unavailable port when the runtime has no
* Magnetometer, including a non-secure page or a browser that never shipped it.
*/
function createBrowserMagnetometer() {
	const Ctor = readMagnetometerConstructor();
	return {
		available() {
			return Ctor != null;
		},
		listen(onReading, onError) {
			if (!Ctor) return () => {};
			let sensor;
			try {
				sensor = new Ctor({ frequency: 20 });
			} catch {
				onError?.();
				return () => {};
			}
			const onReadingEvent = () => {
				if (sensor.x == null || sensor.y == null || sensor.z == null) return;
				onReading({
					x: sensor.x,
					y: sensor.y,
					z: sensor.z
				});
			};
			const onSensorError = () => {
				try {
					sensor.stop();
				} catch {}
				onError?.();
			};
			sensor.addEventListener("reading", onReadingEvent);
			sensor.addEventListener("error", onSensorError);
			try {
				sensor.start();
			} catch {
				sensor.removeEventListener("reading", onReadingEvent);
				sensor.removeEventListener("error", onSensorError);
				onError?.();
				return () => {};
			}
			return () => {
				sensor.removeEventListener("reading", onReadingEvent);
				sensor.removeEventListener("error", onSensorError);
				try {
					sensor.stop();
				} catch {}
			};
		}
	};
}
function readMagnetometerConstructor() {
	const host = globalThis;
	return typeof host.Magnetometer === "function" ? host.Magnetometer : null;
}
function windowProblem(samples) {
	if (samples.length < 4) return "empty";
	if (magnitudeSpread(samples) > 40) return "noisy";
	return null;
}
function meanMagnitude(samples) {
	return samples.reduce((sum, vector) => sum + magnitudeUt(vector), 0) / samples.length;
}
function magnitudeSpread(samples) {
	const magnitudes = samples.map(magnitudeUt);
	return Math.max(...magnitudes) - Math.min(...magnitudes);
}
function finiteVector(vector) {
	return Number.isFinite(vector.x) && Number.isFinite(vector.y) && Number.isFinite(vector.z);
}
function abortError() {
	return new DOMException("The magnetometer sample was cancelled.", "AbortError");
}
/**
* Minimum trigger for a magnetometer sample. The result is written into the
* same Observation field the chips already set. Manual choice still wins if
* the sensor is missing or the user overrides it.
*/
function MagnetRead({ value, onReading }) {
	const [phase, setPhase] = (0, import_react.useState)("idle");
	const [detail, setDetail] = (0, import_react.useState)(null);
	const baselineRef = (0, import_react.useRef)([]);
	const committedRef = (0, import_react.useRef)(null);
	const abortRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		return () => abortRef.current?.abort();
	}, []);
	(0, import_react.useEffect)(() => {
		if (phase === "done" && value !== committedRef.current) {
			setPhase("idle");
			setDetail(null);
		}
	}, [phase, value]);
	async function begin() {
		abortRef.current?.abort();
		const port = createBrowserMagnetometer();
		if (!port.available()) {
			setPhase("unavailable");
			setDetail("No magnetometer on this device. Choose leaps, tug, or no pull.");
			return;
		}
		const controller = new AbortController();
		abortRef.current = controller;
		setPhase("baseline");
		setDetail("Hold the phone still, with the rock away from it.");
		try {
			const baseline = await collectMagneticWindow(port, 700, controller.signal);
			if (controller.signal.aborted) return;
			const verdict = classifyMagneticWindows(baseline, baseline);
			if (!verdict.ok) {
				failWindow(verdict.reason);
				return;
			}
			baselineRef.current = baseline;
			setPhase("ready");
			setDetail("Touch the rock to the top of the phone, then take the reading.");
		} catch (error) {
			if (isAbort(error)) return;
			setPhase("unavailable");
			setDetail("No magnetometer on this device. Choose leaps, tug, or no pull.");
		}
	}
	async function sampleNow() {
		const port = createBrowserMagnetometer();
		const controller = new AbortController();
		abortRef.current?.abort();
		abortRef.current = controller;
		setPhase("sample");
		setDetail("Keep the rock against the phone.");
		try {
			const sample = await collectMagneticWindow(port, 700, controller.signal);
			if (controller.signal.aborted) return;
			const verdict = classifyMagneticWindows(baselineRef.current, sample);
			if (!verdict.ok) {
				failWindow(verdict.reason);
				return;
			}
			committedRef.current = verdict.reading.response;
			onReading(verdict.reading.response);
			setPhase("done");
			setDetail(`${MAGNETIC_LABEL[verdict.reading.response]} · ${Math.round(verdict.reading.deviationUt)} µT above the background`);
		} catch (error) {
			if (isAbort(error)) return;
			setPhase("unavailable");
			setDetail("No magnetometer on this device. Choose leaps, tug, or no pull.");
		}
	}
	function failWindow(reason) {
		if (reason === "noisy") {
			setPhase("noisy");
			setDetail("That reading jumped around. Hold still and try again.");
			return;
		}
		setPhase("unavailable");
		setDetail("No magnetometer on this device. Choose leaps, tug, or no pull.");
	}
	const busy = phase === "baseline" || phase === "sample";
	const label = phase === "baseline" ? "Reading the background…" : phase === "ready" ? "Take reading" : phase === "sample" ? "Hold it there…" : "Read with the phone";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: phase === "ready" ? () => void sampleNow() : () => void begin(),
			disabled: busy,
			className: clsx("flex min-h-11 w-full items-center justify-center rounded-2xl border px-3 text-sm font-medium transition-colors duration-200 disabled:opacity-60", phase === "ready" ? "border-primary-deep bg-primary-deep text-on-primary" : "border-line bg-surface text-fg"),
			children: label
		}), detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm leading-relaxed text-muted",
			"aria-live": "polite",
			children: detail
		}) : null]
	});
}
function isAbort(error) {
	return error instanceof DOMException && error.name === "AbortError";
}
var PHOTO_LIGHT_LABEL = {
	ambient: "Ambient",
	shade: "Shade",
	flash: "Flashlight"
};
var MAX_EDGE = 960;
function cameraFailure(error) {
	if (error instanceof DOMException) {
		if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError" || error.name === "SecurityError") return "denied";
	}
	return "unavailable";
}
async function openCamera() {
	const media = typeof navigator === "undefined" ? void 0 : navigator.mediaDevices;
	if (!media?.getUserMedia) return "unavailable";
	try {
		return sessionFrom(await media.getUserMedia(environmentConstraints()));
	} catch (error) {
		if (cameraFailure(error) === "denied") return "denied";
		try {
			return sessionFrom(await media.getUserMedia({
				video: true,
				audio: false
			}));
		} catch (retry) {
			return cameraFailure(retry);
		}
	}
}
/** Draws the current frame. Returns null if the preview has no picture yet. */
function takePhoto(video, light, now = Date.now()) {
	const width = video.videoWidth;
	const height = video.videoHeight;
	if (width < 2 || height < 2) return null;
	const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(width * scale));
	canvas.height = Math.max(1, Math.round(height * scale));
	const context = canvas.getContext("2d");
	if (!context) return null;
	context.drawImage(video, 0, 0, canvas.width, canvas.height);
	const uri = canvas.toDataURL("image/jpeg", .72);
	if (!uri.startsWith("data:image/jpeg")) return null;
	return {
		id: photoId(),
		uri,
		light,
		takenAt: now
	};
}
function environmentConstraints() {
	return {
		audio: false,
		video: { facingMode: { ideal: "environment" } }
	};
}
function sessionFrom(stream) {
	const track = stream.getVideoTracks()[0];
	return {
		stream,
		stop() {
			for (const item of stream.getTracks()) item.stop();
		},
		async setFlash(on) {
			if (!track) return false;
			if (!(track.getCapabilities?.())?.torch) return false;
			try {
				await track.applyConstraints({ advanced: [{ torch: on }] });
				return true;
			} catch {
				return false;
			}
		}
	};
}
function photoId() {
	const random = globalThis.crypto?.randomUUID?.();
	if (random) return random;
	return `photo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
/**
* Minimal capture trigger. Photos already taken stay if the user closes
* the preview; closing before the shutter changes nothing.
*/
function PhotoCapture({ photos, onChange, onSample }) {
	const videoRef = (0, import_react.useRef)(null);
	const sessionRef = (0, import_react.useRef)(null);
	const [live, setLive] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [light, setLight] = (0, import_react.useState)("ambient");
	const [message, setMessage] = (0, import_react.useState)(null);
	const [flashNote, setFlashNote] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		return () => sessionRef.current?.stop();
	}, []);
	(0, import_react.useEffect)(() => {
		const video = videoRef.current;
		const session = sessionRef.current;
		if (!live || !video || !session) return;
		video.srcObject = session.stream;
		video.play().catch(() => {
			setMessage("The preview did not start. You can close this and keep working.");
		});
		return () => {
			video.srcObject = null;
		};
	}, [live]);
	async function start() {
		if (busy || live) return;
		setBusy(true);
		setMessage(null);
		const opened = await openCamera();
		setBusy(false);
		if (opened === "denied") {
			setMessage("Camera permission was denied. The rest of the kit still works.");
			return;
		}
		if (opened === "unavailable") {
			setMessage("No camera is available on this device. The rest of the kit still works.");
			return;
		}
		sessionRef.current = opened;
		setLight("ambient");
		setFlashNote(null);
		setLive(true);
	}
	async function chooseLight(next) {
		setLight(next);
		const session = sessionRef.current;
		if (!session) return;
		if (next !== "flash") {
			await session.setFlash(false);
			setFlashNote(null);
			return;
		}
		const on = await session.setFlash(true);
		setFlashNote(on ? "Flashlight is on." : "This camera has no flashlight. The photo is still tagged flashlight.");
	}
	function shutter() {
		const video = videoRef.current;
		if (!video) return;
		try {
			const photo = takePhoto(video, light);
			if (!photo) {
				setMessage("The camera has no picture yet. Hold still and try again.");
				return;
			}
			setMessage(null);
			onChange([...photos, photo]);
		} catch {
			setMessage("That photo was not saved. The ones already taken are still here.");
		}
	}
	function cancel() {
		sessionRef.current?.stop();
		sessionRef.current = null;
		setLive(false);
		setFlashNote(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			live ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
						ref: videoRef,
						muted: true,
						playsInline: true,
						autoPlay: true,
						className: "aspect-[4/3] w-full rounded-2xl bg-black object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: PHOTO_LIGHTS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": light === value,
							onClick: () => void chooseLight(value),
							className: clsx("min-h-11 rounded-full border px-3 text-sm font-medium transition-colors duration-200", light === value ? "border-primary-deep bg-primary-deep text-on-primary" : "border-line bg-surface text-fg"),
							children: PHOTO_LIGHT_LABEL[value]
						}, value))
					}),
					flashNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-relaxed text-muted",
						children: flashNote
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: shutter,
							className: "min-h-11 flex-1 rounded-2xl border border-primary-deep bg-primary-deep px-3 text-sm font-medium text-on-primary",
							children: "Take photo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: cancel,
							className: "min-h-11 rounded-2xl border border-line bg-surface px-4 text-sm font-medium text-fg",
							children: "Cancel"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void start(),
				disabled: busy,
				className: "flex min-h-11 w-full items-center justify-center rounded-2xl border border-line bg-surface px-3 text-sm font-medium text-fg disabled:opacity-60",
				children: busy ? "Asking for the camera…" : "Add a photo"
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				"aria-live": "polite",
				children: message
			}) : null,
			photos.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: photos.map((photo, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "w-16 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: photo.uri,
							alt: `${PHOTO_LIGHT_LABEL[photo.light]} reference ${index + 1}`,
							className: "h-16 w-16 rounded-xl object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-xs text-muted",
							children: PHOTO_LIGHT_LABEL[photo.light]
						}),
						onSample ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSample(photo),
							className: "mt-1 min-h-11 w-full text-xs font-medium text-fg",
							children: "Sample"
						}) : null
					]
				}, photo.id))
			}) : null
		]
	});
}
/**
* Chemistry bridge — Pass 9.
*
* `createChemistryBridge` is the only entry the kit needs. Omit the second
* argument and it reads the embedded dataset. Pass a bench and each call
* prefers that bench, then the embedded value when the bench returns null
* or throws. Nothing here scores, stores, or uses the network.
*/
function createEmbeddedChemistryBridge(lookup) {
	return {
		getFormula(mineralId) {
			return lookup.byId(mineralId)?.formula ?? null;
		},
		getCrystalSystem(mineralId) {
			return lookup.byId(mineralId)?.crystalSystem ?? null;
		},
		openStructureViewer(mineralId) {
			return lookup.byId(mineralId)?.crystalSystem ?? null;
		}
	};
}
/** Local bridge, or a local bridge that asks an optional bench first. */
function createChemistryBridge(lookup, external) {
	const local = createEmbeddedChemistryBridge(lookup);
	if (!external) return local;
	return {
		getFormula: (id) => prefer(() => external.getFormula(id), () => local.getFormula(id)),
		getCrystalSystem: (id) => prefer(() => external.getCrystalSystem(id), () => local.getCrystalSystem(id)),
		openStructureViewer: (id) => prefer(() => external.openStructureViewer(id), () => local.openStructureViewer(id))
	};
}
function formulaFrom(bridge, mineral) {
	return textFrom(() => bridge.getFormula(mineral.id)) ?? mineral.formula;
}
function crystalSystemFrom(bridge, mineral) {
	return textFrom(() => bridge.getCrystalSystem(mineral.id)) ?? mineral.crystalSystem;
}
/** System name for the local crystal-form drawing. */
function structureFrom(bridge, mineral) {
	return textFrom(() => bridge.openStructureViewer(mineral.id)) ?? mineral.crystalSystem;
}
function prefer(primary, fallback) {
	return textFrom(primary) ?? textFrom(fallback);
}
function textFrom(read) {
	try {
		const value = read();
		if (typeof value !== "string" || !value.trim()) return null;
		return value;
	} catch {
		return null;
	}
}
/**
* Field reading of the catalog's free-text cleavage. A string can carry more
* than one class when the rock shows both a mineral cleavage and a parting.
*/
function cleavageOf(text) {
	const source = text.toLowerCase();
	const found = [];
	const add = (value) => {
		if (!found.includes(value)) found.push(value);
	};
	if (/rhombohedr/.test(source)) add("rhombic");
	if (/octahedr/.test(source)) add("octahedral");
	if (/cubic/.test(source)) add("cubic");
	if (/60°/.test(source) && /120°/.test(source)) add("two-oblique");
	if (/90°/.test(source) && !/cubic/.test(source) && !/60°/.test(source)) add("two-right");
	if (/two prismatic|two perfect|good second|two directions/.test(source) && !found.includes("two-oblique") && !found.includes("two-right")) add("two-right");
	if (/three directions/.test(source) && !found.includes("rhombic") && !found.includes("cubic")) add("cubic");
	if (/basal|sheets are elastic|flakes|schistosity|slaty cleavage|fissile|one perfect|one distinct|one direction/.test(source)) add("one");
	if (/several directions/.test(source) && found.length === 0) add("poor");
	if (/\bdistinct\b/.test(source) && found.length === 0) add("poor");
	if (/obscure|earthy/.test(source) && found.length === 0) add("poor");
	if (/\bpoor\b/.test(source)) add("poor");
	if (/\bnone\b|not a mineral cleavage|parting along bands/.test(source)) add("none");
	if (found.length === 0) add("poor");
	return found;
}
function fractureOf(text) {
	const source = text.toLowerCase();
	const found = [];
	const add = (value) => {
		if (!found.includes(value)) found.push(value);
	};
	if (/conchoidal|subconchoidal/.test(source)) add("conchoidal");
	if (/splintery/.test(source)) add("splintery");
	if (/hackly/.test(source)) add("hackly");
	if (/earthy/.test(source)) add("earthy");
	if (/granular|sugary|around the grains/.test(source)) add("granular");
	if (/uneven/.test(source)) add("uneven");
	if (found.length === 0) add("uneven");
	return found;
}
var CLEAVAGE_NEAR = {
	none: ["poor"],
	poor: ["none", "one"],
	one: ["poor"],
	"two-right": ["two-oblique"],
	"two-oblique": ["two-right"],
	cubic: ["rhombic"],
	rhombic: ["cubic"],
	octahedral: []
};
var FRACTURE_NEAR = {
	conchoidal: ["uneven"],
	uneven: [
		"conchoidal",
		"splintery",
		"granular"
	],
	splintery: ["uneven"],
	earthy: ["granular", "uneven"],
	hackly: [],
	granular: ["uneven", "earthy"]
};
var HABIT_GROUPS = [
	[
		"massive",
		"granular",
		"earthy"
	],
	["prismatic", "bladed"],
	["platy", "bladed"],
	["fibrous", "bladed"],
	["cubic", "granular"],
	["botryoidal", "massive"],
	["dendritic", "massive"],
	["banded", "massive"]
];
function cleavageNear(a, b) {
	return a !== b && CLEAVAGE_NEAR[a].includes(b);
}
function fractureNear(a, b) {
	return a !== b && FRACTURE_NEAR[a].includes(b);
}
function habitNear(a, b) {
	if (a === b) return false;
	return HABIT_GROUPS.some((group) => group.includes(a) && group.includes(b));
}
/** Hand-specimen habits. Used only as a soft score, never as a filter. */
var HABITS = {
	quartz: ["prismatic", "massive"],
	orthoclase: ["massive", "prismatic"],
	plagioclase: ["massive", "prismatic"],
	muscovite: ["platy"],
	biotite: ["platy"],
	calcite: ["massive", "prismatic"],
	dolomite: ["massive", "granular"],
	gypsum: [
		"massive",
		"fibrous",
		"platy"
	],
	hematite: [
		"massive",
		"earthy",
		"platy",
		"botryoidal"
	],
	magnetite: ["massive", "granular"],
	goethite: [
		"earthy",
		"botryoidal",
		"fibrous"
	],
	pyrite: ["cubic", "massive"],
	chalcopyrite: ["massive"],
	galena: ["cubic", "massive"],
	sphalerite: ["massive", "granular"],
	cassiterite: ["massive", "prismatic"],
	tourmaline: ["prismatic"],
	garnet: ["granular"],
	olivine: ["granular"],
	augite: ["prismatic"],
	hornblende: ["prismatic", "bladed"],
	chlorite: ["platy"],
	halite: ["cubic"],
	fluorite: ["cubic"],
	apatite: ["prismatic", "massive"],
	beryl: ["prismatic"],
	topaz: ["prismatic"],
	zircon: ["prismatic"],
	rutile: ["prismatic"],
	ilmenite: ["massive", "platy"],
	chromite: ["massive", "granular"],
	pyrrhotite: ["massive"],
	malachite: ["botryoidal", "banded"],
	azurite: ["massive", "prismatic"],
	gold: ["massive", "dendritic"],
	copper: ["massive", "dendritic"],
	graphite: ["platy", "massive"],
	molybdenite: ["platy"],
	barite: ["bladed", "massive"],
	talc: ["platy", "massive"],
	serpentine: ["massive", "fibrous"],
	epidote: ["prismatic", "massive"],
	kyanite: ["bladed"],
	spodumene: ["prismatic"],
	opal: ["massive"],
	chalcedony: ["massive", "botryoidal"],
	siderite: ["massive", "granular"],
	bornite: ["massive"],
	arsenopyrite: ["prismatic", "massive"],
	scheelite: ["massive"],
	wolframite: ["bladed"],
	coltan: ["massive", "prismatic"],
	corundum: ["prismatic", "massive"],
	cerussite: ["massive", "prismatic"],
	cuprite: ["massive", "cubic"],
	rhodonite: ["massive"],
	stibnite: ["bladed", "prismatic"],
	prehnite: ["botryoidal", "massive"],
	kaolinite: ["earthy"],
	anhydrite: ["massive"],
	lepidolite: ["platy"],
	monazite: ["massive", "granular"],
	granite: ["massive", "granular"],
	basalt: ["massive"],
	sandstone: ["granular"],
	limestone: ["massive"],
	shale: ["platy"],
	schist: ["platy"],
	gneiss: ["banded"],
	dolerite: ["massive", "granular"],
	quartzite: ["massive"],
	marble: ["massive", "granular"],
	slate: ["platy"],
	coal: ["massive", "banded"],
	bauxite: ["earthy"],
	chert: ["massive"],
	rhyolite: ["massive"],
	pegmatite: ["massive", "granular"],
	gabbro: ["massive", "granular"],
	bif: ["banded"]
};
function habitsOf(mineral) {
	return HABITS[mineral.id] ?? [];
}
/**
* Scoring and next-test rules — Pass 2.
*
* 1. Hard filters. A miss removes the candidate before any score is given.
*    Only three tests are allowed to do this:
*    - Magnetic response, when set, must match exactly: Strongly, Weakly, or None.
*    - Hardness must overlap the mineral's Mohs range. A named bracket
*      (fingernail, copper, steel, glass, quartz) expands to its window when
*      no numeric bound was set. Numeric bounds win when both are present.
*      A missing lower bound is treated as 1 and a missing upper bound as 10.
*      Bounds are swapped if they arrive reversed. Endpoints count as overlap.
*    - Specimen kind (mineral vs rock), when set, must match isRock.
*    Cleavage, fracture, streak, lustre, heft, colour, habit, and location
*    never eliminate a name. A wrong call on those only lowers the rank.
*
* 2. Soft score, only over the properties the caller actually set. Each
*    property scores 0–1, then the weights below are renormalised over the
*    properties present so an unused test does not dilute the ones you made:
*      streak     0.24   exact = 1, same hue family = 0.45, else 0
*      colour     0.18   fresh and weathered faces are scored separately
*                         when both were recorded, then averaged
*      heft       0.16   same class = 1, neighbouring class = 0.35, else 0
*      lustre     0.14   exact = 1, related group = 0.5, else 0
*      cleavage   0.12   class present in the catalog text = 1, neighbour = 0.45
*      habit      0.10   listed habit = 1, related habit = 0.45, else 0
*      fracture   0.06   same reading = 1, neighbour = 0.45, else 0
*    The weighted mean is scaled to 0.92, leaving headroom for place.
*
* 3. Location bias. If the caller's state or territory is one of the
*    mineral's Australian tags, add 0.08. No penalty when it is absent —
*    the tags are occurrence hints, not a range map. Clamp to 1.
*    Adding a state reorders by at most those 8 points. It never removes.
*
* 4. If the caller set only hard filters, every survivor shares a baseline
*    of 0.40 (plus location). That reads as "still possible", not as a
*    confident match. The reported score is 0–100, rounded. It is a rank
*    score, not a probability.
*
* 5. Results are the survivors sorted by score, then name, capped at the
*    engine limit (8). Each row carries:
*    - the properties that agreed
*    - classic lookalikes already removed, and which hard filter did it
*    - the lookalikes still inside 15 points, with the field contrast
*    - one next test, the same on every row
*
* 6. Next test. Walk the field order and return the first test that is still
*    blank and that does not give every survivor the same reading:
*      magnetic → hardness → streak → lustre → cleavage / fracture →
*      heft → colour → habit → location.
*    Location is offered only when nothing earlier still splits the field,
*    and the prompt says it will not drop a name. If one name is left, or
*    no blank test can separate the survivors, the recommendation is null.
*
* An observation with no evidence returns an empty list and asks for a magnet.
* A state on its own is not evidence. A value outside the field vocabularies
* is treated as unset.
*/
var STREAK_WEIGHT = .24;
var COLOR_WEIGHT = .18;
var DENSITY_WEIGHT = .16;
var LUSTER_WEIGHT = .14;
var CLEAVAGE_WEIGHT = .12;
var HABIT_WEIGHT = .1;
var FRACTURE_WEIGHT = .06;
var SOFT_CAP = .92;
var LOCATION_BONUS = .08;
var HARD_ONLY_BASELINE = .4;
var AMBIGUITY_WINDOW = 15;
var TEST_PROMPTS = {
	magnetic: "Try a magnet. Leap, tug, or no pull will split this group.",
	hardness: "Bracket the hardness — fingernail, copper, steel, glass, or quartz.",
	streak: "Streak the powder on unglazed porcelain.",
	luster: "Read the lustre of a fresh face.",
	cleavage: "Look for cleavage: none, one direction, two, or a blocky break.",
	fracture: "If it does not cleave, note the fracture.",
	density: "Heft it against a similar piece of quartz.",
	color: "Note the fresh colour, and the weathered colour if the outside differs.",
	habit: "Note the crystal habit if one is showing.",
	location: "A state or territory only nudges the order. It will not drop a name."
};
var STREAK_FAMILY = {
	white: "light",
	colorless: "light",
	"pale-brown": "light",
	"pale-green": "light",
	blue: "blue",
	grey: "grey",
	"lead-grey": "grey",
	black: "dark",
	"greenish-black": "dark",
	red: "red",
	"red-brown": "red",
	brown: "brown",
	"yellow-brown": "brown",
	copper: "metal",
	gold: "metal"
};
var COLOR_FAMILY = {
	colorless: "pale",
	white: "pale",
	grey: "grey",
	black: "dark",
	brown: "brown",
	red: "red",
	pink: "red",
	orange: "brown",
	yellow: "yellow",
	green: "green",
	blue: "blue",
	purple: "purple",
	brass: "yellow",
	gold: "yellow",
	silver: "grey",
	copper: "red"
};
var LUSTER_GROUPS = [
	["metallic", "submetallic"],
	[
		"vitreous",
		"greasy",
		"waxy"
	],
	["earthy", "dull"],
	["pearly", "silky"],
	["resinous", "adamantine"],
	["adamantine", "vitreous"]
];
var DENSITY_INDEX = {
	Light: 0,
	Average: 1,
	Heavy: 2,
	"Very heavy": 3
};
/** Classic pairs. Key is the two ids sorted and joined with "|". */
var PAIR_NOTES = {
	"anhydrite|gypsum": "Gypsum is scratched by a fingernail. Anhydrite is Mohs 3–3.5 and is not.",
	"augite|hornblende": "Augite (pyroxene) cleaves close to 90°. Hornblende (amphibole) cleaves near 60° and 120° and splinters.",
	"azurite|malachite": "Azurite is deep blue with a light-blue streak. Malachite is banded green with a pale-green streak.",
	"barite|calcite": "Barite is conspicuously heavy and does not fizz. Calcite fizzes in cold dilute acid and has an ordinary heft.",
	"barite|cerussite": "Both can be pale and heavy. Cerussite is adamantine and fizzes. Barite does not fizz.",
	"basalt|dolerite": "Basalt is too fine-grained to pick out crystals. Dolerite shows visible plagioclase and pyroxene.",
	"basalt|gabbro": "Gabbro is coarse, with crystals several millimetres across. Basalt is fine-grained.",
	"basalt|magnetite": "Magnetite is a black metallic mineral that leaps to a magnet. Basalt is a fine-grained rock and usually only tugs.",
	"bif|hematite": "Banded iron-formation is a banded rock of iron oxide and chert. A single metallic piece with a red-brown streak is hematite.",
	"bif|magnetite": "Magnetite leaps to a magnet and streaks black. Hematitic banded iron-formation is layered with chert and does not leap.",
	"biotite|chlorite": "Biotite sheets spring back when bent. Chlorite flakes are green and stay bent.",
	"biotite|hornblende": "Biotite peels into elastic sheets. Hornblende is splintery, with two cleavages near 60° and 120°.",
	"biotite|pyrite": "Weathered biotite can look brassy, but it peels. Pyrite is brittle, about Mohs 6–6.5, and streaks greenish black.",
	"bauxite|goethite": "Bauxite is an earthy, often pisolitic aluminium rock and feels light. Goethite is heavier and streaks yellow-brown.",
	"calcite|dolomite": "Calcite is Mohs 3 and fizzes freely in cold dilute acid. Dolomite is about 3.5–4 and barely reacts unless powdered.",
	"anhydrite|calcite": "Both can sit at Mohs 3, white and vitreous. Calcite fizzes in cold dilute acid and cleaves into rhombs. Anhydrite does not fizz.",
	"calcite|limestone": "Calcite is the mineral, with rhombohedral cleavage. Limestone is the rock — usually bedded or fossiliferous. Both fizz.",
	"calcite|gypsum": "Gypsum is scratched by a fingernail and feels light. Calcite is Mohs 3 and fizzes in cold dilute acid.",
	"calcite|quartz": "Quartz is Mohs 7, has no cleavage, and does not fizz. Calcite is Mohs 3, cleaves into rhombs, and fizzes.",
	"calcite|siderite": "Siderite is tan to brown and heavier, and cold acid is sluggish. Calcite is paler and fizzes at once.",
	"cassiterite|sphalerite": "Cassiterite is hard (Mohs 6–7) and very heavy. Sphalerite is scratched by a knife.",
	"cassiterite|wolframite": "Wolframite is bladed, has one perfect cleavage, and often tugs a magnet. Cassiterite does not.",
	"chalcedony|chert": "Chert is the bedded rock. Chalcedony is the waxy vein or cavity silica. Same mineralogy, different setting.",
	"chalcedony|opal": "Opal is lighter than quartz and usually softer (about 5.5–6.5). Chalcedony has the hardness and heft of quartz.",
	"chalcedony|quartz": "Quartz shows crystals or a glassy face. Chalcedony is waxy and microcrystalline, with no grains you can see.",
	"chalcopyrite|gold": "Gold streaks yellow and flattens under a pin. Chalcopyrite streaks greenish black and shatters.",
	"chalcopyrite|pyrite": "Pyrite is harder than a knife and pale brass. Chalcopyrite is scratched by a knife, deeper yellow, and often tarnished.",
	"chert|limestone": "Chert is Mohs 7, conchoidal, and does not fizz. Limestone is soft and fizzes in cold dilute acid.",
	"chromite|magnetite": "Chromite only tugs a magnet and streaks brown. Magnetite leaps and streaks black.",
	"coltan|wolframite": "Both are very heavy and black. Wolframite is softer (about 4–4.5) and bladed. Columbite–tantalite is about Mohs 6–6.5.",
	"cuprite|hematite": "Cuprite is a softer red copper oxide (about Mohs 4) beside copper minerals. Hematite is harder and has no copper crust.",
	"galena|sphalerite": "Galena streaks lead-grey and cleaves into cubes. Sphalerite streaks pale and looks resinous rather than fully metallic.",
	"galena|stibnite": "Galena is very heavy and breaks into cubes. Stibnite is bladed, with one cleavage, and a little less heavy.",
	"gneiss|granite": "Granite is massive. Gneiss shows light and dark compositional bands.",
	"gneiss|schist": "Schist is mica-rich and splits along the foliation. Gneiss is banded and breaks across the bands more stubbornly.",
	"gold|pyrite": "Gold is soft, malleable, and streaks yellow. Pyrite is hard, brittle, and streaks greenish black.",
	"goethite|hematite": "Hematite streaks red-brown. Goethite streaks yellow-brown to brown.",
	"graphite|molybdenite": "Graphite is light and marks paper black. Molybdenite is much heavier and its mark is bluish grey.",
	"hematite|magnetite": "Magnetite leaps to a magnet and streaks black. Hematite is not magnetic and streaks red-brown.",
	"ilmenite|magnetite": "Ilmenite only tugs a magnet. Magnetite leaps, and its streak is black rather than brownish.",
	"lepidolite|muscovite": "Lepidolite is the lilac mica of pegmatites. Muscovite is colourless to pale and much more widespread.",
	"limestone|marble": "Both fizz if they are calcitic. Marble is recrystallised and sugary. Limestone is usually finer, bedded, or fossiliferous.",
	"magnetite|pyrrhotite": "Both can leap to a magnet. Pyrrhotite is a bronze sulfide about Mohs 4. Magnetite is black, harder, and heavier.",
	"marble|quartzite": "Marble is Mohs 3–4, and calcitic marble fizzes. Quartzite is Mohs 7 and does not fizz.",
	"orthoclase|plagioclase": "Plagioclase often shows fine parallel striations on a cleavage face. Orthoclase does not, and it is commonly pink.",
	"orthoclase|quartz": "Quartz has no cleavage and is Mohs 7. Orthoclase cleaves in two directions near 90° and is Mohs 6–6.5.",
	"granite|pegmatite": "Pegmatite is granite grown very coarse — crystals centimetres across or larger.",
	"plagioclase|quartz": "Quartz has no cleavage. Plagioclase cleaves near 90°, and a fresh face often carries fine twinning striations.",
	"pyrite|pyrrhotite": "Pyrrhotite is magnetic and bronze. Pyrite is non-magnetic, paler brass, and harder.",
	"quartzite|sandstone": "Quartzite breaks through the grains. Sandstone breaks around them and feels gritty.",
	"shale|slate": "Shale splits along soft bedding. Slate splits on a harder rock cleavage and rings slightly when struck."
};
function observationHasEvidence(observation) {
	return observation.magnetic != null || observation.hardnessMin != null || observation.hardnessMax != null || observation.hardnessBracket != null || observation.streak != null || observation.luster != null || observation.cleavage != null || observation.fracture != null || observation.densityClass != null || observation.color != null || observation.colorFresh != null || observation.colorWeathered != null || observation.habit != null || observation.isRock != null;
}
/** First test to offer when nothing usable has been recorded yet. */
function openingTest() {
	return {
		id: "magnetic",
		prompt: TEST_PROMPTS.magnetic
	};
}
var IdentificationEngine = class {
	minerals;
	limit;
	constructor(minerals, limit = 8) {
		this.minerals = minerals;
		this.limit = limit;
	}
	identify(observation) {
		return this.report(observation).matches;
	}
	report(observation) {
		const catalogSize = this.minerals.length;
		const clean = acceptedObservation(observation);
		if (!observationHasEvidence(clean)) return {
			matches: [],
			passedHardFilters: 0,
			catalogSize,
			nextTest: openingTest()
		};
		const names = new Map(this.minerals.map((mineral) => [mineral.id, mineral.name]));
		const rejected = /* @__PURE__ */ new Map();
		for (const mineral of this.minerals) {
			const reason = rejectReason(mineral, clean);
			if (reason) rejected.set(mineral.id, reason);
		}
		const scored = [];
		for (const mineral of this.minerals) {
			if (rejected.has(mineral.id)) continue;
			scored.push(scoreMineral(mineral, clean, rejected, names));
		}
		scored.sort((a, b) => b.score - a.score || a.mineral.name.localeCompare(b.mineral.name));
		const nextTest = recommendNextTest(clean, scored.map((row) => row.mineral));
		return {
			matches: scored.slice(0, this.limit).map((row) => ({
				mineral: row.mineral,
				score: row.score,
				matchedProperties: row.matched,
				ruledOut: row.ruledOut,
				remainingAmbiguities: ambiguities(row, scored),
				nextTest
			})),
			passedHardFilters: scored.length,
			catalogSize,
			nextTest
		};
	}
};
function rejectReason(mineral, observation) {
	if (observation.isRock != null && mineral.isRock !== observation.isRock) return "specimen kind";
	if (observation.magnetic != null && mineral.magnetic !== observation.magnetic) return "magnetism";
	const bounds = hardnessBounds(observation);
	if (bounds && (bounds.max < mineral.hardnessMin || bounds.min > mineral.hardnessMax)) return "hardness";
	return null;
}
function hardnessBounds(observation) {
	let min = finite(observation.hardnessMin);
	let max = finite(observation.hardnessMax);
	if (min == null && max == null) {
		const bracket = observation.hardnessBracket;
		if (!bracket || !(bracket in HARDNESS_BRACKET_BOUNDS)) return null;
		const window = HARDNESS_BRACKET_BOUNDS[bracket];
		return {
			min: window.min,
			max: window.max
		};
	}
	if (min == null) min = 1;
	if (max == null) max = 10;
	if (min > max) {
		const swap = min;
		min = max;
		max = swap;
	}
	return {
		min,
		max
	};
}
function finite(value) {
	if (value == null || !Number.isFinite(value)) return void 0;
	if (value < 1 || value > 10) return void 0;
	return value;
}
/**
* Drops values the field vocabularies do not contain.
* Scoring then sees the same observation it would have if the bad field was omitted.
*/
function acceptedObservation(observation) {
	return {
		...observation,
		magnetic: known(observation.magnetic, MAGNETIC_RESPONSES),
		hardnessMin: finite(observation.hardnessMin),
		hardnessMax: finite(observation.hardnessMax),
		hardnessBracket: known(observation.hardnessBracket, HARDNESS_BRACKETS),
		streak: known(observation.streak, STREAK_TOKENS),
		luster: known(observation.luster, LUSTER_TOKENS),
		cleavage: known(observation.cleavage, CLEAVAGE_CLASSES),
		fracture: known(observation.fracture, FRACTURE_CLASSES),
		densityClass: known(observation.densityClass, DENSITY_CLASSES),
		color: known(observation.color, COLOR_TOKENS),
		colorFresh: known(observation.colorFresh, COLOR_TOKENS),
		colorWeathered: known(observation.colorWeathered, COLOR_TOKENS),
		habit: known(observation.habit, CRYSTAL_HABITS),
		region: known(observation.region, AUSTRALIAN_REGIONS),
		isRock: observation.isRock === true ? true : observation.isRock === false ? false : void 0
	};
}
function known(value, allowed) {
	return value != null && allowed.includes(value) ? value : void 0;
}
function scoreMineral(mineral, observation, rejected, names) {
	const parts = [];
	if (observation.streak) {
		const value = streakScore(mineral, observation.streak);
		parts.push({
			weight: STREAK_WEIGHT,
			value,
			label: value === 1 ? "Streak matches" : value > 0 ? "Streak is related" : null
		});
	}
	if (observation.luster) {
		const value = lusterScore(mineral, observation.luster);
		parts.push({
			weight: LUSTER_WEIGHT,
			value,
			label: value === 1 ? "Lustre matches" : value > 0 ? "Lustre is related" : null
		});
	}
	if (observation.cleavage) {
		const value = tokenScore(cleavageOf(mineral.cleavage), observation.cleavage, cleavageNear);
		parts.push({
			weight: CLEAVAGE_WEIGHT,
			value,
			label: value === 1 ? "Cleavage matches" : value > 0 ? "Cleavage is close" : null
		});
	}
	if (observation.fracture) {
		const value = tokenScore(fractureOf(mineral.fracture), observation.fracture, fractureNear);
		parts.push({
			weight: FRACTURE_WEIGHT,
			value,
			label: value === 1 ? "Fracture matches" : value > 0 ? "Fracture is close" : null
		});
	}
	if (observation.densityClass) {
		const value = densityScore(mineral.densityClass, observation.densityClass);
		parts.push({
			weight: DENSITY_WEIGHT,
			value,
			label: value === 1 ? "Heft matches" : value > 0 ? "Heft is adjacent" : null
		});
	}
	if (hasColor(observation)) {
		const value = colorScore(mineral, observation);
		parts.push({
			weight: COLOR_WEIGHT,
			value,
			label: value >= .5 ? "Colour matches" : value > 0 ? "Colour is related" : null
		});
	}
	if (observation.habit) {
		const habits = habitsOf(mineral);
		if (habits.length === 0) parts.push({
			weight: HABIT_WEIGHT,
			value: .5,
			label: null
		});
		else {
			const value = tokenScore(habits, observation.habit, habitNear);
			parts.push({
				weight: HABIT_WEIGHT,
				value,
				label: value === 1 ? "Habit matches" : value > 0 ? "Habit is related" : null
			});
		}
	}
	let unit = HARD_ONLY_BASELINE;
	if (parts.length > 0) {
		const weight = parts.reduce((sum, part) => sum + part.weight, 0);
		unit = parts.reduce((sum, part) => sum + part.weight * part.value, 0) / weight * SOFT_CAP;
	}
	const matched = [];
	if (observation.magnetic) matched.push("Magnetic response matches");
	if (hardnessBounds(observation)) matched.push("Hardness bracket overlaps");
	if (observation.isRock != null) matched.push(mineral.isRock ? "Kept as a rock" : "Kept as a mineral");
	for (const part of parts) if (part.label) matched.push(part.label);
	if (observation.region && mineral.australianRegions.includes(observation.region)) {
		unit += LOCATION_BONUS;
		matched.push(`Occurs in ${observation.region}`);
	}
	const ruledOut = [];
	for (const id of mineral.confusions) {
		const reason = rejected.get(id);
		if (reason !== "magnetism" && reason !== "hardness" && reason !== "specimen kind") continue;
		const other = names.get(id);
		if (!other) continue;
		ruledOut.push({
			id,
			name: other,
			reason
		});
	}
	return {
		mineral,
		score: Math.round(Math.min(1, Math.max(0, unit)) * 100),
		matched,
		ruledOut
	};
}
function streakScore(mineral, streak) {
	const accepted = new Set(mineral.streaks ?? []);
	accepted.add(mineral.streak);
	if (accepted.has(streak)) return 1;
	const family = STREAK_FAMILY[streak];
	for (const candidate of accepted) if (STREAK_FAMILY[candidate] === family) return .45;
	return 0;
}
function lusterScore(mineral, luster) {
	const accepted = new Set(mineral.lusters ?? []);
	accepted.add(mineral.luster);
	if (accepted.has(luster)) return 1;
	for (const candidate of accepted) if (relatedLuster(candidate, luster)) return .5;
	return 0;
}
function relatedLuster(a, b) {
	if (a === b) return true;
	return LUSTER_GROUPS.some((group) => group.includes(a) && group.includes(b));
}
function densityScore(mineral, observed) {
	const gap = Math.abs(DENSITY_INDEX[mineral] - DENSITY_INDEX[observed]);
	if (gap === 0) return 1;
	if (gap === 1) return .35;
	return 0;
}
function colorScore(mineral, observation) {
	const faces = observedColors(observation);
	const scores = [];
	if (faces.fresh) scores.push(faceScore(mineral.colorFresh, mineral.colorWeathered, faces.fresh, false));
	if (faces.weathered) scores.push(faceScore(mineral.colorFresh, mineral.colorWeathered, faces.weathered, true));
	if (scores.length === 0) return 0;
	return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}
function hasColor(observation) {
	return observedColors(observation).fresh != null || observedColors(observation).weathered != null;
}
function observedColors(observation) {
	return {
		fresh: observation.colorFresh ?? (observation.weathered ? void 0 : observation.color),
		weathered: observation.colorWeathered ?? (observation.weathered ? observation.color : void 0)
	};
}
function faceScore(fresh, weathered, token, weatheredFace) {
	const family = COLOR_FAMILY[token];
	const exact = (list) => list.includes(token);
	const related = (list) => list.some((color) => COLOR_FAMILY[color] === family);
	if (weatheredFace) {
		if (exact(weathered)) return 1;
		if (exact(fresh)) return .55;
		if (related(weathered)) return .4;
		if (related(fresh)) return .25;
		return 0;
	}
	if (exact(fresh)) return 1;
	if (related(fresh)) return .4;
	if (exact(weathered)) return .5;
	if (related(weathered)) return .2;
	return 0;
}
function tokenScore(accepted, observed, near) {
	if (accepted.includes(observed)) return 1;
	if (accepted.some((item) => near(observed, item))) return .45;
	return 0;
}
function ambiguities(row, scored) {
	const byId = new Map(scored.map((item) => [item.mineral.id, item]));
	const lines = [];
	for (const id of row.mineral.confusions) {
		const other = byId.get(id);
		if (!other) continue;
		if (Math.abs(other.score - row.score) > AMBIGUITY_WINDOW) continue;
		lines.push(contrast(row.mineral, other.mineral));
		if (lines.length === 3) break;
	}
	if (lines.length === 0) {
		const nearest = scored.find((other) => other.mineral.id !== row.mineral.id && Math.abs(other.score - row.score) <= AMBIGUITY_WINDOW);
		if (nearest) lines.push(contrast(row.mineral, nearest.mineral));
	}
	return lines;
}
/**
* First blank test in field order that does not read the same on every survivor.
* Location is last and is described as a nudge, not a filter.
*/
function recommendNextTest(observation, survivors) {
	if (survivors.length < 2) return null;
	const walk = [
		...OBSERVATION_FLOW.slice(0, 5),
		"fracture",
		...OBSERVATION_FLOW.slice(5)
	];
	for (const id of walk) {
		if (testIsSet(observation, id)) continue;
		if (!testSplits(id, survivors)) continue;
		return {
			id,
			prompt: TEST_PROMPTS[id]
		};
	}
	return null;
}
function testIsSet(observation, id) {
	switch (id) {
		case "magnetic": return observation.magnetic != null;
		case "hardness": return hardnessBounds(observation) != null;
		case "streak": return observation.streak != null;
		case "luster": return observation.luster != null;
		case "cleavage": return observation.cleavage != null;
		case "fracture": return observation.fracture != null;
		case "density": return observation.densityClass != null;
		case "color": return hasColor(observation);
		case "habit": return observation.habit != null;
		case "location": return observation.region != null;
		default: return true;
	}
}
function testSplits(id, survivors) {
	const signature = (read) => new Set(survivors.map(read)).size > 1;
	switch (id) {
		case "magnetic": return signature((mineral) => mineral.magnetic);
		case "hardness": return hardnessSplits(survivors);
		case "streak": return signature((mineral) => mineral.streak);
		case "luster": return signature((mineral) => mineral.luster);
		case "cleavage": return signature((mineral) => cleavageOf(mineral.cleavage).join("+"));
		case "fracture": return signature((mineral) => fractureOf(mineral.fracture).join("+"));
		case "density": return signature((mineral) => mineral.densityClass);
		case "color": return signature((mineral) => mineral.colorFresh.join("+"));
		case "habit": return signature((mineral) => habitsOf(mineral).join("+"));
		case "location": return signature((mineral) => [...mineral.australianRegions].sort().join("+"));
		default: return false;
	}
}
function hardnessSplits(survivors) {
	return Object.values(HARDNESS_BRACKET_BOUNDS).some((bracket) => {
		const hits = survivors.map((mineral) => bracket.max >= mineral.hardnessMin && bracket.min <= mineral.hardnessMax);
		return hits.some(Boolean) && hits.some((hit) => !hit);
	});
}
function contrast(a, b) {
	const note = PAIR_NOTES[pairKey(a.id, b.id)];
	if (note) return note;
	if (a.streak !== b.streak) return `${a.name} streaks ${words(a.streak)}. ${b.name} streaks ${words(b.streak)}.`;
	if (a.magnetic !== b.magnetic) return `${a.name} is ${magneticPhrase(a.magnetic)}. ${b.name} is ${magneticPhrase(b.magnetic)}.`;
	if (a.densityClass !== b.densityClass) return `${a.name} feels ${a.densityClass.toLowerCase()}. ${b.name} feels ${b.densityClass.toLowerCase()}.`;
	if (a.hardnessMax < b.hardnessMin || b.hardnessMax < a.hardnessMin) return `${a.name} is Mohs ${mohs(a.hardnessMin, a.hardnessMax)}. ${b.name} is Mohs ${mohs(b.hardnessMin, b.hardnessMax)}.`;
	return `${a.name} and ${b.name} are still close on the tests entered.`;
}
function magneticPhrase(value) {
	if (value === "Strongly") return "strongly magnetic";
	if (value === "Weakly") return "weakly magnetic";
	return "not magnetic";
}
function pairKey(a, b) {
	return a < b ? `${a}|${b}` : `${b}|${a}`;
}
function words(token) {
	return token.replace(/-/g, " ");
}
function mohs(min, max) {
	const n = (value) => Number.isInteger(value) ? String(value) : String(value);
	return min === max ? n(min) : `${n(min)}–${n(max)}`;
}
/**
* Embedded v1 catalog.
*
* Values are the standard hand-specimen ones (Mohs, streak, heft class,
* lustre). Density classes are field heft, not a measured specific gravity:
*   Light       under ~2.6
*   Average     ~2.6–3.2
*   Heavy       ~3.2–4.6
*   Very heavy  ~4.6 and above
* A borderline species sits in the less extreme class. A wide hardness
* range is intentional where the species, or the rock cement, really varies.
* State tags are places the material is realistic to meet, not a full map.
* Confirmed absences are left off rather than invented.
*/
var ALL = [
	"WA",
	"SA",
	"QLD",
	"NT",
	"VIC",
	"TAS",
	"NSW",
	"ACT"
];
var MINERALS = [
	{
		id: "quartz",
		name: "Quartz",
		formula: "SiO₂",
		crystalSystem: "Trigonal",
		hardnessMin: 7,
		hardnessMax: 7,
		streak: "white",
		streaks: ["colorless"],
		cleavage: "None",
		fracture: "Conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"colorless",
			"white",
			"grey",
			"black",
			"pink",
			"purple",
			"yellow",
			"brown"
		],
		colorWeathered: [
			"white",
			"grey",
			"brown"
		],
		associations: [
			"K-feldspar",
			"plagioclase",
			"muscovite",
			"tourmaline"
		],
		australianRegions: ALL,
		confirmNote: "No cleavage, conchoidal fracture, and Mohs 7 — it scratches glass and a steel knife.",
		isRock: false,
		confusions: [
			"orthoclase",
			"plagioclase",
			"chalcedony",
			"calcite",
			"chert",
			"beryl",
			"topaz"
		]
	},
	{
		id: "orthoclase",
		name: "Orthoclase (K-feldspar)",
		formula: "KAlSi₃O₈",
		crystalSystem: "Monoclinic",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "white",
		cleavage: "Two directions, near 90°",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"pink",
			"white",
			"grey",
			"brown"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"quartz",
			"plagioclase",
			"biotite",
			"muscovite"
		],
		australianRegions: ALL,
		confirmNote: "Two cleavages near a right angle, commonly pink, and a touch softer than quartz. No striations.",
		isRock: false,
		confusions: [
			"plagioclase",
			"quartz",
			"spodumene"
		]
	},
	{
		id: "plagioclase",
		name: "Plagioclase",
		formula: "NaAlSi₃O₈–CaAl₂Si₂O₈",
		crystalSystem: "Triclinic",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "white",
		cleavage: "Two directions, near 90°",
		fracture: "Uneven",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"colorless"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"pyroxene",
			"hornblende",
			"quartz",
			"orthoclase"
		],
		australianRegions: ALL,
		confirmNote: "Look for fine parallel striations on a cleavage face. That is the split from K-feldspar.",
		isRock: false,
		confusions: [
			"orthoclase",
			"quartz",
			"spodumene"
		]
	},
	{
		id: "muscovite",
		name: "Muscovite",
		formula: "KAl₂(AlSi₃O₁₀)(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 2,
		hardnessMax: 2.5,
		streak: "white",
		cleavage: "One perfect basal direction; sheets are elastic",
		fracture: "Uneven",
		luster: "pearly",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"colorless",
			"white",
			"grey",
			"brown",
			"yellow"
		],
		colorWeathered: [
			"white",
			"yellow",
			"brown"
		],
		associations: [
			"quartz",
			"orthoclase",
			"biotite"
		],
		australianRegions: ALL,
		confirmNote: "Colourless to pale sheets that bend and spring back. One perfect cleavage.",
		isRock: false,
		confusions: [
			"lepidolite",
			"biotite",
			"chlorite",
			"talc"
		]
	},
	{
		id: "biotite",
		name: "Biotite",
		formula: "K(Mg,Fe)₃(AlSi₃O₁₀)(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 2.5,
		hardnessMax: 3,
		streak: "white",
		streaks: ["grey"],
		cleavage: "One perfect basal direction; sheets are elastic",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["pearly", "submetallic"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"black",
			"brown",
			"green"
		],
		colorWeathered: [
			"gold",
			"brown",
			"yellow"
		],
		associations: [
			"quartz",
			"orthoclase",
			"hornblende"
		],
		australianRegions: ALL,
		confirmNote: "Dark elastic sheets. Weathered flakes look brassy, but they peel and are not pyrite.",
		isRock: false,
		confusions: [
			"hornblende",
			"chlorite",
			"muscovite",
			"pyrite"
		]
	},
	{
		id: "calcite",
		name: "Calcite",
		formula: "CaCO₃",
		crystalSystem: "Trigonal",
		hardnessMin: 3,
		hardnessMax: 3,
		streak: "white",
		cleavage: "Perfect rhombohedral, three directions",
		fracture: "Conchoidal, rarely seen",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"colorless",
			"white",
			"grey",
			"yellow",
			"brown"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"dolomite",
			"quartz",
			"fluorite"
		],
		australianRegions: ALL,
		confirmNote: "Mohs 3, rhombohedral cleavage, and a vigorous fizz in cold dilute acid.",
		isRock: false,
		confusions: [
			"dolomite",
			"gypsum",
			"quartz",
			"siderite",
			"barite",
			"anhydrite",
			"limestone"
		]
	},
	{
		id: "dolomite",
		name: "Dolomite",
		formula: "CaMg(CO₃)₂",
		crystalSystem: "Trigonal",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "white",
		cleavage: "Perfect rhombohedral, three directions",
		fracture: "Subconchoidal",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"pink",
			"grey",
			"brown"
		],
		colorWeathered: ["brown", "yellow"],
		associations: [
			"calcite",
			"quartz",
			"gypsum"
		],
		australianRegions: [
			"SA",
			"NT",
			"WA",
			"QLD",
			"TAS",
			"NSW",
			"VIC"
		],
		confirmNote: "Slightly harder than calcite. Cold dilute acid barely reacts unless the surface is powdered.",
		isRock: false,
		confusions: [
			"calcite",
			"siderite",
			"anhydrite"
		]
	},
	{
		id: "gypsum",
		name: "Gypsum",
		formula: "CaSO₄·2H₂O",
		crystalSystem: "Monoclinic",
		hardnessMin: 2,
		hardnessMax: 2,
		streak: "white",
		cleavage: "One perfect direction and two good ones",
		fracture: "Splintery",
		luster: "vitreous",
		lusters: ["pearly", "silky"],
		magnetic: "None",
		densityClass: "Light",
		colorFresh: [
			"colorless",
			"white",
			"grey",
			"yellow"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"halite",
			"anhydrite",
			"calcite"
		],
		australianRegions: [
			"SA",
			"WA",
			"NSW",
			"VIC",
			"QLD",
			"NT"
		],
		confirmNote: "A fingernail scratches it, and it feels light. Satin spar is fibrous; selenite is clear.",
		isRock: false,
		confusions: [
			"calcite",
			"anhydrite",
			"talc",
			"halite"
		]
	},
	{
		id: "hematite",
		name: "Hematite",
		formula: "Fe₂O₃",
		crystalSystem: "Trigonal",
		hardnessMin: 5,
		hardnessMax: 6.5,
		streak: "red-brown",
		streaks: ["red"],
		cleavage: "None",
		fracture: "Uneven to subconchoidal",
		luster: "metallic",
		lusters: [
			"submetallic",
			"earthy",
			"dull"
		],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"grey",
			"black",
			"red",
			"silver"
		],
		colorWeathered: ["red", "brown"],
		associations: [
			"magnetite",
			"goethite",
			"quartz"
		],
		australianRegions: [
			"WA",
			"SA",
			"NT",
			"TAS",
			"QLD",
			"NSW"
		],
		confirmNote: "The red-brown streak settles it. Specular hematite is metallic grey and still not magnetic.",
		isRock: false,
		confusions: [
			"magnetite",
			"goethite",
			"cuprite",
			"bif"
		]
	},
	{
		id: "magnetite",
		name: "Magnetite",
		formula: "Fe₃O₄",
		crystalSystem: "Cubic",
		hardnessMin: 5.5,
		hardnessMax: 6.5,
		streak: "black",
		cleavage: "None",
		fracture: "Uneven",
		luster: "metallic",
		lusters: ["submetallic"],
		magnetic: "Strongly",
		densityClass: "Very heavy",
		colorFresh: ["black", "grey"],
		colorWeathered: ["brown", "red"],
		associations: [
			"hematite",
			"ilmenite",
			"chromite"
		],
		australianRegions: [
			"WA",
			"SA",
			"TAS",
			"NSW",
			"QLD",
			"NT",
			"VIC"
		],
		confirmNote: "Leaps to a hand magnet and streaks black. Martite keeps the shape but loses the pull and streaks red.",
		isRock: false,
		confusions: [
			"hematite",
			"ilmenite",
			"chromite",
			"pyrrhotite",
			"bif",
			"basalt"
		]
	},
	{
		id: "goethite",
		name: "Goethite",
		formula: "FeO(OH)",
		crystalSystem: "Orthorhombic",
		hardnessMin: 5,
		hardnessMax: 5.5,
		streak: "yellow-brown",
		streaks: ["brown"],
		cleavage: "One perfect direction, often hidden in masses",
		fracture: "Uneven",
		luster: "earthy",
		lusters: [
			"dull",
			"silky",
			"adamantine"
		],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"brown",
			"yellow",
			"black"
		],
		colorWeathered: [
			"yellow",
			"brown",
			"orange"
		],
		associations: [
			"hematite",
			"quartz",
			"malachite"
		],
		australianRegions: [
			"WA",
			"QLD",
			"NT",
			"SA",
			"NSW"
		],
		confirmNote: "Yellow-brown streak, unlike the red-brown streak of hematite. Often botryoidal or ochreous.",
		isRock: false,
		confusions: ["hematite", "bauxite"]
	},
	{
		id: "pyrite",
		name: "Pyrite",
		formula: "FeS₂",
		crystalSystem: "Cubic",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "greenish-black",
		cleavage: "None — cubes are habit, not cleavage",
		fracture: "Conchoidal to uneven",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["brass"],
		colorWeathered: ["brown", "red"],
		associations: [
			"quartz",
			"chalcopyrite",
			"gold"
		],
		australianRegions: ALL,
		confirmNote: "Pale brass and harder than a knife. The streak is greenish black, never yellow.",
		isRock: false,
		confusions: [
			"chalcopyrite",
			"gold",
			"pyrrhotite",
			"arsenopyrite",
			"biotite"
		]
	},
	{
		id: "chalcopyrite",
		name: "Chalcopyrite",
		formula: "CuFeS₂",
		crystalSystem: "Tetragonal",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "greenish-black",
		cleavage: "Poor",
		fracture: "Uneven",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["brass"],
		colorWeathered: [
			"purple",
			"blue",
			"green",
			"brown"
		],
		associations: [
			"pyrite",
			"bornite",
			"malachite"
		],
		australianRegions: [
			"QLD",
			"SA",
			"NSW",
			"TAS",
			"WA",
			"NT"
		],
		confirmNote: "A knife scratches it. Deeper yellow than pyrite, and often iridescent on the tarnish.",
		isRock: false,
		confusions: [
			"pyrite",
			"gold",
			"bornite"
		]
	},
	{
		id: "galena",
		name: "Galena",
		formula: "PbS",
		crystalSystem: "Cubic",
		hardnessMin: 2.5,
		hardnessMax: 2.5,
		streak: "lead-grey",
		cleavage: "Perfect cubic, three directions at 90°",
		fracture: "Subconchoidal",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["grey", "silver"],
		colorWeathered: ["grey", "white"],
		associations: [
			"sphalerite",
			"quartz",
			"siderite"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"TAS",
			"WA",
			"NT",
			"SA"
		],
		confirmNote: "Very heavy, soft, and breaks into cubes. The lead-grey streak is darker than sphalerite.",
		isRock: false,
		confusions: [
			"sphalerite",
			"stibnite",
			"molybdenite"
		]
	},
	{
		id: "sphalerite",
		name: "Sphalerite",
		formula: "ZnS",
		crystalSystem: "Cubic",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "pale-brown",
		streaks: ["white"],
		cleavage: "Perfect, in several directions",
		fracture: "Conchoidal",
		luster: "resinous",
		lusters: ["adamantine", "submetallic"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"brown",
			"yellow",
			"black",
			"red"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"galena",
			"quartz",
			"pyrite"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"TAS",
			"NT",
			"WA",
			"SA"
		],
		confirmNote: "Resinous, and the streak stays pale even when the mass looks nearly black. Often beside galena.",
		isRock: false,
		confusions: ["galena", "cassiterite"]
	},
	{
		id: "cassiterite",
		name: "Cassiterite",
		formula: "SnO₂",
		crystalSystem: "Tetragonal",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		streaks: ["pale-brown"],
		cleavage: "Poor",
		fracture: "Subconchoidal to uneven",
		luster: "adamantine",
		lusters: ["submetallic"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"brown",
			"black",
			"red"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"quartz",
			"wolframite",
			"tourmaline"
		],
		australianRegions: [
			"TAS",
			"QLD",
			"NSW",
			"WA",
			"NT"
		],
		confirmNote: "Hard, adamantine, and very heavy for a brown mineral. Not magnetic.",
		isRock: false,
		confusions: [
			"sphalerite",
			"wolframite",
			"rutile",
			"tourmaline"
		]
	},
	{
		id: "tourmaline",
		name: "Tourmaline",
		formula: "Na(Fe,Mg)₃Al₆(BO₃)₃Si₆O₁₈(OH)₄",
		crystalSystem: "Trigonal",
		hardnessMin: 7,
		hardnessMax: 7.5,
		streak: "white",
		cleavage: "Poor",
		fracture: "Uneven to conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"black",
			"brown",
			"green",
			"pink",
			"blue"
		],
		colorWeathered: ["grey", "brown"],
		associations: [
			"quartz",
			"orthoclase",
			"muscovite",
			"spodumene"
		],
		australianRegions: [
			"WA",
			"NT",
			"TAS",
			"NSW",
			"QLD",
			"VIC",
			"SA"
		],
		confirmNote: "Striated prisms with a triangular cross-section. Black schorl is the usual piece in a pegmatite.",
		isRock: false,
		confusions: [
			"hornblende",
			"augite",
			"cassiterite"
		]
	},
	{
		id: "garnet",
		name: "Garnet",
		formula: "(Mg,Fe,Mn,Ca)₃(Al,Fe)₂(SiO₄)₃",
		crystalSystem: "Cubic",
		hardnessMin: 6.5,
		hardnessMax: 7.5,
		streak: "white",
		cleavage: "None",
		fracture: "Conchoidal to uneven",
		luster: "vitreous",
		lusters: ["resinous"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"red",
			"brown",
			"green",
			"black"
		],
		colorWeathered: ["brown", "red"],
		associations: [
			"quartz",
			"mica",
			"staurolite"
		],
		australianRegions: [
			"NSW",
			"SA",
			"WA",
			"TAS",
			"NT",
			"QLD",
			"VIC"
		],
		confirmNote: "Rounded or dodecahedral crystals, no cleavage, and heavier than quartz.",
		isRock: false,
		confusions: ["corundum", "tourmaline"]
	},
	{
		id: "olivine",
		name: "Olivine",
		formula: "(Mg,Fe)₂SiO₄",
		crystalSystem: "Orthorhombic",
		hardnessMin: 6.5,
		hardnessMax: 7,
		streak: "white",
		cleavage: "Poor",
		fracture: "Conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["green", "yellow"],
		colorWeathered: ["brown", "red"],
		associations: [
			"pyroxene",
			"plagioclase",
			"chromite"
		],
		australianRegions: [
			"VIC",
			"QLD",
			"TAS",
			"SA",
			"NSW",
			"WA",
			"NT"
		],
		confirmNote: "Olive-green grains in basalt. Conchoidal fracture and no good cleavage.",
		isRock: false,
		confusions: ["epidote", "augite"]
	},
	{
		id: "augite",
		name: "Augite (pyroxene)",
		formula: "(Ca,Na)(Mg,Fe,Al)(Si,Al)₂O₆",
		crystalSystem: "Monoclinic",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "white",
		streaks: ["grey"],
		cleavage: "Two directions, close to 90°",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["dull"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"green",
			"black",
			"brown"
		],
		colorWeathered: ["brown", "green"],
		associations: [
			"plagioclase",
			"olivine",
			"hornblende"
		],
		australianRegions: ALL,
		confirmNote: "Blocky dark grains. The two cleavages are close to 90°, not the 60°/120° of hornblende.",
		isRock: false,
		confusions: [
			"hornblende",
			"olivine",
			"tourmaline"
		]
	},
	{
		id: "hornblende",
		name: "Hornblende (amphibole)",
		formula: "Ca₂(Mg,Fe,Al)₅(Al,Si)₈O₂₂(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "white",
		streaks: ["grey"],
		cleavage: "Two directions, about 60° and 120°",
		fracture: "Splintery",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["black", "green"],
		colorWeathered: ["brown", "green"],
		associations: [
			"plagioclase",
			"biotite",
			"quartz"
		],
		australianRegions: ALL,
		confirmNote: "Splintery black prisms. Cleavage near 60° and 120° is the split from pyroxene.",
		isRock: false,
		confusions: [
			"augite",
			"biotite",
			"tourmaline"
		]
	},
	{
		id: "chlorite",
		name: "Chlorite",
		formula: "(Mg,Fe)₅Al(Si₃Al)O₁₀(OH)₈",
		crystalSystem: "Monoclinic",
		hardnessMin: 2,
		hardnessMax: 2.5,
		streak: "white",
		streaks: ["pale-green"],
		cleavage: "One perfect basal direction; flakes bend and stay bent",
		fracture: "Uneven",
		luster: "pearly",
		lusters: ["dull", "earthy"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: ["green"],
		colorWeathered: ["green", "brown"],
		associations: [
			"epidote",
			"albite",
			"quartz"
		],
		australianRegions: ALL,
		confirmNote: "Green flakes that flex and do not spring back, unlike mica.",
		isRock: false,
		confusions: ["biotite", "muscovite"]
	},
	{
		id: "halite",
		name: "Halite",
		formula: "NaCl",
		crystalSystem: "Cubic",
		hardnessMin: 2.5,
		hardnessMax: 2.5,
		streak: "white",
		cleavage: "Perfect cubic, three directions",
		fracture: "Conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Light",
		colorFresh: [
			"colorless",
			"white",
			"grey",
			"pink"
		],
		colorWeathered: ["white"],
		associations: ["gypsum", "anhydrite"],
		australianRegions: [
			"SA",
			"WA",
			"NT",
			"QLD"
		],
		confirmNote: "Cubic cleavage and it dissolves in water. Skip a taste test on mine waste or anything crusted.",
		isRock: false,
		confusions: ["gypsum", "anhydrite"]
	},
	{
		id: "fluorite",
		name: "Fluorite",
		formula: "CaF₂",
		crystalSystem: "Cubic",
		hardnessMin: 4,
		hardnessMax: 4,
		streak: "white",
		cleavage: "Perfect octahedral",
		fracture: "Subconchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"purple",
			"green",
			"yellow",
			"colorless",
			"blue",
			"white"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"quartz",
			"calcite",
			"galena"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"TAS",
			"NT",
			"SA",
			"WA"
		],
		confirmNote: "Mohs 4: a knife scratches it, and it does not scratch glass. Octahedral cleavage. Often fluorescent.",
		isRock: false,
		confusions: ["calcite", "apatite"]
	},
	{
		id: "apatite",
		name: "Apatite",
		formula: "Ca₅(PO₄)₃(F,Cl,OH)",
		crystalSystem: "Hexagonal",
		hardnessMin: 5,
		hardnessMax: 5,
		streak: "white",
		cleavage: "Poor",
		fracture: "Conchoidal",
		luster: "vitreous",
		lusters: ["resinous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"green",
			"brown",
			"blue",
			"yellow",
			"colorless"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"quartz",
			"calcite",
			"magnetite"
		],
		australianRegions: [
			"SA",
			"QLD",
			"NT",
			"WA",
			"NSW"
		],
		confirmNote: "Mohs 5. A knife scratches it, and it does not reliably scratch glass.",
		isRock: false,
		confusions: [
			"fluorite",
			"beryl",
			"olivine"
		]
	},
	{
		id: "beryl",
		name: "Beryl",
		formula: "Be₃Al₂Si₆O₁₈",
		crystalSystem: "Hexagonal",
		hardnessMin: 7.5,
		hardnessMax: 8,
		streak: "white",
		cleavage: "Poor",
		fracture: "Conchoidal to uneven",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"green",
			"blue",
			"yellow",
			"pink",
			"colorless",
			"white"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"quartz",
			"orthoclase",
			"tourmaline",
			"spodumene"
		],
		australianRegions: [
			"WA",
			"NT",
			"QLD",
			"NSW",
			"TAS"
		],
		confirmNote: "Hexagonal prisms, harder than quartz. Green, blue, and yellow are the colours usually met.",
		isRock: false,
		confusions: [
			"quartz",
			"topaz",
			"apatite"
		]
	},
	{
		id: "topaz",
		name: "Topaz",
		formula: "Al₂SiO₄(F,OH)₂",
		crystalSystem: "Orthorhombic",
		hardnessMin: 8,
		hardnessMax: 8,
		streak: "white",
		cleavage: "One perfect basal direction",
		fracture: "Conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"colorless",
			"yellow",
			"blue",
			"pink",
			"white"
		],
		colorWeathered: ["white"],
		associations: [
			"quartz",
			"cassiterite",
			"tourmaline"
		],
		australianRegions: [
			"QLD",
			"TAS",
			"NSW",
			"WA",
			"NT"
		],
		confirmNote: "Mohs 8, heavier than quartz, and a basal cleavage quartz never shows.",
		isRock: false,
		confusions: [
			"quartz",
			"beryl",
			"corundum"
		]
	},
	{
		id: "zircon",
		name: "Zircon",
		formula: "ZrSiO₄",
		crystalSystem: "Tetragonal",
		hardnessMin: 7.5,
		hardnessMax: 7.5,
		streak: "white",
		cleavage: "Poor",
		fracture: "Conchoidal",
		luster: "adamantine",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"brown",
			"red",
			"colorless",
			"grey"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"rutile",
			"ilmenite",
			"monazite"
		],
		australianRegions: [
			"WA",
			"SA",
			"NSW",
			"QLD",
			"VIC"
		],
		confirmNote: "Small, adamantine, and very heavy. A common grain in heavy-mineral sand, rarely a large crystal.",
		isRock: false,
		confusions: [
			"rutile",
			"monazite",
			"cassiterite"
		]
	},
	{
		id: "rutile",
		name: "Rutile",
		formula: "TiO₂",
		crystalSystem: "Tetragonal",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "pale-brown",
		streaks: ["yellow-brown"],
		cleavage: "One distinct direction",
		fracture: "Subconchoidal",
		luster: "adamantine",
		lusters: ["submetallic"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"red",
			"brown",
			"black",
			"yellow"
		],
		colorWeathered: ["brown", "red"],
		associations: [
			"ilmenite",
			"zircon",
			"quartz"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"WA",
			"VIC"
		],
		confirmNote: "Adamantine reddish-brown prisms. Heavy, but less so than cassiterite.",
		isRock: false,
		confusions: ["cassiterite", "zircon"]
	},
	{
		id: "ilmenite",
		name: "Ilmenite",
		formula: "FeTiO₃",
		crystalSystem: "Trigonal",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "black",
		streaks: ["brown"],
		cleavage: "None",
		fracture: "Conchoidal",
		luster: "submetallic",
		lusters: ["metallic"],
		magnetic: "Weakly",
		densityClass: "Very heavy",
		colorFresh: ["black", "brown"],
		colorWeathered: ["brown"],
		associations: [
			"magnetite",
			"rutile",
			"zircon"
		],
		australianRegions: [
			"WA",
			"SA",
			"NSW",
			"QLD",
			"VIC"
		],
		confirmNote: "A magnet tugs it but it does not leap. The streak is black to brownish black, not red.",
		isRock: false,
		confusions: [
			"magnetite",
			"hematite",
			"chromite"
		]
	},
	{
		id: "chromite",
		name: "Chromite",
		formula: "FeCr₂O₄",
		crystalSystem: "Cubic",
		hardnessMin: 5.5,
		hardnessMax: 5.5,
		streak: "brown",
		cleavage: "None",
		fracture: "Uneven",
		luster: "metallic",
		lusters: ["submetallic"],
		magnetic: "Weakly",
		densityClass: "Heavy",
		colorFresh: ["black", "brown"],
		colorWeathered: ["brown"],
		associations: [
			"olivine",
			"serpentine",
			"magnetite"
		],
		australianRegions: [
			"WA",
			"TAS",
			"QLD",
			"NSW"
		],
		confirmNote: "Brown streak and only a weak tug. Magnetite streaks black and leaps to the magnet.",
		isRock: false,
		confusions: ["magnetite", "ilmenite"]
	},
	{
		id: "pyrrhotite",
		name: "Pyrrhotite",
		formula: "Fe₁₋ₓS",
		crystalSystem: "Monoclinic",
		hardnessMin: 3.5,
		hardnessMax: 4.5,
		streak: "black",
		streaks: ["grey"],
		cleavage: "None",
		fracture: "Uneven",
		luster: "metallic",
		magnetic: "Strongly",
		densityClass: "Heavy",
		colorFresh: ["brown", "brass"],
		colorWeathered: ["brown"],
		associations: [
			"pentlandite",
			"pyrite",
			"chalcopyrite"
		],
		australianRegions: [
			"WA",
			"TAS",
			"QLD",
			"NSW",
			"SA"
		],
		confirmNote: "Magnetic bronze sulfide, softer than pyrite. The pull is the field test.",
		isRock: false,
		confusions: ["pyrite", "magnetite"]
	},
	{
		id: "malachite",
		name: "Malachite",
		formula: "Cu₂CO₃(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "pale-green",
		cleavage: "One perfect direction, usually hidden when banded",
		fracture: "Uneven to subconchoidal",
		luster: "earthy",
		lusters: [
			"silky",
			"dull",
			"adamantine"
		],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["green"],
		colorWeathered: ["green"],
		associations: [
			"azurite",
			"cuprite",
			"chalcopyrite"
		],
		australianRegions: [
			"QLD",
			"SA",
			"NT",
			"NSW",
			"WA",
			"TAS"
		],
		confirmNote: "Banded vivid green, pale-green streak, and it fizzes in dilute acid.",
		isRock: false,
		confusions: ["azurite", "prehnite"]
	},
	{
		id: "azurite",
		name: "Azurite",
		formula: "Cu₃(CO₃)₂(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "blue",
		cleavage: "Perfect, often obscure",
		fracture: "Conchoidal",
		luster: "vitreous",
		lusters: ["dull", "earthy"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["blue"],
		colorWeathered: ["green", "blue"],
		associations: [
			"malachite",
			"cuprite",
			"cerussite"
		],
		australianRegions: [
			"QLD",
			"SA",
			"NT",
			"NSW",
			"WA",
			"TAS"
		],
		confirmNote: "Deep blue with a light-blue streak. It often rims over to green malachite and it fizzes.",
		isRock: false,
		confusions: ["malachite"]
	},
	{
		id: "gold",
		name: "Native gold",
		formula: "Au",
		crystalSystem: "Cubic",
		hardnessMin: 2.5,
		hardnessMax: 3,
		streak: "gold",
		cleavage: "None",
		fracture: "Hackly",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["gold", "yellow"],
		colorWeathered: ["gold", "yellow"],
		associations: [
			"quartz",
			"pyrite",
			"arsenopyrite"
		],
		australianRegions: [
			"WA",
			"VIC",
			"NSW",
			"QLD",
			"TAS",
			"NT",
			"SA"
		],
		confirmNote: "Soft and malleable — it flattens, it does not shatter. The streak is yellow, and it does not tarnish.",
		isRock: false,
		confusions: ["pyrite", "chalcopyrite"]
	},
	{
		id: "copper",
		name: "Native copper",
		formula: "Cu",
		crystalSystem: "Cubic",
		hardnessMin: 2.5,
		hardnessMax: 3,
		streak: "copper",
		cleavage: "None",
		fracture: "Hackly",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["copper", "red"],
		colorWeathered: [
			"green",
			"blue",
			"brown"
		],
		associations: [
			"cuprite",
			"malachite",
			"azurite"
		],
		australianRegions: [
			"QLD",
			"SA",
			"NSW",
			"WA",
			"NT",
			"TAS"
		],
		confirmNote: "Malleable, hackly, and copper-red on a fresh scratch. Green crusts are the carbonates.",
		isRock: false,
		confusions: ["cuprite", "bornite"]
	},
	{
		id: "graphite",
		name: "Graphite",
		formula: "C",
		crystalSystem: "Hexagonal",
		hardnessMin: 1,
		hardnessMax: 2,
		streak: "black",
		cleavage: "Perfect basal; flakes are flexible",
		fracture: "Uneven",
		luster: "metallic",
		lusters: ["dull", "greasy"],
		magnetic: "None",
		densityClass: "Light",
		colorFresh: ["grey", "black"],
		colorWeathered: ["grey"],
		associations: ["quartz", "mica"],
		australianRegions: [
			"SA",
			"QLD",
			"WA",
			"NSW",
			"TAS"
		],
		confirmNote: "Very soft, greasy, and it marks paper black. Much lighter than molybdenite.",
		isRock: false,
		confusions: ["molybdenite"]
	},
	{
		id: "molybdenite",
		name: "Molybdenite",
		formula: "MoS₂",
		crystalSystem: "Hexagonal",
		hardnessMin: 1,
		hardnessMax: 1.5,
		streak: "lead-grey",
		cleavage: "Perfect basal; flakes are flexible",
		fracture: "Uneven",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["grey", "silver"],
		colorWeathered: ["grey"],
		associations: [
			"quartz",
			"pyrite",
			"chalcopyrite"
		],
		australianRegions: [
			"QLD",
			"NSW",
			"TAS",
			"WA",
			"NT"
		],
		confirmNote: "Flexible grey plates, much heavier than graphite, with a bluish-grey mark.",
		isRock: false,
		confusions: ["graphite", "galena"]
	},
	{
		id: "barite",
		name: "Barite",
		formula: "BaSO₄",
		crystalSystem: "Orthorhombic",
		hardnessMin: 3,
		hardnessMax: 3.5,
		streak: "white",
		cleavage: "Perfect, plus a good second direction",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"white",
			"colorless",
			"blue",
			"brown"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"calcite",
			"quartz",
			"galena"
		],
		australianRegions: [
			"NSW",
			"SA",
			"TAS",
			"QLD",
			"NT",
			"WA"
		],
		confirmNote: "A pale mineral with the heft of an ore. It does not fizz.",
		isRock: false,
		confusions: [
			"calcite",
			"cerussite",
			"gypsum"
		]
	},
	{
		id: "talc",
		name: "Talc",
		formula: "Mg₃Si₄O₁₀(OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 1,
		hardnessMax: 1,
		streak: "white",
		cleavage: "One perfect basal direction",
		fracture: "Uneven",
		luster: "pearly",
		lusters: ["greasy"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"green",
			"grey"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"serpentine",
			"magnesite",
			"dolomite"
		],
		australianRegions: [
			"WA",
			"TAS",
			"SA",
			"NSW",
			"QLD"
		],
		confirmNote: "Soapy, and Mohs 1. A fingernail grooves it easily.",
		isRock: false,
		confusions: [
			"gypsum",
			"serpentine",
			"muscovite"
		]
	},
	{
		id: "serpentine",
		name: "Serpentine",
		formula: "Mg₃Si₂O₅(OH)₄",
		crystalSystem: "Monoclinic",
		hardnessMin: 2.5,
		hardnessMax: 4,
		streak: "white",
		cleavage: "None to poor",
		fracture: "Conchoidal to splintery",
		luster: "greasy",
		lusters: ["waxy", "silky"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"green",
			"yellow",
			"black"
		],
		colorWeathered: ["green", "brown"],
		associations: [
			"talc",
			"chromite",
			"magnetite"
		],
		australianRegions: [
			"WA",
			"TAS",
			"NSW",
			"QLD",
			"VIC"
		],
		confirmNote: "Waxy green masses in ultramafic rock. Do not break and inhale fibrous pieces.",
		isRock: false,
		confusions: [
			"talc",
			"prehnite",
			"epidote"
		]
	},
	{
		id: "epidote",
		name: "Epidote",
		formula: "Ca₂(Al,Fe)₃(SiO₄)₃(OH)",
		crystalSystem: "Monoclinic",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		streaks: ["grey"],
		cleavage: "One perfect direction",
		fracture: "Uneven",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"green",
			"yellow",
			"black"
		],
		colorWeathered: ["green", "brown"],
		associations: [
			"quartz",
			"chlorite",
			"calcite"
		],
		australianRegions: [
			"TAS",
			"NSW",
			"VIC",
			"SA",
			"WA",
			"QLD"
		],
		confirmNote: "Pistachio green and hard. Typical of veins and altered metamorphic rock.",
		isRock: false,
		confusions: ["olivine", "prehnite"]
	},
	{
		id: "kyanite",
		name: "Kyanite",
		formula: "Al₂SiO₅",
		crystalSystem: "Triclinic",
		hardnessMin: 4.5,
		hardnessMax: 7,
		streak: "white",
		cleavage: "One perfect direction, parallel to the blades",
		fracture: "Splintery",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"blue",
			"white",
			"grey"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"quartz",
			"mica",
			"staurolite"
		],
		australianRegions: [
			"NSW",
			"SA",
			"QLD",
			"TAS",
			"WA",
			"NT"
		],
		confirmNote: "Bladed, often blue. A knife may scratch the length and fail across the width.",
		isRock: false,
		confusions: ["corundum", "spodumene"]
	},
	{
		id: "spodumene",
		name: "Spodumene",
		formula: "LiAlSi₂O₆",
		crystalSystem: "Monoclinic",
		hardnessMin: 6.5,
		hardnessMax: 7,
		streak: "white",
		cleavage: "Two prismatic directions",
		fracture: "Uneven to splintery",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"pink",
			"green"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"quartz",
			"orthoclase",
			"tourmaline",
			"lepidolite"
		],
		australianRegions: ["WA", "NT"],
		confirmNote: "Splintery prisms in pegmatite. This is the hard-rock lithium ore of the west and the north.",
		isRock: false,
		confusions: [
			"orthoclase",
			"plagioclase",
			"kyanite"
		]
	},
	{
		id: "opal",
		name: "Opal",
		formula: "SiO₂·nH₂O",
		crystalSystem: "Amorphous",
		hardnessMin: 5.5,
		hardnessMax: 6.5,
		streak: "white",
		cleavage: "None",
		fracture: "Conchoidal",
		luster: "waxy",
		lusters: ["vitreous", "resinous"],
		magnetic: "None",
		densityClass: "Light",
		colorFresh: [
			"white",
			"grey",
			"black",
			"blue",
			"orange",
			"green"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"chalcedony",
			"gypsum",
			"kaolinite"
		],
		australianRegions: [
			"SA",
			"NSW",
			"QLD"
		],
		confirmNote: "Conchoidal, and lighter than quartz. Precious opal shows play-of-colour; potch does not.",
		isRock: false,
		confusions: ["chalcedony", "quartz"]
	},
	{
		id: "chalcedony",
		name: "Chalcedony",
		formula: "SiO₂",
		crystalSystem: "Trigonal",
		hardnessMin: 6.5,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None",
		fracture: "Conchoidal",
		luster: "waxy",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"blue",
			"brown",
			"red",
			"yellow"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"quartz",
			"calcite",
			"opal"
		],
		australianRegions: ALL,
		confirmNote: "Waxy microcrystalline silica. No crystals to the eye. Agate is the banded form.",
		isRock: false,
		confusions: [
			"quartz",
			"opal",
			"chert"
		]
	},
	{
		id: "siderite",
		name: "Siderite",
		formula: "FeCO₃",
		crystalSystem: "Trigonal",
		hardnessMin: 3.5,
		hardnessMax: 4.5,
		streak: "white",
		cleavage: "Perfect rhombohedral",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"brown",
			"yellow",
			"grey"
		],
		colorWeathered: ["red", "brown"],
		associations: [
			"quartz",
			"galena",
			"pyrite"
		],
		australianRegions: [
			"NSW",
			"TAS",
			"QLD",
			"WA",
			"VIC"
		],
		confirmNote: "Brown rhombs, heavier than calcite. Cold dilute acid is sluggish.",
		isRock: false,
		confusions: [
			"calcite",
			"dolomite",
			"goethite"
		]
	},
	{
		id: "bornite",
		name: "Bornite",
		formula: "Cu₅FeS₄",
		crystalSystem: "Orthorhombic",
		hardnessMin: 3,
		hardnessMax: 3,
		streak: "lead-grey",
		cleavage: "Poor",
		fracture: "Conchoidal",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["brown", "copper"],
		colorWeathered: ["purple", "blue"],
		associations: [
			"chalcopyrite",
			"chalcocite",
			"malachite"
		],
		australianRegions: [
			"QLD",
			"SA",
			"NSW",
			"TAS",
			"WA",
			"NT"
		],
		confirmNote: "Scratch it. Fresh bornite is bronze; the purple-blue colour is tarnish. Softer than chalcopyrite.",
		isRock: false,
		confusions: ["chalcopyrite", "copper"]
	},
	{
		id: "arsenopyrite",
		name: "Arsenopyrite",
		formula: "FeAsS",
		crystalSystem: "Monoclinic",
		hardnessMin: 5.5,
		hardnessMax: 6,
		streak: "black",
		streaks: ["grey"],
		cleavage: "One distinct direction",
		fracture: "Uneven",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["silver", "grey"],
		colorWeathered: ["brown", "grey"],
		associations: [
			"pyrite",
			"gold",
			"quartz"
		],
		australianRegions: [
			"VIC",
			"NSW",
			"TAS",
			"QLD",
			"WA"
		],
		confirmNote: "Silver-white, brittle, about Mohs 5.5–6. Do not heat it — the fumes are arsenic.",
		isRock: false,
		confusions: ["pyrite"]
	},
	{
		id: "scheelite",
		name: "Scheelite",
		formula: "CaWO₄",
		crystalSystem: "Tetragonal",
		hardnessMin: 4.5,
		hardnessMax: 5,
		streak: "white",
		cleavage: "Distinct",
		fracture: "Uneven to conchoidal",
		luster: "adamantine",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"white",
			"yellow",
			"brown",
			"colorless"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"wolframite",
			"quartz",
			"cassiterite"
		],
		australianRegions: [
			"TAS",
			"QLD",
			"NSW",
			"NT",
			"WA"
		],
		confirmNote: "Unusually heavy for a pale mineral. Under shortwave ultraviolet light it fluoresces blue-white.",
		isRock: false,
		confusions: [
			"barite",
			"quartz",
			"cerussite"
		]
	},
	{
		id: "wolframite",
		name: "Wolframite",
		formula: "(Fe,Mn)WO₄",
		crystalSystem: "Monoclinic",
		hardnessMin: 4,
		hardnessMax: 4.5,
		streak: "brown",
		streaks: ["black"],
		cleavage: "One perfect direction",
		fracture: "Uneven",
		luster: "submetallic",
		lusters: ["metallic"],
		magnetic: "Weakly",
		densityClass: "Very heavy",
		colorFresh: ["black", "brown"],
		colorWeathered: ["brown"],
		associations: [
			"cassiterite",
			"quartz",
			"scheelite"
		],
		australianRegions: [
			"QLD",
			"TAS",
			"NSW",
			"NT",
			"WA"
		],
		confirmNote: "Bladed, very heavy, one perfect cleavage. Iron-rich pieces tug a magnet; manganese-rich ones may not.",
		isRock: false,
		confusions: ["cassiterite", "coltan"]
	},
	{
		id: "coltan",
		name: "Columbite–tantalite",
		formula: "(Fe,Mn)(Nb,Ta)₂O₆",
		crystalSystem: "Orthorhombic",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "black",
		streaks: ["brown"],
		cleavage: "One distinct direction",
		fracture: "Subconchoidal",
		luster: "submetallic",
		lusters: ["resinous"],
		magnetic: "Weakly",
		densityClass: "Very heavy",
		colorFresh: ["black", "brown"],
		colorWeathered: ["brown"],
		associations: [
			"cassiterite",
			"spodumene",
			"quartz"
		],
		australianRegions: [
			"WA",
			"NT",
			"QLD"
		],
		confirmNote: "Very heavy black grains in pegmatite. A weak tug helps separate them from cassiterite.",
		isRock: false,
		confusions: [
			"wolframite",
			"cassiterite",
			"ilmenite"
		]
	},
	{
		id: "corundum",
		name: "Corundum",
		formula: "Al₂O₃",
		crystalSystem: "Trigonal",
		hardnessMin: 9,
		hardnessMax: 9,
		streak: "white",
		cleavage: "None; parting may imitate cleavage",
		fracture: "Conchoidal to uneven",
		luster: "adamantine",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: [
			"grey",
			"blue",
			"red",
			"brown",
			"yellow",
			"colorless",
			"black"
		],
		colorWeathered: ["grey", "brown"],
		associations: [
			"mica",
			"magnetite",
			"spinel"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"TAS",
			"SA",
			"WA"
		],
		confirmNote: "Mohs 9 — it scratches quartz easily. Barrel-shaped crystals are typical.",
		isRock: false,
		confusions: [
			"garnet",
			"topaz",
			"kyanite",
			"quartz"
		]
	},
	{
		id: "cerussite",
		name: "Cerussite",
		formula: "PbCO₃",
		crystalSystem: "Orthorhombic",
		hardnessMin: 3,
		hardnessMax: 3.5,
		streak: "white",
		cleavage: "Distinct",
		fracture: "Conchoidal",
		luster: "adamantine",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"white",
			"colorless",
			"grey"
		],
		colorWeathered: ["grey", "white"],
		associations: [
			"galena",
			"anglesite",
			"malachite"
		],
		australianRegions: [
			"NSW",
			"QLD",
			"TAS",
			"WA"
		],
		confirmNote: "Very heavy, white to colourless, adamantine, and it fizzes. Twinned crystals are common.",
		isRock: false,
		confusions: ["barite", "scheelite"]
	},
	{
		id: "cuprite",
		name: "Cuprite",
		formula: "Cu₂O",
		crystalSystem: "Cubic",
		hardnessMin: 3.5,
		hardnessMax: 4,
		streak: "red-brown",
		cleavage: "Poor",
		fracture: "Conchoidal",
		luster: "adamantine",
		lusters: ["submetallic"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: ["red"],
		colorWeathered: ["green", "brown"],
		associations: [
			"copper",
			"malachite",
			"azurite"
		],
		australianRegions: [
			"SA",
			"QLD",
			"NSW",
			"WA"
		],
		confirmNote: "Red copper oxide with a brownish-red streak, usually beside native copper or malachite.",
		isRock: false,
		confusions: ["hematite", "copper"]
	},
	{
		id: "rhodonite",
		name: "Rhodonite",
		formula: "(Mn,Ca)SiO₃",
		crystalSystem: "Triclinic",
		hardnessMin: 5.5,
		hardnessMax: 6.5,
		streak: "white",
		cleavage: "Two perfect directions",
		fracture: "Uneven to conchoidal",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["pink", "red"],
		colorWeathered: ["black", "brown"],
		associations: [
			"galena",
			"spessartine",
			"quartz"
		],
		australianRegions: [
			"NSW",
			"TAS",
			"QLD",
			"WA"
		],
		confirmNote: "Pink, usually veined with black manganese oxide, and harder than a carbonate.",
		isRock: false,
		confusions: ["orthoclase"]
	},
	{
		id: "stibnite",
		name: "Stibnite",
		formula: "Sb₂S₃",
		crystalSystem: "Orthorhombic",
		hardnessMin: 2,
		hardnessMax: 2,
		streak: "lead-grey",
		cleavage: "One perfect direction",
		fracture: "Subconchoidal",
		luster: "metallic",
		magnetic: "None",
		densityClass: "Heavy",
		colorFresh: ["grey", "black"],
		colorWeathered: ["grey", "brown"],
		associations: [
			"quartz",
			"galena",
			"pyrite"
		],
		australianRegions: [
			"VIC",
			"NSW",
			"QLD",
			"WA",
			"TAS"
		],
		confirmNote: "Soft bladed crystals, lead-grey, with one cleavage. Less heavy than galena, and not cubic.",
		isRock: false,
		confusions: ["galena"]
	},
	{
		id: "prehnite",
		name: "Prehnite",
		formula: "Ca₂Al(AlSi₃O₁₀)(OH)₂",
		crystalSystem: "Orthorhombic",
		hardnessMin: 6,
		hardnessMax: 6.5,
		streak: "white",
		cleavage: "Distinct",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"green",
			"yellow",
			"white"
		],
		colorWeathered: ["green", "white"],
		associations: [
			"calcite",
			"epidote",
			"zeolite"
		],
		australianRegions: [
			"VIC",
			"NSW",
			"TAS",
			"WA",
			"QLD"
		],
		confirmNote: "Pale-green botryoidal crusts in basalt cavities. Harder than serpentine.",
		isRock: false,
		confusions: ["epidote", "serpentine"]
	},
	{
		id: "kaolinite",
		name: "Kaolinite",
		formula: "Al₂Si₂O₅(OH)₄",
		crystalSystem: "Triclinic",
		hardnessMin: 2,
		hardnessMax: 2.5,
		streak: "white",
		cleavage: "Perfect, but the hand specimen is earthy",
		fracture: "Earthy",
		luster: "earthy",
		lusters: ["dull"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"yellow",
			"brown"
		],
		colorWeathered: ["white", "brown"],
		associations: ["quartz", "goethite"],
		australianRegions: [
			"VIC",
			"NSW",
			"QLD",
			"WA",
			"SA"
		],
		confirmNote: "White earthy clay. A dry piece sticks lightly to the tongue.",
		isRock: false,
		confusions: [
			"gypsum",
			"bauxite",
			"talc"
		]
	},
	{
		id: "anhydrite",
		name: "Anhydrite",
		formula: "CaSO₄",
		crystalSystem: "Orthorhombic",
		hardnessMin: 3,
		hardnessMax: 3.5,
		streak: "white",
		cleavage: "Three directions",
		fracture: "Uneven to splintery",
		luster: "vitreous",
		lusters: ["pearly"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"blue",
			"colorless"
		],
		colorWeathered: ["white", "grey"],
		associations: ["gypsum", "halite"],
		australianRegions: [
			"SA",
			"WA",
			"NT",
			"QLD"
		],
		confirmNote: "A fingernail does not scratch it, unlike gypsum. Three cleavages, and it sits with evaporites.",
		isRock: false,
		confusions: [
			"gypsum",
			"dolomite",
			"calcite"
		]
	},
	{
		id: "lepidolite",
		name: "Lepidolite",
		formula: "K(Li,Al)₃(Si,Al)₄O₁₀(F,OH)₂",
		crystalSystem: "Monoclinic",
		hardnessMin: 2.5,
		hardnessMax: 3.5,
		streak: "white",
		cleavage: "One perfect basal direction; sheets are elastic",
		fracture: "Uneven",
		luster: "pearly",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"purple",
			"pink",
			"grey"
		],
		colorWeathered: ["white", "grey"],
		associations: [
			"spodumene",
			"tourmaline",
			"quartz"
		],
		australianRegions: [
			"WA",
			"NT",
			"TAS"
		],
		confirmNote: "Lilac mica in a pegmatite. The sheets are elastic, like muscovite.",
		isRock: false,
		confusions: ["muscovite"]
	},
	{
		id: "monazite",
		name: "Monazite",
		formula: "(Ce,La,Nd)PO₄",
		crystalSystem: "Monoclinic",
		hardnessMin: 5,
		hardnessMax: 5.5,
		streak: "pale-brown",
		streaks: ["white"],
		cleavage: "One distinct direction",
		fracture: "Conchoidal to uneven",
		luster: "resinous",
		lusters: ["adamantine"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"yellow",
			"brown",
			"red"
		],
		colorWeathered: ["brown"],
		associations: [
			"zircon",
			"rutile",
			"ilmenite"
		],
		australianRegions: [
			"WA",
			"NSW",
			"QLD",
			"VIC"
		],
		confirmNote: "Resinous, honey-brown, and heavy. Usually a sand grain, not a crystal you can hold up.",
		isRock: false,
		confusions: ["zircon", "rutile"]
	},
	{
		id: "granite",
		name: "Granite",
		formula: "quartz + K-feldspar + plagioclase + mica",
		crystalSystem: "Phaneritic igneous",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None — the rock breaks across grains",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["dull"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"pink",
			"white",
			"grey",
			"black"
		],
		colorWeathered: ["brown", "white"],
		associations: [
			"quartz",
			"orthoclase",
			"biotite",
			"muscovite"
		],
		australianRegions: ALL,
		confirmNote: "Visible interlocking quartz, feldspar, and mica, with no compositional banding.",
		isRock: true,
		confusions: [
			"gneiss",
			"pegmatite",
			"rhyolite"
		]
	},
	{
		id: "basalt",
		name: "Basalt",
		formula: "plagioclase + pyroxene ± olivine",
		crystalSystem: "Aphanitic igneous",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "grey",
		cleavage: "None",
		fracture: "Uneven",
		luster: "dull",
		magnetic: "Weakly",
		densityClass: "Average",
		colorFresh: ["black", "grey"],
		colorWeathered: ["brown", "red"],
		associations: [
			"olivine",
			"augite",
			"plagioclase"
		],
		australianRegions: [
			"VIC",
			"QLD",
			"TAS",
			"NSW",
			"WA",
			"NT"
		],
		confirmNote: "Dark and fine-grained, sometimes vesicular. A magnet often tugs it. Weathered faces go brown.",
		isRock: true,
		confusions: [
			"dolerite",
			"gabbro",
			"rhyolite",
			"magnetite"
		]
	},
	{
		id: "sandstone",
		name: "Sandstone",
		formula: "quartz grains ± feldspar, cemented",
		crystalSystem: "Clastic sedimentary",
		hardnessMin: 3,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None; may split on bedding",
		fracture: "Granular, around the grains",
		luster: "dull",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"yellow",
			"brown",
			"red",
			"grey",
			"pink"
		],
		colorWeathered: [
			"brown",
			"yellow",
			"white"
		],
		associations: [
			"quartz",
			"orthoclase",
			"hematite"
		],
		australianRegions: ALL,
		confirmNote: "Gritty, and it breaks around the grains. Silica cement is much harder than calcite cement.",
		isRock: true,
		confusions: [
			"quartzite",
			"chert",
			"shale"
		]
	},
	{
		id: "limestone",
		name: "Limestone",
		formula: "calcite ± dolomite",
		crystalSystem: "Chemical / bioclastic sedimentary",
		hardnessMin: 3,
		hardnessMax: 4,
		streak: "white",
		cleavage: "None as a rock; calcite rhombs may show",
		fracture: "Uneven",
		luster: "dull",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"yellow",
			"brown"
		],
		colorWeathered: ["grey", "white"],
		associations: [
			"calcite",
			"dolomite",
			"chert"
		],
		australianRegions: ALL,
		confirmNote: "Fizzes freely in cold dilute acid. Often fossiliferous or bedded. Chert nodules inside it do not fizz.",
		isRock: true,
		confusions: [
			"marble",
			"dolomite",
			"chert",
			"calcite"
		]
	},
	{
		id: "shale",
		name: "Shale",
		formula: "clay minerals ± quartz silt",
		crystalSystem: "Clastic sedimentary",
		hardnessMin: 2,
		hardnessMax: 3,
		streak: "grey",
		streaks: ["white"],
		cleavage: "Fissile along bedding, not a mineral cleavage",
		fracture: "Splintery along the sheets",
		luster: "dull",
		lusters: ["earthy"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"grey",
			"black",
			"green",
			"red",
			"brown"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"quartz",
			"kaolinite",
			"pyrite"
		],
		australianRegions: ALL,
		confirmNote: "Splits into soft earthy sheets along the bedding. Quieter and softer than slate.",
		isRock: true,
		confusions: ["slate", "schist"]
	},
	{
		id: "schist",
		name: "Schist",
		formula: "mica + quartz ± garnet",
		crystalSystem: "Foliated metamorphic",
		hardnessMin: 3,
		hardnessMax: 6,
		streak: "white",
		cleavage: "Schistosity — splits along aligned mica",
		fracture: "Splintery",
		luster: "pearly",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"grey",
			"green",
			"brown",
			"black",
			"silver",
			"white"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"muscovite",
			"biotite",
			"quartz",
			"garnet"
		],
		australianRegions: [
			"SA",
			"NSW",
			"TAS",
			"WA",
			"QLD",
			"VIC",
			"NT",
			"ACT"
		],
		confirmNote: "Visible mica in one direction, so it sparkles and splits along that schistosity.",
		isRock: true,
		confusions: [
			"gneiss",
			"shale",
			"slate"
		]
	},
	{
		id: "gneiss",
		name: "Gneiss",
		formula: "quartz + feldspar + biotite / hornblende",
		crystalSystem: "Foliated metamorphic",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		cleavage: "Parting along bands, not a mineral cleavage",
		fracture: "Uneven",
		luster: "dull",
		lusters: ["vitreous"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"grey",
			"pink",
			"white",
			"black"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"quartz",
			"orthoclase",
			"biotite",
			"hornblende"
		],
		australianRegions: [
			"WA",
			"SA",
			"NT",
			"NSW",
			"TAS",
			"QLD",
			"VIC",
			"ACT"
		],
		confirmNote: "Light quartz–feldspar bands alternating with darker mica or hornblende. It does not split like schist.",
		isRock: true,
		confusions: ["schist", "granite"]
	},
	{
		id: "dolerite",
		name: "Dolerite",
		formula: "plagioclase + pyroxene",
		crystalSystem: "Medium-grained igneous",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "grey",
		cleavage: "None",
		fracture: "Uneven",
		luster: "dull",
		magnetic: "Weakly",
		densityClass: "Average",
		colorFresh: [
			"black",
			"grey",
			"green"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"augite",
			"plagioclase",
			"magnetite"
		],
		australianRegions: [
			"TAS",
			"NSW",
			"VIC",
			"WA",
			"QLD",
			"SA"
		],
		confirmNote: "Darker and coarser than basalt: plagioclase laths are visible. Often weakly magnetic.",
		isRock: true,
		confusions: ["basalt", "gabbro"]
	},
	{
		id: "quartzite",
		name: "Quartzite",
		formula: "quartz",
		crystalSystem: "Non-foliated metamorphic",
		hardnessMin: 7,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None",
		fracture: "Conchoidal to uneven, through the grains",
		luster: "vitreous",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"pink",
			"red",
			"brown"
		],
		colorWeathered: ["white", "brown"],
		associations: ["quartz", "muscovite"],
		australianRegions: [
			"SA",
			"WA",
			"NT",
			"NSW",
			"QLD",
			"TAS",
			"VIC",
			"ACT"
		],
		confirmNote: "Breaks through the sand grains, not around them. Mohs 7, and it does not fizz.",
		isRock: true,
		confusions: [
			"sandstone",
			"marble",
			"chert"
		]
	},
	{
		id: "marble",
		name: "Marble",
		formula: "calcite ± dolomite",
		crystalSystem: "Non-foliated metamorphic",
		hardnessMin: 3,
		hardnessMax: 4,
		streak: "white",
		cleavage: "Calcite grains may show rhombohedral sparkle",
		fracture: "Sugary",
		luster: "vitreous",
		lusters: ["dull"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"pink",
			"green"
		],
		colorWeathered: ["white", "grey"],
		associations: ["calcite", "dolomite"],
		australianRegions: [
			"SA",
			"NSW",
			"QLD",
			"TAS",
			"WA"
		],
		confirmNote: "Sugary crystalline carbonate. Calcitic marble fizzes in cold acid; dolomitic marble is sluggish.",
		isRock: true,
		confusions: ["limestone", "quartzite"]
	},
	{
		id: "slate",
		name: "Slate",
		formula: "recrystallised clay and fine mica",
		crystalSystem: "Foliated metamorphic",
		hardnessMin: 3,
		hardnessMax: 5,
		streak: "grey",
		streaks: ["white"],
		cleavage: "Slaty cleavage, often across the bedding",
		fracture: "Splintery",
		luster: "dull",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"grey",
			"black",
			"green",
			"purple",
			"red"
		],
		colorWeathered: ["brown", "grey"],
		associations: [
			"quartz",
			"pyrite",
			"mica"
		],
		australianRegions: [
			"VIC",
			"TAS",
			"NSW",
			"SA"
		],
		confirmNote: "Splits into hard thin sheets. The cleavage can cut across the original bedding, unlike shale.",
		isRock: true,
		confusions: ["shale", "schist"]
	},
	{
		id: "coal",
		name: "Coal",
		formula: "organic carbon",
		crystalSystem: "Organic sedimentary",
		hardnessMin: 1.5,
		hardnessMax: 3,
		streak: "black",
		cleavage: "None; may break on bedding",
		fracture: "Uneven to conchoidal",
		luster: "dull",
		lusters: ["resinous", "submetallic"],
		magnetic: "None",
		densityClass: "Light",
		colorFresh: ["black", "brown"],
		colorWeathered: ["black", "brown"],
		associations: ["pyrite", "shale"],
		australianRegions: [
			"QLD",
			"NSW",
			"VIC",
			"TAS",
			"WA"
		],
		confirmNote: "Light, black, and it smudges the fingers. Brown coal is duller and softer than black coal.",
		isRock: true,
		confusions: ["shale", "graphite"]
	},
	{
		id: "bauxite",
		name: "Bauxite",
		formula: "gibbsite, boehmite, and iron oxides",
		crystalSystem: "Residual",
		hardnessMin: 1,
		hardnessMax: 3,
		streak: "white",
		streaks: ["pale-brown"],
		cleavage: "None",
		fracture: "Earthy",
		luster: "earthy",
		magnetic: "None",
		densityClass: "Light",
		colorFresh: [
			"white",
			"red",
			"brown",
			"yellow",
			"pink"
		],
		colorWeathered: [
			"red",
			"brown",
			"white"
		],
		associations: [
			"goethite",
			"kaolinite",
			"hematite"
		],
		australianRegions: [
			"QLD",
			"NT",
			"WA"
		],
		confirmNote: "Earthy, and often pisolitic — pea-sized round grains. The aluminium ore of the north and the west.",
		isRock: true,
		confusions: ["kaolinite", "goethite"]
	},
	{
		id: "chert",
		name: "Chert",
		formula: "microcrystalline quartz",
		crystalSystem: "Chemical sedimentary",
		hardnessMin: 6.5,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None",
		fracture: "Conchoidal",
		luster: "waxy",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"grey",
			"black",
			"brown",
			"white",
			"red",
			"yellow"
		],
		colorWeathered: [
			"white",
			"grey",
			"brown"
		],
		associations: [
			"limestone",
			"quartz",
			"chalcedony"
		],
		australianRegions: ALL,
		confirmNote: "Hard bedded silica with sharp conchoidal edges. It does not fizz, even when it sits in limestone.",
		isRock: true,
		confusions: [
			"chalcedony",
			"limestone",
			"quartzite",
			"quartz"
		]
	},
	{
		id: "rhyolite",
		name: "Rhyolite",
		formula: "quartz + feldspar, fine-grained",
		crystalSystem: "Aphanitic igneous",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None",
		fracture: "Uneven",
		luster: "dull",
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"white",
			"grey",
			"pink",
			"brown",
			"yellow"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"quartz",
			"orthoclase",
			"biotite"
		],
		australianRegions: [
			"QLD",
			"NSW",
			"TAS",
			"VIC",
			"WA",
			"SA"
		],
		confirmNote: "Pale and fine-grained. Quartz or feldspar phenocrysts may stand out of the groundmass.",
		isRock: true,
		confusions: ["granite", "basalt"]
	},
	{
		id: "pegmatite",
		name: "Pegmatite",
		formula: "quartz + feldspar + mica, very coarse",
		crystalSystem: "Pegmatitic igneous",
		hardnessMin: 6,
		hardnessMax: 7,
		streak: "white",
		cleavage: "None as a rock; the minerals cleave",
		fracture: "Uneven",
		luster: "vitreous",
		lusters: ["dull"],
		magnetic: "None",
		densityClass: "Average",
		colorFresh: [
			"pink",
			"white",
			"grey",
			"black"
		],
		colorWeathered: ["white", "brown"],
		associations: [
			"quartz",
			"orthoclase",
			"muscovite",
			"tourmaline",
			"spodumene"
		],
		australianRegions: [
			"WA",
			"NT",
			"TAS",
			"NSW",
			"QLD"
		],
		confirmNote: "Granitic minerals in crystals centimetres across or larger. Check between them for tourmaline, beryl, or spodumene.",
		isRock: true,
		confusions: ["granite"]
	},
	{
		id: "gabbro",
		name: "Gabbro",
		formula: "plagioclase + pyroxene",
		crystalSystem: "Phaneritic igneous",
		hardnessMin: 5,
		hardnessMax: 6,
		streak: "grey",
		cleavage: "None",
		fracture: "Uneven",
		luster: "dull",
		lusters: ["vitreous"],
		magnetic: "Weakly",
		densityClass: "Average",
		colorFresh: [
			"black",
			"grey",
			"green"
		],
		colorWeathered: ["brown", "green"],
		associations: [
			"augite",
			"plagioclase",
			"olivine"
		],
		australianRegions: [
			"TAS",
			"WA",
			"NSW",
			"QLD",
			"SA"
		],
		confirmNote: "Coarse dark pyroxene and plagioclase, with little or no quartz.",
		isRock: true,
		confusions: ["basalt", "dolerite"]
	},
	{
		id: "bif",
		name: "Banded iron-formation",
		formula: "hematite and chert, banded",
		crystalSystem: "Chemical sedimentary",
		hardnessMin: 5,
		hardnessMax: 7,
		streak: "red-brown",
		cleavage: "None; splits along the banding",
		fracture: "Uneven",
		luster: "dull",
		lusters: ["earthy"],
		magnetic: "None",
		densityClass: "Very heavy",
		colorFresh: [
			"grey",
			"red",
			"black",
			"brown"
		],
		colorWeathered: ["red", "brown"],
		associations: [
			"hematite",
			"chert",
			"magnetite"
		],
		australianRegions: [
			"WA",
			"SA",
			"NT",
			"QLD"
		],
		confirmNote: "Tight bands of iron oxide and silica. If a band leaps to a magnet and streaks black, that band is magnetite.",
		isRock: true,
		confusions: [
			"hematite",
			"magnetite",
			"chert"
		]
	}
];
var repository = class MineralRepository {
	index;
	minerals;
	constructor(minerals) {
		this.minerals = minerals;
		this.index = new Map(minerals.map((mineral) => [mineral.id, mineral]));
	}
	static loadEmbedded() {
		return new MineralRepository(MINERALS);
	}
	all() {
		return this.minerals;
	}
	byId(id) {
		return this.index.get(id);
	}
	createEngine() {
		return new IdentificationEngine(this.minerals);
	}
}.loadEmbedded();
var engine = repository.createEngine();
var chemistry = createChemistryBridge(repository);
var STORAGE_KEY = "fieldkit.bench.v1";
var INITIAL = {
	weathered: false,
	kind: "any",
	mode: "identify",
	query: "",
	notes: ""
};
var EXAMPLES = [
	{
		label: "Leaps to a magnet",
		patch: {
			magnetic: "Strongly",
			streak: "black",
			densityClass: "Very heavy",
			color: "black",
			luster: "metallic",
			kind: "mineral"
		}
	},
	{
		label: "Red streak, no pull",
		patch: {
			magnetic: "None",
			streak: "red-brown",
			densityClass: "Very heavy",
			color: "grey",
			luster: "metallic",
			kind: "mineral"
		}
	},
	{
		label: "Fingernail, light",
		patch: {
			hardnessMin: 1,
			hardnessMax: 2.5,
			densityClass: "Light",
			color: "white",
			streak: "white",
			luster: "pearly",
			kind: "mineral"
		}
	},
	{
		label: "Harder than quartz",
		patch: {
			hardnessMin: 7,
			hardnessMax: 10,
			luster: "vitreous",
			color: "colorless",
			streak: "white",
			magnetic: "None",
			kind: "mineral"
		}
	}
];
function toObservation(state) {
	const sampled = state.colorFresh != null || state.colorWeathered != null;
	return {
		region: state.region,
		magnetic: state.magnetic,
		hardnessMin: state.hardnessMin,
		hardnessMax: state.hardnessMax,
		hardnessBracket: state.hardnessMin == null && state.hardnessMax == null ? state.hardnessBracket : void 0,
		streak: state.streak,
		luster: state.luster,
		cleavage: state.cleavage,
		fracture: state.fracture,
		habit: state.habit,
		densityClass: state.densityClass,
		color: sampled ? void 0 : state.color,
		colorFresh: state.colorFresh,
		colorWeathered: state.colorWeathered,
		weathered: sampled ? void 0 : state.weathered ? true : void 0,
		isRock: state.kind === "any" ? void 0 : state.kind === "rock"
	};
}
function oneOf(value, allowed) {
	return typeof value === "string" && allowed.includes(value) ? value : void 0;
}
function oneNumber(value) {
	return typeof value === "number" && Number.isFinite(value) && value >= 1 && value <= 10 ? value : void 0;
}
function readStored() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return INITIAL;
		const data = JSON.parse(raw);
		if (!data || typeof data !== "object") return INITIAL;
		const record = data;
		const kind = oneOf(record.kind, [
			"any",
			"mineral",
			"rock"
		]) ?? "any";
		const mode = oneOf(record.mode, ["identify", "catalog"]) ?? "identify";
		return {
			region: oneOf(record.region, REGION_ORDER),
			magnetic: oneOf(record.magnetic, MAGNETIC_RESPONSES),
			hardnessMin: oneNumber(record.hardnessMin),
			hardnessMax: oneNumber(record.hardnessMax),
			hardnessBracket: oneOf(record.hardnessBracket, HARDNESS_BRACKETS),
			streak: oneOf(record.streak, STREAK_TOKENS),
			luster: oneOf(record.luster, LUSTER_TOKENS),
			cleavage: oneOf(record.cleavage, CLEAVAGE_CLASSES),
			fracture: oneOf(record.fracture, FRACTURE_CLASSES),
			habit: oneOf(record.habit, CRYSTAL_HABITS),
			densityClass: oneOf(record.densityClass, DENSITY_CLASSES),
			color: oneOf(record.color, COLOR_TOKENS),
			colorFresh: oneOf(record.colorFresh, COLOR_TOKENS),
			colorWeathered: oneOf(record.colorWeathered, COLOR_TOKENS),
			weathered: record.weathered === true,
			kind,
			mode,
			query: typeof record.query === "string" ? record.query.slice(0, 80) : "",
			notes: typeof record.notes === "string" ? record.notes.slice(0, 400) : ""
		};
	} catch {
		return INITIAL;
	}
}
function band(score) {
	if (score >= 75) return "Strong";
	if (score >= 50) return "Fair";
	return "Open";
}
function FieldBench() {
	const [state, setState] = (0, import_react.useState)(INITIAL);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [photos, setPhotos] = (0, import_react.useState)([]);
	const [photoEpoch, setPhotoEpoch] = (0, import_react.useState)(0);
	const [samplePhotoId, setSamplePhotoId] = (0, import_react.useState)(null);
	const matchesRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setState(readStored());
		setHydrated(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		} catch {}
	}, [state, hydrated]);
	const observation = (0, import_react.useMemo)(() => {
		const base = toObservation(state);
		return photos.length > 0 ? {
			...base,
			photos
		} : base;
	}, [state, photos]);
	const evidence = observationHasEvidence(observation);
	const report = (0, import_react.useMemo)(() => evidence ? engine.report(observation) : null, [evidence, observation]);
	const catalog = (0, import_react.useMemo)(() => {
		const query = state.query.trim().toLowerCase();
		return [...repository.all().filter((mineral) => {
			if (!query) return true;
			return [
				mineral.name,
				mineral.formula,
				mineral.id,
				mineral.confirmNote,
				mineral.crystalSystem,
				...mineral.associations,
				...mineral.australianRegions
			].join(" ").toLowerCase().includes(query);
		})].sort((a, b) => Number(a.isRock) - Number(b.isRock) || a.name.localeCompare(b.name));
	}, [state.query]);
	const activePreset = HARDNESS_PRESETS.find((preset) => preset.min === state.hardnessMin && preset.max === state.hardnessMax)?.id;
	function patch(partial) {
		setState((current) => ({
			...current,
			...partial
		}));
	}
	function applyExample(patchValue) {
		setState((current) => ({
			...INITIAL,
			mode: current.mode,
			query: current.query,
			...patchValue
		}));
		setOpenId(null);
		setPhotos([]);
		setPhotoEpoch((epoch) => epoch + 1);
		setSamplePhotoId(null);
		requestAnimationFrame(() => {
			const node = matchesRef.current;
			if (!node) return;
			if (node.getBoundingClientRect().top < window.innerHeight * .7) return;
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			node.scrollIntoView({
				behavior: reduce ? "auto" : "smooth",
				block: "start"
			});
		});
	}
	function reset() {
		setState((current) => ({
			...INITIAL,
			mode: current.mode
		}));
		setOpenId(null);
		setPhotos([]);
		setPhotoEpoch((epoch) => epoch + 1);
		setSamplePhotoId(null);
	}
	function applySample(face, token) {
		if (face === "fresh") patch({
			colorFresh: token,
			color: token,
			weathered: false
		});
		else patch({
			colorWeathered: token,
			color: token,
			weathered: true
		});
	}
	function openEntry(entry) {
		const observed = entry.observation;
		const sampled = observed.colorFresh != null || observed.colorWeathered != null;
		setState((current) => ({
			...INITIAL,
			mode: current.mode,
			query: current.query,
			notes: entry.notes,
			region: observed.region,
			magnetic: observed.magnetic,
			hardnessMin: observed.hardnessMin,
			hardnessMax: observed.hardnessMax,
			hardnessBracket: observed.hardnessMin == null && observed.hardnessMax == null ? observed.hardnessBracket : void 0,
			streak: observed.streak,
			luster: observed.luster,
			cleavage: observed.cleavage,
			fracture: observed.fracture,
			habit: observed.habit,
			densityClass: observed.densityClass,
			color: sampled ? observed.colorFresh ?? observed.colorWeathered : observed.color,
			colorFresh: observed.colorFresh,
			colorWeathered: observed.colorWeathered,
			weathered: sampled ? false : observed.weathered === true,
			kind: observed.isRock == null ? "any" : observed.isRock ? "rock" : "mineral"
		}));
		setPhotos(observed.photos?.map((item) => ({ ...item })) ?? []);
		setPhotoEpoch((epoch) => epoch + 1);
		setSamplePhotoId(null);
		setOpenId(null);
		requestAnimationFrame(() => {
			const node = matchesRef.current;
			if (!node) return;
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			node.scrollIntoView({
				behavior: reduce ? "auto" : "smooth",
				block: "start"
			});
		});
	}
	const leading = report?.matches[0];
	const samplePhoto = photos.find((photo) => photo.id === samplePhotoId) ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-bg text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "sticky top-0 z-10 border-b border-line bg-bg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium tracking-widest text-primary uppercase",
						children: "Offline"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl leading-none text-fg",
						children: "Field Kit"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex shrink-0 rounded-full border border-line p-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
						pressed: state.mode === "identify",
						onClick: () => patch({ mode: "identify" }),
						children: "Identify"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeButton, {
						pressed: state.mode === "catalog",
						onClick: () => patch({ mode: "catalog" }),
						children: "Catalog"
					})]
				})]
			}), leading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "border-t border-line px-4 py-2 text-sm text-fg lg:hidden",
				children: [
					"Leading · ",
					leading.mineral.name,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-primary tabular-nums",
						children: [" · ", leading.score]
					})
				]
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 pb-24",
			children: state.mode === "identify" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl text-fg",
							children: "Tests"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: reset,
							className: "min-h-11 px-2 text-sm font-medium text-primary",
							children: "Reset"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-xl text-sm leading-relaxed text-muted",
						children: leading ? `Leading match is ${leading.mineral.name}.` : evidence ? "Nothing in the kit survives those filters." : "Enter what you can see and scratch. Empty tests are ignored."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-1",
						children: EXAMPLES.map((example) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => applyExample(example.patch),
							className: "min-h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-sm font-medium text-fg",
							children: example.label
						}, example.label))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "flex flex-col gap-8",
					onSubmit: (event) => event.preventDefault(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Place",
							hint: "A match here is only a bonus, never a penalty.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: REGION_ORDER.map((region) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.region === region,
									onClick: () => patch({ region: state.region === region ? void 0 : region }),
									children: region
								}, region))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Kind",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									["any", "Either"],
									["mineral", "Mineral"],
									["rock", "Rock"]
								].map(([kind, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.kind === kind,
									onClick: () => patch({ kind }),
									children: label
								}, kind))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Magnet",
							hint: "A fridge magnet is enough. Leap, tug, or nothing. Or read it with the phone.",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: MAGNETIC_RESPONSES.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.magnetic === value,
									onClick: () => patch({ magnetic: state.magnetic === value ? void 0 : value }),
									children: MAGNETIC_LABEL[value]
								}, value))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MagnetRead, {
								value: state.magnetic,
								onReading: (magnetic) => patch({ magnetic })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Hardness",
							hint: "Pick the bracket that fits. A knife is about 5.5, glass about 5.5, quartz 7.",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-2",
								children: HARDNESS_PRESETS.map((preset) => {
									const selected = activePreset === preset.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"aria-pressed": selected,
										onClick: () => patch(selected ? {
											hardnessMin: void 0,
											hardnessMax: void 0,
											hardnessBracket: void 0
										} : {
											hardnessMin: preset.min,
											hardnessMax: preset.max,
											hardnessBracket: void 0
										}),
										className: clsx("flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border px-3 text-left text-sm transition-colors duration-200", selected ? "border-primary-deep bg-primary-deep text-on-primary" : "border-line bg-surface text-fg"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: preset.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: clsx("shrink-0 tabular-nums", selected ? "text-on-primary" : "text-muted"),
											children: preset.hint
										})]
									}, preset.id);
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoundSelect, {
									label: "Not softer than",
									value: state.hardnessMin,
									onChange: (hardnessMin) => patch({
										hardnessMin,
										hardnessBracket: void 0
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BoundSelect, {
									label: "Not harder than",
									value: state.hardnessMax,
									onChange: (hardnessMax) => patch({
										hardnessMax,
										hardnessBracket: void 0
									})
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Heft",
							hint: "Compared with a similar-sized piece of quartz.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: DENSITY_CLASSES.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.densityClass === value,
									onClick: () => patch({ densityClass: state.densityClass === value ? void 0 : value }),
									children: DENSITY_LABEL[value]
								}, value))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Streak",
							hint: "The powder colour on unglazed porcelain.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: STREAK_TOKENS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.streak === value,
									onClick: () => patch({ streak: state.streak === value ? void 0 : value }),
									children: STREAK_LABEL[value]
								}, value))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Lustre",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: LUSTER_TOKENS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.luster === value,
									onClick: () => patch({ luster: state.luster === value ? void 0 : value }),
									children: LUSTER_LABEL[value]
								}, value))
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Colour",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [COLOR_TOKENS.map((value) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.color === value,
									onClick: () => patch({
										color: state.color === value ? void 0 : value,
										colorFresh: void 0,
										colorWeathered: void 0
									}),
									children: COLOR_LABEL[value]
								}, value)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
									pressed: state.weathered,
									onClick: () => patch({
										weathered: !state.weathered,
										colorFresh: void 0,
										colorWeathered: void 0
									}),
									children: "Weathered face"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
							title: "Photos",
							hint: "Reference only. Sample a spot if you want that colour scored.",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCapture, {
									photos,
									onChange: setPhotos,
									onSample: (photo) => setSamplePhotoId(photo.id)
								}, photoEpoch),
								state.colorFresh || state.colorWeathered ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm leading-relaxed text-muted",
									children: [
										state.colorFresh ? `Fresh face · ${COLOR_LABEL[state.colorFresh]}` : null,
										state.colorFresh && state.colorWeathered ? " · " : null,
										state.colorWeathered ? `Weathered face · ${COLOR_LABEL[state.colorWeathered]}` : null,
										". A colour chip replaces this."
									]
								}) : null,
								samplePhoto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ColorSample, {
									photo: samplePhoto,
									onApply: applySample,
									onClose: () => setSamplePhotoId(null)
								}, samplePhoto.id) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
							title: "Field log",
							hint: "Each save stays on this device. Nothing is sent.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLogPanel, {
								observation,
								notes: state.notes,
								onNotes: (notes) => patch({ notes }),
								onOpen: openEntry
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					ref: matchesRef,
					className: "flex scroll-mt-28 flex-col gap-4 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl",
								children: "Matches"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-right text-sm text-muted tabular-nums",
								children: report ? `${report.matches.length} of ${report.passedHardFilters}` : `${repository.all().length} entries`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed text-muted",
							children: "Scores rank the kit. They are not a probability."
						}),
						report?.nextTest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-line bg-surface px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium tracking-widest text-muted uppercase",
								children: "Next test"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-fg",
								children: report.nextTest.prompt
							})]
						}) : report && report.matches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed text-muted",
							children: "No remaining test splits these names."
						}) : null,
						!report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-line bg-surface px-4 py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-medium tracking-widest text-muted uppercase",
									children: "Next test"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm leading-relaxed text-fg",
									children: openingTest().prompt
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-muted",
									children: "A hardness bracket is the other way to start. Nothing is ranked until one of those is set."
								})
							]
						}) : report.matches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-2xl border border-line bg-surface px-4 py-5 text-sm leading-relaxed text-fg",
							children: "No entry survives. Loosen the magnet result or the hardness bracket."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "flex flex-col",
							children: report.matches.map((match, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MatchRow, {
								index: index + 1,
								match,
								open: openId === match.mineral.id,
								onToggle: () => setOpenId((current) => current === match.mineral.id ? null : match.mineral.id)
							}, match.mineral.id))
						})
					]
				})]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-col gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl",
							children: "Catalog"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted tabular-nums",
							children: [catalog.length, " shown"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						value: state.query,
						onChange: (event) => patch({ query: event.target.value }),
						placeholder: "Search name or formula",
						className: "min-h-11 w-full rounded-2xl border border-line bg-surface px-4 text-base text-fg placeholder:text-muted"
					}),
					catalog.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Nothing under that name."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "flex flex-col",
						children: catalog.map((mineral) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogRow, {
							mineral,
							open: openId === mineral.id,
							onToggle: () => setOpenId((current) => current === mineral.id ? null : mineral.id)
						}, mineral.id))
					})
				]
			})
		})]
	});
}
function ModeButton({ pressed, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": pressed,
		onClick,
		className: clsx("min-h-11 rounded-full px-4 text-sm font-medium transition-colors duration-200", pressed ? "bg-primary-deep text-on-primary" : "text-muted"),
		children
	});
}
function Section({ title, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "flex flex-col gap-3 border-t border-line pt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
				className: "text-xs font-medium tracking-widest text-muted uppercase",
				children: title
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted",
				children: hint
			}) : null,
			children
		]
	});
}
function Chip({ pressed, onClick, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": pressed,
		onClick,
		className: clsx("min-h-11 rounded-full border px-3 text-sm font-medium transition-colors duration-200", pressed ? "border-primary-deep bg-primary-deep text-on-primary" : "border-line bg-raised text-fg"),
		children
	});
}
function BoundSelect({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			value: value ?? "",
			onChange: (event) => onChange(event.target.value === "" ? void 0 : Number(event.target.value)),
			className: "min-h-11 rounded-2xl border border-line bg-surface px-3 text-base text-fg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: "Any"
			}), MOHS_STEPS.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: step,
				children: step
			}, step))]
		})]
	});
}
function MatchRow({ index, match, open, onToggle }) {
	const mineral = match.mineral;
	const formula = formulaFrom(chemistry, mineral);
	const system = crystalSystemFrom(chemistry, mineral);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "border-t border-line py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onToggle,
				"aria-expanded": open,
				className: "w-full text-left",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-display text-2xl leading-tight text-fg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-2 text-muted tabular-nums",
								children: String(index).padStart(2, "0")
							}), mineral.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-3xl text-primary tabular-nums",
							children: match.score
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1 flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "min-w-0 text-sm break-words text-muted",
							children: [formula, system].filter(Boolean).join(" · ")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "shrink-0 text-sm text-muted",
							children: band(match.score)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 h-1.5 overflow-hidden rounded-full bg-raised",
						role: "meter",
						"aria-valuenow": match.score,
						"aria-valuemin": 0,
						"aria-valuemax": 100,
						"aria-label": `${mineral.name} score`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-primary-deep",
							style: { width: `${match.score}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs font-medium tracking-widest text-muted uppercase",
						children: open ? "Hide details" : "Details"
					})
				]
			}),
			match.matchedProperties.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium tracking-widest text-muted uppercase",
					children: "Agreed"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1",
					children: match.matchedProperties.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm leading-relaxed text-fg",
						children: line
					}, line))
				})]
			}) : null,
			match.ruledOut.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium tracking-widest text-muted uppercase",
					children: "Ruled out"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1",
					children: match.ruledOut.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "text-sm leading-relaxed text-fg",
						children: [item.name, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted",
							children: [" · ", item.reason]
						})]
					}, item.id))
				})]
			}) : null,
			match.remainingAmbiguities.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium tracking-widest text-muted uppercase",
					children: "Still open"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 flex flex-col gap-2",
					children: match.remainingAmbiguities.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "border-l-2 border-primary pl-3 text-sm leading-relaxed text-fg",
						children: line
					}, line))
				})]
			}) : null,
			open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, { mineral }) : null
		]
	});
}
function CatalogRow({ mineral, open, onToggle }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "border-t border-line py-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onToggle,
			"aria-expanded": open,
			className: "w-full text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-baseline justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl text-fg",
					children: mineral.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-medium tracking-widest text-muted uppercase",
					children: mineral.isRock ? "Rock" : "Mineral"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: formulaFrom(chemistry, mineral)
			})]
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Detail, { mineral }) : null]
	});
}
function Detail({ mineral }) {
	const fresh = mineral.colorFresh ?? [];
	const weatheredColors = mineral.colorWeathered ?? [];
	const withNames = mineral.associations ?? [];
	const regions = mineral.australianRegions ?? [];
	const rows = [
		["Crystal system", crystalSystemFrom(chemistry, mineral) || "—"],
		["Mohs", Number.isFinite(mineral.hardnessMin) && Number.isFinite(mineral.hardnessMax) ? formatMohs(mineral.hardnessMin, mineral.hardnessMax) : "—"],
		["Streak", [mineral.streak, ...mineral.streaks ?? []].filter(Boolean).map((item) => STREAK_LABEL[item] ?? item).join(", ") || "—"],
		["Cleavage", mineral.cleavage || "—"],
		["Fracture", mineral.fracture || "—"],
		["Lustre", mineral.luster && LUSTER_LABEL[mineral.luster] || "—"],
		["Magnet", mineral.magnetic && MAGNETIC_LABEL[mineral.magnetic] || "—"],
		["Heft", mineral.densityClass && DENSITY_LABEL[mineral.densityClass] || "—"],
		["Fresh colour", fresh.map((color) => COLOR_LABEL[color] ?? color).join(", ") || "—"],
		["Weathered", weatheredColors.map((color) => COLOR_LABEL[color] ?? color).join(", ") || "—"],
		["With", withNames.join(", ") || "—"],
		["Regions", regions.join(" · ") || "—"]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted uppercase",
				children: "Form"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrystalForm, { system: structureFrom(chemistry, mineral) || mineral.crystalSystem || "" })
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted uppercase",
				children: "Confirm"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm leading-relaxed text-fg",
				children: mineral.confirmNote || "—"
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
				children: rows.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs font-medium tracking-widest text-muted uppercase",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-1 text-sm leading-relaxed break-words text-fg",
						children: value
					})]
				}, label))
			})
		]
	});
}
var SplitComponent = FieldBench;
//#endregion
export { SplitComponent as component };
