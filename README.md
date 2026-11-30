# NeoAxes

A six-axis political test. It reads your views on **economy, culture, liberty, nation, ecology and institutions** separately, shows how sure each reading is, and grows a flower that is yours alone.

## What it does

- **Three readings:** quick (24 statements), standard (48) and deep (100). Statements are balanced so that agreeing with everything cannot tilt the result.
- **Honest margins:** every axis shows a likely range and flags when your answers pulled in different directions.
- **The bloom:** one petal per axis. Its length is your position between the two poles, and a glowing whisker shows the likely range. Each answer sends a spark along its petal.
- **Your title:** a two-word name built from your two strongest axes, for example "Solidarist Steward".
- **Signature combinations:** recognisable pairings of strong axes, described neutrally.
- **Where you pull both ways:** on axes with mixed signals, the two answers that pull hardest in opposite directions.
- **20 traditions:** closeness to each, with movements, figures, and what supporters and critics say.
- **Share:** a result code, a compare-with-a-friend view, a PNG bloom card, an SVG sigil, a replay of how the flower formed, and a short piece of music generated from your six readings.
- **Private:** everything runs in the page and your answers never leave your device. The only outside request is for the fonts, which load from Google Fonts.

## Files

| File | Role |
| --- | --- |
| `index.html` | Page, statements, model and scoring engine |
| `neoaxes-skin1.js` | Dial, particle field, replay, PNG download, traditions atlas, 100-statement deep reading |
| `neoaxes-skin.js` | Bloom layer: petal bodies, pollen, pulses, styling, title, insights, sound, share card |

Load order matters: `neoaxes-skin1.js` right after the data script, `neoaxes-skin.js` last. The bloom layer switches itself off if anything fails, so the test keeps working.

## Run it

Open `index.html` in a browser, or serve the folder: `python3 -m http.server`.

## Notes

The six axes and the reference traditions are the author's design, not clusters found in survey data. The test is an indicative self-assessment, not a diagnosis, a party match or a voting recommendation.
