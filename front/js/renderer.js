/* ============================================================
   TERRA PERDIDA — renderizador do mundo
   ============================================================ */
(function () {
  "use strict";
  const TP = (window.TP = window.TP || {});
  const art = TP.art;
  const W = 640, H = 360, GROUND_Y = 320;

  const R = {
    canvas: null, ctx: null,
    init: function (canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;
      return this.ctx;
    },
    draw: function (state) { draw(state); }
  };
  TP.renderer = R;

  function draw(state) {
    const ctx = R.ctx;
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    const mode = state.mode;
    if (mode === "title" || mode === "characters" || mode === "difficulty" || mode === "how") {
      TP.scenery.drawTitleScene(ctx, state.time);
    } else if (mode === "camp") {
      TP.scenery.drawCampScene(ctx, state.time);
    } else if (mode === "ending" || mode === "endingText") {
      TP.scenery.drawThroneScene(ctx, state.time, state.endingTone || "dark");
    } else if (mode === "freeRealms") {
      TP.scenery.drawFreeRealms(ctx, state.time, state.freeRealms);
    } else if (state.level) {
      drawWorld(state);
    } else {
      TP.scenery.drawTitleScene(ctx, state.time);
    }

    // vinheta de tela + flash de dano
    if (state.level && mode !== "title") {
      if (state.hitFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.35, state.hitFlash / 45);
        ctx.fillStyle = "#d74a3c";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
    }
  }

  function drawWorld(state) {
    const ctx = R.ctx;
    const level = state.level;
    const t = state.time;
    const cam = state.camera.x;
    const cinematic = state.mode === "mapCutscene";
    const shake = cinematic ? 0 : (state.camera.shake || 0);
    const sx = shake ? (Math.random() * 2 - 1) * shake : 0;
    const sy = shake ? (Math.random() * 2 - 1) * shake : 0;

    TP.scenery.drawBackground(ctx, level, cam, t);
    if (level.isDimension) drawDimensionBackdrop(ctx, level, state, t);

    ctx.save();
    ctx.translate(-Math.round(cam) + Math.round(sx), Math.round(sy));

    drawGround(ctx, level, t);
    drawArenaGate(ctx, level, state, t);
    drawSpikes(ctx, level, t);
    if (level.bossPortal) TP.sprites.drawBossPortal(ctx, level.bossPortal, t);
    if (level.isDimension) drawDimensionProps(ctx, level, state, t);

    if (!cinematic) {
      if (!level.isDimension) {
        drawCheckpoints(ctx, level, t);
        drawPickups(ctx, level, t);
      }

      // NPC da tarefa
      if (level.questNpc) {
        const qs = state.run && state.run.quests ? state.run.quests[level.questNpc.questId] : null;
        TP.sprites.drawNpc(ctx, level.questNpc, t, qs);
      }

      // Mercador de encantamentos
      if (level.merchantNpc) {
        TP.sprites.drawNpc(ctx, level.merchantNpc, t, null);
      }

      // inimigos
      for (let i = 0; i < level.enemies.length; i++) {
        const e = level.enemies[i];
        if (!e.dead) TP.sprites.drawEnemy(ctx, e, level.def.theme);
      }

      // clones do Vulto (atrás do chefe verdadeiro): espectrais e translúcidos
      if (level.isDimension && level.dimensionState && level.dimensionState.clones &&
          level.boss && !level.boss.dead) {
        const clones = level.dimensionState.clones;
        for (let i = 0; i < clones.length; i++) {
          const ghostAlpha = 0.34 + Math.sin(t * 0.06 + i * 1.7) * 0.06;
          TP.sprites.drawBoss(ctx, clones[i].boss, t, ghostAlpha);
        }
      }

      // chefe
      if (level.boss && !level.boss.dead) TP.sprites.drawBoss(ctx, level.boss, t);

      // projéteis atrás do jogador quando são "shock"
      for (let i = 0; i < state.projectiles.length; i++) {
        const p = state.projectiles[i];
        if (p.kind === "shock") TP.sprites.drawProjectile(ctx, p, t);
      }

      // jogador
      if (state.player && !state.player.dead) TP.sprites.drawPlayer(ctx, state.player, t);

      // projéteis na frente
      for (let i = 0; i < state.projectiles.length; i++) {
        const p = state.projectiles[i];
        if (p.kind !== "shock") TP.sprites.drawProjectile(ctx, p, t);
      }

      drawParticles(ctx, state);
      drawFloaters(ctx, state);
    }

    // detalhes de primeiro plano
    drawForeground(ctx, level, cam, t);
    if (level.isDimension) drawDimensionOverlay(ctx, level, state, t);

    ctx.restore();

    if (level.isDimension) drawDimensionWeather(ctx, level, state, t);
    else drawWeather(ctx, level, t, cam);
    drawScreenLighting(ctx, state);

    if (!cinematic && state.bossIntro && state.bossIntro > 0) {
      drawBossIntro(ctx, level, state);
    }
  }

  /* ---------------- chão e plataformas ---------------- */
  function drawGround(ctx, level, time) {
    const pal = art.THEMES[level.def.theme] || art.THEMES.ruins;
    const theme = level.def.theme;

    for (let i = 0; i < level.grounds.length; i++) {
      const g = level.grounds[i];
      art.rect(ctx, g.x, g.y, g.w, Math.max(g.h, H - g.y), pal.groundDark);
      art.rect(ctx, g.x, g.y, g.w, 6, pal.top);
      art.rect(ctx, g.x, g.y + 6, g.w, 4, pal.ground);
      art.rect(ctx, g.x, g.y + 10, g.w, 3, "rgba(0,0,0,.18)");
      // tijolos / tábuas
      const tile = theme === "mine" ? 38 : 32;
      for (let x = g.x + 14; x < g.x + g.w; x += tile) {
        art.rect(ctx, x, g.y + 13, 1, Math.min(g.h, 30), "rgba(0,0,0,.18)");
        art.rect(ctx, x + 2, g.y + 16, 13, 1, "rgba(255,255,255,.05)");
      }
      for (let x = g.x; x < g.x + g.w; x += 96) {
        const n = (Math.floor(x / 96) * 37) % 17;
        art.rect(ctx, x + 20 + n, g.y + 20 + (n % 9), 8, 2, "rgba(0,0,0,.2)");
        art.rect(ctx, x + 53, g.y + 31 + (n % 7), 3, 7, "rgba(0,0,0,.16)");
      }
      // topo decorado
      for (let x = g.x + 6; x < g.x + g.w - 4; x += 23) {
        const n = (Math.floor(x) * 13) % 11;
        if (theme === "ruins") {
          art.rect(ctx, x, g.y - 3, 10, 3, pal.moss);
          if (n % 3 === 0) art.rect(ctx, x + 2, g.y - 7, 2, 5, "#52633f");
        } else if (theme === "forest") {
          art.rect(ctx, x, g.y - 4, 7, 4, pal.moss);
          if (n % 2 === 0) art.rect(ctx, x + 8, g.y - 7, 2, 5, "#6f9453");
        } else if (theme === "mountain") {
          art.rect(ctx, x, g.y - 2, 15, 2, "#e3e8ec");
        } else if (theme === "mine") {
          art.rect(ctx, x, g.y - 2, 9, 2, "#86583a");
          if (n % 4 === 0) art.rect(ctx, x + 3, g.y + 17, 4, 2, "#c78b4a");
        } else if (theme === "forge") {
          art.rect(ctx, x, g.y - 2, 11, 2, "#8a5a3a");
          if (n % 3 === 0) art.rect(ctx, x + 4, g.y - 5, 2, 3, "#ff9b4e");
        } else if (theme === "temple") {
          art.rect(ctx, x, g.y - 2, 13, 2, "#9b9172");
          if (n % 4 === 0) art.rect(ctx, x + 5, g.y + 18, 4, 2, "#d8bd72");
        } else if (theme === "desert") {
          art.rect(ctx, x, g.y - 2, 14, 2, "#e0b878");
          if (n % 4 === 0) art.rect(ctx, x + 5, g.y + 16, 3, 3, "#7fd8cf");
        } else if (theme === "void") {
          art.rect(ctx, x, g.y - 2, 12, 2, "#55368a");
          if (n % 3 === 0) art.rect(ctx, x + 4, g.y - 5, 2, 3, "#b48cff");
        } else if (theme === "celestial") {
          art.rect(ctx, x, g.y - 2, 13, 2, "#c9c3ac");
          if (n % 4 === 0) art.rect(ctx, x + 5, g.y - 5, 2, 3, "#fff0b0");
        } else {
          art.rect(ctx, x, g.y - 2, 12, 2, "#6a4f43");
          if (n % 4 === 0) art.rect(ctx, x + 5, g.y - 5, 3, 3, "#8e4b3a");
        }
      }
    }

    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      drawPlatform(ctx, p, pal, theme, time);
    }
  }

  function drawPlatform(ctx, p, pal, theme, time) {
    art.shadow(ctx, p.x + p.w / 2, p.y + 13, p.w * 0.4, 0.2);
    if (theme === "forest") {
      art.rect(ctx, p.x, p.y + 3, p.w, 12, "#3b2d20");
      art.rect(ctx, p.x, p.y, p.w, 6, "#5a4630");
      art.rect(ctx, p.x + 2, p.y - 3, p.w - 4, 4, pal.moss);
      ctx.save();
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "#3d5c38";
        ctx.fillRect(p.x + 10 + i * (p.w / 4), p.y + 12, 3, 10 + (i % 3) * 6);
      }
      ctx.restore();
    } else if (theme === "mountain") {
      art.rect(ctx, p.x, p.y, p.w, 10, "#4b5360");
      art.rect(ctx, p.x, p.y, p.w, 3, "#d9e1e8");
      art.rect(ctx, p.x + 8, p.y + 10, p.w - 16, 4, "#303845");
      ctx.strokeStyle = "#7c8793";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x + 14, p.y + 10); ctx.lineTo(p.x + 22, p.y + 25);
      ctx.moveTo(p.x + p.w - 14, p.y + 10); ctx.lineTo(p.x + p.w - 22, p.y + 25);
      ctx.stroke();
    } else if (theme === "mine") {
      art.rect(ctx, p.x, p.y, p.w, 11, "#5b4737");
      art.rect(ctx, p.x, p.y, p.w, 3, "#9a784e");
      art.rect(ctx, p.x + 4, p.y + 11, 7, 5, "#3c2b21");
      art.rect(ctx, p.x + p.w - 11, p.y + 11, 7, 5, "#3c2b21");
      art.rect(ctx, p.x + 12, p.y + 5, p.w - 24, 2, "#3b2a20");
    } else if (theme === "frontier") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#352923");
      art.rect(ctx, p.x, p.y, p.w, 3, "#755442");
      art.rect(ctx, p.x + 6, p.y + 12, 4, 8, "#201816");
      art.rect(ctx, p.x + p.w - 10, p.y + 12, 4, 8, "#201816");
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#a54b38";
      ctx.fillRect(p.x + 20, p.y + 2, p.w * 0.4, 1);
      ctx.restore();
    } else if (theme === "forge") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#4a3830");
      art.rect(ctx, p.x, p.y, p.w, 3, "#a66b45");
      art.rect(ctx, p.x + 4, p.y + 12, 6, 7, "#2b201b");
      art.rect(ctx, p.x + p.w - 10, p.y + 12, 6, 7, "#2b201b");
      art.rect(ctx, p.x + 12, p.y + 5, p.w - 24, 2, "#2b201b");
      ctx.fillStyle = "rgba(255,155,78,.35)";
      ctx.fillRect(p.x + 8, p.y - 2, 18, 2);
    } else if (theme === "temple") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#5a5647");
      art.rect(ctx, p.x, p.y, p.w, 3, "#a89b75");
      art.rect(ctx, p.x + 4, p.y + 12, 7, 8, "#353229");
      art.rect(ctx, p.x + p.w - 11, p.y + 12, 7, 8, "#353229");
      art.rect(ctx, p.x + 14, p.y + 5, p.w - 28, 1, "#d8bd72");
    } else if (theme === "desert") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#7a5a3a");
      art.rect(ctx, p.x, p.y, p.w, 3, "#e0b878");
      art.rect(ctx, p.x + 5, p.y + 12, 5, 7, "#4a3524");
      art.rect(ctx, p.x + p.w - 10, p.y + 12, 5, 7, "#4a3524");
      ctx.fillStyle = "rgba(127,216,207,.35)";
      ctx.fillRect(p.x + 20, p.y + 2, p.w * 0.28, 1);
    } else if (theme === "void") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#241a3d");
      art.rect(ctx, p.x, p.y, p.w, 3, "#55368a");
      art.rect(ctx, p.x + 5, p.y + 12, 5, 8, "#120f21");
      art.rect(ctx, p.x + p.w - 10, p.y + 12, 5, 8, "#120f21");
      art.glow(ctx, p.x + p.w / 2, p.y + 3, p.w * 0.3, "#b48cff", 0.1);
    } else if (theme === "celestial") {
      art.rect(ctx, p.x, p.y, p.w, 12, "#6f6f74");
      art.rect(ctx, p.x, p.y, p.w, 3, "#d8d2ba");
      art.rect(ctx, p.x + 4, p.y + 12, 7, 8, "#4b4b50");
      art.rect(ctx, p.x + p.w - 11, p.y + 12, 7, 8, "#4b4b50");
      ctx.fillStyle = "rgba(255,240,176,.45)";
      ctx.fillRect(p.x + 16, p.y + 2, p.w * 0.35, 1);
    } else {
      art.rect(ctx, p.x, p.y, p.w, 12, "#5f604e");
      art.rect(ctx, p.x, p.y, p.w, 3, "#8f8c6b");
      art.rect(ctx, p.x + 3, p.y + 12, 9, 6, "#464737");
      art.rect(ctx, p.x + p.w - 12, p.y + 12, 9, 6, "#464737");
      ctx.fillStyle = "#6a7e4d";
      ctx.fillRect(p.x + 8, p.y - 2, 22, 2);
      ctx.fillRect(p.x + p.w - 30, p.y - 2, 14, 2);
      ctx.strokeStyle = "rgba(44,45,34,.55)";
      ctx.strokeRect(p.x + 18, p.y + 17, 6, 8);
    }
    if (time) {
      // pequeno brilho nas pontas para leitura de colisão
      art.rect(ctx, p.x, p.y, 2, 3, "rgba(255,255,255,.16)");
      art.rect(ctx, p.x + p.w - 2, p.y, 2, 3, "rgba(255,255,255,.16)");
    }
  }

  /* ---------------- espinhos / armadilhas ---------------- */
  function drawSpikes(ctx, level, time) {
    const theme = level.def.theme;
    for (let i = 0; i < level.spikes.length; i++) {
      const s = level.spikes[i];
      const count = Math.max(2, Math.floor(s.w / 13));
      const step = s.w / count;
      for (let j = 0; j < count; j++) {
        const x = s.x + j * step;
        ctx.fillStyle = theme === "mine" ? "#8a6250" : theme === "mountain" ? "#c4d1db" : theme === "forge" ? "#b26b43" : theme === "temple" ? "#b0a47f" : theme === "desert" ? "#d8b06a" : theme === "void" ? "#7a58b0" : theme === "celestial" ? "#e8dfc0" : "#7a745e";
        ctx.beginPath();
        ctx.moveTo(x, s.y + 10);
        ctx.lineTo(x + step / 2, s.y - 8);
        ctx.lineTo(x + step, s.y + 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.18)";
        ctx.fillRect(x + step / 2 - 1, s.y - 2, 1, 7);
      }
      ctx.fillStyle = "rgba(22,20,17,.6)";
      ctx.fillRect(s.x, s.y + 8, s.w, 3);
      if (theme === "frontier") {
        ctx.save();
        ctx.globalAlpha = 0.25;
        art.glow(ctx, s.x + s.w / 2, s.y, s.w, "#ff5d3a", 0.1);
        ctx.restore();
      }
    }
  }

  /* ---------------- portão da arena ---------------- */
  function drawArenaGate(ctx, level, state, time) {
    if (level.isDimension) return;
    const x = level.gateX != null ? level.gateX : level.arenaStart + 20;
    if (!x) return;
    // pilares de pedra
    art.rect(ctx, x - 14, 210, 12, 110, "#34342e");
    art.rect(ctx, x - 18, 200, 20, 10, "#48483d");
    art.rect(ctx, x + 4, 210, 12, 110, "#34342e");
    art.rect(ctx, x, 200, 20, 10, "#48483d");
    if (level.bossActive && !level.bossDefeated) {
      TP.sprites.drawGate(ctx, x, time, true);
    } else {
      ctx.save();
      ctx.globalAlpha = 0.3;
      art.rect(ctx, x, 220, 2, 80, "#7e6c50");
      art.rect(ctx, x + 7, 220, 2, 60, "#7e6c50");
      ctx.restore();
    }
  }

  /* ---------------- pontos de descanso e coletáveis ---------------- */
  function drawCheckpoints(ctx, level, time) {
    for (let i = 0; i < level.checkpoints.length; i++) {
      TP.sprites.drawCheckpoint(ctx, level.checkpoints[i], time, level.def.theme);
    }
  }

  function drawPickups(ctx, level, time) {
    for (let i = 0; i < level.memories.length; i++) TP.sprites.drawMemory(ctx, level.memories[i], time);
    for (let i = 0; i < level.heals.length; i++) TP.sprites.drawHeal(ctx, level.heals[i], time);
  }

  /* ---------------- partículas e números ---------------- */
  function drawParticles(ctx, state) {
    const arr = state.particles;
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i];
      if (p.life <= 0) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color || "#d8b06a";
      const s = p.size || 2;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s);
      if (p.glow) {
        ctx.globalAlpha *= 0.3;
        ctx.fillStyle = p.glow;
        ctx.fillRect(Math.round(p.x) - s, Math.round(p.y) - s, s * 3, s * 3);
      }
      ctx.restore();
    }
  }

  function drawFloaters(ctx, state) {
    const arr = state.floaters;
    ctx.save();
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.textAlign = "center";
    for (let i = 0; i < arr.length; i++) {
      const f = arr[i];
      if (f.life <= 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.maxLife));
      ctx.fillStyle = "rgba(10,8,6,.8)";
      ctx.fillText(f.text, f.x + 1, f.y + 1);
      ctx.fillStyle = f.color || "#ffe0a0";
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  /* ---------------- detalhes em primeiro plano ---------------- */
  function drawForeground(ctx, level, cam, time) {
    const theme = level.def.theme;
    const pal = art.THEMES[theme];
    // não desenhar sobre a arena em excesso
    if (theme === "forest") {
      for (let i = 0; i < 12; i++) {
        const wx = ((i * 131 + Math.sin(time * 0.008 + i) * 8) % (level.width + 200)) - 100;
        const x = wx;
        if (x < cam - 40 || x > cam + W + 40) continue;
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = "#6b8d5b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 10, 50, x + 2, 90);
        ctx.stroke();
        ctx.fillStyle = "#557b4b";
        ctx.fillRect(x - 2, 28, 14, 3);
        ctx.fillRect(x - 8, 57, 15, 3);
        ctx.restore();
      }
    } else if (theme === "ruins") {
      for (let i = 0; i < 14; i++) {
        const x = ((i * 107 - cam * 0.2) % 760 + 760) % 760 - 50;
        const y = 90 + (i * 43) % 220;
        ctx.globalAlpha = 0.18;
        ctx.fillStyle = "#d8e3c9";
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "mine") {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = "#0f0a09";
      for (let i = 0; i < 8; i++) {
        const x = ((i * 190 - cam * 0.8) % 1000 + 1000) % 1000 - 100;
        ctx.fillRect(x, 0, 34, 10);
        ctx.fillRect(x + 30, 0, 12, 22);
      }
      ctx.restore();
    } else if (theme === "frontier") {
      for (let i = 0; i < 24; i++) {
        const x = ((i * 53 - cam * 0.6 + time * 0.08) % 700 + 700) % 700;
        const y = ((i * 37 + time * 0.05) % 360);
        ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
        ctx.fillStyle = i % 5 === 0 ? "#ff9b6a" : "#b6a091";
        ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "forge") {
      for (let i = 0; i < 26; i++) {
        const x = ((i * 61 - cam * 0.5 + time * 0.12) % 720 + 720) % 720;
        const y = 360 - ((i * 43 + time * 0.35) % 300);
        ctx.globalAlpha = 0.2 + (i % 4) * 0.1;
        ctx.fillStyle = i % 4 === 0 ? "#ffd18a" : "#ff8a45";
        ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, 2);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "temple") {
      for (let i = 0; i < 20; i++) {
        const x = ((i * 79 - cam * 0.4 + Math.sin(time * 0.01 + i) * 10) % 720 + 720) % 720;
        const y = 70 + (i * 47) % 240;
        ctx.globalAlpha = 0.14 + (i % 3) * 0.06;
        ctx.fillStyle = "#e8d9a8";
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "desert") {
      for (let i = 0; i < 30; i++) {
        const x = ((i * 47 - cam * 0.7 + time * 0.16) % 720 + 720) % 720;
        const y = 180 + (i * 29 + time * 0.08) % 180;
        ctx.globalAlpha = 0.18 + (i % 3) * 0.06;
        ctx.fillStyle = i % 4 === 0 ? "#7fd8cf" : "#ffe0a0";
        ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "void") {
      for (let i = 0; i < 22; i++) {
        const x = ((i * 83 - cam * 0.45 + time * 0.05) % 720 + 720) % 720;
        const y = 40 + (i * 53) % 300 + Math.sin(time * 0.02 + i) * 8;
        ctx.globalAlpha = 0.18 + (i % 4) * 0.08;
        ctx.fillStyle = i % 3 === 0 ? "#e6d6ff" : "#8d6bc7";
        ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "celestial") {
      for (let i = 0; i < 18; i++) {
        const x = ((i * 67 - cam * 0.35 + time * 0.1) % 720 + 720) % 720;
        const y = 50 + (i * 59 + time * 0.2) % 280;
        ctx.globalAlpha = 0.2 + (i % 3) * 0.08;
        ctx.fillStyle = "#fff0b0";
        ctx.fillRect(x, y, 3, 1);
        ctx.fillRect(x + 3, y + 1, 2, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  /* ============================================================
     DIMENSÕES DOS CHEFES
     Salas fixas de 640x360. O cenário continua sendo o do tema,
     mas uma moldura, um selo e adereços próprios deixam claro que
     este lugar não pertence ao caminho comum.
     ============================================================ */
  function dimensionColor(level) {
    const cfg = level && level.def ? TP.DATA.BOSSES[level.def.bossKey] : null;
    return (cfg && cfg.colors && (cfg.colors.glow || cfg.colors.eye)) || (cfg && cfg.attackColor) || "#d8b06a";
  }

  function drawDimensionBackdrop(ctx, level, time) {
    const theme = level.def.theme;
    const pal = art.THEMES[theme] || art.THEMES.ruins;
    const color = dimensionColor(level);
    ctx.save();

    // O mundo lá fora some; o que sobra é a sala e o selo do chefe.
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, "rgba(8,6,10,.34)");
    shade.addColorStop(0.55, "rgba(8,6,10,.12)");
    shade.addColorStop(1, "rgba(8,6,10,.42)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);

    // selo circular atrás do chefe
    ctx.globalAlpha = 0.12 + Math.sin(time * 0.02) * 0.03;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    for (let r = 96; r <= 214; r += 38) {
      ctx.beginPath();
      ctx.arc(W / 2, 190, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + time * 0.0015;
      const r1 = 82, r2 = 116;
      ctx.moveTo(W / 2 + Math.cos(a) * r1, 190 + Math.sin(a) * r1);
      ctx.lineTo(W / 2 + Math.cos(a) * r2, 190 + Math.sin(a) * r2);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // molduras laterais e chão da sala
    ctx.fillStyle = "rgba(9,7,8,.72)";
    ctx.fillRect(0, 0, 9, H);
    ctx.fillRect(W - 9, 0, 9, H);
    ctx.fillRect(0, 0, W, 7);
    ctx.fillStyle = "rgba(9,7,8,.45)";
    ctx.fillRect(0, GROUND_Y + 28, W, H - GROUND_Y - 28);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(0, GROUND_Y - 1, W, 1);
    ctx.globalAlpha = 1;

    // cantos com runas
    ctx.fillStyle = pal.far;
    ctx.fillRect(0, 0, 36, 10);
    ctx.fillRect(W - 36, 0, 36, 10);
    ctx.fillRect(0, H - 22, 26, 22);
    ctx.fillRect(W - 26, H - 22, 26, 22);
    ctx.fillStyle = color;
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.22 + Math.sin(time * 0.04 + i) * 0.1;
      ctx.fillRect(12 + i * 7, 4, 2, 2);
      ctx.fillRect(W - 16 - i * 7, 4, 2, 2);
    }
    ctx.globalAlpha = 1;

    // silhuetas próprias de cada dimensão
    if (theme === "ruins") {
      ctx.fillStyle = "rgba(44,48,40,.5)";
      art.rect(ctx, 28, 116, 22, GROUND_Y - 116, pal.near);
      art.rect(ctx, 20, 108, 38, 10, pal.far);
      art.rect(ctx, W - 50, 138, 22, GROUND_Y - 138, pal.near);
      art.rect(ctx, W - 58, 130, 38, 10, pal.far);
      ctx.globalAlpha = 0.14;
      art.rect(ctx, 66, 60, 90, 6, color);
      art.rect(ctx, W - 156, 84, 80, 5, color);
      ctx.globalAlpha = 1;
    } else if (theme === "forest") {
      ctx.fillStyle = pal.near;
      for (let i = 0; i < 6; i++) {
        const x = 18 + i * 122;
        art.rect(ctx, x, 0, 14, 118, pal.mid);
        art.rect(ctx, x - 10, 0, 34, 16, pal.near);
        art.rect(ctx, x + 8, 24, 40, 5, pal.far);
        art.rect(ctx, x - 26, 44, 38, 4, pal.far);
      }
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(30 + i * 145, 0);
        ctx.quadraticCurveTo(52 + i * 145, 70, 38 + i * 145, 150);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (theme === "mountain") {
      ctx.fillStyle = pal.near;
      for (let i = 0; i < 3; i++) {
        const x = -30 + i * 250;
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y);
        ctx.lineTo(x + 90, 130);
        ctx.lineTo(x + 170, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = "#d7e7ff";
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const y = 60 + i * 26;
        ctx.beginPath();
        ctx.moveTo(20 + (i % 3) * 20, y);
        ctx.quadraticCurveTo(300, y - 18, 610 - (i % 4) * 18, y + 6);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (theme === "mine") {
      ctx.fillStyle = pal.near;
      for (let i = 0; i < 4; i++) {
        art.rect(ctx, 20 + i * 165, 18, 12, GROUND_Y - 18, pal.mid);
      }
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.16;
      art.rect(ctx, 24, 22, W - 48, 4, color);
      ctx.globalAlpha = 1;
      art.rect(ctx, 26, 8, 72, 10, pal.far);
      art.rect(ctx, W - 108, 8, 72, 10, pal.far);
      ctx.fillStyle = "rgba(15,10,9,.42)";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(90, 0); ctx.lineTo(40, 120); ctx.lineTo(0, 150); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W, 0); ctx.lineTo(W - 90, 0); ctx.lineTo(W - 40, 120); ctx.lineTo(W, 150); ctx.closePath(); ctx.fill();
    } else if (theme === "frontier") {
      ctx.fillStyle = "rgba(20,10,13,.6)";
      art.rect(ctx, W / 2 - 54, 142, 108, GROUND_Y - 142, pal.near);
      art.rect(ctx, W / 2 - 76, 128, 152, 16, pal.far);
      ctx.globalAlpha = 0.22;
      art.rect(ctx, W / 2 - 44, 156, 88, 4, color);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 12; i++) {
        const x = (i * 61 + time * 0.04) % W;
        const y = 44 + (i * 43) % 230;
        ctx.globalAlpha = 0.18 + (i % 3) * 0.06;
        ctx.fillStyle = i % 4 === 0 ? color : "#b6a091";
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "forge") {
      art.rect(ctx, 0, 16, W, 7, pal.far);
      art.rect(ctx, 20, 0, 10, 120, pal.mid);
      art.rect(ctx, W - 30, 0, 10, 154, pal.mid);
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      for (let i = 0; i < 2; i++) {
        const cx = 74 + i * (W - 148), cy = 52;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (theme === "temple") {
      for (let i = 0; i < 3; i++) {
        const x = 22 + i * 22;
        art.rect(ctx, x, 60, 10, GROUND_Y - 60, pal.near);
        art.rect(ctx, x - 4, 52, 18, 8, pal.far);
        art.rect(ctx, x, 60, 10, 3, color);
        const x2 = W - 32 - i * 22;
        art.rect(ctx, x2, 60, 10, GROUND_Y - 60, pal.near);
        art.rect(ctx, x2 - 4, 52, 18, 8, pal.far);
        art.rect(ctx, x2, 60, 10, 3, color);
      }
      ctx.globalAlpha = 0.12;
      art.rect(ctx, 42, 82, W - 84, 4, color);
      ctx.globalAlpha = 1;
    } else if (theme === "desert") {
      ctx.fillStyle = "rgba(90,64,38,.5)";
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      ctx.quadraticCurveTo(120, 250, 260, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W, GROUND_Y);
      ctx.quadraticCurveTo(W - 130, 242, W - 280, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.12;
      art.glow(ctx, W / 2, 82, 128, color, 0.08);
      art.pixelCircle(ctx, W / 2, 82, 38, "rgba(255,224,160,.12)");
      ctx.globalAlpha = 1;
    } else if (theme === "void") {
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = 30 + i * 145;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 20, 70);
        ctx.lineTo(x - 6, 118);
        ctx.lineTo(x + 24, 190);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 18; i++) {
        const x = (i * 97 + time * 0.02) % W;
        const y = 34 + (i * 67) % 260;
        ctx.globalAlpha = 0.2 + (i % 3) * 0.08;
        ctx.fillStyle = i % 3 === 0 ? "#e6d6ff" : color;
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.globalAlpha = 1;
    } else if (theme === "celestial") {
      ctx.fillStyle = "rgba(214,206,178,.08)";
      for (let i = 0; i < 5; i++) {
        const y = 40 + i * 42;
        const x = (i * 137 + time * 0.02) % W;
        art.rect(ctx, x, y, 150, 5, "#d8d2ba");
        art.rect(ctx, x - 30, y + 5, 90, 4, "#b9b39c");
      }
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, 180, 150, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    drawDimensionSignature(ctx, level, time, color, pal);

    ctx.restore();
  }

  function drawDimensionSignature(ctx, level, time, color, pal) {
    const key = level.def && level.def.bossKey;
    ctx.save();
    ctx.globalAlpha = 0.16;
    if (key === "colosso") {
      // Um colosso petrificado vigia a sala; lascas flutuam ao redor.
      ctx.fillStyle = "#3e4438";
      art.rect(ctx, W / 2 - 92, 116, 184, 90, "#3e4438");
      art.rect(ctx, W / 2 - 72, 94, 144, 34, "#4a5042");
      art.rect(ctx, W / 2 - 96, 200, 192, 14, "#4a5042");
      ctx.fillStyle = color;
      art.rect(ctx, W / 2 - 48, 118, 10, 6, color);
      art.rect(ctx, W / 2 + 38, 118, 10, 6, color);
      art.rect(ctx, W / 2 - 12, 152, 24, 4, color);
      for (let i = 0; i < 7; i++) {
        const a = time * 0.011 + i * 1.7;
        art.rect(ctx, W / 2 + Math.cos(a) * (110 + i * 5), 160 + Math.sin(a) * 54, 5, 5, pal.top || "#8d8a68");
      }
    } else if (key === "vulto") {
      // Runa de crânio e tentáculos pendurados.
      ctx.strokeStyle = "#8b5bd6";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, 156, 92, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(W / 2, 156, 64, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const x = 70 + i * 84;
        ctx.strokeStyle = i % 2 ? "#6f4a9e" : "#9be8a8";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.quadraticCurveTo(x + 16, 48, x + 4, 94 + (i % 3) * 18);
        ctx.stroke();
      }
      art.rect(ctx, W / 2 - 26, 132, 52, 38, "#2b2037");
      art.rect(ctx, W / 2 - 18, 142, 12, 10, "#9be8a8");
      art.rect(ctx, W / 2 + 6, 142, 12, 10, "#9be8a8");
    } else if (key === "corvo") {
      // Asas imensas e penas no céu.
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.fillStyle = "#40566d";
        ctx.beginPath();
        ctx.moveTo(W / 2 - 20, 96);
        ctx.quadraticCurveTo(W / 2 + 110, 24, W / 2 + 210, 72);
        ctx.quadraticCurveTo(W / 2 + 80, 82, W / 2 + 40, 138);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 9; i++) {
        const x = (i * 79 + time * 0.03) % W;
        const y = 36 + (i * 53) % 150;
        art.rect(ctx, x, y, 2, 9, "#cfe8ff");
      }
    } else if (key === "ferrugem") {
      // Engrenagens gigantes e correntes.
      for (let i = 0; i < 3; i++) {
        const cx = 92 + i * 228;
        const cy = 92 + (i % 2) * 58;
        ctx.strokeStyle = "#6f675a";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 40 + i * 8, 0, Math.PI * 2);
        ctx.stroke();
        for (let j = 0; j < 8; j++) {
          const a = j * Math.PI / 4 + time * 0.004;
          art.rect(ctx, cx + Math.cos(a) * (46 + i * 8) - 3, cy + Math.sin(a) * (46 + i * 8) - 3, 6, 6, "#6f675a");
        }
      }
      ctx.strokeStyle = "#514c43";
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = 50 + i * 136;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + Math.sin(time * 0.01 + i) * 9, 86);
        ctx.stroke();
      }
    } else if (key === "rei") {
      // Trono de cinzas e espada cravada.
      ctx.fillStyle = "#2a1c1e";
      art.rect(ctx, W / 2 - 70, 150, 140, GROUND_Y - 150, "#2a1c1e");
      art.rect(ctx, W / 2 - 88, 134, 176, 18, "#352326");
      art.rect(ctx, W / 2 - 54, 112, 108, 24, "#3d282a");
      for (let i = -2; i <= 2; i++) {
        art.rect(ctx, W / 2 + i * 26 - 3, 88 - Math.abs(i) * 10, 6, 26 + Math.abs(i) * 10, "#7a3a2a");
      }
      art.rect(ctx, W / 2 - 3, 160, 6, 160, "#8a6b45");
      art.rect(ctx, W / 2 - 28, 196, 56, 5, "#8a6b45");
      art.glow(ctx, W / 2, 230, 100, "#ff6a45", 0.12);
    } else if (key === "titao") {
      // Boca de fornalha e tubos.
      ctx.fillStyle = "#2f2722";
      art.rect(ctx, W / 2 - 108, 104, 216, GROUND_Y - 104, "#2f2722");
      ctx.fillStyle = "#0d0a09";
      ctx.beginPath();
      ctx.arc(W / 2, 236, 82, Math.PI, 0);
      ctx.lineTo(W / 2 + 82, GROUND_Y);
      ctx.lineTo(W / 2 - 82, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      art.glow(ctx, W / 2, 268, 82, "#ff9b4e", 0.22);
      for (let i = 0; i < 4; i++) {
        art.rect(ctx, 54 + i * 20, 0, 9, 90, "#4b4038");
        art.rect(ctx, W - 126 + i * 20, 0, 9, 90, "#4b4038");
      }
    } else if (key === "guardiao") {
      // Dois guardiões de pedra e o disco solar.
      for (let side = -1; side <= 1; side += 2) {
        const x = W / 2 + side * 220;
        art.rect(ctx, x - 20, 178, 40, GROUND_Y - 178, "#4d493e");
        art.rect(ctx, x - 26, 166, 52, 16, "#6d6754");
        art.rect(ctx, x - 13, 128, 26, 44, "#5d584a");
        art.rect(ctx, x - 17, 118, 34, 14, "#7d7661");
        art.rect(ctx, x - 7, 136, 3, 8, "#d8c58a");
        art.rect(ctx, x + 4, 136, 3, 8, "#d8c58a");
      }
      ctx.strokeStyle = "#d8c58a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, 96, 46, 0, Math.PI * 2);
      ctx.stroke();
      art.rect(ctx, W / 2 - 32, 94, 64, 4, "#d8c58a");
    } else if (key === "farao") {
      // Pirâmide, obeliscos e estilhaços de espelho.
      ctx.fillStyle = "#3b2c20";
      ctx.beginPath();
      ctx.moveTo(W / 2 - 140, GROUND_Y);
      ctx.lineTo(W / 2, 82);
      ctx.lineTo(W / 2 + 140, GROUND_Y);
      ctx.closePath();
      ctx.fill();
      art.rect(ctx, W / 2 - 46, 250, 92, 4, "#e8c36a");
      for (let i = 0; i < 2; i++) {
        const x = i === 0 ? 70 : W - 84;
        art.rect(ctx, x, 154, 14, GROUND_Y - 154, "#5a4430");
        art.rect(ctx, x - 4, 144, 22, 10, "#e8c36a");
        art.rect(ctx, x + 5, 172, 4, 26, "#7fd8cf");
      }
      for (let i = 0; i < 6; i++) {
        const a = time * 0.02 + i * 1.1;
        ctx.save();
        ctx.translate(W / 2 + Math.cos(a) * 190, 140 + Math.sin(a * 0.8) * 80);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 ? "#7fd8cf" : "#e8c36a";
        ctx.fillRect(-3, -9, 6, 18);
        ctx.restore();
      }
    } else if (key === "imperador") {
      // Trono partido flutuando na fenda do vazio.
      ctx.fillStyle = "#1b1328";
      art.rect(ctx, W / 2 - 62, 176, 124, 22, "#1b1328");
      art.rect(ctx, W / 2 - 74, 150, 22, 48, "#241a34");
      art.rect(ctx, W / 2 + 52, 150, 22, 48, "#241a34");
      art.rect(ctx, W / 2 - 22, 196, 8, 30, "#2e2145");
      ctx.strokeStyle = "#b48cff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 + 30, 0);
      ctx.lineTo(W / 2 + 8, 70);
      ctx.lineTo(W / 2 + 46, 126);
      ctx.lineTo(W / 2 + 16, 210);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = time * 0.015 + i * 1.4;
        art.rect(ctx, W / 2 + Math.cos(a) * (160 + i * 3), 130 + Math.sin(a * 1.2) * 90, 4, 4, i % 2 ? "#7fe6ff" : "#b48cff");
      }
    } else if (key === "arcanjo") {
      // Halo enorme, asas e ilhas suspensas.
      art.glow(ctx, W / 2, 116, 180, "#fff0b0", 0.1);
      ctx.strokeStyle = "#fff0b0";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(W / 2, 118, 86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#d8d2ba";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, 118, 106, 0, Math.PI * 2);
      ctx.stroke();
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.fillStyle = "#a9a38c";
        ctx.beginPath();
        ctx.moveTo(W / 2 - 24, 130);
        ctx.quadraticCurveTo(W / 2 + 100, 56, W / 2 + 200, 102);
        ctx.quadraticCurveTo(W / 2 + 70, 128, W / 2 + 30, 176);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        const x = 40 + i * 160;
        art.rect(ctx, x, 218 + (i % 2) * 34, 58, 6, "#8a8470");
        art.rect(ctx, x + 12, 224 + (i % 2) * 34, 34, 7, "#6f6a5a");
      }
      for (let i = 0; i < 10; i++) {
        const x = (i * 67 + time * 0.05) % W;
        const y = 30 + (i * 47 + time * 0.22) % 210;
        art.rect(ctx, x, y, 2, 8, i % 2 ? "#fff6d8" : "#e7dfc4");
      }
    }
    ctx.restore();
  }

  function drawDimensionProps(ctx, level, state, time) {
    const ds = level.dimensionState;
    if (!ds) return;
    const color = dimensionColor(level);

    if (ds.key === "corvo" && ds.rocks) {
      for (let i = 0; i < ds.rocks.length; i++) {
        const rock = ds.rocks[i];
        art.shadow(ctx, rock.x + rock.w / 2, rock.y + rock.h + 2, rock.w * 0.55, 0.32);
        art.rect(ctx, rock.x - 5, rock.y + rock.h - 12, rock.w + 10, 12, "#3b4454");
        art.rect(ctx, rock.x, rock.y, rock.w, rock.h, "#596374");
        art.rect(ctx, rock.x + 4, rock.y + 3, rock.w - 8, 5, "#8b96a6");
        art.rect(ctx, rock.x + 8, rock.y + 14, 7, 18, "#414a59");
        art.rect(ctx, rock.x + rock.w - 15, rock.y + 24, 5, 14, "#414a59");
        art.rect(ctx, rock.x + 3, rock.y - 3, rock.w - 6, 4, "#c7d1dc");
      }
    }

    if (ds.key === "ferrugem" && ds.anchors) {
      const pulse = ds.anchorPulse > 0 ? 1 + Math.sin(time * 0.3) * 0.12 : 1;
      for (let i = 0; i < ds.anchors.length; i++) {
        const a = ds.anchors[i];
        art.shadow(ctx, a.x, GROUND_Y + 2, 16, 0.28);
        art.rect(ctx, a.x - 10, GROUND_Y - 12, 20, 12, "#3e322b");
        art.rect(ctx, a.x - 7, GROUND_Y - 17, 14, 6, "#7a5a44");
        ctx.save();
        ctx.globalAlpha = ds.anchorPulse > 0 ? 0.32 : 0.16;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(a.x, GROUND_Y - 5, 18 * pulse, 6 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = ds.anchorPulse > 0 ? 0.2 : 0.09;
        ctx.beginPath();
        ctx.arc(a.x, GROUND_Y - 34, 34 * pulse, Math.PI, 0);
        ctx.stroke();
        ctx.restore();
        art.glow(ctx, a.x, GROUND_Y - 22, 30, color, ds.anchorPulse > 0 ? 0.3 : 0.14);
      }
    }

    if (ds.key === "rei" && ds.ring) {
      const cx = W / 2;
      const cy = GROUND_Y - 10;
      const r = ds.ring.r;
      ctx.save();
      ctx.globalAlpha = 0.3 + Math.sin(time * 0.18) * 0.06;
      ctx.strokeStyle = "#ff8a4e";
      ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#ff6a45";
      for (let i = 0; i < 36; i++) {
        const a = i * Math.PI / 18 + time * 0.004;
        const fx = cx + Math.cos(a) * r;
        const fy = cy + Math.sin(a) * r;
        ctx.fillRect(fx - 2, fy - 2, 4, 4);
      }
      ctx.restore();
      art.glow(ctx, cx, cy, r * 0.8, "#ff7a4e", 0.12);
    }

    if (ds.key === "titao" && ds.pistons) {
      for (let i = 0; i < ds.pistons.length; i++) {
        const p = ds.pistons[i];
        const down = !!p.down;
        const top = 120;
        const headY = down ? GROUND_Y - 22 : 176;
        art.rect(ctx, p.x - 6, top, 12, 34, "#4b4038");
        art.rect(ctx, p.x - 10, top - 6, 20, 8, "#6f6258");
        art.rect(ctx, p.x - 7, top + 32, 14, Math.max(0, headY - top - 32), "#5a4c42");
        art.rect(ctx, p.x - 18, headY, 36, 22, down ? "#9a5a3a" : "#6f6258");
        art.rect(ctx, p.x - 14, headY + 4, 28, 5, down ? "#ffb066" : "#8e7c6a");
        if (down) {
          ctx.save();
          ctx.globalAlpha = 0.2 + Math.sin(time * 0.25) * 0.06;
          art.rect(ctx, p.x - 22, GROUND_Y - 5, 44, 5, "#ffb066");
          ctx.restore();
        }
      }
    }

    if (ds.key === "guardiao" && ds.statues) {
      for (let i = 0; i < ds.statues.length; i++) {
        const s = ds.statues[i];
        art.shadow(ctx, s.x, GROUND_Y + 2, 18, 0.3);
        art.rect(ctx, s.x - 15, GROUND_Y - 14, 30, 14, "#4a473b");
        art.rect(ctx, s.x - 11, GROUND_Y - 20, 22, 7, "#6d6754");
        art.rect(ctx, s.x - 7, GROUND_Y - 68, 14, 48, "#7d7661");
        art.rect(ctx, s.x - 11, GROUND_Y - 74, 22, 9, "#9b9172");
        art.rect(ctx, s.x - 5, GROUND_Y - 60, 3, 12, "#b5aa86");
        art.rect(ctx, s.x + 3, GROUND_Y - 60, 3, 12, "#b5aa86");
        art.glow(ctx, s.x, GROUND_Y - 66, 22, color, 0.12 + (s.cd < 50 ? 0.12 : 0));
      }
    }

    if (ds.key === "farao" && ds.mirrors) {
      for (let i = 0; i < ds.mirrors.length; i++) {
        const m = ds.mirrors[i];
        ctx.save();
        ctx.globalAlpha = 0.78;
        const g = ctx.createLinearGradient(m.x, m.y, m.x + m.w, m.y + m.h);
        g.addColorStop(0, "#1b2c2c");
        g.addColorStop(0.5, "#7fd8cf");
        g.addColorStop(1, "#2c2420");
        ctx.fillStyle = g;
        ctx.fillRect(m.x, m.y, m.w, m.h);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = "#fff0b0";
        ctx.fillRect(m.x + 4, m.y + 6, 3, m.h - 12);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#e8c36a";
        ctx.lineWidth = 2;
        ctx.strokeRect(m.x, m.y, m.w, m.h);
        ctx.strokeRect(m.x + 4, m.y + 4, m.w - 8, m.h - 8);
        ctx.restore();
        art.glow(ctx, m.x + m.w / 2, m.y + m.h / 2, 34, "#7fd8cf", 0.12);
      }
    }

    if (ds.key === "imperador" && ds.portals) {
      for (let i = 0; i < ds.portals.length; i++) {
        TP.sprites.drawBossPortal(ctx, {
          x: ds.portals[i].x,
          y: ds.portals[i].y,
          w: ds.portals[i].w,
          h: ds.portals[i].h,
          t: time + i * 40,
          color: i === 0 ? "#b48cff" : "#7fe6ff",
          bossKey: "imperador",
          variant: i,
          used: false
        }, time);
      }
    }

    if (ds.hazards && ds.hazards.length) {
      for (let i = 0; i < ds.hazards.length; i++) {
        const hz = ds.hazards[i];
        if (hz.type === "rock") {
          if (hz.warning > 0) {
            ctx.save();
            ctx.globalAlpha = 0.24 + Math.sin(time * 0.3) * 0.1;
            ctx.strokeStyle = "#d8b06a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(hz.x, GROUND_Y - 5, 18, 6, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            art.shadow(ctx, hz.x, GROUND_Y + 2, 14, 0.25);
            art.pixelCircle(ctx, hz.x, hz.y, hz.r, "#7d806d");
            art.pixelCircle(ctx, hz.x - 3, hz.y - 4, 5, "#9fa58f");
            art.rect(ctx, hz.x + 2, hz.y + 2, 4, 3, "#4d5044");
          }
          continue;
        }

        if (hz.type === "spike") {
          if (hz.warning > 0) {
            ctx.save();
            ctx.globalAlpha = 0.25 + Math.sin(time * 0.35) * 0.12;
            ctx.strokeStyle = "#d8b06a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(hz.x, GROUND_Y - 4, 22, 7, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(hz.x - 26, GROUND_Y);
            ctx.lineTo(hz.x - 10, GROUND_Y - 5);
            ctx.lineTo(hz.x + 4, GROUND_Y - 2);
            ctx.lineTo(hz.x + 24, GROUND_Y - 7);
            ctx.stroke();
            ctx.restore();
          } else {
            const rise = Math.min(1, (hz.life || 0) / 8);
            const fall = (hz.life || 0) > 30 ? Math.max(0, 1 - ((hz.life || 0) - 30) / 12) : 1;
            const hgt = 58 * rise * fall;
            if (hgt > 2) {
              art.shadow(ctx, hz.x, GROUND_Y + 2, 22, 0.28);
              for (let k = -1; k <= 1; k++) {
                const sx = hz.x + k * 12;
                const sh = hgt * (k === 0 ? 1 : 0.72);
                ctx.fillStyle = k === 0 ? "#8d8a68" : "#6f715d";
                ctx.beginPath();
                ctx.moveTo(sx - 8, GROUND_Y);
                ctx.lineTo(sx, GROUND_Y - sh);
                ctx.lineTo(sx + 8, GROUND_Y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = "rgba(230,227,190,.28)";
                ctx.fillRect(sx - 1, GROUND_Y - sh + 4, 2, Math.max(0, sh - 10));
              }
              art.glow(ctx, hz.x, GROUND_Y - 8, 34, color, 0.16);
            }
          }
          continue;
        }

        if (hz.type === "skull") {
          if (hz.warning > 0) {
            ctx.save();
            ctx.globalAlpha = 0.3 + Math.sin(time * 0.35) * 0.1;
            ctx.strokeStyle = "#b98bff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(hz.x, GROUND_Y - 5, 24, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(hz.x, GROUND_Y - 5, 14, 5, 0, 0, Math.PI * 2);
            ctx.stroke();
            for (let k = 0; k < 3; k++) {
              const a = k * Math.PI * 2 / 3 + time * 0.02;
              art.rect(ctx, hz.x + Math.cos(a) * 20 - 2, GROUND_Y - 6 + Math.sin(a) * 5 - 2, 4, 4, "#c79bff");
            }
            ctx.restore();
          } else {
            const rise = Math.min(1, (hz.life || 0) / 16);
            const fade = Math.max(0, 1 - Math.max(0, (hz.life || 0) - 16) / 14);
            const baseY = GROUND_Y - 10 - rise * 30;
            art.glow(ctx, hz.x, baseY, 34, "#b98bff", 0.24 * fade);
            ctx.save();
            ctx.globalAlpha = fade;
            for (let k = -1; k <= 1; k++) {
              const sx = hz.x + k * 13;
              const sy = baseY + Math.abs(k) * 8;
              ctx.fillStyle = k === 0 ? "#ded4bd" : "#b9ae97";
              art.pixelCircle(ctx, sx, sy, 6, ctx.fillStyle);
              art.rect(ctx, sx - 4, sy - 1, 3, 3, "#2a2233");
              art.rect(ctx, sx + 2, sy - 1, 3, 3, "#2a2233");
              art.rect(ctx, sx - 1, sy + 4, 2, 2, "#2a2233");
              ctx.fillStyle = k % 2 ? "#8b5bd6" : "#c79bff";
              art.rect(ctx, sx - 4, sy + 5, 8, 4 + (k + 1) * 2, ctx.fillStyle);
            }
            ctx.restore();
          }
          continue;
        }

        if (hz.type === "flame") {
          const reach = 176;
          if (hz.warning > 0) {
            ctx.save();
            ctx.globalAlpha = 0.1 + Math.sin(time * 0.4) * 0.04;
            ctx.fillStyle = "#ff9b4e";
            ctx.fillRect(hz.side > 0 ? 0 : W - reach, GROUND_Y - 48, reach, 48);
            ctx.globalAlpha = 0.8;
            ctx.strokeStyle = "#ffb066";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(hz.side > 0 ? 12 : W - 12, GROUND_Y - 24, 10 + Math.sin(time * 0.4) * 2, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            const fade = Math.min(1, (hz.life || 0) / 6) * Math.max(0, 1 - Math.max(0, (hz.life || 0) - 54) / 14);
            ctx.save();
            ctx.globalAlpha = 0.9 * fade;
            for (let k = 0; k < 24; k++) {
              const d = (k + 0.5) * (reach / 24);
              const taper = 1 - (d / reach) * 0.35;
              const hh = (30 + Math.sin(time * 0.22 + k * 0.7) * 7) * taper;
              const bx = hz.side > 0 ? d : W - d;
              ctx.fillStyle = k < 8 ? "#ffe08a" : k < 16 ? "#ffb04a" : "#ff6a3d";
              ctx.fillRect(bx - reach / 48, GROUND_Y - hh, reach / 24 + 1, hh);
              if (k % 3 === 0) {
                ctx.globalAlpha = 0.35 * fade;
                ctx.fillStyle = "#fff2c0";
                ctx.fillRect(bx - 2, GROUND_Y - hh - 5, 4, 7);
                ctx.globalAlpha = 0.9 * fade;
              }
            }
            art.glow(ctx, hz.side > 0 ? 30 : W - 30, GROUND_Y - 26, 54, "#ff9b4e", 0.24 * fade);
            ctx.restore();
          }
          continue;
        }

        if (hz.type === "grave") {
          ctx.save();
          ctx.globalAlpha = 0.4 + Math.sin(time * 0.3) * 0.14;
          ctx.strokeStyle = "#c79bff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(hz.x - 18, GROUND_Y);
          ctx.lineTo(hz.x - 8, GROUND_Y - 5);
          ctx.lineTo(hz.x, GROUND_Y - 2);
          ctx.lineTo(hz.x + 8, GROUND_Y - 8);
          ctx.lineTo(hz.x + 20, GROUND_Y - 3);
          ctx.stroke();
          ctx.restore();
          art.glow(ctx, hz.x, GROUND_Y - 8, 28, "#ff8b52", 0.2);
          for (let k = 0; k < 3; k++) {
            ctx.globalAlpha = 0.3;
            ctx.fillStyle = k % 2 ? "#ff8b52" : "#c79bff";
            ctx.fillRect(hz.x - 10 + k * 9, GROUND_Y - 15 - ((time * 0.2 + k * 9) % 24), 2, 3);
          }
          ctx.globalAlpha = 1;
          continue;
        }
      }
    }
  }

  function drawDimensionOverlay(ctx, level, state, time) {
    const ds = level.dimensionState;
    const b = level.boss;
    if (!ds) return;
    const color = dimensionColor(level);
    ctx.save();

    if (b && !b.dead) {
      if (ds.key === "colosso") {
        const total = 3;
        for (let i = 0; i < total; i++) {
          const x = b.x + b.w / 2 - 24 + i * 17;
          const on = b.armor > i;
          art.rect(ctx, x, b.y - 14, 13, 7, on ? "#8d846c" : "#2f322b");
          art.rect(ctx, x + 1, b.y - 13, 11, 5, on ? "#c9d0c0" : "#1d1f1a");
        }
        if (b.armor > 0) {
          ctx.globalAlpha = 0.8;
          ctx.font = "8px 'Courier New', monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = "#d8c58a";
          ctx.fillText("ARMADURA " + b.armor, b.x + b.w / 2, b.y - 20);
          ctx.globalAlpha = 1;
        }
      }

      if (ds.key === "titao" && b.coreOpen) {
        art.glow(ctx, b.x + b.w / 2, b.y + b.h * 0.52, 46, "#ffd18a", 0.32);
        ctx.globalAlpha = 0.9;
        ctx.font = "8px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffe6a6";
        ctx.fillText("NÚCLEO EXPOSTO", b.x + b.w / 2, b.y - 12);
        ctx.globalAlpha = 1;
      }

      if (ds.key === "guardiao") {
        const dir = b.shieldFacing || b.facing || -1;
        const cx = b.x + b.w / 2;
        const cy = b.y + b.h / 2;
        ctx.globalAlpha = b.shieldFlash > 0 ? 0.7 : 0.34;
        ctx.strokeStyle = b.shieldFlash > 0 ? "#fff0b0" : "#d8c58a";
        ctx.lineWidth = b.shieldFlash > 0 ? 5 : 3;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(30, b.h * 0.52), dir > 0 ? -Math.PI / 2.4 : Math.PI * 0.62, dir > 0 ? Math.PI / 2.4 : Math.PI * 1.38);
        ctx.stroke();
        ctx.globalAlpha = 0.8;
        ctx.font = "8px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#d8c58a";
        ctx.fillText("ESCUDO", cx + dir * 48, b.y + 8);
        ctx.globalAlpha = 1;
      }

      if (ds.key === "farao" && ds.mirrorTimer != null) {
        ctx.globalAlpha = 0.55;
        ctx.font = "8px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#7fd8cf";
        ctx.fillText("ESPELHOS", W / 2, GROUND_Y + 18);
        ctx.globalAlpha = 1;
      }
    }

    if (ds.key === "arcanjo" && ds.wings) {
      for (let i = 0; i < ds.wings.length; i++) {
        const wing = ds.wings[i];
        const bx = i === 0 ? 118 : W - 118;
        const by = GROUND_Y + 24;
        const pct = Math.max(0, wing.hp / wing.maxHp);
        art.rect(ctx, bx - 44, by, 88, 7, "rgba(10,8,10,.7)");
        if (pct > 0) art.rect(ctx, bx - 43, by + 1, 86 * pct, 5, wing.dead ? "#4b4b50" : color);
        ctx.globalAlpha = 0.75;
        ctx.font = "8px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = wing.dead ? "#8a8578" : "#fff0b0";
        ctx.fillText(wing.dead ? "ASA PERDIDA" : "ASA " + (i === 0 ? "ESQUERDA" : "DIREITA"), bx, by - 4);
        ctx.globalAlpha = 1;
      }
    }

    if (ds.key === "corvo" && ds.wind) {
      const dir = ds.wind.dir;
      ctx.globalAlpha = 0.65;
      ctx.font = "9px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#d7e7ff";
      ctx.fillText(dir > 0 ? "VENTO →" : "← VENTO", W / 2, GROUND_Y + 24);
      ctx.globalAlpha = 1;
    }

    if (ds.key === "ferrugem" && ds.anchorPulse > 0) {
      ctx.globalAlpha = 0.7;
      ctx.font = "9px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffc36e";
      ctx.fillText("PUXÃO MAGNÉTICO", W / 2, 34);
      ctx.globalAlpha = 1;
    }

    if (ds.key === "imperador" && ds.portals) {
      for (let i = 0; i < ds.portals.length; i++) {
        const portal = ds.portals[i];
        ctx.globalAlpha = 0.7;
        ctx.font = "9px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = i === 0 ? "#b48cff" : "#7fe6ff";
        ctx.fillText(i === 0 ? "A" : "B", portal.x + portal.w / 2, portal.y - 8);
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();
  }

  function drawDimensionWeather(ctx, level, state, time) {
    const theme = level.def.theme;
    const color = dimensionColor(level);
    ctx.save();
    if (theme === "mountain" || theme === "ruins") {
      for (let i = 0; i < 42; i++) {
        const x = (i * 73 + time * (theme === "mountain" ? 0.34 : 0.08)) % 700 - 30;
        const y = (i * 47 + Math.sin(time * 0.01 + i) * 40) % 360;
        ctx.globalAlpha = 0.1 + (i % 4) * 0.04;
        ctx.fillStyle = theme === "mountain" ? "#e6f0f8" : color;
        ctx.fillRect(x, y, theme === "mountain" ? 3 : 1, 1);
      }
    } else if (theme === "forest") {
      for (let i = 0; i < 22; i++) {
        const x = (i * 71 + Math.sin(time * 0.01 + i) * 18 + 700) % 700;
        const y = 50 + (i * 43 + time * 0.08) % 280;
        ctx.globalAlpha = 0.1 + (i % 3) * 0.04;
        ctx.fillStyle = i % 3 === 0 ? color : "#a9d88e";
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (theme === "mine" || theme === "forge") {
      for (let i = 0; i < 26; i++) {
        const x = (i * 59 + time * 0.1) % 700;
        const y = 360 - ((i * 41 + time * 0.3) % 290);
        ctx.globalAlpha = 0.1 + (i % 4) * 0.04;
        ctx.fillStyle = i % 3 === 0 ? color : "#ff9b4e";
        ctx.fillRect(x, y, 1, 2);
      }
    } else if (theme === "frontier") {
      for (let i = 0; i < 34; i++) {
        const x = (i * 53 + time * 0.06) % 700;
        const y = (i * 37 + time * 0.1) % 390 - 20;
        ctx.globalAlpha = 0.08 + (i % 4) * 0.04;
        ctx.fillStyle = i % 5 === 0 ? color : "#b49a8c";
        ctx.fillRect(x, y, 1, 1);
      }
    } else if (theme === "temple") {
      for (let i = 0; i < 24; i++) {
        const x = (i * 67 + time * 0.02) % 700;
        const y = 50 + (i * 43 + Math.sin(time * 0.01 + i) * 10) % 280;
        ctx.globalAlpha = 0.08 + (i % 3) * 0.04;
        ctx.fillStyle = "#e8d9a8";
        ctx.fillRect(x, y, 1, 1);
      }
    } else if (theme === "desert") {
      for (let i = 0; i < 48; i++) {
        const x = (i * 47 + time * 0.24) % 700;
        const y = (i * 31 + time * 0.1) % 380 - 10;
        ctx.globalAlpha = 0.08 + (i % 4) * 0.03;
        ctx.fillStyle = i % 5 === 0 ? color : "#ffe0a0";
        ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      }
    } else if (theme === "void") {
      for (let i = 0; i < 28; i++) {
        const x = (i * 61 + time * 0.01) % 700;
        const y = 30 + (i * 47) % 290;
        ctx.globalAlpha = 0.1 + (i % 4) * 0.04;
        ctx.fillStyle = i % 3 === 0 ? "#e6d6ff" : color;
        ctx.fillRect(x, y, 1, 1);
      }
    } else if (theme === "celestial") {
      for (let i = 0; i < 24; i++) {
        const x = (i * 71 + time * 0.05) % 700;
        const y = (i * 43 + time * 0.08) % 330;
        ctx.globalAlpha = 0.1 + (i % 3) * 0.04;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 3, 1);
        ctx.fillRect(x + 3, y + 1, 2, 1);
      }
    }
    // brilho colorido na linha do chão
    ctx.globalAlpha = 0.1;
    ctx.fillStyle = color;
    ctx.fillRect(0, GROUND_Y + 42, W, 1);
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawWeather(ctx, level, time, cam) {
    const theme = level.def.theme;
    ctx.save();
    if (theme === "mountain") {
      for (let i = 0; i < 70; i++) {
        const x = ((i * 59 + time * 0.16 - cam * 0.15) % 700 + 700) % 700;
        const y = ((i * 41 + time * 0.5) % 400) - 40;
        ctx.globalAlpha = 0.25 + (i % 4) * 0.1;
        ctx.fillStyle = "#e6f0f8";
        ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 2 : 1);
      }
    } else if (theme === "forest") {
      for (let i = 0; i < 18; i++) {
        const x = ((i * 71 - time * 0.05 - cam * 0.2) % 700 + 700) % 700;
        const y = 70 + (i * 47) % 230 + Math.sin(time * 0.02 + i) * 9;
        ctx.globalAlpha = 0.16 + (i % 3) * 0.08;
        ctx.fillStyle = "#d4efa0";
        ctx.fillRect(x, y, 2, 2);
      }
    } else if (theme === "frontier") {
      for (let i = 0; i < 32; i++) {
        const x = ((i * 37 + time * 0.18) % 680 + 680) % 680;
        const y = ((i * 53 + time * 0.08) % 390) - 20;
        ctx.globalAlpha = 0.2 + (i % 4) * 0.08;
        ctx.fillStyle = i % 4 === 0 ? "#ff9060" : "#b49a8c";
        ctx.fillRect(x, y, i % 7 === 0 ? 2 : 1, 1);
      }
    } else if (theme === "mine") {
      for (let i = 0; i < 22; i++) {
        const x = ((i * 69 - time * 0.08) % 680 + 680) % 680;
        const y = 360 - ((i * 43 + time * 0.3) % 260);
        ctx.globalAlpha = 0.25 + (i % 3) * 0.12;
        ctx.fillStyle = "#ff9954";
        ctx.fillRect(x, y, 1, 2);
      }
    } else if (theme === "forge") {
      for (let i = 0; i < 30; i++) {
        const x = ((i * 53 + time * 0.1) % 680 + 680) % 680;
        const y = 360 - ((i * 37 + time * 0.55) % 300);
        ctx.globalAlpha = 0.2 + (i % 4) * 0.1;
        ctx.fillStyle = i % 3 === 0 ? "#ffd18a" : "#ff8a45";
        ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, 2);
      }
    } else if (theme === "temple") {
      for (let i = 0; i < 24; i++) {
        const x = ((i * 67 - time * 0.03) % 700 + 700) % 700;
        const y = 60 + (i * 43) % 250 + Math.sin(time * 0.015 + i) * 7;
        ctx.globalAlpha = 0.12 + (i % 3) * 0.05;
        ctx.fillStyle = "#e8d9a8";
        ctx.fillRect(x, y, 1, 1);
      }
    } else if (theme === "desert") {
      for (let i = 0; i < 44; i++) {
        const x = ((i * 47 + time * 0.35) % 700 + 700) % 700;
        const y = ((i * 31 + time * 0.12) % 380) - 10;
        ctx.globalAlpha = 0.15 + (i % 4) * 0.06;
        ctx.fillStyle = i % 5 === 0 ? "#7fd8cf" : "#ffe0a0";
        ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      }
    } else if (theme === "void") {
      for (let i = 0; i < 26; i++) {
        const x = ((i * 61 - time * 0.02) % 700 + 700) % 700;
        const y = 30 + (i * 47) % 280;
        ctx.globalAlpha = 0.15 + (i % 4) * 0.08;
        ctx.fillStyle = i % 3 === 0 ? "#e6d6ff" : "#8d6bc7";
        ctx.fillRect(x, y, i % 6 === 0 ? 2 : 1, 1);
      }
    } else if (theme === "celestial") {
      for (let i = 0; i < 20; i++) {
        const x = ((i * 71 + time * 0.07) % 700 + 700) % 700;
        const y = ((i * 43 + time * 0.14) % 330);
        ctx.globalAlpha = 0.18 + (i % 3) * 0.07;
        ctx.fillStyle = "#fff0b0";
        ctx.fillRect(x, y, 3, 1);
        ctx.fillRect(x + 3, y + 1, 2, 1);
      }
    } else {
      for (let i = 0; i < 16; i++) {
        const x = ((i * 89 - time * 0.06) % 700 + 700) % 700;
        const y = ((i * 41 + time * 0.12) % 340);
        ctx.globalAlpha = 0.12 + (i % 3) * 0.05;
        ctx.fillStyle = "#f1e7c8";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.restore();
  }

  function drawScreenLighting(ctx, state) {
    // brilho quente de fogueiras e memórias
    if (!state.level) return;
    const level = state.level;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      if (!cp.lit) continue;
      const sx = cp.x - state.camera.x;
      if (sx < -80 || sx > W + 80) continue;
      const g = ctx.createRadialGradient(sx, cp.y - 30, 4, sx, cp.y - 30, 60);
      g.addColorStop(0, "rgba(255,170,90,.14)");
      g.addColorStop(1, "rgba(255,120,60,0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - 60, cp.y - 90, 120, 120);
    }
    ctx.restore();

    // vinheta
    const vg = ctx.createRadialGradient(320, 180, 180, 320, 180, 400);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,.48)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  function drawBossIntro(ctx, level, state) {
    const b = level.boss;
    if (!b) return;
    const a = Math.min(1, state.bossIntro / 30);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(10,7,6,.55)";
    ctx.fillRect(0, 72, W, 56);
    ctx.fillStyle = "rgba(198,155,75,.55)";
    ctx.fillRect(80, 88, 480, 1);
    ctx.fillRect(80, 112, 480, 1);
    ctx.textAlign = "center";
    ctx.font = "bold 19px 'Courier New', monospace";
    ctx.fillStyle = "#f2d49b";
    ctx.fillText(b.cfg.name.toUpperCase(), 320, 105);
    ctx.font = "10px 'Courier New', monospace";
    ctx.fillStyle = "#b7aa90";
    ctx.fillText(b.cfg.title.toUpperCase(), 320, 120);
    ctx.restore();
  }
})();
