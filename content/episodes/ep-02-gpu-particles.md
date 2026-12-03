# Episode 02 — GPU Particle Dissolve & Return Springs

**Date:** 2026-12-02 · **Act Focus:** S4 Lab

To scatter up to 120,000 points into drifting ash on hover and pull them smoothly back into sculpted geometry, position and velocity live inside ping-pong float textures updated via `GPUComputationRenderer`.

- `MeshSurfaceSampler` distributes samples proportionally across triangles of both procedural shapes and real `.glb` meshes.
- A damped Hooke's spring restores displaced particles to their exact `home` coordinates without snapping.
- Mobile viewports automatically step down to 20,000 particles and support tap-and-hold interaction.
