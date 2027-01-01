# MetroView for the Web

[Open the interactive demo](https://ekkohng.github.io/Metroview-web/#demo) · [Download the component](./metroview.js)

MetroView is a sliding hero built with dependency-free web components. One MetroItem fills the available space while the others stay visible as numbered strips. Select a strip, press the next arrow, swipe, or use the left and right arrow keys.

| Light theme · blue | Dark theme · purple |
| :---: | :---: |
| [![Light MetroView sliding from Moraine Lake to flipping live tiles](./assets/metroview-light.svg)](./assets/metroview-light.svg) | [![Dark MetroView with purple strips and flipping live tiles](./assets/metroview-dark.svg)](./assets/metroview-dark.svg) |

The SVG previews illustrate the slide and flip animations. In the [live demo](https://ekkohng.github.io/Metroview-web/#demo), open **Settings** to change slide duration, flip behavior, gap, corner radius and strip width. Choose **Color** to try a square swatch or open the custom color selector. The markup below the demo updates with your choices.

Open **Live tiles** to see the Banff clock and elevation tiles flip to photos. Hover or focus a tile to pause it. The packing checklist keeps its state when you change sections.

## Use it on your page

Copy [metroview.js](./metroview.js) into your project and load it once. It includes all component styles. The demo files and photos are optional.

```html
<script src="metroview.js" defer></script>

<metro-color-picker for="trip"></metro-color-picker>
<metro-view id="trip" spacing="10" radius="6" strip-width="64"
            slide-duration="1200" flip-tiles="true" color-scheme="#0966db"
            aria-label="Trip planner">
  <metro-item header="Lake">
    <img src="lake.jpg" alt="A lake surrounded by mountains"
         style="width:100%;height:100%;object-fit:cover">
    <span slot="caption">Alberta, Canada</span>
  </metro-item>
  <metro-item header="Day pack">
    <div style="display:grid;gap:8px;padding:20px">
      <metro-tile style="height:110px">
        <div style="padding:16px">Moraine Lake</div>
        <div slot="back" style="padding:16px">Alberta, Canada</div>
      </metro-tile>
      <label><input type="checkbox"> Water bottle</label>
      <label><input type="checkbox"> Camera</label>
    </div>
  </metro-item>
  <metro-item header="Notes">
    <textarea aria-label="Trip notes" placeholder="Trip notes"></textarea>
  </metro-item>
</metro-view>
```

Replace `lake.jpg` with your own image. Each item's default slot accepts normal HTML, including a tile grid. The title and navigation overlay the bottom of the page. Leave room underneath interactive content for that footer. The `caption` slot sits above the title and the `icon` slot supplies an optional strip icon.

## Properties

| HTML attribute | JavaScript property | Default | Purpose |
| --- | --- | --- | --- |
| `spacing` | `spacing` | 10 | Gap in pixels |
| `radius` | `radius` | 6 | Corner radius in pixels |
| `strip-width` | `stripWidth` | 64 | Width in pixels of every closed strip, minimum 32 |
| `slide-duration` | `slideDuration` | 1200 | Milliseconds per slide. Larger values slow the slide, zero switches instantly |
| `flip-tiles` | `flipTiles` | true | Set to `"false"` in HTML or `false` in JavaScript to show only the front of each tile |
| `color-scheme` | `colorScheme` | `#0966db` | Base accent as a six-digit hex color |
| `selected-index` | `selectedIndex` | 0 | Zero-based index, shown as 01 in the UI |
| `header` on a MetroItem | `header` | Item number | Title in both states |

The open width equals the view width minus the space reserved for strips and gaps. If the open item would be narrower than 144 px, the view scrolls horizontally to preserve strip widths. Native horizontal scrolling takes priority over swipe navigation in this case.

Set `--metro-height` (default 480px) on the view. The CSS variable `--metro-duration` still works when `slide-duration` is absent. Use `--metro-color` and `--metro-ink` for individual background and text overrides. Use `metro-item::part()` with `page`, `body`, `footer`, `title`, `strip` or `next` to customize the internals.

## Motion and color

```js
const trip = document.querySelector('#trip');
trip.slideDuration = 1800;     // 1.8 seconds
trip.flipTiles = false;        // Show the front only
trip.colorScheme = '#782099';

const picker = document.querySelector('metro-color-picker');
picker.palette = ['#0966db', '#782099', '#e91e63', '#008274', '#efc522', '#ac171c'];
picker.value = '#008274';      // Updates the linked view
trip.addEventListener('metro-color-change', e => console.log(e.detail.color));
```

The optional picker links to a view by ID through `for`. Its `palette` property accepts an array of hex colors and starts with 48 Fluent-style swatches. Use the arrow keys to move through them. **Default color** restores blue. **Active color** opens the native color selector. The accent adjusts the foreground for contrast and works independently of the page's light or dark theme.

A `<metro-tile>` needs a size from its grid or CSS. The default slot is its front and `slot="back"` supplies the reverse. Only two-sided tiles in the selected item flip. They start at staggered intervals and turn every 5.4 seconds. Reduced motion disables both sliding and flipping.

## Navigation

```js
// Run after the component script has loaded.
const view = document.querySelector('metro-view');
view.addEventListener('metro-change', ({ detail }) => {
  console.log(detail.index, detail.item.header, detail.previous.header);
});

view.spacing = 12;
view.radius = 8;
view.stripWidth = 64;
view.select(1);                 // Also accepts a MetroItem
view.next();                    // Wraps from the last to the first item
view.previous();
view.selectedIndex = 0;
console.log(view.items, view.selectedItem);
```

Append and remove direct `<metro-item>` children to change the collection. Inactive content stays mounted and inert. With the component focused, use **Home** or **End** to jump to the first or last section. Arrow keys on embedded inputs keep their native behavior. The component honors reduced motion.

## Run locally

Open `index.html` in a current browser. No build or server is required. For the optional browser tests, install Node.js and run these commands from the repository root.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/metroview.cjs
```

## Credits

The demo follows [BladeView.web](https://github.com/Ekkohng/Bladeview-web) and draws on the [Unswitch live tiles](https://www.unswitch.com/?demo=tiles#tiles) example. The bundled [Inter](./assets/Inter-LICENSE.txt) typeface uses the SIL Open Font License.

Photos from Unsplash under the [Unsplash License](https://unsplash.com/license) by [teerapat m](https://unsplash.com/photos/moraine-lake-mountains-at-golden-hour-_xN3UsHVnJM), [Mario Häfliger](https://unsplash.com/photos/a-lake-with-snowy-mountains-rC_OGyfQ5MU), [Kyle Cottrell](https://unsplash.com/photos/three-canoes-sitting-on-the-shore-of-a-mountain-lake-_gJsEdwA04Q), [Jacob Postuma](https://unsplash.com/photos/turquoise-lake-surrounded-by-mountains-with-logs-in-foreground-9p5lUMsIRtE) and [Ali Kazal](https://unsplash.com/photos/moraine-lake-and-mountains-in-banff-JRRiTAYto6g).
