export const vehicleModels = [
  "Toyota Land Cruiser Prado",
  "Toyota Hilux Vigo",
  "Toyota Fortuner",
  "Honda Civic",
  "Toyota Corolla",
  "Suzuki Swift",
  "Toyota Hilux Revo",
  "Kia Sportage",
  "Honda City",
  "Hyundai Tucson",
  "Suzuki Alto",
  "Honda BR-V",
  "Toyota Yaris",
  "Haval H6",
  "Suzuki Cultus",
];
export const sampleReviews = [
  {
    name: "Saad Ahmed",
    vehicle: "Toyota Prado · Suspension check",
    text: "I could hear a knock on uneven roads. The technician showed me the worn bush before replacing it and the drive home was quiet again.",
    sample: true,
  },
  {
    name: "Mariam Khan",
    vehicle: "Honda Civic · Detailing",
    text: "The swirl marks on my black Civic had been bothering me for months. I checked the finish in sunlight at pickup and it looked great.",
    sample: true,
  },
  {
    name: "Hamza Ali",
    vehicle: "Toyota Hilux Vigo · Maintenance",
    text: "I booked the Vigo before a long trip. The team explained what needed attention now and what could wait until the next service.",
    sample: true,
  },
  {
    name: "Hira Malik",
    vehicle: "Suzuki Swift · Home service",
    text: "Having the oil and filter changed at home saved me a workshop trip. The technician left the driveway clean.",
    sample: true,
  },
  {
    name: "Bilal Raza",
    vehicle: "Toyota Fortuner · AC service",
    text: "They checked the vents and cabin filter first, then explained the cost before starting work. The rear seats cool down quickly now.",
    sample: true,
  },
];

import { samples } from "./samples.mjs";
const list = [
  "Mechanical Repair",
  "Regular Maintenance",
  "Detailing & Protection",
  "Tyres & Wheels",
  "AC Service & Repair",
  "Denting & Painting",
  "Car Washing",
  "Electrical Diagnostics",
  "Engine Services",
];
export const pics = [
  "mechanical",
  "maintenance",
  "detailing",
  "tyres-wheels",
  "ac-repair",
  "denting-painting",
];
const details = [
  "Expert diagnostics and repairs for major and minor issues.",
  "Oil changes, filters and scheduled servicing.",
  "Interior detailing, ceramic coating and PPF.",
  "Tyre replacement, wheel alignment and balancing.",
  "AC diagnostics, repairs and cooling checks.",
  "Dent removal and precision paint matching.",
  "Thorough exterior cleaning and rinsing.",
  "Fault detection and electrical repairs.",
  "Engine inspection, repair and tuning.",
];
export const icons = [
  "build",
  "oil_barrel",
  "auto_awesome",
  "tire_repair",
  "ac_unit",
  "format_paint",
  "water_drop",
  "battery_charging_full",
  "settings",
];
const plans = [
  [
    "Essential Care",
    "6,500",
    "Routine maintenance for daily driving.",
    "Engine oil & filter change",
    "Multi-point vehicle inspection",
    "Fluid level check & top-up",
    "Basic diagnostics",
    "Service report",
  ],
  [
    "Protection Care",
    "18,000",
    "Keep your car looking its best.",
    "Everything in Essential Care",
    "Interior & exterior detailing",
    "Wax or paint sealant",
    "AC check & cleaning",
    "Tyre & brake inspection",
  ],
  [
    "Performance Care",
    "28,000",
    "Long-term performance and peace of mind.",
    "Everything in Protection Care",
    "Complete engine health check",
    "Brake & suspension inspection",
    "AC service & performance check",
    "Advanced diagnostics & tune-up",
  ],
];
const onsite = [
  "Oil & Filter Change",
  "Car Detailing",
  "Battery Service",
  "AC Check & Service",
  "Tyre Service",
];

const mobileDetails = [
  "Oil and filter replacement at your location.",
  "Interior and exterior cleaning.",
  "Battery testing and replacement.",
  "AC inspection and cooling checks.",
  "Tyre checks and replacement.",
];
export const initialSite = {
  phone: "+92 300 1234567",
  whatsapp: "",
  email: "info@autoflow.pk",
  address: "Phase 2, Karachi, Pakistan",
  hours: "Mon – Sat · 9 AM – 7 PM · Sunday closed",
  announcement: "",
  plans,
  work: samples,
  reviews: sampleReviews,
  reviewSamplesAdded: true,
  services: [
    ...list.map((name, image) => ({
      name,
      description: details[image],
      image,
      home: false,
      enabled: true,
    })),
    ...onsite.map((name, image) => ({
      name,
      description: mobileDetails[image],
      image,
      home: true,
      enabled: true,
    })),
  ],
};
export function choices(site) {
  return [
    ...site.services.filter((s) => s.enabled).map((s) => s.name),
    ...site.plans.map((p) => p[0]),
  ];
}
// Used until a WhatsApp number is saved in Admin > Customize. Replace with the business number.
export const defaultWhatsapp = "923001234567";
