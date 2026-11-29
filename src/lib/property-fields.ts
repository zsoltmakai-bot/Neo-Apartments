export type PropertyData = { fields: Record<string, string>; photos: string[] };
export type PropertyRow = { id: string; draft: PropertyData; status: "Draft" | "Published" | "Inactive"; revision: string };
export const bucket = "neo-property-photos";

export const groups: Record<string, string[]> = {
  Listing: ["Title", "Offer", "Property type", "Subtype", "Price", "Currency", "Alternative price in HUF", "Alternative price in EUR", "Price basis", "Leasehold rights for sale", "City", "District", "Neighbourhood", "Postcode", "Street", "House number", "Hide street", "Hide house number", "Floor area (m²)", "Description", "Description in Hungarian", "Guests"],
  "Building and layout": ["Condition", "Year built", "Last renovated", "Construction material", "Comfort level", "Floor", "Building floors", "Full rooms", "Half rooms", "Bedrooms", "Bathrooms", "Bathroom and toilet layout", "Ceiling height", "Lift", "Accessible entrance", "Orientation", "View", "Attic", "Cellar", "Balcony area (m²)", "Terrace area (m²)", "Garden access", "Garden area (m²)", "Panel renovation programme"],
  "Energy and costs": ["Heating", "Air conditioning", "Energy certificate", "Energy efficient", "Green home", "Insulation", "Insulation thickness (cm)", "Solar panels", "Solar capacity (kW)", "Average electricity (kWh/month)", "Average gas (m³/month)", "No gas connection", "Utilities (HUF/month)", "Common charges (HUF/month)"],
  "Move-in and tenancy": ["Availability", "Available from", "Available until", "Handover date", "Minimum lease (months)", "Deposit", "Furnishing", "Appliances", "Pets allowed", "Smoking allowed"],
  "Parking and land": ["Parking type", "Parking terms", "Parking price", "Parking currency", "Plot area", "Plot unit", "Maximum site coverage (%)", "Floor area ratio", "Zoning", "Water supply", "Electricity supply", "Gas supply", "Sewer connection", "Office class"],
  "Media and contacts": ["Video URL", "Virtual tour URL", "Public contact name", "Public contact phone", "Public contact email", "Agency enquiries accepted"],
  "Internal references": ["Land registry number", "Agency reference", "Agent reference", "Listing reference"],
};
export const options: Record<string, string[]> = {
  Offer: ["For sale", "For rent"],
  "Property type": ["Apartment", "House", "Plot", "Garage", "Holiday home", "Office", "Retail", "Hospitality", "Industrial", "Agricultural", "Development land", "Institution", "Warehouse"],
  Currency: ["HUF","EUR"], "Parking currency": ["HUF","EUR"], "Plot unit": ["m²","hectares"],
  Availability: ["Immediately","From a specific date","By agreement"],
  Condition: ["New build","Under construction","Renovated","Good","Average","Needs renovation","Unfinished"],
  Furnishing: ["Furnished","Partly furnished","Unfurnished","Negotiable"],
};
for (const key of ["Hide street","Hide house number","Lift","Accessible entrance","Garden access","Panel renovation programme","Air conditioning","Energy efficient","Green home","Insulation","Solar panels","No gas connection","Pets allowed","Smoking allowed","Appliances","Agency enquiries accepted","Leasehold rights for sale"]) {
  options[key] = ["Yes","No"];
}
export const dates = ["Available from","Available until","Handover date"];
export const numbers = ["Guests","Price","Alternative price in HUF","Alternative price in EUR","Parking price","Floor area (m²)","Plot area","Full rooms","Half rooms","Bedrooms","Bathrooms","Minimum lease (months)","Utilities (HUF/month)","Common charges (HUF/month)","Solar capacity (kW)","Balcony area (m²)","Terrace area (m²)","Garden area (m²)","Insulation thickness (cm)","Average gas (m³/month)","Average electricity (kWh/month)","Maximum site coverage (%)","Floor area ratio"];
export function publicFields(fields: Record<string,string>) {
  const result = { ...fields };
  delete result["Description in German"];
  for (const key of groups["Internal references"]) delete result[key];
  if (result["Hide street"] === "Yes") delete result.Street;
  if (result["Hide street"] === "Yes" || result["Hide house number"] === "Yes") delete result["House number"];
  delete result["Hide street"];
  delete result["Hide house number"];
  return result;
}
