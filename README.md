# Continuum

[Launch Continuum](https://farikonsec.github.io/continuum/) · [Jupiter](https://farikonsec.github.io/continuum/#jupiter) · [Sound in air](https://farikonsec.github.io/continuum/#sound-in-air) · [Observable universe](https://farikonsec.github.io/continuum/#observable-universe)

Explore 96 scenes with four ways to navigate. **True Scale** projects every reference length at one shared zoom level. **Sizes** compares reference lengths. **Waves** shows wavelength and frequency. **Particles** presents quantum properties without inventing particle diameters.

For offline use, download [the standalone file](https://raw.githubusercontent.com/farikonsec/continuum/main/docs/index.html) as Continuum.html and open it directly in a modern WebGL 2 browser. No server, installation, or network access is required to run the viewer.

## True Scale

[Travel from the whale](https://farikonsec.github.io/continuum/#true/blue-whale) or try [human and garden ant](https://farikonsec.github.io/continuum/#true/human-vs-black-garden-ant), [Earth and Moon](https://farikonsec.github.io/continuum/#true/earth-vs-the-moon) or [coronavirus and gold atom](https://farikonsec.github.io/continuum/#true/sars-cov-2-vs-gold).

Select **True Scale** or press **T**. Scroll down to zoom in, scroll up to zoom out, pinch or use the slider. The plus and minus buttons double and halve the zoom. Drag inside either pane to pan. Press T or Escape to return to Sizes.

- **Travel** moves through all 79 measured and illustrative length references on a continuous logarithmic scale. One subject stays in place as its neighbor changes. Use the arrow keys to step between references, or choose **All scales** to go directly to one.
- **Pin pair** keeps the two subjects in view as you scroll. Select either name to replace it, or enter True Scale while holding a comparison in Sizes. A link ending in `#true/blue-whale-vs-human` opens a pinned pair directly.
- **Fit** frames one subject by changing the zoom for both. **Fit both** or R brings both references back into frame. V switches between Travel and Pin pair.
- The two grids have identical spacing. The center scale bar represents 80 CSS pixels. Each pane reports its full reference span in pixels even when the edges are cropped. Below one CSS pixel the renderer suppresses the subject. At extreme close-ups it also suppresses geometry beyond the useful numerical range of the graphics pipeline. Select the message to refocus the pair on that subject.
- The WebAssembly function `project` multiplies the catalogue length by the current pixel density using 64-bit arithmetic. The scale refers to the labelled measurement axis, such as an elephant’s shoulder height. Artistic details, perspective within the original illustrations, diffuse boundaries and light effects are approximate. The cosmic views use present-day distances. Waves and particles without measured diameters remain separate.

## Explore

Try [blue whale and elephant](https://farikonsec.github.io/continuum/#blue-whale-vs-african-elephant), [worker bee and ant](https://farikonsec.github.io/continuum/#honeybee-vs-black-garden-ant) or [day-five embryo and plankton](https://farikonsec.github.io/continuum/#human-embryo-vs-plankton). These links open with the two lengths aligned on a common scale.

When moving between Sizes views, the larger reference appears on the left. The rulers use one scale, with divisions on the longer ruler at intervals of the shorter length whenever space permits. A label discloses magnification when the smaller subject needs enlarging. The bar still represents the true proportion, with a dot when the width is below one pixel. Models are illustrative. Use the bars for measurements, particularly for objects with no sharp edge or with an axis such as shoulder height or hair width.

Select **Hold comparison** while moving, or **Compare with** after you arrive. **V** toggles the comparison. Select either name to focus on it. Use a URL fragment like `#blue-whale-vs-human` to open any two Sizes scenes together. The model of a human defaults to 1.70 m. The human control changes that session’s height.


The opening view shows M87*. For the complete trip, choose **Universe** on the bottom rail or **Observable universe** under **All scales**, then press Play. You can start the tour from any scene.

- Scroll down to move toward smaller objects, or up for larger ones. Pinch or use the + and − buttons for fine control.
- Drag the scene to orbit. Use R or the target button to reset the current view.
- Click a point on the scale rail, or drag along it. The left and right arrows move one scene at a time. Home and End jump to the extremes.
- S or the speaker toggles an original, synthesized stereo score. It opens muted. A volume slider appears beneath the sound button. Sixteen bars of layered harmonies, melodic phrases, bass, and stereo echoes shift with the scene. Filtered wind follows zoom speed.
- C or the gold person icon opens a comparison with a person. The adjustable height defaults to 1.70 m for this session. The ratio compares lengths, never masses or volumes. At the sequoia, a tiny figure stands beside the trunk. The gold diamond on the rail marks human scale.
- Space plays or pauses the tour. M independently freezes the scene's animation. I opens the index. F toggles full screen where available.
- H or a double-click toggles the interface. Escape also restores it.
- Click the title, its one-line caption, or the information button to read more. Open All scales to search by name or choose a category. Press Enter to visit the first match.
- In **Expanding space** and **Observable universe**, drag the scale factor or press Replay. The age in Gyr gives billions of years since the Big Bang in this model.
- In **Waves**, adjust the frequency and read the corresponding wavelength. For sound, **Listen** plays a short tone at the actual pitch even if the background score is off. The electric and magnetic ribbons in the electromagnetic scenes are perpendicular, with the same phase and separately normalized amplitudes.
- The tour follows the selected mode. Selecting an item under **All scales** switches to its mode. Append a scene title to the page address in lowercase with hyphens between words, such as `#graviton`, to open a scene directly.
- The white comparison uses a familiar reference such as the Sun, Earth, the Milky Way, or the width of a human hair. Open it to see both this reference and the comparison with your height. Small diameter differences are drawn as bars or disks where the ratio is resolvable.

## Build the viewer

The source project uses Node.js and npm. From the extracted directory, run the following commands on macOS or Linux.

```sh
npm ci
npm run build
```

The build assembles continuum.wat to continuum.wasm with WABT, then embeds the module, Earth and Jupiter textures, shaders, and controls in dist/Continuum.html. To run the optional browser tests with Google Chrome installed, run `npm test`. Run `node true-scale.test.mjs` to check all 3,081 length ratios at three zoom levels, render every True Scale stop, and test mouse, keyboard and touch controls. The tests use Playwright in headless mode and save a phone-sized capture in dist. The published page is the same standalone file. Run `npm run pages` to rebuild `docs/index.html` for GitHub Pages. Run `node run-all.mjs` to step through every scene with sound enabled using an accelerated test clock.

## Implementation

- **continuum.wat** is hand-written WebAssembly text. It maintains the camera, interpolates scale and scene weights, and generates a noise volume, filament network, spiral arms, hydrogen 1s samples, and DNA backbone coordinates. Its host provides sine, cosine, log, and exp. Each particle record contains five 32-bit floats.
- **wave.glsl** renders the oblate Jupiter model, perpendicular fields, a longitudinal wave and gravitational strain. **physics.js** integrates the cosmic history, selects the active catalogue and supplies wave parameters to the WebAssembly wavelength calculation.
- **main.js** creates a WebGL 2 context, binds the assembly outputs, manages the framebuffers, and combines the scene layers with a multiscale glow pass. Resolution adjusts to frame rate.
- **hole.glsl** integrates the null orbit equation in a Schwarzschild geometry to approximate light bending through a thin accretion disk. The disk brightness, apparent color, and dynamics are artistic choices. This is a nonrotating model inspired by M87*.
- **atlas.glsl**, **scene.glsl**, **extended.glsl**, **common.glsl**, and **points.js** draw the remaining environments using procedural surfaces, volume sampling, ray marching, and point clouds.
- **audio.js** uses Web Audio to synthesize oscillators, a changing score with gently detuned pads, plucked keys, stereo echoes, filtered noise and reverb.
- **life.js** generates the animals, diatom and blastocyst as indexed 3D meshes. The renderer uses a depth buffer, layered transparent surfaces, skin and shell shaders, and local deformations for movement.
- **bridge.js** positions both live scenes and draws the ruler labels. WebAssembly’s `sharedSpan` computes how many pixels represent the smaller length on the same scale.
- **compare.js** links the user-selected height to the assembly ratio function.
- **catalog.js**, **captions.js**, **ui.js** and **shell.html** implement the controls and presentation.

## Reading the scales

The 79 stops on Sizes span roughly 62 orders of magnitude from the observable universe at 8.7 × 10²⁶ meters to the Planck length at about 1.616 × 10⁻³⁵ meters. Each stop has equal space on the rail. The main readout gives the named subject’s reference length. The gold text compares the named subject at its own scale. Sizes and ratios are approximate. The bar count in the comparison panel rounds up to whole orders of magnitude. Visual magnification is compressed so objects at very different scales remain visible during transitions. Separate subjects are linked by the camera journey. Their positions do not represent a continuous physical location or a chain of containment.

In **Expanding space**, the same comoving region has a proper span of 5 × 10²⁶ m today. The display keeps each galaxy marker the same size as the gaps grow. **Observable universe** shows an observer’s growing particle horizon, a causal boundary. The dots are idealized tracers. Neither scene is an observation or an outside view of the entire universe.

The model is spatially flat. For scale factor a from 0.25 to 1, the age follows the integral of a / √(Ωr + Ωm a + ΩΛ a⁴) from zero to a, normalized to 13.8 billion years at a = 1. For the comoving horizon the numerator is 1. The proper horizon diameter multiplies the normalized comoving result by a and today’s approximate 8.7 × 10²⁶ m. The density parameters are 0.000092, 0.315 and 0.684908 respectively. The implementation uses 8,192 midpoint steps.

**Waves** displays λ = v / f. Sound uses 343 m/s near 20 °C and the other examples use 299,792,458 m/s in vacuum. The animations use different distance and time scales across bands. The chosen frequency controls the animation within a band. Strain, air displacement and wave amplitudes are exaggerated. Colors outside the visible band are illustrative.

The eight **Particles** views are artistic representations. The graviton is hypothetical. The spin label gives the quantum number in units of ℏ. The 100 Hz gravitational wave in Waves has a wavelength of roughly 3,000 km, which does not specify the size of a graviton.

Element widths use twice the covalent radius. The hydrogen cloud samples a stationary 1s probability density. The other atom views distribute samples by principal shell population, with schematic radii. Fading dots refresh the samples. No electron trajectories are implied. Water vibrations, thermal drift, swimming and budding illustrate types of motion with rescaled timing and amplitude. The final two Sizes stops show a hypothetical unification scale and the Planck length.

## Credits and reading

- Jupiter uses the [2019 Hubble global map](https://science.nasa.gov/asset/hubble/jupiter-global-map-2019/) by NASA, ESA, A. Simon (Goddard) and M. H. Wong (UC Berkeley). The missing polar caps are approximated. The globe follows the [Jupiter radius ratio](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html).
- [NASA’s electromagnetic spectrum overview](https://science.nasa.gov/ems/01_intro/), [UCLA on sound](https://dbauer.physics.ucla.edu/5b/20-sound-waves/) and [Yale on cosmic horizons](https://www.astro.yale.edu/vdbosch/astro610_lecture5.pdf) cover the wave and expansion models.
- The [gold covalent radius](https://winter.group.shef.ac.uk/webelements/gold/atom_sizes.html) of 136 pm gives a reference diameter of 272 pm. A representative [100 nm SARS-CoV-2 particle](https://pmc.ncbi.nlm.nih.gov/articles/PMC8248807/) spans about 368 such widths. Actual virions vary in size.


- The embedded Earth image is [Blue Marble by Reto Stöckli, NASA Goddard Space Flight Center](https://svs.gsfc.nasa.gov/2915/).
- [NASA on the black hole in Messier 87](https://science.nasa.gov/universe/black-holes/black-hole-image-makes-history-nasa-telescopes-coordinated-observations/) and [NASA's accretion disk visualization](https://svs.gsfc.nasa.gov/13326) provide context for the black hole scene.
- [CERN on quark structure](https://home.cern/cms-looks-deep-inside-quarks) explains the pointlike model and limits on quark size.

- [NASA on the observable universe](https://www.nasa.gov/science-research/astrophysics/how-big-is-space-we-asked-a-nasa-expert-episode-61/) and the [University of Hawaiʻi on Laniakea](https://legacy.ifa.hawaii.edu/info/press-releases/Laniakea/) give context for the largest scenes.
- The [Particle Data Group review of grand unified theories](https://pdg.lbl.gov/2021/reviews/rpp2021-rev-guts.pdf) describes the hypothetical high-energy scale used in the penultimate scene. Its corresponding length is estimated with ℏc/E.
- The [NIST CODATA constants](https://physics.nist.gov/cuu/pdf/JPCRD2022CODATA.pdf) give the Planck length.

## Living subjects

Lengths describe individual examples. Individuals and developmental stages vary.

- [NOAA’s blue whale account](https://www.fisheries.noaa.gov/national/outreach-and-education/fun-facts-about-wonderful-whales) gives an upper length near 31 m. This model is 30 m long. The [African savanna elephant](https://animaldiversity.org/accounts/Loxodonta_africana/) is an adult male 3.2 m tall at the shoulder.
- [Worker honeybee](https://www.biokids.umich.edu/critters/Apis_mellifera/) and [black garden ant](https://atlaszoologic.ro/en/insecte/furnica-neagra) body lengths are 13 mm and 4 mm, excluding appendages.
- [SMHI’s description of Coscinodiscus radiatus](https://www.smhi.se/oceanografi/oce_info_data/plankton_checklist/diatoms/coscinodiscus_radiatus.htm) gives a diameter of 30 to 180 µm. The example is 60 µm.
- [UNSW Embryology on Carnegie stage 3](https://embryology.med.unsw.edu.au/embryology/index.php/Carnegie_stage_3) gives approximately 0.1 to 0.2 mm around days four to five after fertilization. The cutaway uses a 0.15 mm diameter.

## Additional references

- [NASA on cosmic distances](https://science.nasa.gov/solar-system/cosmic-distances/), [Rubin’s galaxy](https://science.nasa.gov/wp-content/uploads/2023/06/hubble-litho-ugc-2885-rubins-galaxy.pdf), [Andromeda](https://science.nasa.gov/missions/hubble/hubble-finds-giant-halo-around-the-andromeda-galaxy/), [Whirlpool](https://science.nasa.gov/missions/hubble/m51-hubble-remix/), [Sombrero](https://science.nasa.gov/asset/hubble/sombrero-galaxy/) and [the Magellanic Clouds](https://svs.gsfc.nasa.gov/11293/).
- Stellar radii are estimates. A star’s apparent surface depends on the wavelength, gas layers and activity. See the published measurements of [UY Scuti, AH Scorpii and KW Sagittarii](https://www.eso.org/~mwittkow/publications/refereed/Arroyoetal2013.pdf), [VY Canis Majoris](https://www.aanda.org/articles/aa/pdf/2012/04/aa19126-12.pdf), [Sirius A](https://www.cambridge.org/core/journals/publications-of-the-astronomical-society-of-australia/article/angular-diameter-and-fundamental-parameters-of-sirius-a/701CF9E435ADDD2356ED00702B18E84A), [Aldebaran](https://css.earth/aldebaran/), [Proxima Centauri](https://exoplanetarchive.ipac.caltech.edu/overview/proxima%20centauri%20b) and [TRAPPIST-1](https://exoplanet.ipac.caltech.edu/overview/TRAPPIST-1).
- [Review of giant virus sizes](https://pmc.ncbi.nlm.nih.gov/articles/PMC4801854/), [Cordero et al. on covalent radii](https://doi.org/10.1039/B801115J), [Fermilab on gravitons](https://www.fnal.gov/pub/science/inquiring/questions/graviton.html) and [CERN on the Higgs boson mass](https://home.cern/atlas-measures-higgs-bosons-decay-width/).
