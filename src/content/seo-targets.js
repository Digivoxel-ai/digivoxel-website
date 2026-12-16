// One primary search intent per URL. This map is the cannibalisation control:
// two pages must never own the same primary keyword, and every keyword must
// appear in that page's <title> and H1 (checked by scripts/test-static.js).
//
// Volumes/difficulty are NOT stored here - see docs/keyword-map.csv and the
// supplied SEO research spreadsheet.
const services = require("./services");

const HOME_KEYWORD = "digital marketing agency in hyderabad";

const TARGETS = [
  { path: "/", keyword: HOME_KEYWORD, page: "Home" },
  ...services.map((service) => ({
    path: `/services/${service.slug}/`,
    keyword: service.primaryKeyword,
    page: service.name,
  })),
];

module.exports = { HOME_KEYWORD, TARGETS };
