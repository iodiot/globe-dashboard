# Globe Dashboard

A live earthquake dashboard around a 3D globe. It loads the last 30 days of earthquakes from the USGS real-time feed and shows them on the globe, in a list, in a few stats and on two charts. Everything is linked: filter, pick an event or scrub through time, and all the panels follow.

**[Live demo](https://iodiot.github.io/globe-dashboard/)**

![Globe Dashboard](docs/screenshot.jpg)

## What it does

- **Live data.** On start it loads the USGS M2.5+ feed for the past month (about 2000 events, no API key needed), then every 5 minutes it fetches the small 24 hour feed and merges it in. If USGS can't be reached, it shows a saved copy and says so in the header.
- **Globe.** NASA Blue Marble texture with a bump map, shiny oceans and a glowing atmosphere. Every event is a marker sized and coloured by magnitude, all drawn in one instanced call. Events from the last few hours send out rings, animated in the vertex shader.
- **Pick an event** on the globe or in the list, and the camera flies around the globe to it. Hover a marker for a quick tooltip.
- **Filters:** time range, minimum magnitude and a search by place.
- **Timeline.** A histogram of events over time. Drag on it to go back in time, or press Play to replay the whole range in 20 seconds. The globe, list and stats only show what has happened up to that moment.
- **Links.** Filters and the selected event are kept in the URL, so you can share a view by copying the address.

## Code

```
src/
  data/        USGS feed parsing, filtering, stats and histograms (plain functions, with tests)
  state/       zustand store, derived data hooks, URL state
  components/  the panels: filters, list, stats, timeline, magnitude chart, details
  globe/       react-three-fiber scene: earth, atmosphere, markers, pulse rings, camera
```

The store holds the raw data and what the user picked. Components work out what they need with small hooks: `useFiltered()` applies the filters, `useVisible()` also cuts at the timeline position. The globe is just another component reading the same hooks. three.js is loaded in its own chunk, so the panels show up before the globe is ready.

## Running locally

```bash
npm install
npm run dev
```

`npm test` runs the unit tests, `npm run build` type-checks and builds to `dist/`. The demo is deployed from the `gh-pages` branch.

## Credits

- Earthquake data: [USGS Earthquake Hazards Program](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php), public domain. `public/snapshot.json` is a trimmed copy of the past month feed from October 2026, used only when the live feed fails.
- Earth textures: NASA Blue Marble (public domain), taken from the examples of [three-globe](https://github.com/vasturiano/three-globe).

## License

[MIT](LICENSE)
