# Kobit Gurung — scroll-driven 3D portfolio

## Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
The robot loads from `public/models/kobit.glb`. If it is missing or fails to load, a built-in
procedural robot is used, so the page always works.

## Cloudflare Workers deployment
The Cloudflare Worker is named `portfolio`. Keep the `name` in `package.json` aligned with
that Worker name: OpenNext's automatic configuration derives its Worker name and
`WORKER_SELF_REFERENCE` service from the package name. A mismatch causes deployment
error 10143 because the self-reference points to a different, nonexistent Worker.
If adding a Wrangler configuration later, set both `name` and the
`WORKER_SELF_REFERENCE` service's `service` value to `portfolio`.

## Edit content
Everything lives in `src/content.ts`: name, role, email, about text and stats, tech stack, projects
(videos in `public/media/`), timeline entries and socials. Replace `hello@example.com` and the `YYYY` entries.

## Tune the robot
- Poses (desktop and a second mobile set): `src/scene/robotState.ts` (x, y, scale, yaw in degrees).
- Transitions, ranges and easing: `src/scroll/Choreography.tsx`.
- Look (materials, lights, crimson rim, DPR): `src/scene/RobotCanvas.tsx`.
- Extra clips later: `robotApi.addClips(clips)` then `robotApi.playClip('Idle')` (crossfaded).

## Notes
- Draco: `npx gltf-transform` can convert FBX -> GLB + Draco if the model gets heavy (then swap FBXLoader for GLTFLoader).
- Reduced motion: Lenis off, static robot poses per section, timeline cards stay visible.
