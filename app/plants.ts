export interface Plant {
  name: string;
  interval: number; // days between watering
  photo: string;
  care: {
    water: string;
    light: string;
    humidity: string;
    tips: string;
    toxic: boolean;
    toxicNote: string;
  };
}

export const PLANTS: Plant[] = [
  {
    name: "Monstera",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fe/Monstera_deliciosa2.jpg/220px-Monstera_deliciosa2.jpg",
    care: {
      water: "Water when top 2 inches of soil are dry. Likes consistent moisture but not soggy roots.",
      light: "Bright indirect light. Can tolerate some direct morning sun. Avoid harsh afternoon sun.",
      humidity: "Prefers 60%+ humidity. Mist leaves or use a pebble tray.",
      tips: "Provide a moss pole for climbing. Clean leaves monthly to help photosynthesis. Rotate quarterly.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Pothos (Golden)",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Epipremnum_aureum_31082012.jpg/220px-Epipremnum_aureum_31082012.jpg",
    care: {
      water: "Water when soil is dry to the touch. Very forgiving if you forget occasionally.",
      light: "Low to bright indirect light. Variegation fades in low light.",
      humidity: "Tolerates normal household humidity. Appreciates occasional misting.",
      tips: "Trim leggy vines to encourage bushier growth. Propagates easily in water.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Pothos (Neon)",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Epipremnum_aureum_31082012.jpg/220px-Epipremnum_aureum_31082012.jpg",
    care: {
      water: "Water when top inch of soil is dry. Droopy leaves mean it's thirsty.",
      light: "Medium to bright indirect light keeps the neon color vibrant. Low light dulls the chartreuse.",
      humidity: "Normal household humidity is fine. Benefits from 50%+.",
      tips: "The bright lime-green color is its natural state — not a sign of too much light.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Pothos (Marble Queen)",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Epipremnum_aureum_31082012.jpg/220px-Epipremnum_aureum_31082012.jpg",
    care: {
      water: "Water when top inch of soil is dry. Less chlorophyll means slightly slower growth.",
      light: "Bright indirect light to maintain white variegation. Too little light turns leaves more green.",
      humidity: "Prefers 50-60% humidity. Mist occasionally in dry conditions.",
      tips: "Slower growing than Golden Pothos due to less chlorophyll. Prune all-green leaves to maintain variegation.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Heartleaf Philodendron",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Philodendron_hederaceum_var._hederaceum2.jpg/220px-Philodendron_hederaceum_var._hederaceum2.jpg",
    care: {
      water: "Water when top inch is dry. Yellowing leaves = overwatering, wilting = underwatering.",
      light: "Low to bright indirect light. Very adaptable. Avoid direct sun.",
      humidity: "Tolerates average humidity. Loves 50%+ for faster growth.",
      tips: "Heart-shaped leaves trail beautifully from shelves. Pinch tips for bushier growth.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Philodendron Brasil",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Philodendron_hederaceum_var._hederaceum2.jpg/220px-Philodendron_hederaceum_var._hederaceum2.jpg",
    care: {
      water: "Water when top inch of soil is dry. Consistent moisture promotes growth.",
      light: "Medium to bright indirect light. More light = more vibrant yellow-green variegation.",
      humidity: "Normal household humidity works. 50%+ for best results.",
      tips: "The lime-green stripe down each leaf is natural. Trim all-green vines to keep variegation.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Scindapsus Treubii",
    interval: 10,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Scindapsus_treubii_Moonlight.jpg/220px-Scindapsus_treubii_Moonlight.jpg",
    care: {
      water: "Let soil dry out more between waterings than Pothos. Sensitive to overwatering.",
      light: "Medium to bright indirect light. Avoid direct sun which scorches the silvery leaves.",
      humidity: "Prefers 60%+ humidity. A bathroom or kitchen is ideal.",
      tips: "Slow grower — be patient. The silvery sheen on leaves is normal and desirable.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Schefflera",
    interval: 14,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Starr_080117-1533_Schefflera_arboricola.jpg/220px-Starr_080117-1533_Schefflera_arboricola.jpg",
    care: {
      water: "Water thoroughly when top 2 inches are dry. Reduce watering in winter.",
      light: "Bright indirect to some direct light. Tolerates medium light but grows leggy.",
      humidity: "Average household humidity is fine. Mist if air is very dry.",
      tips: "Prune to control shape. Can grow quite tall. Umbrella-shaped leaves are the signature look.",
      toxic: true,
      toxicNote: "Mildly toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Dieffenbachia Camille",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Dieffenbachia_seguine_1.jpg/220px-Dieffenbachia_seguine_1.jpg",
    care: {
      water: "Keep soil evenly moist but not waterlogged. Water when top inch is dry.",
      light: "Medium to bright indirect light. Avoid direct sun which bleaches leaves.",
      humidity: "Loves high humidity 60%+. Brown leaf edges indicate too-dry air.",
      tips: "Wear gloves when pruning — sap is irritating. Wipe leaves to prevent dust buildup.",
      toxic: true,
      toxicNote: "Highly toxic — sap causes mouth/throat swelling. Keep away from children and pets.",
    },
  },
  {
    name: "Fittonia Red Vein",
    interval: 3,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Mosaic_plant_%28Fittonia_albivenis%29_2.jpg/220px-Mosaic_plant_%28Fittonia_albivenis%29_2.jpg",
    care: {
      water: "Keep soil consistently moist. Dramatic fainter — wilts when thirsty but recovers quickly.",
      light: "Low to medium indirect light. Avoid direct sun which burns the delicate leaves.",
      humidity: "High humidity 70%+. Perfect for terrariums. Mist frequently.",
      tips: "If it dramatically wilts, water immediately — it bounces back within hours. Pinch flowers to encourage leaf growth.",
      toxic: false,
      toxicNote: "Non-toxic. Safe for cats, dogs, and children.",
    },
  },
  {
    name: "Tricolor Brake Fern",
    interval: 3,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Pteris_tricolor.jpg/220px-Pteris_tricolor.jpg",
    care: {
      water: "Keep soil consistently moist but never waterlogged. Never let it fully dry out.",
      light: "Medium indirect light. Avoid direct sun and very low light.",
      humidity: "High humidity 60%+ is essential. Use a humidifier or pebble tray.",
      tips: "Fronds have beautiful pink/red variegation on green. Remove brown fronds at the base.",
      toxic: false,
      toxicNote: "Non-toxic. Safe for cats, dogs, and children.",
    },
  },
  {
    name: "Arrowhead Plant",
    interval: 7,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Syngonium_podophyllum_in_Raleigh.jpg/220px-Syngonium_podophyllum_in_Raleigh.jpg",
    care: {
      water: "Water when top inch of soil is dry. Likes evenly moist soil.",
      light: "Medium to bright indirect light. Variegated types need more light.",
      humidity: "Prefers 50%+ humidity. Mist regularly or group with other plants.",
      tips: "Starts compact but becomes a vine over time. Trim to keep bushy or let it trail.",
      toxic: true,
      toxicNote: "Toxic to cats and dogs (calcium oxalate crystals).",
    },
  },
  {
    name: "Snake Plant",
    interval: 28,
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Snake_Plant_%28Dracaena_trifasciata%29.jpg/220px-Snake_Plant_%28Dracaena_trifasciata%29.jpg",
    care: {
      water: "Water only when soil is completely dry. One of the most drought-tolerant houseplants.",
      light: "Low to bright indirect light. Extremely versatile. Tolerates some direct sun.",
      humidity: "Tolerates any humidity level. No misting needed.",
      tips: "Nearly indestructible. Purifies air. Overwatering is the #1 killer — when in doubt, don't water.",
      toxic: true,
      toxicNote: "Mildly toxic to cats and dogs if ingested.",
    },
  },
];

export interface WateringRecord {
  plant: string;
  date: string; // ISO date string
}
