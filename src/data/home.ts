import type { HomePageData } from "@/types";

export const homePageData: HomePageData = {
  seo: {
    title: "Desert Air Cooler Manufacturer — Assembly, Bulk Orders & Logistics",
    description:
      "Himalaya Air Cooler imports precision components, assembles high-airflow desert coolers in-house, fulfills bulk B2B orders, and handles customer logistics end-to-end.",
  },
  hero: {
    eyebrow: "Himalaya Desert Series · Direct Manufacturer",
    headline: "Assembled for intense summers. Delivered at scale.",
    subheadline:
      "We import precision cooling components and assemble high-airflow desert air coolers in-house — fulfilling bulk orders with end-to-end dispatch and logistics handled for every customer.",
    primaryCta: {
      label: "Explore Models",
      href: "#models",
      variant: "primary",
    },
    secondaryCta: {
      label: "Request Bulk Quote",
      href: "#inquire",
      variant: "secondary",
    },
    image: {
      src: "/images/hero/himalaya-hero.jpg",
      alt: "Himalaya desert air cooler in a sunlit minimalist Indian living room with sheer linen curtains",
      width: 1344,
      height: 756,
    },
    stats: [
      { id: "assembly", value: "In-House", label: "Imported parts & assembly" },
      { id: "orders", value: "Bulk Ready", label: "Wholesale & dealer orders" },
      { id: "logistics", value: "End-to-End", label: "Freight & dispatch handled" },
      { id: "coverage", value: "65 / 90 / 110 L", label: "Desert series capacity" },
    ],
  },
  categorySpotlight: {
    eyebrow: "Desert Coolers",
    heading: "Engineered specifically for dry heat and generous spaces.",
    paragraphs: [
      "Unlike sealed air conditioners that recirculate indoor air, Himalaya desert coolers draw warm outside air across water-saturated honeycomb flutes — lowering temperature naturally while continuously refreshing the room.",
      "With deep tanks, wide-angle louvers, and corrosion-resistant matte polymer cabinets, each unit is built to run reliably through long Indian summer afternoons on a fraction of typical cooling power.",
    ],
    points: [
      "Best suited for dry and hot climates with an open window or balcony door for cross-ventilation.",
      "Fraction of compressor AC electricity use — gentle on monthly bills and home inverter backups.",
      "Zero chemical refrigerants; only clean water, cellulose honeycomb media, and steady airflow.",
    ],
    image: {
      src: "/images/details/honeycomb-detail.jpg",
      alt: "Close-up of high-density evaporative honeycomb cooling pads glistening with fresh water droplets",
      width: 1152,
      height: 864,
    },
    caption: "High-density hexagonal cellulose flutes maximize water-to-air evaporation.",
  },
  modelsSection: {
    eyebrow: "The Lineup",
    heading: "Three capacities. Ready for retail and bulk runs.",
    summary:
      "Choose by room footprint and airflow throw. Select any model to inspect the full specification sheet or request bulk pricing.",
    ctaLabel: "View full specs",
    bulkNote: "Available for dealer stock, institutional purchases, and scheduled bulk dispatch.",
  },
  operations: {
    eyebrow: "Manufacturing & Fulfillment",
    heading: "From imported components to delivered orders.",
    summary:
      "By sourcing specialized components globally, assembling every cooler in-house, and coordinating transport directly, Himalaya gives dealers and bulk buyers one accountable partner.",
    steps: [
      {
        id: "sourcing",
        index: "01",
        title: "Imported Component Sourcing",
        description:
          "We import quality-matched fan motors, water pumps, louver assemblies, and high-density honeycomb cooling media rather than relying on fragile off-the-shelf substitutes.",
        detail: "Incoming batch inspection",
      },
      {
        id: "assembly",
        index: "02",
        title: "In-House Manufacturing & Assembly",
        description:
          "Every cabinet is fitted, wired, balanced, and finished by our assembly team — with airflow, pump flow, and water-tank integrity checked before packaging.",
        detail: "Pre-dispatch quality check",
      },
      {
        id: "bulk-logistics",
        index: "03",
        title: "Bulk Orders & Managed Logistics",
        description:
          "Whether you need a single showroom batch or recurring seasonal volume, we handle protective packing, freight booking, loading, and delivery coordination to your location.",
        detail: "Direct customer dispatch",
      },
    ],
    assurancePoints: [
      "Consistent spare-part availability backed by direct component import channels.",
      "Dedicated scheduling for wholesale, dealer, commercial, and institutional bulk orders.",
      "Transport and logistics coordinated end-to-end so your team receives ready-to-sell stock.",
    ],
  },
  science: {
    eyebrow: "Why Evaporative",
    heading: "Practical engineering made for daily living.",
    summary:
      "Every design decision focuses on real cooling throughput, quiet reliability, and easy seasonal upkeep.",
    items: [
      {
        id: "fresh-air",
        index: "01",
        title: "Continuous Fresh Air",
        description:
          "Pulls in outdoor air and pushes out stale heat instead of recycling the same closed-room air for hours.",
      },
      {
        id: "honeycomb",
        index: "02",
        title: "3-Side Honeycomb Cooling",
        description:
          "Three broad intake faces saturate evenly with water, maintaining steady evaporation across wide fan blades.",
      },
      {
        id: "efficiency",
        index: "03",
        title: "Inverter-Ready Power Draw",
        description:
          "Running between 160 W and 240 W keeps cooling available during summer voltage dips and power outages.",
      },
      {
        id: "care",
        index: "04",
        title: "Simple Seasonal Care",
        description:
          "Removable louver frames, visible tank windows, and rear drain plugs make rinsing dust and scale effortless.",
      },
    ],
  },
  comparison: {
    eyebrow: "Side by Side",
    heading: "Compare desert cooler specifications.",
    summary:
      "Indicative baseline specifications for each Himalaya Desert Series capacity. Confirm final SKU details and dispatch packaging with our team.",
    rows: [
      { label: "Tank Capacity", key: "tankCapacity" },
      { label: "Recommended Room Size", key: "roomCoverage" },
      { label: "Air Throw Distance", key: "airThrow" },
      { label: "Rated Power Input", key: "powerInput" },
      { label: "Fan Blade Size", key: "fanSize" },
      { label: "Cooling Pad Media", key: "padMedia" },
      { label: "Inverter Compatible", key: "inverterReady" },
      { label: "Water Level Indicator", key: "waterIndicator" },
    ],
  },
  faq: {
    eyebrow: "Buying & Logistics Guide",
    heading: "Frequently asked questions.",
    items: [
      {
        id: "bulk-orders",
        question: "Do you accept bulk orders and handle shipping logistics?",
        answer:
          "Yes. We specialize in bulk orders for dealers, distributors, showrooms, and commercial buyers. Once your model mix and quantities are confirmed, our team manages protective packing, freight booking, and end-to-end delivery coordination to your destination.",
      },
      {
        id: "manufacturing",
        question: "How are Himalaya air coolers manufactured?",
        answer:
          "We import key sub-components — including motors, pumps, louvers, and cooling media — and assemble every cooler in-house. This lets us control build consistency, spare-part support, and pre-dispatch testing.",
      },
      {
        id: "ventilation",
        question: "Do desert air coolers need an open window or door?",
        answer:
          "Yes. Evaporative coolers perform best with steady cross-ventilation. Leaving a window or door partially open opposite the cooler lets humid warm air escape so fresh cooled air circulates continuously.",
      },
      {
        id: "size-selection",
        question: "How do I choose between 65 L, 90 L, and 110 L?",
        answer:
          "Match the model to room area and airflow distance: Crest 65 suits bedrooms and mid-size living rooms (up to 450 sq. ft.), Apex 90 fits large open halls (up to 650 sq. ft.), and Summit 110 covers extra-large rooms, verandas, and shops (up to 900 sq. ft.).",
      },
      {
        id: "inverter",
        question: "Can I run a Himalaya desert cooler on a home inverter?",
        answer:
          "Yes. Because desert coolers use a fan motor and small water pump without a heavy compressor, all three models draw between 160 W and 240 W — compatible with standard home inverters.",
      },
      {
        id: "maintenance",
        question: "How often should the tank and honeycomb pads be cleaned?",
        answer:
          "Drain and rinse the tank every 1–2 weeks during regular summer use, especially in hard-water areas. Gently flush the honeycomb pads with plain water at the start and end of each season, and dry them before storing.",
      },
    ],
  },
  inquiry: {
    eyebrow: "Bulk Orders, Dealerships & Logistics",
    heading: "Planning a bulk order or recurring summer supply?",
    body: "Share your required models, quantities, and delivery city. Our team will follow up with batch pricing, assembly lead times, and end-to-end logistics options right to your doorstep or warehouse.",
    note: "Representative specifications shown on this site can be updated with final factory datasheets inside src/data/coolers.ts and verified phone/WhatsApp/address inside src/data/site.ts.",
    primaryCta: {
      label: "Request Bulk Quote",
      href: "mailto:info@himalayaaircooler.example?subject=Himalaya%20Bulk%20Order%20Enquiry",
      variant: "primary",
    },
    secondaryCta: {
      label: "Back to Top",
      href: "#top",
      variant: "secondary",
    },
  },
};
