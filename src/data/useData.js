import { useCallback, useEffect, useState } from 'react';
import { useSelection } from '../state/SelectionContext.jsx';
import { getForecast } from './api.js';

// The forecast for the issue date picked on any forecast page (the latest one until someone picks another).
// const { forecast, error, retry } = useForecast(data?.forecastIndex);
// While a newly picked day loads, `forecast` stays the previous day so the page doesn't flash; null on first load.
// `retry()` loads the same day again after an error.
export function useForecast(index) {
  const { issue } = useSelection();
  const date = issue ?? index?.latest;
  const [state, setState] = useState({ forecast: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!date) return undefined;
    let alive = true;
    getForecast(date)
      .then((forecast) => alive && setState({ forecast, error: null }))
      .catch((error) => alive && setState({ forecast: null, error }));
    return () => {
      alive = false;
    };
  }, [date, attempt]);

  const retry = useCallback(() => {
    setState({ forecast: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
}

// Load several api.js functions in parallel.
// const { data, error } = useData({ districts: getDistricts, forecastIndex: getForecastIndex });
// `data` is null until everything has loaded.
export function useData(loaders) {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    let alive = true;
    const keys = Object.keys(loaders);
    Promise.all(keys.map((k) => loaders[k]()))
      .then((values) => {
        if (alive) setState({ data: Object.fromEntries(keys.map((k, i) => [k, values[i]])), error: null });
      })
      .catch((error) => alive && setState({ data: null, error }));
    return () => {
      alive = false;
    };
    // loaders are module-level functions; load once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}
