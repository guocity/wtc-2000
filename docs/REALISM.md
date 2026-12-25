# WTC around 2000 · Visual references and checks

## Reading the skyline

Start with the [Hudson view dated 2000 by 小林 良規](https://commons.wikimedia.org/wiki/File:View_of_the_Lower_Manhattan_skyline_including_the_World_Trade_Center_twin_towers_10.jpg). The near and far faces of each tower differ in brightness. The mechanical bands stay legible after individual windows become hard to distinguish. Compare the [July 1999 view from the river](https://commons.wikimedia.org/wiki/File:World_trade_center_new_york_city_from_hudson_july_1999.jpg) for the overlap with the foreground roofs. Both photographs are lower than the game's aerial view. Match the camera height and bearing before using a gap between buildings to judge their positions.

* **Towers.** Each face has 59 perimeter columns on 40-inch centres. The mechanical storeys include pairs at 7–8, 41–42 and 75–76. [NIST NCSTAR 1-3A, PDF p. 33](https://nvlpubs.nist.gov/nistpubs/Legacy/NCSTAR/ncstar1-3a.pdf#page=33) and [NCSTAR 1-2A, PDF p. 85](https://nvlpubs.nist.gov/nistpubs/Legacy/NCSTAR/ncstar1-2a.pdf#page=85). The distant shader averages covers across each pixel using the project's [photographic 22/18 inch estimate](DIMENSIONS.md). For close views compare the aluminium highlights and recessed glass against [Glen Dillon's Church Street photograph, April 2000](https://commons.wikimedia.org/wiki/File:World_Trade_Centre_2000.jpg).
* **World Financial Center.** Check the four crowns separately. Preserve the distinction between copper, dark glazing and the granite wall courses described by [Adamson Associates](https://www.adamson-associates.com/project/world-financial-center/). The browser adds copper seams and patina. Roof detail, setbacks and shoreline landscaping still need a camera-matched review.
* **Night.** Look for groups of lit offices, dark floors and the continuing silhouette of the towers. [Filipe Fortes's July 2001 photograph](https://commons.wikimedia.org/wiki/File:WTC_Twin_Towers_Night_July_2001.jpg) is a near-period reference. The game estimates occupancy, colour temperature, fountain illumination and exposure.
* **Plaza.** Look across the flags at a shallow angle. The stripes and stars should bend together. The panels behind them should stay dark while images in the windows shift with the camera. Satin wall finish, cloth weave, wind and reflectivity are visual choices. The period photos do not establish the original fabric or panel gloss.

## Repeating the browser checks

Run `pnpm start` in `source/web`. Open [the local test view](http://localhost:8123/?test&theme=0&time=11&q=1) at 1600 × 900, Balanced quality. Use the console after loading. The example sets the same animation time across captures. Reload to restore the normal clock.

```js
const { net, play, me, look, cam, setTime } = WTC
net.now = () => 1245000
play()
function shot(x, y, z, yaw, pitch, fov, hour) {
  look(x, y, z, yaw, pitch)
  me.fly = true
  cam.fov = fov
  cam.updateProjectionMatrix()
  setTime(hour)
}
shot(-720, -260, 212, 20, 4, 43, 15.6)
```

| View | Player position (metres) | Yaw, pitch, vertical FOV (degrees) | Game hour |
|---|---|---|---|
| River aerial | −720, −260, 212 | 20, 4, 43 | 15.6 |
| Flags and panels | 42.8, 74, 6.71 | 90, 34, 39 | 11 |
| Skyline at night | −698, 156, 204 | 347.5, 5, 45 | 20.5 |
| The Sphere | 82, 35, 7.1 | 150, 9, 52 | 11 and 20.5 |

## Next historical checks

1. Register the waterfront roof edges, Winter Garden and tree line against the river photographs. Use the [NYC historical aerial layers](https://maps.nyc.gov/tiles/) to check footprints, recording changes between 1996 and 2001–02. Avoid treating either layer as a complete record of 2000.
2. For a photograph with a known date and time, compute the sun direction using [NOAA's solar equations](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF#page=1) and compare shadow direction before tuning materials. The current game uses an equinox path across seasons.
3. Repeat each camera at half resolution and in a slow pan. Watch the mechanical bands, crown edges and window reflections for flicker. The city and plaza use captured environment maps, so close reflections may drift. No historical photographs are embedded in the game.
