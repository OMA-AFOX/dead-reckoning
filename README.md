# Dead Reckoning

A map-memory game. Remember the pin, watch the chart turn, then put the pin back.

**Play it:** https://afox.im/experiments/dead-reckoning/

You get five charts and five seconds to look at each. The chart is flipped over so you can't follow the pin round. Closer is better, up to 1,000 points a chart, and it tells you how many kilometres you missed by.

## Running it

HTML, CSS and JavaScript. There is nothing to build. From this folder, run `python3 -m http.server` and open http://localhost:8000. Test with `node --test`.

## Files

- `rules.js`: the puzzles, scoring and distances, with tests in `rules.test.mjs`. The scoreboard keeps a copy, so change both.
- `chart.js`: draws the chart, compass and pins.
- `coast.js`: coastlines from [Natural Earth](https://www.naturalearthdata.com) (public domain), simplified.
- `places.js`: cities, from the public time zone database.
- `scores.js`: the shared scoreboard button. The main copy is in the website's repo.
