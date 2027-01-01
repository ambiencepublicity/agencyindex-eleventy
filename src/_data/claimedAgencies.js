import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const agencies = require("./agencies.json");

export default function () {
  return (Array.isArray(agencies) ? agencies : []).filter(
    (agency) => Boolean(agency && agency.claimed)
  );
}