# Feline Havoc

A one-minute Christmas tree defense game for Day 9 of Advent of AI Slop. Watch a tabby stalk twelve ornaments in a 3D living room. A swatted ornament is gone for the round.

[Play on GitHub Pages](https://jakozaur.github.io/advent-of-slop-09-feline-havoc/)

- Tap **Shoo!** or press **S** during the crouch to interrupt a pounce.
- Toss one of four treats with the button or **Space** for five seconds of peace.
- Enable the microphone and speak to slow the cat. Volume is measured locally using the Web Audio API.
- Automatic camera cuts start enabled. Uncheck **Auto cuts** to hold the current view, or check it to resume. **Camera** or **C** switches to the next shot in either mode.

## Development

Run `pnpm install` and `pnpm dev` for local development. Run `pnpm build` to typecheck and create the static site in `dist/`. The GitHub Actions workflow publishes pushes to `main`.

## Sources

The [Advent of AI Slop template](https://github.com/QuesmaOrg/advent-of-slop-template) provides the badge, build setup, and Pages workflow. [Three.js](https://threejs.org/) renders the scene. The meshes, decorations, animation, and controls are generated in code. The share image is captured from the game.

## How it was made

Built with the Codex agent running GPT-6.2 Astra in T3 Code, from Jacek's one-cat ornament-defense brief. At the pre-publication checkpoint, Codex reported 1,354,931 cumulative tokens (1,334,021 input, including 1,295,744 cached, and 20,910 output).
