# Khush Rana · Monsoon treehouses

[Explore the live portfolio](https://khush-rana-portfolio.vercel.app/)

Drive a jeep through a forest village, explore six cabins on foot and change the weather as you go. Built with Three.js, WebGL, JavaScript, Web Audio and Vite.

![Treehouse village](public/study.png)

## Run locally

Use Node.js 22.12 or later and npm.

```sh
npm ci
npm run dev
```

For a production build, run `npm run build` and serve `dist/`. To create a standalone file for offline viewing or browser tests, run `node offline.mjs` after building and open `Khush-Rana.html`.

## Forest weather

Open the sun and cloud button beside the sound control. Choose a season and weather independently. Winter turns light and heavy rain into snow. Thunderstorms bring rain and lightning in every season. Sound starts muted. Selections last throughout a visit, including indoor exploration. Reset Environment or reload to return to Monsoon and Light rain. The static fallback has no live weather.

weather-panel.js and weather.css define the controls. climate.js blends the environment settings. seasonal.js reuses instanced flowers, falling leaves, snow and butterflies alongside the rain and water in monsoon.js. Run node weather-test.mjs to check all 35 climate presets and browser interactions.

## Cabin weather

The side windows and open balcony doorway share one live forest view per room. Turn by dragging or with Q and R. Press V or tap the camera button to alternate between first and third person. The chase camera retracts beside obstacles. Turn Sound on to hear rain against wood and the change in outdoor volume as you move toward the balcony. Reduced motion pauses moving drops and lightning.

windows.js maps the indoor camera to the cabin and shades the glass. shelter.js provides roof exclusion, the balcony and sky. Run node indoor-weather-test.mjs for the roof, cameras, weather controls, mobile toggle and return to the forest.

## Getting around

Drive immediately using WASD or the arrow keys. Hold Shift to speed up. With a mouse or touch screen, drag from any point on the ground to steer or tap a road to follow a route. The wheel changes zoom. Choose any map icon to drive to its entrance. Press E or tap the entrance prompt when you arrive. Buildings, labels and navigation buttons also take you through the door.

Press F or choose Get out to park and explore on foot. Use the same controls to walk or hold Shift to run. The P on the map marks the parked jeep. Walk toward a front door, use E nearby, or tap a building or its label to walk there and enter. F or Return to jeep walks you back and gets you in. Move manually to cancel the return. You can also click the jeep.

Inside, use WASD or the arrow keys to walk. Click the floor to approach a spot, drag to look around, or turn with Q and R. On touchscreens use the thumbstick to walk and drag elsewhere to look. Click a labeled object or press E to inspect it. Escape closes details, then returns you to town in your previous travel mode. You can also walk out through the rear door or use Forest. Outdoors, R resets the jeep at the arch. Move the mouse to look around. The question mark hides the driving guide. In the project gallery, select an exhibit on its plinth, then use the up and down arrows to change projects. Open System flow for simplified architecture and Try it for an interactive illustration with sample data. These are independent examples, not hosted copies of the original projects. Sound is initially off. Quality is saved locally. Reduced motion follows the operating system. Without WebGL, the illustrated fallback and section links remain available.

## Development

Run npm ci and npm run dev. Content and event routing live in main.js, project narratives and sample interactions in cases.js, the shared road layout, swept collision checks and automatic driving in roads.js, vehicle suspension, steering and lighting in camper.js, terrain texture in surface.js, forest and cabins in forest.js, weather in monsoon.js, optional Web Audio in ambience.js, and jeep and exhibits in village.js, and town navigation in world.js. pedestrian.js models the walker and animated jeep doors. rooms.js builds the six interiors. walk.js runs the door transitions, first-person camera, collision checks, and object selection. To refresh both outputs run npm run build and then node offline.mjs. To regenerate the fallback, run node still.mjs and rebuild both outputs.

Run node road-test.mjs to check the jeep footprint, every intersection, edge sliding, diagonals and routes between junctions and destinations. Run node edge-test.mjs for a browser trip to the perimeter and back.

The Chrome tests use playwright-core. Run node foot-test.mjs for parking, walking, entering Projects and getting back in on desktop plus touch boarding. Run node test.mjs for production and offline layouts, node interaction.mjs for routes and touch controls, and node drive-test.mjs for keyboard and gallery checks.

## Portfolio content

The profile, qualifications and project summaries follow the December 2026 résumé. The three project previews and examples are illustrations. Project links open the GitHub profile. The form prepares a draft in the visitor's email app. It does not send anything automatically.


## Verification and performance

Run node walk-test.mjs to check entry, walking and exhibits. Run node touch-room.mjs for touch movement, looking around, room changes and walking out. Run node qa.mjs to exercise the building meshes, gallery tabs, interactive examples and form validation. Run node camera.mjs to check mouse camera movement, keyboard driving, project selection, and the WebGL-disabled fallback. Run node measure.mjs for a short standalone Chrome benchmark.
