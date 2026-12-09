# Feline Havoc

A one-minute Christmas tree defense game for Day 9 of Advent of AI Slop. Watch a tabby stalk twelve ornaments in a 3D living room. Save at least seven to win. The closing scorecard counts the surviving ornaments and offers a replay.

[Play on GitHub Pages](https://jakozaur.github.io/advent-of-slop-09-feline-havoc/)

- Tap **Shoo!** or press **S** during the crouch to interrupt a pounce.
- Tap **Catch!** or press **F** to rehang a falling ornament. Every third swat can dislodge a second one. Missed ornaments shatter into bouncing pieces that stay on the floor until replay.
- Toss one of four treats with the button or **Space** for five seconds of peace.
- Enable the microphone and speak to slow the cat. Volume is measured locally using the Web Audio API.
- Automatic camera cuts start enabled. Uncheck **Auto cuts** to hold the current view, or check it to resume. **Camera** or **C** switches to the next shot in either mode.

## Development

Run `pnpm install` and `pnpm dev` for local development. Run `pnpm build` to typecheck and create the static site in `dist/`. The GitHub Actions workflow publishes pushes to `main`.

## Sources

The [Advent of AI Slop template](https://github.com/QuesmaOrg/advent-of-slop-template) provides the badge, build setup, and Pages workflow. [Three.js](https://threejs.org/) renders the scene. The meshes, decorations, animation, and controls are generated in code. The share image is captured from the game.

## How it was made

Built with the Codex agent running GPT-6.2 Astra in T3 Code, from Jacek's one-cat ornament-defense brief. At the latest pre-publication checkpoint, Codex reported 5,857,037 cumulative tokens (5,819,735 input, including 5,732,992 cached, and 37,302 output).
