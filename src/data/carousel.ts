export interface CarouselSlide {
  id: string;
  tag: string;
  title: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
}

export type LeadStatus = "New" | "Contacted" | "Closed";

export interface LeadSubmission {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  orderType: "Bulk Order" | "Dealer / Distributor" | "Single / Home";
  model: string;
  quantity: number;
  note: string;
  status: LeadStatus;
  createdAt: string;
}

export const defaultCarouselSlides: CarouselSlide[] = [
  {
    id: "slide-living",
    tag: "Living Spaces",
    title: "Mountain-calm airflow designed for sunlit Indian homes.",
    image: {
      src: "/images/hero/himalaya-hero.jpg",
      alt: "Himalaya desert air cooler in a sunlit minimalist Indian living room",
      width: 1344,
      height: 756,
    },
  },
  {
    id: "slide-assembly",
    tag: "In-House Assembly",
    title: "Imported motors, pumps, and honeycomb pads inspected and assembled in-house.",
    image: {
      src: "/images/hero/himalaya-assembly.jpg",
      alt: "Modern air cooler assembly facility showing rows of desert coolers under quality inspection",
      width: 1344,
      height: 756,
    },
  },
  {
    id: "slide-veranda",
    tag: "Wide Coverage",
    title: "Long-throw desert cooling built for halls, verandas, and commercial spaces.",
    image: {
      src: "/images/hero/himalaya-veranda.jpg",
      alt: "Desert air cooler cooling a sunlit contemporary Indian veranda with billowing linen curtains",
      width: 1344,
      height: 756,
    },
  },
];
