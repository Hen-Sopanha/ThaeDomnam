// Single data access layer. Components must import data from here only.
// To switch to a live API later, change only this file: keep the function names and return shapes,
// replace the bodies with fetch() calls.
//
// The JSON is built from open data by scripts/real-data/ (sources and method: see README.md).

import districtsRaw from './districts.geojson?raw';
import forecast from './risk_forecast.json';
import replay from './replay.json';
import actions from './actions.json';
import drivers from './drivers.json';
import exposure from './exposure.json';
import floodHistory from './flood_history.json';
import samplePortfolio from './sample_portfolio.csv?raw';

const districts = JSON.parse(districtsRaw);

/** GeoJSON FeatureCollection; properties: district_id, name_en, name_km, province_en, province_km */
export async function getDistricts() {
  return districts;
}

/**
 * Forecasts by issue date, newest first; the second one is the worst day of the latest flood season.
 * [{ generated_at, districts: [{ district_id, risk_level, probability, flooded_share, drivers: [{ id, value }], action_id,
 *    forecast: [{ date, risk_level, probability }] }] }]
 * `probability` is the chance of flooding within 7 days; the 10 forecast entries are single days.
 */
export async function getForecasts() {
  return forecast.issues;
}

/**
 * Past seasons the model was never trained on, newest first.
 * [{ year, start, score: { new_floods, warned_high, warned_medium_or_high }, districts: [{ district_id, probability[], flooded[] }] }]
 * with one value per day from `start`
 */
export async function getReplay() {
  return replay.seasons;
}

/** [{ id, en, km }] fixed list of farmer actions */
export async function getActions() {
  return actions;
}

/** [{ id, source, en, km }] explanation for each driver id */
export async function getDrivers() {
  return drivers;
}

/**
 * [{ district_id, people, cropland_ha, families_affected_per_1000: { worst, worst_year },
 *    under_water: [{ issue, start, end, people }] }] with one under_water entry per forecast issue
 */
export async function getExposure() {
  return exposure;
}

/**
 * Largest flood seen by satellite in each season (1 July - 31 October).
 * { years[], districts: [{ district_id, peaks: [{ share, date, passes }] }] } with one peak per year, in the order of `years`
 */
export async function getFloodHistory() {
  return floodHistory;
}

/** CSV text of an INVENTED client list, for demos and as a template. Never mix it with the open data above. */
export async function getSamplePortfolio() {
  return samplePortfolio;
}
