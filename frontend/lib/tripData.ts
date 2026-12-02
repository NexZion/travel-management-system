import type { TravelVisual } from "@/types/landing";

export type TripStatus = "Upcoming" | "Ongoing" | "Completed";

export type Trip = {
  id: string;
  name: string;
  destination: string;
  dates: string;
  status: TripStatus;
  description: string;
  visual: TravelVisual;
};

export const tripData: Trip[] = [
  {
    id: "hill-country-trail",
    name: "A trail through the hill country",
    destination: "Kandy · Nuwara Eliya · Ella",
    dates: "12–17 Mar 2027",
    status: "Upcoming",
    description:
      "A slow journey through tea country, mountain paths, and misty highland mornings.",
    visual: "mountains",
  },
  {
    id: "northern-heritage-loop",
    name: "The northern heritage loop",
    destination: "Anuradhapura · Jaffna",
    dates: "07–11 Jan 2027",
    status: "Upcoming",
    description:
      "Explore ancient sites and discover the distinctive history and food of the north.",
    visual: "heritage",
  },
  {
    id: "south-coast-days",
    name: "A few slow days by the sea",
    destination: "Galle · Mirissa · Weligama",
    dates: "01–04 Dec 2026",
    status: "Ongoing",
    description:
      "Make time for coastal walks, small-town cafés, and unhurried afternoons by the water.",
    visual: "beaches",
  },
  {
    id: "ancient-city-stories",
    name: "Stories of the ancient cities",
    destination: "Anuradhapura · Polonnaruwa",
    dates: "15–20 Jul 2026",
    status: "Completed",
    description:
      "Spend a few days among sacred places, archaeological sites, and the island's old capitals.",
    visual: "cultural",
  },
  {
    id: "rainforest-escape",
    name: "An escape into the rainforest",
    destination: "Sinharaja · Ratnapura",
    dates: "09–11 Oct 2026",
    status: "Completed",
    description:
      "Follow forest trails and take in the sounds and extraordinary greenery of the lowlands.",
    visual: "wildlife",
  },
  {
    id: "east-coast-break",
    name: "An easy east coast break",
    destination: "Trincomalee · Nilaveli",
    dates: "20–25 Jun 2026",
    status: "Completed",
    description:
      "Enjoy open beaches, clear water, and a relaxed change of pace along the eastern shore.",
    visual: "beaches",
  },
];
