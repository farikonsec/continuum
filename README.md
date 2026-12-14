# Continuum

Continuum is an interactive journey through 96 views of the universe, from galaxies to atoms and particles.
[Open the live viewer](https://farikonsec.github.io/continuum/) in a modern browser.
Choose Sizes, Waves, Particles, or True Scale from the top menu.
In True Scale, both subjects share one zoom level so their displayed lengths keep the correct ratio.

![A blue whale and human shown at the same scale](images/whale-and-human.jpg)
![A honeybee and black garden ant shown at the same scale on a phone](images/bee-and-ant.jpg)
![Earth and the Moon shown at the same scale](images/earth-and-moon.jpg)

Scroll or pinch to zoom, and drag within either pane to pan.
Use Travel to move through the catalogue, or Pin pair to keep two chosen subjects on screen.
Subjects smaller than one pixel appear when you zoom closer, while the artwork remains illustrative.
Turn on sound for the synthesized score, and select a scene title for its explanation.
For offline use, download [the standalone HTML file](https://raw.githubusercontent.com/farikonsec/continuum/main/docs/index.html) and open it in a browser with WebGL 2 and WebAssembly.
Run `npm ci` and `npm run pages` to build the viewer from handwritten WebAssembly, JavaScript, and WebGL shaders, including [NASA and ESA imagery for Jupiter](https://science.nasa.gov/asset/hubble/jupiter-global-map-2019/).
