import type { CoolerModel } from "@/types";

export interface CoolerComparisonValues {
  tankCapacity: string;
  roomCoverage: string;
  airThrow: string;
  powerInput: string;
  padMedia: string;
  inverterReady: string;
  fanSize: string;
  waterIndicator: string;
}

export const coolerComparisonMap: Record<string, CoolerComparisonValues> = {
  "crest-65": {
    tankCapacity: "65 L",
    roomCoverage: "Up to 450 sq. ft.",
    airThrow: "38 ft",
    powerInput: "160 W",
    padMedia: "3-Side Honeycomb",
    inverterReady: "Yes",
    fanSize: "14 in (355 mm)",
    waterIndicator: "Front Sight Tube",
  },
  "noir-75": {
    tankCapacity: "75 L",
    roomCoverage: "Up to 550 sq. ft.",
    airThrow: "42 ft",
    powerInput: "175 W",
    padMedia: "3-Side Honeycomb",
    inverterReady: "Yes",
    fanSize: "15 in (380 mm)",
    waterIndicator: "Front Sight Tube",
  },
  "apex-90": {
    tankCapacity: "90 L",
    roomCoverage: "Up to 650 sq. ft.",
    airThrow: "48 ft",
    powerInput: "195 W",
    padMedia: "3-Side Honeycomb",
    inverterReady: "Yes",
    fanSize: "16 in (406 mm)",
    waterIndicator: "Front Sight Tube",
  },
  "obsidian-110": {
    tankCapacity: "110 L",
    roomCoverage: "Up to 900 sq. ft.",
    airThrow: "58 ft",
    powerInput: "240 W",
    padMedia: "3-Side High-Density Honeycomb",
    inverterReady: "Yes",
    fanSize: "18 in (457 mm)",
    waterIndicator: "Wide-View Level Gauge",
  },
};

export const desertCoolerModels: CoolerModel[] = [
  {
    id: "crest-65",
    name: "Crest 65",
    series: "Desert Series",
    category: "desert",
    bestFor: "Bedrooms & Compact Rooms",
    summary:
      "A quiet 65-liter matte alabaster desert cooler calibrated for gentle overnight bedroom airflow.",
    image: {
      src: "/images/coolers/crest-65.jpg",
      alt: "Himalaya Crest 65 desert air cooler in matte alabaster white with slate louver grille",
      width: 1152,
      height: 864,
    },
    highlights: {
      tankCapacity: "65 L",
      roomCoverage: "450 sq. ft.",
      airThrow: "38 ft",
      powerInput: "160 W",
    },
    specs: [
      { label: "Finish", value: "Alabaster White" },
      { label: "Tank Capacity", value: "65 Litres" },
      { label: "Recommended Room Size", value: "Up to 450 sq. ft." },
      { label: "Air Delivery", value: "3,400 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "38 ft" },
      { label: "Rated Power Input", value: "160 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "14 in (355 mm)" },
      { label: "Cooling Pads", value: "3-Side Cellulose Honeycomb" },
      { label: "Inverter Compatibility", value: "Yes — low-wattage startup" },
    ],
    features: [
      "Three-speed silent fan tuning suited for overnight bedroom use.",
      "Compact footprint rolls smoothly on four swivel casters.",
      "Front water-level window and rear drain plug for quick weekly rinsing.",
    ],
  },
  {
    id: "noir-75",
    name: "Noir 75",
    series: "Desert Series · Black",
    category: "desert",
    bestFor: "Modern Lounges & Studios",
    summary:
      "Refined matte obsidian-black 75-liter desert cooler balancing steady airflow and bold architectural presence.",
    image: {
      src: "/images/coolers/noir-75.jpg",
      alt: "Himalaya Noir 75 desert air cooler in matte obsidian black finish",
      width: 1152,
      height: 864,
    },
    highlights: {
      tankCapacity: "75 L",
      roomCoverage: "550 sq. ft.",
      airThrow: "42 ft",
      powerInput: "175 W",
    },
    specs: [
      { label: "Finish", value: "Matte Obsidian Black" },
      { label: "Tank Capacity", value: "75 Litres" },
      { label: "Recommended Room Size", value: "Up to 550 sq. ft." },
      { label: "Air Delivery", value: "3,950 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "42 ft" },
      { label: "Rated Power Input", value: "175 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "15 in (380 mm)" },
      { label: "Cooling Pads", value: "3-Side Cellulose Honeycomb" },
      { label: "Inverter Compatibility", value: "Yes — home inverter ready" },
    ],
    features: [
      "Matte black polymer finish resists scuffs and blends into modern interiors.",
      "Balanced mid-size airflow engineered for lounges and workspaces.",
      "Smooth dark caster wheels and accessible side pad frames.",
    ],
  },
  {
    id: "apex-90",
    name: "Apex 90",
    series: "Desert Series",
    category: "desert",
    bestFor: "Large Halls & Open Homes",
    summary:
      "Our flagship 90-liter alabaster cooler built for strong cross-room breeze and overnight tank endurance.",
    image: {
      src: "/images/coolers/apex-90.jpg",
      alt: "Himalaya Apex 90 flagship desert air cooler in alabaster white",
      width: 1152,
      height: 864,
    },
    highlights: {
      tankCapacity: "90 L",
      roomCoverage: "650 sq. ft.",
      airThrow: "48 ft",
      powerInput: "195 W",
    },
    specs: [
      { label: "Finish", value: "Alabaster White" },
      { label: "Tank Capacity", value: "90 Litres" },
      { label: "Recommended Room Size", value: "Up to 650 sq. ft." },
      { label: "Air Delivery", value: "4,600 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "48 ft" },
      { label: "Rated Power Input", value: "195 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "16 in (406 mm)" },
      { label: "Cooling Pads", value: "3-Side Cellulose Honeycomb" },
      { label: "Inverter Compatibility", value: "Yes — home inverter ready" },
    ],
    features: [
      "High-volume 16-inch fan engineered to push fresh breeze across open lounges.",
      "Dedicated ice chamber tray for peak-afternoon cooling boosts.",
      "Removable side frames make pre-season honeycomb cleaning straightforward.",
    ],
  },
  {
    id: "obsidian-110",
    name: "Obsidian 110",
    series: "Desert Series · Black",
    category: "desert",
    bestFor: "Extra-Large Halls, Verandas & Shops",
    summary:
      "Heavy-duty 110-liter matte black desert cooler engineered for maximum air delivery and peak dry heat.",
    image: {
      src: "/images/coolers/obsidian-110.jpg",
      alt: "Himalaya Obsidian 110 heavy-duty matte black desert air cooler",
      width: 1152,
      height: 864,
    },
    highlights: {
      tankCapacity: "110 L",
      roomCoverage: "900 sq. ft.",
      airThrow: "58 ft",
      powerInput: "240 W",
    },
    specs: [
      { label: "Finish", value: "Matte Obsidian Black" },
      { label: "Tank Capacity", value: "110 Litres" },
      { label: "Recommended Room Size", value: "Up to 900 sq. ft." },
      { label: "Air Delivery", value: "6,200 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "58 ft" },
      { label: "Rated Power Input", value: "240 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "18 in (457 mm)" },
      { label: "Cooling Pads", value: "3-Side High-Density Honeycomb" },
      { label: "Inverter Compatibility", value: "Yes — sine-wave inverter ready" },
    ],
    features: [
      "Extended 110L tank supports long continuous daytime and evening operation.",
      "Heavy-duty lockable caster wheels simplify positioning on stone or tile floors.",
      "Available in both Matte Obsidian Black and Alabaster White (Summit 110).",
    ],
  },
];
