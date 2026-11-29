/**
 * Generates the three square pattern plates used on the home page.
 * Run with `node scripts/generate-pattern-assets.mjs`.
 *
 * These are geometric plates, not model output. Replace the files in
 * public/patterns/ with real gallery exports whenever they are available.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const SIZE = 1200;
const C = SIZE / 2;
const INK = "#12131c";
const PAPER = "#f2ecdd";
const VERMILION = "#c8402a";
const MARIGOLD = "#f0a93b";
const PEACOCK = "#1e7a70";

const round = (value) => Math.round(value * 100) / 100;

function svg(id, inner, from, to) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" role="img" aria-label="${id} pattern">
  <defs>
    <radialGradient id="bg-${id}" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </radialGradient>
  </defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg-${id})"/>
${inner}
</svg>
`;
}

function save(name, contents) {
  writeFileSync(new URL(`../public/patterns/${name}.svg`, import.meta.url), contents);
}

/* ---------------------------------------------------------------- kolam */

function kolam() {
  const parts = [];
  const spacing = 120;

  for (let x = 30; x < SIZE; x += 58) {
    for (let y = 30; y < SIZE; y += 58) {
      parts.push(
        `<circle cx="${x}" cy="${y}" r="1.6" fill="${PAPER}" fill-opacity="0.07"/>`,
      );
    }
  }

  const cells = [];
  for (let row = 0; row < 6; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const cx = C + (col - 2.5) * spacing;
      const cy = C + (row - 2.5) * spacing;
      cells.push(
        `<rect x="${round(cx - 60)}" y="${round(cy - 60)}" width="120" height="120" rx="30" fill="none" stroke="${PAPER}" stroke-opacity="0.82" stroke-width="4.5" transform="rotate(45 ${round(cx)} ${round(cy)})"/>`,
      );
    }
  }

  const dots = [];
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 7; col += 1) {
      const x = C + (col - 3) * spacing;
      const y = C + (row - 3) * spacing;
      dots.push(
        `<circle cx="${x}" cy="${y}" r="5.5" fill="${PAPER}" fill-opacity="0.75"/>`,
      );
    }
  }

  const ring = [];
  for (let index = 0; index < 28; index += 1) {
    const angle = (index / 28) * 360;
    ring.push(
      `<circle cx="${C}" cy="56" r="12" fill="none" stroke="${MARIGOLD}" stroke-opacity="0.5" stroke-width="2.4" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  parts.push(
    `<circle cx="${C}" cy="${C}" r="548" fill="none" stroke="${PAPER}" stroke-opacity="0.16" stroke-width="2"/>`,
    `<circle cx="${C}" cy="${C}" r="512" fill="none" stroke="${PAPER}" stroke-opacity="0.1" stroke-width="1.4"/>`,
    ...ring,
    ...cells,
    ...dots,
    `<circle cx="${C}" cy="${C}" r="11" fill="${MARIGOLD}"/>`,
    `<circle cx="${C}" cy="${C}" r="21" fill="none" stroke="${MARIGOLD}" stroke-opacity="0.55" stroke-width="2"/>`,
  );

  save("kolam", svg("kolam", parts.join("\n  "), "#20212a", "#13141b"));
}

/* -------------------------------------------------------------- rangoli */

function rangoli() {
  const parts = [];
  const colors = [VERMILION, MARIGOLD, PEACOCK];

  parts.push(
    `<circle cx="${C}" cy="${C}" r="470" fill="none" stroke="${PAPER}" stroke-opacity="0.12" stroke-width="2"/>`,
    `<circle cx="${C}" cy="${C}" r="430" fill="none" stroke="${PAPER}" stroke-opacity="0.2" stroke-width="1.6"/>`,
    `<circle cx="${C}" cy="${C}" r="404" fill="none" stroke="${MARIGOLD}" stroke-opacity="0.35" stroke-width="2"/>`,
  );

  for (let index = 0; index < 12; index += 1) {
    const angle = index * 30;
    parts.push(
      `<path d="M${C} 560 C650 480 650 380 ${C} 300 C550 380 550 480 ${C} 560 Z" fill="${colors[index % 3]}" fill-opacity="0.82" stroke="${PAPER}" stroke-opacity="0.22" stroke-width="2" transform="rotate(${angle} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 24; index += 1) {
    const angle = index * 15 + 7.5;
    parts.push(
      `<path d="M${C} 300 C614 270 614 240 ${C} 220 C586 240 586 270 ${C} 300 Z" fill="${MARIGOLD}" fill-opacity="0.62" stroke="${MARIGOLD}" stroke-opacity="0.7" stroke-width="1.5" transform="rotate(${angle} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 36; index += 1) {
    const angle = (index / 36) * 360;
    parts.push(
      `<circle cx="${C}" cy="180" r="6" fill="${PAPER}" fill-opacity="0.55" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  const diyas = [];
  for (let index = 0; index < 8; index += 1) {
    const angle = index * 45 + 22.5;
    diyas.push(`<g transform="rotate(${angle} ${C} ${C}) translate(${C} 175)">
      <path d="M-27 0 Q0 36 27 0 Z" fill="${PEACOCK}" fill-opacity="0.5" stroke="${PAPER}" stroke-opacity="0.45" stroke-width="2"/>
      <path d="M0 -12 C11 -28 7 -44 0 -54 C-7 -44 -11 -28 0 -12 Z" fill="${MARIGOLD}"/>
    </g>`);
  }

  parts.push(
    `<circle cx="${C}" cy="${C}" r="175" fill="${VERMILION}" fill-opacity="0.16"/>`,
    ...diyas,
    `<circle cx="${C}" cy="${C}" r="128" fill="${VERMILION}" fill-opacity="0.9"/>`,
    `<circle cx="${C}" cy="${C}" r="96" fill="${MARIGOLD}" fill-opacity="0.92"/>`,
    `<circle cx="${C}" cy="${C}" r="66" fill="${VERMILION}" fill-opacity="0.95"/>`,
    `<circle cx="${C}" cy="${C}" r="34" fill="${PAPER}" fill-opacity="0.92"/>`,
    `<circle cx="${C}" cy="${C}" r="12" fill="${INK}" fill-opacity="0.8"/>`,
  );

  save("rangoli", svg("rangoli", parts.join("\n  "), "#221a19", "#131419"));
}

/* -------------------------------------------------------------- mandala */

function mandala() {
  const parts = [];

  const ringCircles = [70, 92, 116, 148, 196, 262, 306, 330, 424, 448, 486, 540];
  ringCircles.forEach((radius, index) => {
    parts.push(
      `<circle cx="${C}" cy="${C}" r="${radius}" fill="none" stroke="${index % 3 === 0 ? MARIGOLD : PAPER}" stroke-opacity="${index % 2 === 0 ? 0.22 : 0.14}" stroke-width="1.6"/>`,
    );
  });

  for (let index = 0; index < 12; index += 1) {
    parts.push(
      `<path d="M${C} 574 C624 552 624 520 ${C} 494 C576 520 576 552 ${C} 574 Z" fill="none" stroke="${VERMILION}" stroke-opacity="0.85" stroke-width="2.6" transform="rotate(${index * 30} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 16; index += 1) {
    parts.push(
      `<path d="M${C} 490 C646 430 646 350 ${C} 288 C554 350 554 430 ${C} 490 Z" fill="none" stroke="${VERMILION}" stroke-opacity="0.75" stroke-width="3" transform="rotate(${index * 22.5} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 32; index += 1) {
    const angle = (index / 32) * 360;
    parts.push(
      `<line x1="${C}" y1="405" x2="${C}" y2="345" stroke="${MARIGOLD}" stroke-opacity="0.5" stroke-width="2" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 32; index += 1) {
    const angle = (index / 32) * 360 + 5.6;
    parts.push(
      `<circle cx="${C}" cy="322" r="4" fill="${PAPER}" fill-opacity="0.55" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 24; index += 1) {
    parts.push(
      `<path d="M${C} 300 C616 272 616 236 ${C} 208 C584 236 584 272 ${C} 300 Z" fill="none" stroke="${MARIGOLD}" stroke-opacity="0.8" stroke-width="2.4" transform="rotate(${index * 15} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 48; index += 1) {
    const angle = (index / 48) * 360;
    parts.push(
      `<line x1="${C}" y1="178" x2="${C}" y2="156" stroke="${PAPER}" stroke-opacity="0.4" stroke-width="2" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 72; index += 1) {
    const angle = (index / 72) * 360;
    parts.push(
      `<circle cx="${C}" cy="118" r="2.4" fill="${MARIGOLD}" fill-opacity="0.45" transform="rotate(${round(angle)} ${C} ${C})"/>`,
    );
  }

  parts.push(
    `<circle cx="${C}" cy="${C}" r="34" fill="${MARIGOLD}" fill-opacity="0.9"/>`,
    `<circle cx="${C}" cy="${C}" r="20" fill="${INK}" fill-opacity="0.85"/>`,
    `<circle cx="${C}" cy="${C}" r="8" fill="${PAPER}" fill-opacity="0.9"/>`,
  );

  save("mandala", svg("mandala", parts.join("\n  "), "#1b1a22", "#101118"));
}

/* ---------------------------------------------------------------- hero */

function hero() {
  const parts = [];
  const colors = [VERMILION, MARIGOLD, PEACOCK];

  parts.push(
    `<circle cx="${C}" cy="${C}" r="566" fill="none" stroke="${PAPER}" stroke-opacity="0.12" stroke-width="2"/>`,
    `<circle cx="${C}" cy="${C}" r="526" fill="none" stroke="${MARIGOLD}" stroke-opacity="0.24" stroke-width="1.6"/>`,
    `<circle cx="${C}" cy="${C}" r="358" fill="none" stroke="${PAPER}" stroke-opacity="0.14" stroke-width="1.6"/>`,
  );

  for (let index = 0; index < 36; index += 1) {
    parts.push(
      `<circle cx="${C}" cy="${C - 386}" r="4.4" fill="${MARIGOLD}" fill-opacity="0.55" transform="rotate(${index * 10} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 36; index += 1) {
    parts.push(
      `<line x1="${C}" y1="${C - 348}" x2="${C}" y2="${C - 302}" stroke="${MARIGOLD}" stroke-opacity="0.32" stroke-width="2" transform="rotate(${index * 10} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 24; index += 1) {
    parts.push(
      `<path d="M${C} ${C - 250} C618 ${C - 285} 618 ${C - 315} ${C} ${C - 340} C582 ${C - 315} 582 ${C - 285} ${C} ${C - 250} Z" fill="none" stroke="${VERMILION}" stroke-opacity="0.8" stroke-width="2.6" transform="rotate(${index * 15} ${C} ${C})"/>`,
    );
  }

  for (let index = 0; index < 12; index += 1) {
    parts.push(
      `<path d="M${C} ${C - 60} C648 ${C - 120} 648 ${C - 170} ${C} ${C - 210} C552 ${C - 170} 552 ${C - 120} ${C} ${C - 60} Z" fill="${colors[index % 3]}" fill-opacity="0.82" stroke="${PAPER}" stroke-opacity="0.2" stroke-width="2" transform="rotate(${index * 30} ${C} ${C})"/>`,
    );
  }

  parts.push(
    `<circle cx="${C}" cy="${C}" r="112" fill="${VERMILION}" fill-opacity="0.92"/>`,
    `<circle cx="${C}" cy="${C}" r="74" fill="${MARIGOLD}" fill-opacity="0.92"/>`,
    `<circle cx="${C}" cy="${C}" r="26" fill="${PAPER}" fill-opacity="0.92"/>`,
    `<circle cx="${C}" cy="${C}" r="10" fill="${VERMILION}" fill-opacity="0.95"/>`,
  );

  save("hero", svg("hero", parts.join("\n  "), "#221a1c", "#101118"));
}

mkdirSync(new URL("../public/patterns/", import.meta.url), { recursive: true });
kolam();
rangoli();
mandala();
hero();
console.log("Wrote public/patterns/{kolam,rangoli,mandala}.svg");
