// Facts for the privacy page that only the owner can give. While any is
// empty, the page leaves that line out (visitors never see a blank), the page
// is noindex, and sitemap.ts leaves it out. OWNER: fill all four, and the page
// is complete and goes into search on its own. The smoke test checks this.
export const PRIVACY_FACTS = {
  updated: "", // the date you approve the page, e.g. "January 5, 2027"
  legalName: "", // the business's legal name
  email: "", // an address for privacy requests
  retention: "", // how long messages are kept, e.g. "12 months"
};

export const PRIVACY_COMPLETE = Object.values(PRIVACY_FACTS).every((v) => v.trim() !== "");
