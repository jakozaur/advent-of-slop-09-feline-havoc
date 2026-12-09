# Feline Havoc

A one-minute Christmas tree defense game for Day 9 of Advent of AI Slop. Watch a tabby stalk twelve ornaments in a 3D living room. Save at least seven to win. The closing scorecard counts the surviving ornaments and offers a replay.

[Play on GitHub Pages](https://jakozaur.github.io/advent-of-slop-09-feline-havoc/)

- Click or tap the cat while he stalks or crouches, then tap him in his new spot after he dodges. Two hits chase him away for a few seconds.
- Tap **Catch!** to rehang a falling ornament. Every third swat can dislodge a second one. Missed ornaments shatter into bouncing pieces that stay on the floor until replay.
- Toss one of three treats with **Toss treat** for five seconds of peace.
- Choose **Slow with voice** to enable the microphone. The live meter shows your volume, and the control shows when the cat is moving at 35% speed. Volume is measured locally using the Web Audio API.
- The game cuts automatically between three views of the room.

## Development

Run `pnpm install` and `pnpm dev` for local development. Run `pnpm build` to typecheck and create the static site in `dist/`. The GitHub Actions workflow publishes pushes to `main`.

## Sources

The [Advent of AI Slop template](https://github.com/QuesmaOrg/advent-of-slop-template) provides the badge, build setup, and Pages workflow. [Three.js](https://threejs.org/) renders the scene. The meshes, decorations, animation, and controls are generated in code. The share image is captured from the game.

## How it was made

Built with the Codex agent running GPT-6.2 Astra in T3 Code, from Jacek's one-cat ornament-defense brief. At the latest pre-publication checkpoint, Codex reported 5,857,037 cumulative tokens (5,819,735 input, including 5,732,992 cached, and 37,302 output).
