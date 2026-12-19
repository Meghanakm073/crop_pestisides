# CropGuard: Pesticide Requirement Decision Support using Fuzzy Logic

## Run in VS Code
1. File > Open Folder > select `cropguard`.
2. Install the "Live Server" extension, then right-click `index.html` > Open with Live Server.

## Files
- index.html      page and tabs
- css/style.css   design
- js/data.js      crops, pests, thresholds (ETL), weather ranges
- js/fuzzy.js     membership functions and graphs
- js/engine.js    27-rule Mamdani system with centroid defuzzification
- js/app.js       interface, live weather, field records, CSV export

## Fuzzy system
Inputs: pest level (% of ETL), plants affected (%), weather risk (%).
Output: action score (0-100): monitor, non-chemical control, spray, urgent.
Friendly insects lower the score; rain or wind delays spraying.

## Notes
Records and added pests are saved in your browser (localStorage).
Live weather uses Open-Meteo and needs internet.
Thresholds without a source are sample values. Verify them.

## Contributors
Meghana K M
Thanushree K P

