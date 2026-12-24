export const samples = [
  [
    "detailing",
    "Paint correction & gloss finish",
    "Detailing",
    "Machine polishing to reduce surface swirls, followed by a protective finish.",
  ],
  [
    "tyres-wheels",
    "Tyre fitting & wheel balancing",
    "Tyres & wheels",
    "Tyre inspection, replacement and balancing for a smoother ride.",
  ],
  [
    "mechanical",
    "Engine bay inspection",
    "Mechanical",
    "A check of belts, hoses and fluid levels to identify wear and leaks.",
  ],
  [
    "maintenance",
    "Oil & filter service",
    "Maintenance",
    "Fresh engine oil, a replacement filter and a final leak check.",
  ],
  [
    "ac-repair",
    "Cabin cooling check",
    "Air conditioning",
    "Airflow and vent temperature checks alongside a cabin filter inspection.",
  ],
  [
    "denting-painting",
    "Bodywork & paint refinishing",
    "Bodywork",
    "Panel preparation, colour matching and a clear coat for a consistent finish.",
  ],
].map(([image, title, category, description]) => ({
  url: "/images/services/" + image + ".webp",
  title,
  category,
  description,
  visible: true,
}));
export const isSample = (url) => samples.some((s) => s.url === url);
