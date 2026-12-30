// All copy on the site is placeholder content. Edit it here.
export const brand = {
  name: "Marren Dwellings",
  address: ["14 Lakeshore Road", "Eastbank 5061"],
  phone: "+00 000 000 000",
  email: "hello@marren.example",
};

export const homeFrames = { folder: "/frames/hero", count: 100 };

export type Shot = { src: string; alt: string };
export type PlanId = "one" | "two" | "three";
export type Project = {
  slug: string; name: string; status: string; area: string; line: string; summary: string;
  facts: [string, string][]; beds: number[]; frames: { folder: string; count: number };
  card: string; wide: string; highlights: (Shot & { text: string })[]; specs: [string, string][];
  plans: { id: PlanId; name: string; size: string }[]; gallery: Shot[]; travel: [string, string][]; pin: [number, number];
};

const plan = (id: PlanId, name: string, size: string) => ({ id, name, size });
const img = (n: string) => `/images/projects/${n}.webp`;

export const projects: Project[] = [
  {
    slug: "ashgrove-gardens", name: "Ashgrove Gardens", status: "Ready to move", area: "Lakeside",
    line: "Three quiet blocks around a garden court, with forest on every side.",
    summary: "Ashgrove turns its back to the road. Every living room looks into the shared garden or out over the tree line, and the pool sits in the one spot that gets sun from breakfast until dusk.",
    facts: [["Site", "1.25 hectares"], ["Homes", "92 in three blocks"], ["Bedrooms", "1, 2 and 3"], ["Handover", "Complete"]],
    beds: [1, 2, 3], frames: { folder: "/frames/ashgrove", count: 76 }, card: img("ashgrove-card"), wide: img("ashgrove-wide"),
    highlights: [
      { text: "A 14 metre pool in full sun", src: img("ashgrove-pool"), alt: "Pool and garden court between the blocks" },
      { text: "Balconies deep enough to dine on", src: img("ashgrove-facade"), alt: "Close view of the balconies" },
      { text: "Forest on three sides", src: img("ashgrove-wide"), alt: "The three blocks seen from the air" },
      { text: "Residents' clubhouse with solar roof", src: "/images/lounge.jpg", alt: "Double-height lounge with tall windows" },
    ],
    specs: [["Structure", "Reinforced concrete frame with insulated masonry walls"], ["Windows", "Double-glazed sliders with acoustic seals"], ["Floors", "Engineered oak in living areas, stone in bathrooms"], ["Kitchen", "Quartz worktop, induction hob, integrated extraction"], ["Power", "Rooftop solar for shared areas, full backup for lifts"]],
    plans: [plan("one", "One bed + study", "62 m²"), plan("two", "Two bed", "84 m²"), plan("three", "Three bed", "118 m²")],
    gallery: [{ src: img("ashgrove-card"), alt: "Ashgrove Gardens from above" }, { src: "/images/living-1.jpg", alt: "Sunlit living room with leather sofa" }, { src: img("ashgrove-pool"), alt: "Garden pool" }, { src: "/images/bedroom.jpg", alt: "Dark-walled bedroom" }, { src: "/images/kitchen.jpg", alt: "White kitchen with black stools" }, { src: img("ashgrove-facade"), alt: "Balconies at Ashgrove" }, { src: "/images/bath.jpg", alt: "Freestanding bath beside a palm" }],
    travel: [["Lakeside station", "6 min walk"], ["Eastbank Primary", "9 min walk"], ["City centre", "18 min by train"], ["Airport", "35 min drive"]], pin: [330, 210],
  },
  {
    slug: "linden-park", name: "Linden Park", status: "Ready to move", area: "Parkway",
    line: "Four slim towers set back from the avenue behind a row of palms.",
    summary: "Linden Park keeps its footprint small so the ground can stay green. Four homes share each landing, which gives every one of them a corner and light from two directions.",
    facts: [["Site", "2.1 hectares"], ["Homes", "188 in four towers"], ["Bedrooms", "2 and 3"], ["Handover", "Complete"]],
    beds: [2, 3], frames: { folder: "/frames/linden", count: 76 }, card: img("linden-card"), wide: img("linden-wide"),
    highlights: [
      { text: "Only four homes on each landing", src: img("linden-facade"), alt: "Tower facade with glass balconies" },
      { text: "Two-thirds of the site is garden", src: img("linden-garden"), alt: "Lawn and trees at the foot of the towers" },
      { text: "Staffed gatehouse on the avenue", src: img("linden-wide"), alt: "Linden Park and its gatehouse" },
      { text: "Gym with a view over the lawn", src: "/images/gym.jpg", alt: "Gym with a rack of weights" },
    ],
    specs: [["Structure", "Post-tensioned slabs, no beams through living rooms"], ["Windows", "Shaded aluminium frames with low-e glass"], ["Floors", "Large-format porcelain, oak in bedrooms"], ["Kitchen", "Matt lacquer cabinets with a separate utility"], ["Water", "Rain harvesting feeds all the planting"]],
    plans: [plan("two", "Two bed", "91 m²"), plan("three", "Three bed", "126 m²"), plan("one", "Two bed, compact", "76 m²")],
    gallery: [{ src: img("linden-card"), alt: "Linden Park from the avenue" }, { src: "/images/living-2.jpg", alt: "Pale living room with a corner sofa" }, { src: img("linden-garden"), alt: "Gardens at Linden Park" }, { src: "/images/stair.jpg", alt: "Glazed stair hall beside a terrace" }, { src: "/images/bedroom-2.jpg", alt: "Quiet grey bedroom" }, { src: img("linden-facade"), alt: "Glass balconies" }, { src: "/images/pool.jpg", alt: "Pool at dusk" }],
    travel: [["Parkway tram", "3 min walk"], ["Linden Market", "8 min walk"], ["City centre", "14 min by tram"], ["Airport", "28 min drive"]], pin: [520, 150],
  },
  {
    slug: "westmere", name: "Westmere", status: "Final homes", area: "Harbour West",
    line: "Six storeys of cream and ochre along the old harbour road.",
    summary: "Westmere is the smallest of our addresses and the most sociable. Projecting ochre balconies give each home an outdoor room, and the ground floor is lifted to keep the street breezy and shaded.",
    facts: [["Site", "0.8 hectares"], ["Homes", "102 in one building"], ["Bedrooms", "1, 2 and 3"], ["Handover", "Final 11 homes"]],
    beds: [1, 2, 3], frames: { folder: "/frames/westmere", count: 76 }, card: img("westmere-card"), wide: img("westmere-wide"),
    highlights: [
      { text: "Ochre balconies that work as rooms", src: img("westmere-facade"), alt: "Projecting ochre balconies" },
      { text: "Shaded parking below the building", src: img("westmere-street"), alt: "Westmere from the harbour road" },
      { text: "Palm walk along the south side", src: img("westmere-wide"), alt: "Westmere with its row of palms" },
      { text: "Shared pool terrace", src: "/images/pool-day.jpg", alt: "Turquoise pool with loungers" },
    ],
    specs: [["Structure", "Concrete frame raised on columns"], ["Windows", "Deep-set frames, shutters to the west"], ["Floors", "Terrazzo in living areas, oak in bedrooms"], ["Kitchen", "Open plan with a full-height pantry"], ["Air", "Cross-ventilated homes with ceiling fans"]],
    plans: [plan("three", "Three bed", "112 m²"), plan("two", "Two bed", "82 m²"), plan("one", "One bed + study", "58 m²")],
    gallery: [{ src: img("westmere-card"), alt: "Westmere from the corner" }, { src: "/images/living-3.jpg", alt: "Warm living room with arc lamp" }, { src: img("westmere-facade"), alt: "Balconies at Westmere" }, { src: "/images/pool-day.jpg", alt: "Pool terrace" }, { src: img("westmere-street"), alt: "The harbour road frontage" }, { src: "/images/kitchen.jpg", alt: "White kitchen" }, { src: "/images/bedroom.jpg", alt: "Bedroom with city view" }],
    travel: [["Harbour ferry", "5 min walk"], ["Westmere School", "7 min walk"], ["City centre", "20 min by ferry"], ["Airport", "24 min drive"]], pin: [180, 250],
  },
];

export const amenities: (Shot & { name: string; text: string })[] = [
  { name: "Pool terrace", text: "Heated through the cooler months, open until ten.", src: "/images/terrace.jpg", alt: "Long pool beside a white pavilion" },
  { name: "Bathhouse", text: "Warm stone, deep tubs and no phones.", src: "/images/bath.jpg", alt: "Freestanding bath beside a palm" },
  { name: "Cinema", text: "Forty seats, bookable by any resident.", src: "/images/cinema.jpg", alt: "Rows of red cinema seats" },
  { name: "Lounge", text: "A shared living room with a fire and long tables.", src: "/images/lounge.jpg", alt: "Bright lounge with an open stair" },
  { name: "Library", text: "Take a book, leave a book, stay an hour.", src: "/images/library.jpg", alt: "Curved wall of books under bare bulbs" },
  { name: "Gym", text: "Daylit and open around the clock.", src: "/images/gym.jpg", alt: "Rack of weights in a gym" },
];
