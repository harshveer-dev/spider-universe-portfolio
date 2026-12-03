# Episode 01 — Designing the 900vh Master Rail

**Date:** 2026-12-02 · **Act Focus:** S0–S3

Instead of fighting competing scroll handlers across eight 3D scenes, SPIDERVERSE routes everything through a single Lenis + GSAP `ScrollTrigger` timeline writing one normalized `scrollProgress` (`0 -> 1`).

- One unified `CatmullRomCurve3` camera spline guides the viewer from threshold loader to dawn rooftop.
- Building avenues use `InstancedMesh` with procedural GLSL window grids to stay locked at 60 FPS without heavy texture memory.
- Scroll velocity directly widens camera FOV and chromatic edge dispersion during S3 Web Swing.
