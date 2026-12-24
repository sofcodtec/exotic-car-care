// Shared by the listing, editor and detail pages; existing CMS records need no migration.
export const serviceSlug = (s) => s.slug || String(s.name || "").normalize("NFKC")
  .toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
export const serviceLink = (s) => "#service/" + encodeURIComponent(serviceSlug(s));
const photo = (name) => "/images/exotic/" + name + ".webp";
const seeds = {
  "mechanical-repair": ["mechanic","engine","Restore confidence in every drive.",
    "Unusual noises, vibrations or changes in braking and handling can signal a mechanical issue. Our workshop starts with a focused inspection to identify the cause. We explain the recommended repairs, the parts involved and the estimated cost before work begins.",
    "Mechanical fault inspection|Brake and suspension checks|Steering and drivetrain assessment|Repair recommendations and a post-service check"],
  "regular-maintenance": ["inspection","engine","Keep your vehicle ready for the road.",
    "Regular maintenance helps you stay ahead of wear and unexpected repairs. We review your vehicle’s service history and mileage, then recommend the appropriate oil, filters, fluids and routine checks based on its condition.",
    "Engine oil and filter changes|Fluid level and condition checks|Brake, tyre and battery inspection|Maintenance recommendations"],
  "detailing-protection": ["polish","wash","Bring out the best in your car’s finish.",
    "A considered detailing service goes beyond an ordinary wash. We inspect the exterior paint and interior materials, discuss the finish you want and recommend the right cleaning, polishing or protection treatment. Ceramic coating and paint protection film are available subject to assessment.",
    "Interior and exterior detailing|Paint condition assessment|Polishing and surface preparation|Ceramic coating or PPF consultation"],
  "tyres-wheels": ["workshop","inspection","Better road contact, smoother journeys.",
    "Tyres and wheels play an important role in comfort and handling. We check tyre condition, pressure and uneven wear before recommending replacement, alignment or balancing to suit the vehicle.",
    "Tyre tread and pressure checks|Wheel balancing|Wheel alignment assessment|Replacement recommendations"],
  "ac-service-repair": ["mechanic","inspection","Enjoy a more comfortable cabin.",
    "When your car struggles to cool or its airflow changes, a systematic inspection helps locate the problem. We assess cooling performance and the relevant components before recommending cleaning, servicing or repair.",
    "Cooling performance assessment|Cabin filter and airflow checks|AC system diagnostics|Repair or service recommendations"],
  "denting-painting": ["workshop","polish","Restore your vehicle’s appearance.",
    "From small dents to damaged body panels, we assess the affected area before discussing a suitable repair and paint finish. The work required depends on the damage, existing paint condition and access to the panel.",
    "Body damage assessment|Dent repair recommendations|Surface preparation and paint matching|Finish inspection"],
  "car-washing": ["wash","polish","A clean car, cared for properly.",
    "Our wash service removes everyday road dust and grime from your vehicle’s exterior. We select cleaning methods appropriate to the surface and finish, with attention to wheels, glass and the bodywork.",
    "Exterior pre-rinse|Bodywork and wheel cleaning|Glass cleaning|Final rinse and drying"],
  "electrical-diagnostics": ["inspection","engine","Find the fault before replacing parts.",
    "Electrical symptoms can have several causes, from battery and charging issues to sensor faults. We inspect the affected systems and use diagnostic information to guide the next steps rather than relying on guesswork.",
    "Fault-code and warning-light assessment|Battery and charging-system checks|Relevant wiring and component checks|Diagnostic findings and repair options"],
  "engine-services": ["engine","mechanic","Give your engine the attention it needs.",
    "Changes in engine sound, performance or fuel consumption deserve a careful assessment. We investigate symptoms, inspect relevant components and explain whether routine servicing, further diagnostics or repairs are appropriate.",
    "Engine condition inspection|Performance and fault diagnostics|Fluid and leak checks|Repair or tune-up recommendations"],
  "oil-filter-change": ["engine","inspection","Routine maintenance at your location.",
    "Arrange an oil and filter change without a workshop visit. We confirm your vehicle’s requirements and location before the appointment, and recommend the suitable oil and filter for its engine.",
    "Vehicle and oil specification check|Engine oil replacement|Filter replacement|Basic fluid and visual checks"],
  "car-detailing": ["polish","wash","Refresh your car without leaving home.",
    "Our mobile detailing service is designed for suitable home or office locations. We discuss the condition of your car, available space and desired finish before arranging interior and exterior care.",
    "Exterior cleaning|Interior surface cleaning|Glass and trim care|Finish inspection"],
  "battery-service": ["inspection","mechanic","Get back to a dependable start.",
    "If your car is slow to start or has battery-related symptoms, we can assess the battery at your location. Replacement recommendations depend on the test result and your vehicle’s specification.",
    "Battery condition test|Terminal inspection|Replacement options|Starting-system recommendations"],
  "ac-check-service": ["mechanic","inspection","Check cabin cooling at your doorstep.",
    "We assess your vehicle’s AC performance at a suitable location. If the issue requires equipment or repairs beyond a mobile visit, we explain the next workshop steps.",
    "Cooling and airflow check|Cabin filter assessment|Initial AC fault assessment|Further service recommendations"],
  "tyre-service": ["workshop","inspection","Keep your tyres ready for the road.",
    "Arrange an initial tyre check or replacement service at your location where practical. We check the vehicle’s tyre specification, condition and access before confirming what can be completed on site.",
    "Tyre pressure check|Tread and wear assessment|Replacement options|Workshop recommendations when required"],
};
export function serviceDetail(s) {
  const seed = seeds[serviceSlug(s)] || [];
  return {
    heroImage: s.heroImage || photo(seed[0] || "workshop"),
    detailImage: s.detailImage || photo(seed[1] || "inspection"),
    tagline: s.tagline ?? seed[2] ?? "",
    detailDescription: s.detailDescription ?? seed[3] ?? s.description,
    included: s.included ?? (seed[4] || "").replaceAll("|", "\n"),
    process: s.process ?? "Assessment | Tell us about your vehicle and the issue or service you need.\nRecommendation | We explain the work, availability and estimated cost.\nService & review | Once agreed, we carry out the work and review the result with you.",
    duration: s.duration ?? "",
    price: s.price ?? "",
  };
}
export const lines = (text) => (text || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
