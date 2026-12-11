# Three.js project workflow

## Before coding
- Inspect package.json, source tree, framework, and installed Three.js version.
- Identify the target: desktop, mobile, or both; asset sources; interaction requirements; and performance budget.
- Confirm whether the app already has a canvas or renderer.

## Scene checklist
- Scene, camera, renderer, and correctly sized host element.
- At least one visible mesh and suitable material/light.
- Render loop and resize handler.
- Camera position and clipping planes appropriate to the scene scale.
- Correct color management, tone mapping, and shadow settings where needed.

## Asset checklist
- Use GLTF/GLB for most model assets where practical.
- Check asset URL, filename case, CORS, and network response.
- Show a loading state and a useful error state.
- Dispose of replaced assets and shared resources carefully.

## Interaction checklist
- Use Raycaster for picking and hover/click interactions.
- Support touch input and keyboard-accessible HTML controls.
- Do not rely only on hover.
- Respect reduced-motion preferences for nonessential animation.

## React / framework checklist
- Initialize browser-only code on the client.
- Use refs for renderer, scene, camera, and mutable objects.
- Clean up animation loops, event listeners, controls, and GPU resources.
- Avoid React state updates on every frame.

## Verification checklist
- Run the project's build or dev command.
- Inspect browser console and network panel.
- Test resize and at least one narrow/mobile viewport.
- Verify no duplicate canvas after reload or navigation.
- Report exactly what was tested and any remaining limitation.
