import type { TravelVisual } from "@/types/landing";

export type DestinationCategory =
  | "Mountains & nature"
  | "Beaches & islands"
  | "Wildlife & adventure"
  | "Heritage & culture";

export type Destination = {
  slug: string;
  name: string;
  district: string;
  description: string;
  category: DestinationCategory;
  tags: string[];
  visual: TravelVisual;
};

export const destinationData: Destination[] = [
  {
    slug: "ella",
    name: "Ella",
    district: "Badulla",
    description:
      "Take in tea-covered hills, forest trails, and sweeping views from the heart of the hill country.",
    category: "Mountains & nature",
    tags: ["Tea country", "Hiking"],
    visual: "mountains",
  },
  {
    slug: "horton-plains",
    name: "Horton Plains",
    district: "Nuwara Eliya",
    description:
      "Walk across a highland plateau of cloud forests, grasslands, and dramatic escarpment views.",
    category: "Mountains & nature",
    tags: ["National park", "Hiking"],
    visual: "hiking",
  },
  {
    slug: "adams-peak",
    name: "Adam's Peak",
    district: "Ratnapura",
    description:
      "Follow a much-loved mountain pilgrimage route to a sunrise view above the clouds.",
    category: "Mountains & nature",
    tags: ["Mountain", "Sunrise"],
    visual: "mountains",
  },
  {
    slug: "mirissa",
    name: "Mirissa",
    district: "Matara",
    description:
      "Unwind on a palm-lined southern shore with relaxed seaside cafés and coastal walks.",
    category: "Beaches & islands",
    tags: ["South coast", "Coastal town"],
    visual: "beaches",
  },
  {
    slug: "nilaveli",
    name: "Nilaveli",
    district: "Trincomalee",
    description:
      "Discover a quiet stretch of pale sand and clear water on Sri Lanka's east coast.",
    category: "Beaches & islands",
    tags: ["East coast", "Island"],
    visual: "beaches",
  },
  {
    slug: "arugam-bay",
    name: "Arugam Bay",
    district: "Ampara",
    description:
      "A laid-back coastal town known for its crescent bay, surf culture, and nearby lagoons.",
    category: "Beaches & islands",
    tags: ["East coast", "Surf"],
    visual: "beaches",
  },
  {
    slug: "sigiriya",
    name: "Sigiriya",
    district: "Matale",
    description:
      "Explore the ancient rock citadel, landscaped gardens, and remarkable views of the plains.",
    category: "Heritage & culture",
    tags: ["Ancient city", "UNESCO"],
    visual: "heritage",
  },
  {
    slug: "galle-fort",
    name: "Galle Fort",
    district: "Galle",
    description:
      "Wander historic ramparts, narrow lanes, and distinctive architecture beside the Indian Ocean.",
    category: "Heritage & culture",
    tags: ["South coast", "UNESCO"],
    visual: "heritage",
  },
  {
    slug: "anuradhapura",
    name: "Anuradhapura",
    district: "Anuradhapura",
    description:
      "Visit sacred sites and centuries-old monuments across Sri Lanka's ancient first kingdom.",
    category: "Heritage & culture",
    tags: ["Ancient city", "Sacred sites"],
    visual: "cultural",
  },
  {
    slug: "yala-national-park",
    name: "Yala National Park",
    district: "Hambantota",
    description:
      "Explore varied dry-zone landscapes, from scrub forest and lagoons to open grassland.",
    category: "Wildlife & adventure",
    tags: ["National park", "Wildlife"],
    visual: "wildlife",
  },
  {
    slug: "udawalawe-national-park",
    name: "Udawalawe National Park",
    district: "Ratnapura",
    description:
      "Discover open plains and reservoir edges in a landscape shaped by its wild inhabitants.",
    category: "Wildlife & adventure",
    tags: ["National park", "Wildlife"],
    visual: "safari",
  },
  {
    slug: "sinharaja-forest-reserve",
    name: "Sinharaja Forest Reserve",
    district: "Ratnapura",
    description:
      "Follow rainforest paths through a biodiversity-rich reserve alive with endemic species.",
    category: "Wildlife & adventure",
    tags: ["Rainforest", "UNESCO"],
    visual: "wildlife",
  },
];
