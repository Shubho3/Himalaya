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
  "summit-110": {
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
    bestFor: "Bedrooms & Mid-Size Living Rooms",
    summary:
      "A clean, quiet 65-liter desert cooler sized for daily home comfort without overwhelming smaller floor plans.",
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
      { label: "Tank Capacity", value: "65 Litres" },
      { label: "Recommended Room Size", value: "Up to 450 sq. ft." },
      { label: "Air Delivery", value: "3,400 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "38 ft" },
      { label: "Rated Power Input", value: "160 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "14 in (355 mm)" },
      { label: "Cooling Pads", value: "3-Side Cellulose Honeycomb" },
      { label: "Louver Control", value: "Auto horizontal + manual vertical" },
      { label: "Inverter Compatibility", value: "Yes — low-wattage startup" },
      { label: "Cabinet Material", value: "UV-stabilized matte polymer" },
    ],
    features: [
      "Three-speed silent fan tuning suited for overnight bedroom use.",
      "Compact square footprint rolls smoothly on four swivel casters.",
      "Front water-level window and rear drain plug for quick weekly rinsing.",
    ],
  },
  {
    id: "apex-90",
    name: "Apex 90",
    series: "Desert Series",
    category: "desert",
    bestFor: "Large Halls & Open Living Spaces",
    summary:
      "Our flagship 90-liter desert cooler balances strong cross-room airflow, overnight tank endurance, and understated architectural form.",
    image: {
      src: "/images/coolers/apex-90.jpg",
      alt: "Himalaya Apex 90 flagship desert air cooler with horizontal dark slate louvers and spruce-teal dial accents",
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
      { label: "Tank Capacity", value: "90 Litres" },
      { label: "Recommended Room Size", value: "Up to 650 sq. ft." },
      { label: "Air Delivery", value: "4,600 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "48 ft" },
      { label: "Rated Power Input", value: "195 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "16 in (406 mm)" },
      { label: "Cooling Pads", value: "3-Side Cellulose Honeycomb" },
      { label: "Louver Control", value: "Auto motorized swing + tilt" },
      { label: "Inverter Compatibility", value: "Yes — home inverter ready" },
      { label: "Cabinet Material", value: "UV-stabilized matte polymer" },
    ],
    features: [
      "High-volume 16-inch fan engineered to push fresh breeze across open lounges.",
      "Dedicated ice chamber tray for peak-afternoon cooling boosts.",
      "Removable side frames make pre-season honeycomb cleaning straightforward.",
    ],
  },
  {
    id: "summit-110",
    name: "Summit 110",
    series: "Desert Series",
    category: "desert",
    bestFor: "Extra-Large Rooms, Verandas & Shops",
    summary:
      "Built for peak dry-heat conditions with an expansive 110-liter reservoir, wide-body intake, and long-reach 18-inch air throw.",
    image: {
      src: "/images/coolers/summit-110.jpg",
      alt: "Himalaya Summit 110 heavy-duty desert air cooler with wide matte cabinet and sturdy dark caster wheels",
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
      { label: "Tank Capacity", value: "110 Litres" },
      { label: "Recommended Room Size", value: "Up to 900 sq. ft." },
      { label: "Air Delivery", value: "6,200 m³/hr (approx.)" },
      { label: "Air Throw Distance", value: "58 ft" },
      { label: "Rated Power Input", value: "240 W (230 V, 50 Hz)" },
      { label: "Fan Blade Diameter", value: "18 in (457 mm)" },
      { label: "Cooling Pads", value: "3-Side High-Density Honeycomb" },
      { label: "Louver Control", value: "Heavy-duty auto swing + manual pitch" },
      { label: "Inverter Compatibility", value: "Yes — compatible with sine-wave inverters" },
      { label: "Cabinet Material", value: "Reinforced weather-ready matte polymer" },
    ],
    features: [
      "Extended 110L tank supports long continuous daytime and evening operation.",
      "Heavy-duty lockable caster wheels simplify positioning on stone or tile floors.",
      "Generous rear and side intakes maximize evaporative contact area in dry heat.",
    ],
  },
];
