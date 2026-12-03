/**
 * Interactive 3D Background Engine (#bg-3d-canvas)
 * Renders a depth-projected 3D geometric lattice, floating wireframe octahedra,
 * and cursor-reactive constellation connections with smooth camera parallax.
 */
(function () {
  "use strict";

  function init3DBackground() {
    const canvas = document.getElementById("bg-3d-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isRunning = true;

    // Cursor target & smoothed state (normalized -1..1 + pixel coords)
    const pointer = {
      nx: 0,
      ny: 0,
      tx: 0,
      ty: 0,
      px: -9999,
      py: -9999,
      active: false,
    };

    // 3D Scene Entities
    const nodes = [];
    const shapes = [];
    const gridPoints = [];

    // Unit octahedron vertices & edges for crisp 3D wireframe solids
    const OCTA_VERTS = [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, 0, -1],
      [0, -1, 0],
    ];
    const OCTA_EDGES = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1],
    ];

    // Unit cube vertices & edges for layered 3D wireframe prisms
    const CUBE_VERTS = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1],
    ];
    const CUBE_EDGES = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    function seedScene() {
      nodes.length = 0;
      shapes.length = 0;
      gridPoints.length = 0;

      const isCompact = width < 768;
      const nodeCount = isCompact ? 34 : 62;
      const shapeCount = isCompact ? 4 : 7;

      // 3D depth particles / constellation nodes
      for (let i = 0; i < nodeCount; i++) {
        nodes.push({
          x: (Math.random() - 0.5) * 1800,
          y: (Math.random() - 0.5) * 1100,
          z: Math.random() * 900 + 120,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.22,
          vz: (Math.random() - 0.5) * 0.35,
          size: Math.random() * 1.8 + 1.1,
          hue: i % 4 === 0 ? "emerald" : "indigo",
        });
      }

      // Floating 3D wireframe polyhedra
      for (let j = 0; j < shapeCount; j++) {
        const useCube = j % 2 === 1;
        shapes.push({
          x: (Math.random() - 0.5) * (isCompact ? 640 : 1400),
          y: (Math.random() - 0.5) * 820,
          z: 220 + j * 110,
          scale: (isCompact ? 34 : 46) + (j % 3) * 18,
          rx: Math.random() * Math.PI * 2,
          ry: Math.random() * Math.PI * 2,
          rz: Math.random() * Math.PI * 2,
          drx: (Math.random() - 0.5) * 0.0045,
          dry: (Math.random() - 0.5) * 0.0055,
          drz: (Math.random() - 0.5) * 0.003,
          verts: useCube ? CUBE_VERTS : OCTA_VERTS,
          edges: useCube ? CUBE_EDGES : OCTA_EDGES,
          hue: j % 3 === 0 ? "emerald" : "indigo",
        });
      }

      // 3D perspective floor wave lattice (bottom half depth plane)
      const cols = isCompact ? 10 : 16;
      const rows = isCompact ? 6 : 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          gridPoints.push({
            gx: (c - (cols - 1) / 2) * (isCompact ? 110 : 135),
            gz: 220 + r * 125,
            col: c,
            row: r,
            cols: cols,
            rows: rows,
          });
        }
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedScene();
    }

    function isLightMode() {
      const root = document.documentElement;
      return root.classList.contains("light") || root.getAttribute("data-theme") === "light";
    }

    function rotatePoint(p, rx, ry, rz) {
      let x = p[0], y = p[1], z = p[2];

      // Rotate X
      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      y = y1;
      z = z1;

      // Rotate Y
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const x2 = x * cosY + z * sinY;
      const z2 = -x * sinY + z * cosY;
      x = x2;
      z = z2;

      // Rotate Z
      const cosZ = Math.cos(rz), sinZ = Math.sin(rz);
      const x3 = x * cosZ - y * sinZ;
      const y3 = x * sinZ + y * cosZ;
      return [x3, y3, z];
    }

    function project(x, y, z, camYaw, camPitch) {
      // Apply subtle 3D camera yaw/pitch driven by cursor
      const cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
      const rx = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;

      const cosX = Math.cos(camPitch), sinX = Math.sin(camPitch);
      const ry = y * cosX - rz1 * sinX;
      const rz = y * sinX + rz1 * cosX;

      const focal = 680;
      const depth = focal + rz;
      if (depth <= 40) return null;

      const scale = focal / depth;
      return {
        sx: width * 0.5 + rx * scale,
        sy: height * 0.5 + ry * scale,
        scale: scale,
        z: rz,
      };
    }

    let time = 0;

    function drawFrame() {
      time += 0.016;

      // Smoothly interpolate cursor camera parallax
      pointer.nx += (pointer.tx - pointer.nx) * 0.065;
      pointer.ny += (pointer.ty - pointer.ny) * 0.065;

      const camYaw = pointer.nx * 0.16;
      const camPitch = -pointer.ny * 0.12;

      const light = isLightMode();
      ctx.clearRect(0, 0, width, height);

      // 1. Dynamic cursor-tracking ambient radial aura
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.px,
          pointer.py,
          0,
          pointer.px,
          pointer.py,
          Math.min(width * 0.45, 380)
        );
        if (light) {
          aura.addColorStop(0, "rgba(79, 70, 229, 0.12)");
          aura.addColorStop(0.5, "rgba(16, 185, 129, 0.05)");
          aura.addColorStop(1, "rgba(79, 70, 229, 0)");
        } else {
          aura.addColorStop(0, "rgba(99, 102, 241, 0.22)");
          aura.addColorStop(0.45, "rgba(16, 185, 129, 0.08)");
          aura.addColorStop(1, "rgba(99, 102, 241, 0)");
        }
        ctx.fillStyle = aura;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. 3D Undulating Perspective Wave Floor Lattice
      const projectedGrid = [];
      for (let i = 0; i < gridPoints.length; i++) {
        const gp = gridPoints[i];
        const wave =
          Math.sin(gp.gx * 0.0045 + time * 1.1) * 26 +
          Math.cos(gp.gz * 0.0055 - time * 0.9) * 20;
        let gy = 260 + wave;

        // Cursor magnetic ripple in 3D space
        const pInit = project(gp.gx, gy, gp.gz, camYaw, camPitch);
        if (pInit && pointer.active) {
          const dx = pInit.sx - pointer.px;
          const dy = pInit.sy - pointer.py;
          const dist = Math.hypot(dx, dy);
          if (dist < 220) {
            gy -= (1 - dist / 220) * 58;
          }
        }
        projectedGrid.push(project(gp.gx, gy, gp.gz, camYaw, camPitch));
      }

      if (gridPoints.length > 0) {
        const cols = gridPoints[0].cols;
        const rows = gridPoints[0].rows;
        ctx.lineWidth = 1;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const p1 = projectedGrid[idx];
            if (!p1) continue;

            const depthAlpha = Math.max(0.05, Math.min(0.32, (1 - p1.z / 1200) * (light ? 0.24 : 0.34)));
            ctx.strokeStyle = light
              ? "rgba(79, 70, 229, " + depthAlpha.toFixed(3) + ")"
              : "rgba(129, 140, 248, " + depthAlpha.toFixed(3) + ")";

            if (c + 1 < cols && projectedGrid[idx + 1]) {
              const p2 = projectedGrid[idx + 1];
              ctx.beginPath();
              ctx.moveTo(p1.sx, p1.sy);
              ctx.lineTo(p2.sx, p2.sy);
              ctx.stroke();
            }
            if (r + 1 < rows && projectedGrid[idx + cols]) {
              const p3 = projectedGrid[idx + cols];
              ctx.beginPath();
              ctx.moveTo(p1.sx, p1.sy);
              ctx.lineTo(p3.sx, p3.sy);
              ctx.stroke();
            }
          }
        }
      }

      // 3. Floating 3D Wireframe Polyhedra (reacting to cursor proximity)
      for (let s = 0; s < shapes.length; s++) {
        const sh = shapes[s];
        if (!prefersReduced) {
          sh.rx += sh.drx + pointer.ny * 0.0018;
          sh.ry += sh.dry + pointer.nx * 0.0022;
          sh.rz += sh.drz;
        }

        const projVerts = [];
        for (let v = 0; v < sh.verts.length; v++) {
          const rv = rotatePoint(sh.verts[v], sh.rx, sh.ry, sh.rz);
          const wx = sh.x + rv[0] * sh.scale + pointer.nx * -28;
          const wy = sh.y + rv[1] * sh.scale + pointer.ny * -20;
          const wz = sh.z + rv[2] * sh.scale;
          projVerts.push(project(wx, wy, wz, camYaw, camPitch));
        }

        const centerProj = project(
          sh.x + pointer.nx * -28,
          sh.y + pointer.ny * -20,
          sh.z,
          camYaw,
          camPitch
        );

        let boost = 0;
        if (centerProj && pointer.active) {
          const dist = Math.hypot(centerProj.sx - pointer.px, centerProj.sy - pointer.py);
          boost = Math.max(0, 1 - dist / 280);
        }

        const baseAlpha = light ? 0.16 + boost * 0.28 : 0.2 + boost * 0.34;
        ctx.lineWidth = 1 + boost * 0.8;
        ctx.strokeStyle =
          sh.hue === "emerald"
            ? light
              ? "rgba(5, 150, 105, " + baseAlpha.toFixed(3) + ")"
              : "rgba(52, 211, 153, " + baseAlpha.toFixed(3) + ")"
            : light
              ? "rgba(79, 70, 229, " + baseAlpha.toFixed(3) + ")"
              : "rgba(129, 140, 248, " + baseAlpha.toFixed(3) + ")";

        for (let e = 0; e < sh.edges.length; e++) {
          const a = projVerts[sh.edges[e][0]];
          const b = projVerts[sh.edges[e][1]];
          if (!a || !b) continue;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
      }

      // 4. Depth Constellation Nodes + Cursor Magnetic Connections
      const projectedNodes = [];
      for (let n = 0; n < nodes.length; n++) {
        const nd = nodes[n];
        if (!prefersReduced) {
          nd.x += nd.vx;
          nd.y += nd.vy;
          nd.z += nd.vz;

          if (nd.x > 950) nd.x = -950;
          if (nd.x < -950) nd.x = 950;
          if (nd.y > 600) nd.y = -600;
          if (nd.y < -600) nd.y = 600;
          if (nd.z > 1050) nd.z = 120;
          if (nd.z < 120) nd.z = 1050;
        }

        const p = project(nd.x, nd.y, nd.z, camYaw, camPitch);
        if (!p) continue;
        projectedNodes.push({ node: nd, p: p });

        let cursorProximity = 0;
        if (pointer.active) {
          const dist = Math.hypot(p.sx - pointer.px, p.sy - pointer.py);
          if (dist < 190) {
            cursorProximity = 1 - dist / 190;
            const linkAlpha = cursorProximity * (light ? 0.35 : 0.48);
            ctx.lineWidth = 1;
            ctx.strokeStyle = light
              ? "rgba(79, 70, 229, " + linkAlpha.toFixed(3) + ")"
              : "rgba(129, 140, 248, " + linkAlpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(p.sx, p.sy);
            ctx.lineTo(pointer.px, pointer.py);
            ctx.stroke();
          }
        }

        const dotRadius = Math.max(0.8, nd.size * p.scale * (1 + cursorProximity * 0.7));
        const dotAlpha = Math.min(0.85, (1 - p.z / 1200) * (light ? 0.45 : 0.65) + cursorProximity * 0.35);
        ctx.fillStyle =
          nd.hue === "emerald"
            ? light
              ? "rgba(5, 150, 105, " + dotAlpha.toFixed(3) + ")"
              : "rgba(52, 211, 153, " + dotAlpha.toFixed(3) + ")"
            : light
              ? "rgba(79, 70, 229, " + dotAlpha.toFixed(3) + ")"
              : "rgba(165, 180, 252, " + dotAlpha.toFixed(3) + ")";

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Connect nearby 3D nodes into delicate spatial triangles/links
      ctx.lineWidth = 0.75;
      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const a = projectedNodes[i].p;
          const b = projectedNodes[j].p;
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 118) {
            const alpha = (1 - dist / 118) * (light ? 0.14 : 0.22);
            ctx.strokeStyle = light
              ? "rgba(79, 70, 229, " + alpha.toFixed(3) + ")"
              : "rgba(129, 140, 248, " + alpha.toFixed(3) + ")";
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      if (!prefersReduced && isRunning) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    function onMouseMove(event) {
      pointer.px = event.clientX;
      pointer.py = event.clientY;
      pointer.tx = (event.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.ty = (event.clientY / Math.max(height, 1) - 0.5) * 2;
      pointer.active = true;
    }

    function onMouseLeave() {
      pointer.active = false;
      pointer.tx = 0;
      pointer.ty = 0;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        isRunning = false;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        isRunning = true;
        if (!prefersReduced) {
          rafId = requestAnimationFrame(drawFrame);
        } else {
          drawFrame();
        }
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    resize();
    drawFrame();
  }

  document.addEventListener("DOMContentLoaded", init3DBackground);
})();
