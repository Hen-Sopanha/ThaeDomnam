// Single data access layer. Components must import data from here only.
// To switch to a live API later, change only this file: keep the function names and return shapes,
// replace the bodies with fetch() calls.
//
// The JSON is built from open data by scripts/real-data/ (sources and method: see README.md).

import districtsRaw from './districts.geojson?raw';
import forecastIndex from './forecasts/index.json';
import replay from './replay.json';
import actions from './actions.json';
import drivers from './drivers.json';
import exposure from './exposure.json';
import floodHistory from './flood_history.json';
import floodMonths from './flood_months.json';
import rivers from './rivers.json';
import modelTest from './model_test.json';
import communes from './communes.json';
import samplePortfolio from './sample_portfolio.csv?raw';

const districts = JSON.parse(districtsRaw);
// One file per issue date, served as its own file: only the days someone opens are downloaded.
// Loaded with fetch rather than import(): a failed import() can't be retried in some browsers.
const forecastUrls = import.meta.glob(['./forecasts/*.json', '!./forecasts/index.json'], {
  query: '?url',
  import: 'default',
  eager: true,
});

/** Thrown when a forecast file can't be downloaded even after a retry (dev server down, connection lost). */
export class ForecastLoadError extends Error {
  constructor(date, cause) {
    super(`Could not load the forecast for ${date}`, { cause });
    this.name = 'ForecastLoadError';
  }
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

/** The Mekong, Bassac and Tonle Sap around the districts (Natural Earth, public domain): [{ name, line: [[lon, lat], ...] }] */
export async function getRivers() {
  return rivers;
}

/** GeoJSON FeatureCollection; properties: district_id, name_en, name_km, province_en, province_km */
export async function getDistricts() {
  return districts;
}

/**
 * The dates a forecast can be shown for: every day of the seasons the model was never trained on.
 * { latest, seasons: [{ year, from, to, peak, high: [] }] }, newest season first.
 * `peak` is the day with most districts at High; `high` holds the number of districts at High, one per day from `from`.
 */
export async function getForecastIndex() {
  return forecastIndex;
}

/**
 * The forecast issued on `date` (YYYY-MM-DD, one of the days in getForecastIndex()).
 * { generated_at, districts: [{ district_id, risk_level, probability, watch, flooded_share, drivers: [{ id, value }], action_id,
 *    forecast: [{ date, risk_level, probability }] }] }
 * `probability` is the chance of flooding within 7 days; the 10 forecast entries are single days.
 * `watch` (true/false) is the early alert from a second model: not flooded, not High, but a new flood may start within 7 days.
 */
export async function getForecast(date) {
  const url = forecastUrls[`./forecasts/${date}.json`];
  if (!url) throw new Error(`No forecast for ${date}`);
  try {
    return await fetchJson(url);
  } catch {
    // one retry after a short pause covers a dropped request or a dev server restarting
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      return await fetchJson(url);
    } catch (error) {
      throw new ForecastLoadError(date, error);
    }
  }
}

/**
 * Past seasons the model was never trained on, newest first.
 * [{ year, start, score: { new_floods, warned_high, warned_medium_or_high, warned_watch_or_high,
 *    alerts, false_alerts }, districts: [{ district_id, probability[], watch[], flooded[] }] }]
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
 *    under_water: [{ start, end, people }] }] with FAO's 10-day periods, oldest first (use underWaterOn())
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

/**
 * Average share of a district under floodwater in each month the satellite record covers (July - December).
 * { from, to, months: [{ month (1-12), share }] } over the years `from`-`to`
 */
export async function getFloodMonths() {
  return floodMonths;
}

/** CSV text of an INVENTED client list, for demos and as a template. Never mix it with the open data above. */
/** Communes in the districts we cover, so a client list can name a commune: [{ id, en, km, district_id }] */
export async function getCommunes() {
  return communes;
}

export async function getSamplePortfolio() {
  return samplePortfolio;
}

/**
 * From one getExposure() row: FAO's latest 10-day period that had started by `date`, { start, end, people },
 * or null before FAO's record begins (21 August 2025).
 */
export function underWaterOn(row, date) {
  return row.under_water.findLast((u) => u.start <= date) ?? null;
}

/**
 * The model's test results on seasons it was never trained on (model_test.json):
 * { trained_on, flooded_means, high_means, tests: [{ season, high_correct, new_floods, warned_high, median_lead_days, ... }], watch: {...} }
 */
export async function getModelTest() {
  return modelTest;
}

/** What the model was trained on, e.g. { trained_on: '2015-2024' } (from scripts/real-data/, model_test.json) */
export async function getModelInfo() {
  return { trained_on: modelTest.trained_on };
}
