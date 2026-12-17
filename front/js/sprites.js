/* ============================================================
   TERRA PERDIDA — sprites de heróis, monstros, chefes e efeitos
   ============================================================ */
(function () {
  "use strict";
  const TP = (window.TP = window.TP || {});
  const art = TP.art;
  const S = {};

  /* ============================================================
     HERÓIS
     ============================================================ */
  S.drawPlayer = function (ctx, p, time) {
    const char = p.char;
    const pal = char.palette;
    if (p.invuln > 0 && Math.floor(time / 3) % 2 === 0) return;

    art.shadow(ctx, p.x + p.w / 2, p.y + p.h + 1, 11, 0.3);
    ctx.save();
    ctx.translate(Math.round(p.x + p.w / 2), Math.round(p.y));
    ctx.scale(p.facing, 1);

    const moving = p.moving && p.onGround;
    const run = moving ? Math.sin(p.anim * 0.34) : 0;
    const bob = moving ? Math.round(Math.abs(Math.sin(p.anim * 0.34)) * -1) : Math.round(Math.sin(time * 0.06) * 0.6);
    const airborne = !p.onGround;
    const attacking = p.attackTimer > 0;
    const atkProg = attacking ? 1 - (p.attackTimer / p.attackDuration) : 0;

    ctx.translate(0, bob);

    // sombra da capa / manto
    ctx.fillStyle = pal.dark;
    ctx.fillRect(-10, 9, 20, 20);
    if (char.id === "mago") {
      ctx.fillStyle = pal.robe2;
      ctx.fillRect(-12, 10, 24, 20);
      ctx.fillRect(-9 + run * 2, 27, 18, 9);
    } else if (char.id === "viajante") {
      ctx.fillStyle = pal.cloak;
      ctx.fillRect(-11, 10, 22, 18);
      ctx.fillRect(-16, 12, 6, 15);
    } else if (char.id === "guerreiro") {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(-12, 8, 24, 21);
    }

    // pernas
    const legA = moving ? Math.round(run * 4) : (airborne ? -2 : 0);
    const legB = moving ? Math.round(-run * 4) : (airborne ? 2 : 0);
    ctx.fillStyle = pal.boot || pal.dark;
    ctx.fillRect(-7 + legA, 27, 6, 9);
    ctx.fillRect(2 + legB, 27, 6, 9);
    ctx.fillStyle = pal.dark;
    ctx.fillRect(-8 + legA, 34, 8, 3);
    ctx.fillRect(1 + legB, 34, 8, 3);

    // corpo
    if (char.id === "guerreiro") {
      ctx.fillStyle = pal.armor;
      ctx.fillRect(-9, 11, 18, 17);
      ctx.fillStyle = pal.metal;
      ctx.fillRect(-7, 13, 5, 11);
      ctx.fillRect(3, 13, 5, 11);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-8, 23, 16, 4);
      ctx.fillRect(-2, 12, 4, 12);
    } else if (char.id === "mago") {
      ctx.fillStyle = pal.robe;
      ctx.fillRect(-8, 11, 16, 20);
      ctx.fillStyle = pal.robe2;
      ctx.fillRect(-9, 24, 18, 7);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-7, 13, 3, 13);
      ctx.fillRect(-1, 18, 8, 2);
    } else if (char.id === "minerador") {
      ctx.fillStyle = pal.armor;
      ctx.fillRect(-10, 11, 20, 18);
      ctx.fillStyle = pal.metal;
      ctx.fillRect(-9, 13, 6, 9);
      ctx.fillRect(4, 13, 5, 9);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-9, 23, 18, 5);
    } else if (char.id === "arqueira") {
      ctx.fillStyle = pal.tunic;
      ctx.fillRect(-7, 12, 14, 17);
      ctx.fillStyle = pal.hood;
      ctx.fillRect(-9, 12, 5, 14);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-6, 22, 12, 3);
    } else {
      ctx.fillStyle = pal.tunic;
      ctx.fillRect(-7, 12, 14, 16);
      ctx.fillStyle = pal.cloak;
      ctx.fillRect(-9, 13, 4, 15);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-6, 23, 12, 3);
    }

    // cinto
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(-8, 24, 16, 3);
    if (char.id !== "mago") {
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-1, 24, 3, 3);
    }

    // cabeça
    const headY = 1;
    if (char.id === "guerreiro") {
      ctx.fillStyle = pal.skin;
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = pal.armor;
      ctx.fillRect(-7, 0, 14, 7);
      ctx.fillRect(-8, 3, 3, 7);
      ctx.fillRect(5, 3, 3, 7);
      ctx.fillStyle = pal.metal;
      ctx.fillRect(-2, -1, 4, 4);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-1, -5, 2, 5);
      ctx.fillRect(-4, -4, 8, 2);
      ctx.fillStyle = "#17120f";
      ctx.fillRect(-4, 6, 3, 1);
      ctx.fillRect(1, 6, 3, 1);
    } else if (char.id === "mago") {
      ctx.fillStyle = pal.robe2;
      ctx.fillRect(-10, 2, 6, 12);
      ctx.fillRect(4, 2, 6, 12);
      ctx.fillStyle = pal.skin;
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = pal.hair;
      ctx.fillRect(-7, 0, 14, 5);
      ctx.fillRect(-8, 3, 3, 5);
      ctx.fillRect(5, 3, 3, 5);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-5, 11, 10, 1);
      ctx.fillStyle = "#1c1722";
      ctx.fillRect(-4, 6, 2, 1);
      ctx.fillRect(2, 6, 2, 1);
    } else if (char.id === "minerador") {
      ctx.fillStyle = pal.helmet;
      ctx.fillRect(-8, 1, 16, 6);
      ctx.fillRect(-7, -2, 14, 4);
      ctx.fillStyle = pal.metal;
      ctx.fillRect(-3, -3, 6, 3);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-2, -2, 4, 2);
      ctx.fillStyle = pal.skin;
      ctx.fillRect(-5, 5, 10, 7);
      ctx.fillStyle = pal.beard;
      ctx.fillRect(-6, 9, 12, 5);
      ctx.fillRect(-4, 13, 8, 3);
      ctx.fillStyle = "#1c130f";
      ctx.fillRect(-4, 7, 2, 1);
      ctx.fillRect(2, 7, 2, 1);
    } else if (char.id === "arqueira") {
      ctx.fillStyle = pal.hood;
      ctx.fillRect(-8, -1, 16, 6);
      ctx.fillRect(-9, 3, 3, 8);
      ctx.fillRect(6, 3, 3, 8);
      ctx.fillStyle = pal.skin;
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = pal.hair;
      ctx.fillRect(-6, 1, 12, 3);
      ctx.fillRect(4, 3, 3, 10);
      ctx.fillRect(5, 11, 2, 5);
      ctx.fillStyle = "#17120f";
      ctx.fillRect(-4, 6, 2, 1);
      ctx.fillRect(2, 6, 2, 1);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-5, 11, 10, 1);
    } else {
      ctx.fillStyle = pal.cloak;
      ctx.fillRect(-8, -1, 16, 5);
      ctx.fillRect(-9, 3, 3, 9);
      ctx.fillStyle = pal.skin;
      ctx.fillRect(-5, 4, 10, 8);
      ctx.fillStyle = pal.hair;
      ctx.fillRect(-7, 0, 14, 4);
      ctx.fillRect(-8, 3, 3, 6);
      ctx.fillRect(5, 3, 3, 6);
      ctx.fillStyle = "#1b130f";
      ctx.fillRect(-4, 6, 2, 1);
      ctx.fillRect(2, 6, 2, 1);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(-5, 12, 10, 2);
    }

    if (char.outfitPrestige) drawPrestigeSprite(ctx, char, p, time);

    // arma e ataque
    drawHeroWeapon(ctx, char, p, atkProg, attacking, time);

    // poeira / rastro de dash
    if (p.dashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = char.palette.accent;
      ctx.fillRect(-14, 12, 4, 14);
      ctx.fillRect(-20, 17, 4, 9);
      ctx.restore();
    }
    ctx.restore();

    drawOutfitFx(ctx, p, time);

    // escudo de invulnerabilidade logo após o dano
    if (p.invuln > 50 && p.invuln % 8 < 4) {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1;
      ctx.strokeRect(Math.round(p.x) - 3, Math.round(p.y) - 2, p.w + 6, p.h + 4);
      ctx.restore();
    }
  };

  function drawPrestigeSprite(ctx, char, p, time) {
    const pal = char.palette || {};
    const accent = pal.accent || "#ffd36e";
    const metal = pal.metal || "#c9c9d8";
    const dark = pal.dark || "#171410";
    const cloth = pal.hood || pal.cloak || pal.robe2 || pal.armor || "#3a3a42";
    const glow = (char.outfitFx && (char.outfitFx.glow || char.outfitFx.color)) || accent;
    const pulse = 0.65 + Math.sin(time * 0.09) * 0.25;
    switch (char.outfitStyle) {
      case "archaeologist":
        ctx.fillStyle = pal.helmet || "#7a5a38";
        ctx.fillRect(-11, 0, 22, 2);
        ctx.fillRect(-6, -3, 12, 3);
        ctx.fillStyle = accent;
        ctx.fillRect(-10, 2, 20, 1);
        ctx.fillStyle = "#5a3f2a";
        ctx.fillRect(8, 18, 6, 8);
        ctx.fillStyle = accent;
        ctx.fillRect(7, 21, 8, 2);
        break;
      case "mountaineer":
        ctx.fillStyle = "#e8f2f5";
        ctx.fillRect(-9, -3, 18, 3);
        ctx.fillRect(-10, 0, 4, 7);
        ctx.fillRect(6, 0, 4, 7);
        ctx.fillStyle = "#c8d8e0";
        ctx.fillRect(-10, 11, 20, 3);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 20, 3, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case "streetthief":
        ctx.fillStyle = cloth;
        ctx.fillRect(-9, -2, 18, 3);
        ctx.fillRect(-10, 1, 3, 8);
        ctx.fillRect(7, 1, 3, 8);
        ctx.fillStyle = dark;
        ctx.fillRect(-5, 6, 10, 2);
        ctx.fillStyle = accent;
        ctx.fillRect(-5, 8, 10, 1);
        ctx.fillStyle = metal;
        ctx.fillRect(9, 17, 1, 11);
        ctx.fillStyle = accent;
        ctx.fillRect(8, 16, 4, 1);
        break;
      case "stormarcher":
        ctx.fillStyle = cloth;
        ctx.fillRect(-9, -2, 18, 3);
        ctx.fillRect(-10, 1, 3, 8);
        ctx.fillStyle = glow;
        ctx.fillRect(1, 13, 3, 3);
        ctx.fillRect(-1, 16, 3, 3);
        ctx.fillRect(1, 19, 3, 3);
        ctx.fillStyle = "#3a2a20";
        ctx.fillRect(8, 12, 4, 13);
        ctx.fillStyle = accent;
        ctx.fillRect(9, 10, 2, 3);
        break;
      case "northwalker":
        ctx.fillStyle = "#f0f7fa";
        ctx.fillRect(-9, -3, 18, 3);
        ctx.fillRect(-10, 0, 4, 8);
        ctx.fillRect(6, 0, 4, 8);
        ctx.fillStyle = "#d6e8f0";
        ctx.fillRect(-10, 11, 20, 4);
        ctx.fillStyle = accent;
        ctx.fillRect(-8, 24, 16, 2);
        break;
      case "shadowthief":
        ctx.fillStyle = cloth;
        ctx.fillRect(-9, -2, 18, 4);
        ctx.fillRect(-10, 2, 3, 9);
        ctx.fillRect(7, 2, 3, 9);
        ctx.fillStyle = "#2a1a24";
        ctx.fillRect(-6, 6, 12, 2);
        ctx.fillStyle = accent;
        ctx.fillRect(-8, 13, 16, 2);
        ctx.fillStyle = metal;
        ctx.fillRect(9, 16, 1, 12);
        ctx.fillRect(-10, 16, 1, 12);
        break;
      case "arcane":
        ctx.fillStyle = metal;
        ctx.fillRect(-8, -3, 16, 4);
        ctx.fillRect(-10, 0, 3, 4);
        ctx.fillRect(7, 0, 3, 4);
        ctx.fillStyle = accent;
        ctx.fillRect(-1, -6, 2, 4);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = glow;
        ctx.fillRect(-2, 16, 4, 4);
        ctx.globalAlpha = 1;
        break;
      case "nordic":
        ctx.fillStyle = metal;
        ctx.fillRect(-8, -3, 16, 4);
        ctx.fillRect(-10, 0, 3, 4);
        ctx.fillRect(7, 0, 3, 4);
        ctx.fillStyle = accent;
        ctx.fillRect(-1, -5, 2, 3);
        ctx.fillStyle = "#d8e6ec";
        ctx.fillRect(-11, 10, 22, 3);
        ctx.fillRect(-9, 13, 18, 2);
        break;
      case "imperial":
        ctx.fillStyle = accent;
        ctx.fillRect(-7, -4, 14, 2);
        ctx.fillRect(-6, -7, 2, 3);
        ctx.fillRect(-1, -8, 2, 4);
        ctx.fillRect(4, -7, 2, 3);
        ctx.fillStyle = metal;
        ctx.fillRect(-10, 1, 3, 5);
        ctx.fillRect(7, 1, 3, 5);
        ctx.fillStyle = "#6a4a20";
        ctx.fillRect(-10, 12, 20, 16);
        ctx.fillStyle = accent;
        ctx.fillRect(-9, 11, 18, 2);
        break;
      case "time":
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = glow;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 6, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = accent;
        ctx.fillRect(-2, 15, 4, 2);
        ctx.fillRect(-1, 17, 2, 2);
        ctx.fillRect(-2, 19, 4, 2);
        break;
      case "astral":
        ctx.fillStyle = glow;
        ctx.fillRect(-8, -3, 2, 2);
        ctx.fillRect(-2, -5, 2, 2);
        ctx.fillRect(5, -2, 2, 2);
        ctx.fillStyle = accent;
        ctx.fillRect(-8, 1, 16, 2);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = glow;
        ctx.fillRect(-2, 17, 4, 4);
        ctx.globalAlpha = 1;
        break;
      case "flame":
        ctx.fillStyle = glow;
        ctx.fillRect(-7, -3, 2, 4);
        ctx.fillRect(-2, -6, 2, 6);
        ctx.fillRect(3, -3, 2, 4);
        ctx.fillStyle = accent;
        ctx.fillRect(-8, 1, 16, 2);
        ctx.fillStyle = glow;
        ctx.fillRect(-11, 12, 3, 3);
        ctx.fillRect(8, 12, 3, 3);
        break;
      case "runemaster":
        ctx.fillStyle = pal.helmet || "#5a4a6a";
        ctx.fillRect(-8, -3, 16, 4);
        ctx.fillRect(-10, 0, 3, 4);
        ctx.fillRect(7, 0, 3, 4);
        ctx.globalAlpha = pulse;
        ctx.strokeStyle = glow;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-4, 3); ctx.lineTo(-2, 5); ctx.lineTo(-4, 7);
        ctx.moveTo(4, 3); ctx.lineTo(2, 5); ctx.lineTo(4, 7);
        ctx.stroke();
        ctx.fillStyle = glow;
        ctx.fillRect(-2, 16, 4, 4);
        ctx.globalAlpha = 1;
        break;
      case "frostdigger":
        ctx.fillStyle = "#e6f7ff";
        ctx.fillRect(-9, -3, 18, 3);
        ctx.fillRect(-10, 0, 4, 7);
        ctx.fillRect(6, 0, 4, 7);
        ctx.fillStyle = "#c8e0e8";
        ctx.fillRect(-10, 11, 20, 3);
        ctx.strokeStyle = glow;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-8, 19); ctx.lineTo(-6, 16); ctx.lineTo(-4, 19);
        ctx.moveTo(7, 21); ctx.lineTo(9, 18); ctx.lineTo(11, 21);
        ctx.stroke();
        break;
      case "hardminer":
        ctx.fillStyle = pal.helmet || "#8a7a5e";
        ctx.fillRect(-8, -2, 16, 5);
        ctx.fillRect(-10, 1, 3, 4);
        ctx.fillRect(7, 1, 3, 4);
        ctx.fillStyle = metal;
        ctx.fillRect(-3, -4, 6, 3);
        ctx.fillStyle = accent;
        ctx.fillRect(-2, -3, 4, 2);
        ctx.fillStyle = "#6a5238";
        ctx.fillRect(-10, 12, 20, 3);
        ctx.fillStyle = "#c9b08a";
        ctx.fillRect(-9, 15, 18, 2);
        break;
      default:
        break;
    }
  }

  function drawOutfitFx(ctx, p, time) {
    const fx = p.char && p.char.outfitFx;
    if (!fx) return;
    const final = !!p.char.outfitFinal;
    const prestige = !!p.char.outfitPrestige;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;
    const count = final ? 8 : prestige ? 6 : 4;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    if (final || prestige) {
      art.glow(ctx, cx, cy, final ? 34 : 27, fx.glow || fx.color, (final ? 0.13 : 0.1) + Math.sin(time * 0.05) * 0.03);
      ctx.globalAlpha = (final ? 0.18 : 0.13) + Math.sin(time * 0.06) * 0.04;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, (final ? 23 : 18) + Math.sin(time * 0.07) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < count; i++) {
      const a = time * (final ? 0.045 : 0.06) + i * (Math.PI * 2 / count);
      const r = (final ? 20 : prestige ? 16 : 12) + Math.sin(time * 0.07 + i) * 3;
      const x = Math.round(cx + Math.cos(a) * r);
      const y = Math.round(cy + Math.sin(a * 1.2) * r * 0.7);
      const s = final || prestige ? 2 : 1;
      ctx.globalAlpha = 0.5 + Math.sin(time * 0.1 + i) * 0.25;
      ctx.fillStyle = i % 3 === 0 ? (fx.glow || fx.color) : fx.color;
      ctx.fillRect(x, y, s, s);
    }
    if (final) {
      ctx.globalAlpha = 0.5 + Math.sin(time * 0.08) * 0.12;
      ctx.strokeStyle = fx.glow || fx.color;
      ctx.lineWidth = 1;
      const topY = p.y - 7;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 4, topY + 4);
        ctx.lineTo(cx + i * 6, topY - 4 - Math.abs(i));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHeroWeapon(ctx, char, p, prog, attacking, time) {
    const pal = char.palette;
    const cls = p.weapon.cls || char.weaponClass;
    const tier = p.weapon.tier;
    const rar = TP.DATA.RARITIES[p.weapon.rarity];
    const effect = p.weapon.effect;

    if (cls === "sword") {
      // arma em repouso ou golpe
      const swing = attacking ? (-1.25 + prog * 2.25) : -0.45;
      ctx.save();
      ctx.translate(7, 17);
      ctx.rotate(swing);
      art.rect(ctx, -1, -2, 3, 14, "#4b3525");
      art.rect(ctx, -5, 11, 11, 2, rar.color);
      art.rect(ctx, -1, -22, 3, 21, "#d6d4c6");
      art.rect(ctx, 1, -22, 1, 19, "#8f969b");
      ctx.fillStyle = rar.glow;
      ctx.fillRect(-2, -25, 5, 3);
      if (effect === "burn") art.glow(ctx, 1, -18, 16, "#ff9c4f", 0.4);
      if (effect === "lifesteal") art.glow(ctx, 1, -18, 16, "#b27aff", 0.35);
      ctx.restore();
      if (attacking && prog > 0.2 && prog < 0.75) {
        ctx.save();
        ctx.globalAlpha = 0.5 - Math.abs(prog - 0.5);
        ctx.strokeStyle = rar.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(6, 17, 25, -1.4, 0.4);
        ctx.stroke();
        ctx.restore();
      }
    } else if (cls === "pickaxe") {
      const swing = attacking ? (-1.45 + prog * 2.55) : -0.5;
      ctx.save();
      ctx.translate(6, 18);
      ctx.rotate(swing);
      art.rect(ctx, -1, -3, 3, 18, "#5a3f2a");
      ctx.fillStyle = "#979da0";
      ctx.beginPath();
      ctx.moveTo(-11, -3); ctx.lineTo(-5, -8); ctx.lineTo(0, -9);
      ctx.lineTo(5, -8); ctx.lineTo(11, -3); ctx.lineTo(5, -1);
      ctx.lineTo(0, -5); ctx.lineTo(-5, -1);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c6c8c4";
      ctx.beginPath();
      ctx.moveTo(-8, -3); ctx.lineTo(-3, -6); ctx.lineTo(0, -6);
      ctx.lineTo(0, -3); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill();
      art.rect(ctx, -4, -6, 8, 2, rar.color);
      if (effect === "burn") art.glow(ctx, 0, -3, 17, "#ff8f48", 0.35);
      if (effect === "lifesteal") art.glow(ctx, 0, -3, 17, "#a97bff", 0.32);
      ctx.restore();
      if (attacking && prog > 0.25 && prog < 0.8) {
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.strokeStyle = rar.glow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(4, 18, 25, -1.2, 0.9);
        ctx.stroke();
        ctx.restore();
      }
    } else if (cls === "bow") {
      ctx.save();
      ctx.translate(7, 17);
      const pull = attacking ? Math.sin(Math.min(1, prog * 1.4) * Math.PI) * 5 : 0;
      ctx.strokeStyle = "#8c6a44";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 13, -1.35, 1.35);
      ctx.stroke();
      ctx.strokeStyle = "#d2c5a8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(3, -12); ctx.lineTo(3, 12); ctx.stroke();
      if (attacking) {
        art.rect(ctx, 2 - pull, -1, 16, 2, "#e8dfc6");
        art.rect(ctx, 17, -2, 4, 4, rar.color);
      }
      if (tier >= 2) art.glow(ctx, 5, 0, 11, effect === "burn" ? "#ff9c4f" : "#b27aff", 0.25);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(6, 18);
      art.rect(ctx, -1, -19, 3, 35, pal.staff || "#6b4f3a");
      art.rect(ctx, -4, -20, 8, 3, rar.color);
      art.pixelCircle(ctx, 0, -22, 5, rar.dark);
      art.pixelCircle(ctx, 0, -22, 3, rar.color);
      art.pixelCircle(ctx, -1, -23, 1, rar.glow);
      if (attacking) art.glow(ctx, 0, -22, 18, effect === "burn" ? "#ff9c4f" : "#b27aff", 0.45);
      else art.glow(ctx, 0, -22, 9, rar.glow, 0.18 + Math.sin(time * 0.08) * 0.04);
      ctx.restore();
    }
  }

  /* ============================================================
     INIMIGOS
     ============================================================ */
  S.drawEnemy = function (ctx, e, theme) {
    const x = e.x, y = e.y, w = e.w, h = e.h;
    const pal = e.palette || enemyPalette(theme);
    art.shadow(ctx, x + w / 2, y + h + 1, w * 0.45, 0.25);
    ctx.save();
    ctx.translate(Math.round(x + w / 2), Math.round(y));
    ctx.scale(e.dir || 1, 1);
    const walk = Math.sin((e.t || 0) * 0.17);

    if (e.visual === "skeleton") {
      // Esqueleto invocado pelo Rei: ossos claros e aura de brasa.
      art.glow(ctx, 0, 8, 30, "#ff8b52", 0.24);
      const fire = "#ff8b52";
      art.rect(ctx, -8, 15, 4, 10 + walk * 2, "#b8a98a");
      art.rect(ctx, 4, 15, 4, 10 - walk * 2, "#b8a98a");
      art.rect(ctx, -9, 23, 7, 3, "#ded4bd");
      art.rect(ctx, 2, 23, 7, 3, "#ded4bd");
      art.rect(ctx, -9, 9, 18, 3, "#ded4bd");
      art.rect(ctx, -8, 4, 5, 12, "#b8a98a");
      art.rect(ctx, 3, 4, 5, 12, "#b8a98a");
      art.rect(ctx, -7, 6, 14, 2, "#ded4bd");
      art.rect(ctx, -6, 10, 12, 2, "#ded4bd");
      art.rect(ctx, -6, -6, 12, 10, "#ded4bd");
      art.rect(ctx, -7, -4, 14, 3, "#c9bda1");
      art.rect(ctx, -4, -3, 3, 3, "#2a2233");
      art.rect(ctx, 2, -3, 3, 3, "#2a2233");
      art.rect(ctx, -2, 1, 4, 2, "#2a2233");
      art.rect(ctx, -4, 4, 8, 2, "#8d816a");
      // aura e faíscas
      ctx.globalAlpha = 0.7;
      art.rect(ctx, -11, -9, 3, 3, fire);
      art.rect(ctx, 8, -5 + Math.sin(e.t * 0.2) * 2, 3, 4, fire);
      art.rect(ctx, -3, -10, 2, 3, "#ffcf6e");
      ctx.globalAlpha = 1;
      return;
    }

    if (e.type === "walker") {
      art.rect(ctx, -8, 14, 5, 8 + walk * 2, pal.dark);
      art.rect(ctx, 3, 14, 5, 8 - walk * 2, pal.dark);
      art.rect(ctx, -7, 21, 6, 3, pal.dark);
      art.rect(ctx, 2, 21, 6, 3, pal.dark);
      art.rect(ctx, -9, 5, 18, 11, pal.body);
      art.rect(ctx, -7, 3, 14, 4, pal.body2 || pal.body);
      art.rect(ctx, -9, 8, 18, 3, pal.dark);
      art.rect(ctx, 3, 6, 4, 2, pal.eye);
      art.rect(ctx, -7, 11, 9, 1, "rgba(0,0,0,.25)");
      if (theme === "forest") {
        art.rect(ctx, -8, 1, 4, 4, pal.accent);
        art.rect(ctx, 3, 0, 3, 5, pal.accent);
      } else if (theme === "mountain") {
        art.rect(ctx, -7, 2, 3, 3, "#d7e8ef");
        art.rect(ctx, 2, 1, 3, 4, "#d7e8ef");
      } else if (theme === "mine") {
        art.rect(ctx, 4, 4, 4, 1, pal.glow);
        art.rect(ctx, -8, 15, 3, 2, "#855137");
      } else if (theme === "frontier") {
        art.rect(ctx, 2, 3, 5, 1, "#ff8b62");
      } else {
        art.rect(ctx, -8, 2, 3, 3, pal.moss || "#718453");
      }
    } else if (e.type === "flyer") {
      const flap = Math.sin((e.t || 0) * 0.35) * 4;
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.moveTo(-3, 5); ctx.lineTo(-16, 1 - flap); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(3, 5); ctx.lineTo(16, 1 - flap); ctx.lineTo(9, 10); ctx.closePath(); ctx.fill();
      art.rect(ctx, -6, 3, 12, 10, pal.body);
      art.rect(ctx, -4, 1, 8, 5, pal.body2 || pal.body);
      art.rect(ctx, 2, 6, 3, 2, pal.eye);
      art.rect(ctx, -7, 12, 3, 3, pal.dark);
      art.rect(ctx, 4, 12, 3, 3, pal.dark);
      if (theme === "frontier" || theme === "mine") art.glow(ctx, 3, 7, 8, pal.glow, 0.25);
    } else {
      // cuspidor
      const charge = e.charge > 0;
      art.rect(ctx, -7, 12, 14, 11, pal.dark);
      art.rect(ctx, -8, 6, 16, 9, pal.body);
      art.rect(ctx, -6, 3, 12, 5, pal.body2 || pal.body);
      art.rect(ctx, -4, 9, 8, 3, "#211814");
      art.rect(ctx, -2, 10, 4, 2, charge ? "#ffde8a" : pal.eye);
      art.rect(ctx, -10, 15, 4, 6, pal.body);
      art.rect(ctx, 6, 15, 4, 6, pal.body);
      if (charge) art.glow(ctx, 0, 11, 13, pal.glow, 0.45);
      if (theme === "mine") {
        art.rect(ctx, -7, 2, 3, 3, "#a7653b");
        art.rect(ctx, 4, 1, 3, 4, "#a7653b");
      }
    }
    if (e.burn > 0) {
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 3; i++) {
        const fx = -6 + i * 6;
        const fy = 1 - ((e.t * 0.6 + i * 9) % 12);
        ctx.fillStyle = i % 2 ? "#ffad5c" : "#e85e3c";
        ctx.fillRect(fx, fy, 2, 4);
      }
      ctx.globalAlpha = 1;
    }
    if (e.flash > 0) {
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#fff4dc";
      ctx.fillRect(-w / 2, 0, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    if (e.questTarget) {
      const cx = x + w / 2;
      const cy = y + h / 2;
      art.glow(ctx, cx, cy, Math.max(20, w * 0.9), pal.glow || pal.eye, 0.18 + Math.sin((e.t || 0) * 0.08) * 0.05);
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = pal.glow || pal.eye;
      ctx.fillRect(Math.round(cx) - 2, Math.round(y) - 9, 4, 4);
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#f8e6bd";
      ctx.font = "7px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(String(e.name || "ALVO").toUpperCase(), Math.round(cx), Math.round(y) - 14);
      ctx.restore();
    }
  };

  S.drawNpc = function (ctx, npc, time, questState) {
    const pal = npc.palette || {
      skin: "#a66b4b", hair: "#2b1b17", cloth: "#5c4a3a", accent: "#7de7d8", dark: "#241a16"
    };
    const x = npc.x, y = npc.y, w = npc.w, h = npc.h;
    const bob = Math.sin((time || 0) * 0.045) * 1;
    art.shadow(ctx, x + w / 2, y + h + 1, 10, 0.28);
    ctx.save();
    ctx.translate(Math.round(x + w / 2), Math.round(y + bob));

    // corpo / casaco
    art.rect(ctx, -9, 12, 18, 18, pal.dark);
    art.rect(ctx, -7, 12, 14, 17, pal.cloth);
    art.rect(ctx, -8, 25, 16, 5, pal.dark);
    art.rect(ctx, -6, 16, 12, 3, pal.accent);

    // cabeça
    art.rect(ctx, -5, 3, 10, 9, pal.skin);
    art.rect(ctx, -6, 1, 12, 4, pal.hair);
    art.rect(ctx, -7, 4, 2, 5, pal.hair);
    art.rect(ctx, 5, 4, 2, 5, pal.hair);
    art.rect(ctx, -4, 7, 2, 1, "#1b130f");
    art.rect(ctx, 2, 7, 2, 1, "#1b130f");

    if (npc.kind === "scholar") {
      art.rect(ctx, -10, 0, 20, 5, pal.cloth);
      art.rect(ctx, -11, 4, 4, 13, pal.cloth);
      art.rect(ctx, 7, 4, 4, 13, pal.cloth);
      art.rect(ctx, -9, 19, 18, 2, pal.accent);
      art.rect(ctx, 8, 16, 4, 12, "#6b4f3a");
      art.pixelCircle(ctx, 10, 14, 3, pal.accent);
    } else if (npc.kind === "hunter") {
      art.rect(ctx, -9, 0, 18, 4, pal.cloth);
      art.rect(ctx, -10, 3, 3, 9, pal.cloth);
      art.rect(ctx, 7, 3, 3, 9, pal.cloth);
      art.rect(ctx, 3, -4, 3, 7, pal.accent);
      art.rect(ctx, 5, -2, 4, 2, pal.accent);
      ctx.strokeStyle = "#8c6a44";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-10, 20, 8, -1.2, 1.2);
      ctx.stroke();
    } else if (npc.kind === "climber") {
      art.rect(ctx, -7, 1, 14, 3, pal.cloth);
      art.rect(ctx, -6, 6, 12, 3, pal.accent);
      art.rect(ctx, -10, 10, 4, 17, pal.dark);
      art.rect(ctx, 6, 10, 4, 17, pal.dark);
      art.rect(ctx, 9, 6, 2, 28, "#6b4f3a");
    } else if (npc.kind === "miner") {
      art.rect(ctx, -7, 0, 14, 4, pal.cloth);
      art.rect(ctx, -4, -3, 8, 3, "#6b4f3a");
      art.pixelCircle(ctx, 0, 0, 3, pal.accent);
      art.glow(ctx, 0, 0, 9, pal.accent, 0.28);
      art.rect(ctx, -9, 22, 18, 3, pal.accent);
    } else if (npc.kind === "merchant") {
      // Capuz, mochila e lanterna: o mercador carrega a loja nas costas.
      art.rect(ctx, -10, 0, 20, 6, pal.dark);
      art.rect(ctx, -11, 3, 3, 13, pal.dark);
      art.rect(ctx, 8, 3, 3, 13, pal.dark);
      art.rect(ctx, 8, 14, 7, 15, "#5a4128");
      art.rect(ctx, 9, 16, 5, 2, "#8a6a3f");
      art.rect(ctx, 10, 20, 3, 2, pal.accent);
      art.rect(ctx, -14, 22, 4, 7, pal.dark);
      art.rect(ctx, -13, 23, 2, 5, pal.accent);
      art.glow(ctx, -12, 25, 10, pal.accent, 0.22);
      art.pixelCircle(ctx, 0, 18, 2, pal.accent);

      if (npc.style === "desert") {
        art.rect(ctx, -8, 0, 16, 4, pal.cloth);
        art.rect(ctx, -10, 4, 4, 10, pal.cloth);
        art.rect(ctx, -7, 12, 14, 2, pal.accent);
        art.rect(ctx, 10, 7, 2, 7, "#7fd8cf");
        art.glow(ctx, 11, 10, 7, "#7fd8cf", 0.28);
      } else if (npc.style === "void") {
        art.rect(ctx, -6, 4, 12, 5, pal.dark);
        art.rect(ctx, -4, 6, 2, 1, pal.accent);
        art.rect(ctx, 2, 6, 2, 1, pal.accent);
        art.rect(ctx, 0, -8, 2, 6, pal.accent);
        art.glow(ctx, 1, -6, 8, pal.accent, 0.32);
        art.rect(ctx, 9, 8, 3, 10, pal.accent);
      } else if (npc.style === "sky") {
        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -2, 8, -2.7, -0.45);
        ctx.stroke();
        ctx.restore();
        art.rect(ctx, 9, 7, 3, 12, pal.accent);
        art.rect(ctx, 12, 10, 2, 7, pal.accent);
        art.glow(ctx, 10, 12, 9, pal.accent, 0.2);
      }
    } else {
      art.rect(ctx, -8, 0, 16, 5, pal.dark);
      art.rect(ctx, -9, 3, 3, 9, pal.dark);
      art.rect(ctx, 6, 3, 3, 9, pal.dark);
      art.rect(ctx, -2, -7, 4, 8, pal.accent);
      art.rect(ctx, -8, 18, 16, 2, pal.accent);
      art.rect(ctx, 9, 5, 2, 28, "#8a6a3f");
    }
    ctx.restore();

    if (questState || npc.marker) {
      const done = !!(questState && questState.complete);
      const accepted = !!(questState && questState.accepted);
      const mark = npc.marker || (done ? "✦" : "!");
      const color = npc.markerColor || (done ? "#a8d68c" : accepted ? "#ffb066" : "#ffd27a");
      const cx = npc.x + npc.w / 2;
      const cy = npc.y - 9 + Math.sin((time || 0) * 0.08) * 1.5;
      art.glow(ctx, cx, cy + 2, 11, color, 0.16);
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = color;
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(mark, cx, cy + 3);
      ctx.restore();
    }
  };

  function enemyPalette(theme) {
    if (theme === "forest") return { body: "#5e7d4d", body2: "#78935c", dark: "#2c3d27", eye: "#c9e982", glow: "#a5d774", accent: "#8fb16a" };
    if (theme === "mountain") return { body: "#71839a", body2: "#95a6b8", dark: "#334052", eye: "#bfe6ff", glow: "#a9d6ee", accent: "#d8e6f0" };
    if (theme === "mine") return { body: "#8c583e", body2: "#aa6f4b", dark: "#432b22", eye: "#ffb05a", glow: "#ff8b45", accent: "#c99463" };
    if (theme === "frontier") return { body: "#6a4540", body2: "#85564c", dark: "#2c1b1c", eye: "#ff825f", glow: "#ff6e4a", accent: "#9b5e4b" };
    if (theme === "forge") return { body: "#7a5a45", body2: "#9a7458", dark: "#3a2a22", eye: "#ffb066", glow: "#ff8a4e", accent: "#b7825b" };
    if (theme === "temple") return { body: "#8d846c", body2: "#a49a7d", dark: "#453f35", eye: "#8fe6cb", glow: "#8fe6cb", accent: "#d8bd72" };
    if (theme === "desert") return { body: "#c9b184", body2: "#8f7651", dark: "#3b3024", eye: "#ffcf5e", glow: "#7fd8cf", accent: "#e0b45e" };
    if (theme === "void") return { body: "#35254f", body2: "#55368a", dark: "#120f21", eye: "#e6d6ff", glow: "#b48cff", accent: "#8d6bc7" };
    if (theme === "celestial") return { body: "#d8cfb6", body2: "#f0e6d0", dark: "#7c6a8f", eye: "#fff0b0", glow: "#fff0b0", accent: "#f0cf7c" };
    return { body: "#767b69", body2: "#8d9077", dark: "#3f4439", eye: "#83e3d0", glow: "#73cab9", accent: "#99a17d" };
  }

  /* ============================================================
     CHEFES
     ============================================================ */
  S.drawBoss = function (ctx, b, time, alpha) {
    if (b.dead && b.deathTimer > 100) return;
    if (!b.cfg.flying) art.shadow(ctx, b.x + b.w / 2, TP.art.GROUND_Y + 2, b.w * 0.52, 0.35);
    ctx.save();
    ctx.translate(Math.round(b.x + b.w / 2), Math.round(b.y + b.h));
    const tilt = b.state === "charge" ? (b.vx > 0 ? 0.16 : -0.16) : 0;
    ctx.rotate(tilt);
    if (b.facing < 0 && !b.cfg.flying) ctx.scale(-1, 1);
    if (b.flash > 0) ctx.globalAlpha = 0.78 + Math.random() * 0.2;
    if (alpha != null) ctx.globalAlpha = alpha;
    if (b.key === "colosso") drawColosso(ctx, b, time);
    else if (b.key === "vulto") drawVulto(ctx, b, time, alpha);
    else if (b.key === "corvo") drawCorvo(ctx, b, time);
    else if (b.key === "ferrugem") drawFerrugem(ctx, b, time);
    else if (b.key === "titao") drawTitao(ctx, b, time);
    else if (b.key === "guardiao") drawGuardiao(ctx, b, time);
    else if (b.key === "farao") drawFarao(ctx, b, time);
    else if (b.key === "imperador") drawImperador(ctx, b, time);
    else if (b.key === "arcanjo") drawArcanjo(ctx, b, time);
    else drawRei(ctx, b, time);
    ctx.restore();

    if (b.state === "telegraph" && b.timer > 0) {
      const pulse = 0.2 + Math.sin(time * 0.35) * 0.08;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = b.key === "rei" ? "#ff7d5c" : "#ffd18a";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
      ctx.restore();
    }
  };

  function drawColosso(ctx, b, time) {
    const c = b.cfg.colors;
    const raise = b.state === "telegraph" || b.state === "slam" ? Math.sin(time * 0.15) * 3 : 0;
    // pernas
    art.rect(ctx, -34, -34, 24, 34, c.dark);
    art.rect(ctx, 10, -34, 24, 34, c.dark);
    art.rect(ctx, -38, -8, 30, 8, c.stone);
    art.rect(ctx, 8, -8, 32, 8, c.stone);
    // torso
    art.rect(ctx, -30, -80, 60, 49, c.stone);
    art.rect(ctx, -36, -72, 10, 32, c.dark);
    art.rect(ctx, 26, -72, 10, 32, c.dark);
    art.rect(ctx, -24, -86, 48, 12, c.stone);
    // cabeça
    art.rect(ctx, -18, -96, 36, 14, c.stone);
    art.rect(ctx, -14, -100, 28, 5, c.moss);
    art.rect(ctx, -10, -88, 7, 3, c.eye);
    art.rect(ctx, 3, -88, 7, 3, c.eye);
    art.glow(ctx, 0, -86, 22, "#7de7d8", 0.25);
    // rachaduras
    art.rect(ctx, -7, -78, 2, 13, c.crack);
    art.rect(ctx, -5, -70, 10, 2, c.crack);
    art.rect(ctx, 13, -59, 2, 12, c.crack);
    // musgo
    art.rect(ctx, -28, -72, 18, 5, c.moss);
    art.rect(ctx, 14, -52, 14, 4, c.moss);
    art.rect(ctx, -22, -47, 8, 3, c.moss);
    art.rect(ctx, -2, -94, 8, 3, c.moss);
    // braços enormes
    const arm = raise;
    ctx.save();
    ctx.translate(-32, -68 - arm);
    ctx.rotate(0.12 + arm * 0.01);
    art.rect(ctx, -13, 0, 16, 34, c.dark);
    art.rect(ctx, -15, 24, 20, 15, c.stone);
    art.rect(ctx, -17, 33, 9, 8, c.crack);
    ctx.restore();
    ctx.save();
    ctx.translate(31, -68 - arm);
    ctx.rotate(-0.12 - arm * 0.01);
    art.rect(ctx, -3, 0, 16, 34, c.dark);
    art.rect(ctx, -5, 24, 20, 15, c.stone);
    art.rect(ctx, 8, 30, 7, 7, c.crack);
    ctx.restore();
    // runas
    art.rect(ctx, -17, -61, 4, 4, "#d7b56a");
    art.rect(ctx, 10, -45, 4, 4, "#d7b56a");
    if (b.phase === 2) art.glow(ctx, 0, -62, 55, "#7de7d8", 0.12);
  }

  function drawVulto(ctx, b, time, alpha) {
    const c = b.cfg.colors;
    // O alpha recebido do chamador precisa sobreviver aos ajustes internos
    // do sprite: é ele que separa os clones espectrais do Vulto verdadeiro.
    const base = alpha == null ? 1 : alpha;
    const ghost = !!b.ghost;
    const float = Math.sin(time * 0.045) * 3 + (ghost ? Math.sin(time * 0.09 + b.x * 0.05) * 2 : 0);
    ctx.translate(0, float);
    // manto
    ctx.fillStyle = c.cloak2;
    ctx.beginPath();
    ctx.moveTo(-12, -86);
    ctx.lineTo(-26, -54);
    ctx.lineTo(-34, -8);
    ctx.lineTo(-20, -16);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-2, -12);
    ctx.lineTo(6, -2);
    ctx.lineTo(15, -18);
    ctx.lineTo(26, 0);
    ctx.lineTo(28, -48);
    ctx.lineTo(14, -84);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.cloak;
    ctx.beginPath();
    ctx.moveTo(-10, -82);
    ctx.lineTo(-18, -50);
    ctx.lineTo(-12, -10);
    ctx.lineTo(-3, -22);
    ctx.lineTo(5, -8);
    ctx.lineTo(12, -20);
    ctx.lineTo(20, -45);
    ctx.lineTo(10, -82);
    ctx.closePath(); ctx.fill();
    // fissuras de luz
    ctx.globalAlpha = 0.4 * base;
    ctx.fillStyle = c.glow;
    ctx.fillRect(-7, -55, 2, 18);
    ctx.fillRect(4, -42, 2, 12);
    ctx.globalAlpha = base;
    // crânio
    art.rect(ctx, -12, -101, 24, 17, c.bone);
    art.rect(ctx, -9, -84, 18, 6, c.bone);
    art.rect(ctx, -14, -98, 4, 9, c.bone);
    art.rect(ctx, 10, -98, 4, 9, c.bone);
    art.rect(ctx, -8, -94, 5, 4, c.eye);
    art.rect(ctx, 3, -94, 5, 4, c.eye);
    art.glow(ctx, 0, -92, 28, c.eye, 0.25 * base);
    art.rect(ctx, -4, -87, 8, 2, "#2b2620");
    art.rect(ctx, -2, -85, 4, 1, "#2b2620");
    // galhadas
    ctx.strokeStyle = c.bone;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-9, -101); ctx.lineTo(-26, -122); ctx.lineTo(-30, -132);
    ctx.moveTo(-21, -115); ctx.lineTo(-36, -117);
    ctx.moveTo(-17, -108); ctx.lineTo(-27, -104);
    ctx.moveTo(9, -101); ctx.lineTo(26, -123); ctx.lineTo(31, -134);
    ctx.moveTo(21, -116); ctx.lineTo(37, -119);
    ctx.moveTo(16, -108); ctx.lineTo(28, -104);
    ctx.stroke();
    // mãos esqueléticas
    art.rect(ctx, -38, -54, 12, 4, c.bone);
    art.rect(ctx, -41, -50, 3, 9, c.bone);
    art.rect(ctx, -35, -50, 3, 10, c.bone);
    art.rect(ctx, -29, -50, 3, 8, c.bone);
    art.rect(ctx, 27, -54, 12, 4, c.bone);
    art.rect(ctx, 37, -50, 3, 10, c.bone);
    art.rect(ctx, 31, -50, 3, 9, c.bone);
    // névoa
    ctx.globalAlpha = 0.22 * base;
    art.pixelCircle(ctx, 0, -20, 30, c.cloak);
    ctx.globalAlpha = base;
    if (b.phase === 2) art.glow(ctx, 0, -70, 70, c.glow, 0.12 * base);
    if (ghost) {
      // Silhueta Fantasma: contorno claro e cauda de fumaça para o clone
      // nunca se confundir com o Vulto real, que é sólido.
      ctx.save();
      ctx.globalAlpha = 0.5 * base;
      ctx.strokeStyle = "#b9f2d0";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(-16, -104, 32, 26);
      ctx.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const wx = Math.sin(time * 0.05 + k * 1.8 + b.x * 0.03) * (10 + k * 4);
        const wy = -8 + k * 5 + Math.sin(time * 0.08 + k) * 2;
        art.rect(ctx, wx - 2, wy, 4, 3, k % 2 ? "#9be8a8" : "#bfe8d6");
      }
      ctx.restore();
    }
  }

  function drawCorvo(ctx, b, time) {
    const c = b.cfg.colors;
    const flap = Math.sin(time * 0.12) * 14;
    const hover = Math.sin(time * 0.04) * 2;
    ctx.translate(0, hover);
    // asas
    ctx.fillStyle = c.feather2;
    ctx.beginPath();
    ctx.moveTo(-8, -38);
    ctx.lineTo(-70, -48 - flap);
    ctx.lineTo(-56, -18 - flap * 0.5);
    ctx.lineTo(-70, -6 + flap * 0.3);
    ctx.lineTo(-24, -18);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(8, -38);
    ctx.lineTo(70, -48 - flap);
    ctx.lineTo(56, -18 - flap * 0.5);
    ctx.lineTo(70, -6 + flap * 0.3);
    ctx.lineTo(24, -18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.wing;
    ctx.beginPath();
    ctx.moveTo(-10, -36); ctx.lineTo(-52, -42 - flap); ctx.lineTo(-42, -22 - flap * 0.4);
    ctx.lineTo(-20, -22); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(10, -36); ctx.lineTo(52, -42 - flap); ctx.lineTo(42, -22 - flap * 0.4);
    ctx.lineTo(20, -22); ctx.closePath(); ctx.fill();
    // penas
    ctx.strokeStyle = "rgba(180,195,220,.16)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-20 - i * 8, -29 - i * 3);
      ctx.lineTo(-45 - i * 5, -22 - i * 4 - flap * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(20 + i * 8, -29 - i * 3);
      ctx.lineTo(45 + i * 5, -22 - i * 4 - flap * 0.5);
      ctx.stroke();
    }
    // corpo
    ctx.fillStyle = c.feather;
    ctx.beginPath();
    ctx.moveTo(-22, -20); ctx.lineTo(-16, -50); ctx.lineTo(0, -58); ctx.lineTo(18, -50);
    ctx.lineTo(24, -20); ctx.lineTo(10, -2); ctx.lineTo(-8, -2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.feather2;
    ctx.fillRect(-12, -30, 24, 24);
    // cabeça
    art.rect(ctx, -17, -62, 30, 18, c.feather);
    art.rect(ctx, -12, -66, 22, 6, c.feather2);
    // bico
    ctx.fillStyle = c.beak;
    ctx.beginPath();
    ctx.moveTo(12, -55); ctx.lineTo(35, -48); ctx.lineTo(14, -42); ctx.closePath(); ctx.fill();
    // olho vermelho
    art.rect(ctx, 5, -58, 7, 4, c.eye);
    art.glow(ctx, 8, -56, 24, c.eye, 0.3);
    // garras
    ctx.strokeStyle = c.beak;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -2); ctx.lineTo(-14, 4); ctx.moveTo(-6, -2); ctx.lineTo(-6, 5);
    ctx.moveTo(10, -2); ctx.lineTo(14, 4); ctx.moveTo(6, -2); ctx.lineTo(6, 5);
    ctx.stroke();
    if (b.phase === 2) art.glow(ctx, 0, -35, 82, "#ff5d54", 0.08);
  }

  function drawFerrugem(ctx, b, time) {
    const c = b.cfg.colors;
    const twitch = Math.sin(time * 0.16) * 2;
    // patas
    ctx.strokeStyle = c.metal;
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const sx = -30 + i * 30;
      const sway = Math.sin(time * 0.08 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(sx, -26);
      ctx.lineTo(sx - 22 - i * 4, -10);
      ctx.lineTo(sx - 32 - i * 5 + sway, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx, -26);
      ctx.lineTo(sx + 22 + i * 4, -10);
      ctx.lineTo(sx + 32 + i * 5 - sway, 0);
      ctx.stroke();
    }
    // corpo
    ctx.fillStyle = c.rust;
    ctx.beginPath();
    ctx.ellipse(0, -40, 44, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.metal;
    ctx.beginPath();
    ctx.ellipse(0, -44, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    // placas
    art.rect(ctx, -36, -54, 20, 6, c.rust);
    art.rect(ctx, 14, -38, 22, 5, c.rust);
    art.rect(ctx, -18, -58, 10, 4, "#a86a45");
    // núcleo
    art.pixelCircle(ctx, 0, -42, 13, "#2b1812");
    art.pixelCircle(ctx, 0, -42, 9, c.core);
    art.pixelCircle(ctx, -2, -44, 4, c.glow);
    art.glow(ctx, 0, -42, 55, c.glow, 0.22 + Math.sin(time * 0.08) * 0.05);
    // cabeça / pinças
    art.rect(ctx, -18, -65, 36, 18, c.metal);
    art.rect(ctx, -14, -70, 28, 8, c.rust);
    art.rect(ctx, -11, -61, 8, 4, c.eye);
    art.rect(ctx, 3, -61, 8, 4, c.eye);
    art.glow(ctx, 0, -59, 20, c.eye, 0.2);
    ctx.fillStyle = c.metal;
    ctx.beginPath();
    ctx.moveTo(-17, -66); ctx.lineTo(-34, -74); ctx.lineTo(-30, -58); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(17, -66); ctx.lineTo(34, -74); ctx.lineTo(30, -58); ctx.closePath(); ctx.fill();
    // chaminé
    art.rect(ctx, 22, -78, 8, 22, c.dark);
    art.rect(ctx, 20, -80, 12, 4, c.rust);
    // fumaça
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.18 - i * 0.03;
      art.pixelCircle(ctx, 26 + Math.sin(time * 0.02 + i) * 5, -90 - i * 10, 5 + i * 2, "#b6a79c");
    }
    ctx.globalAlpha = 1;
    // rachaduras de ferrugem
    art.rect(ctx, -28, -32, 16, 2, c.dark);
    art.rect(ctx, 10, -24, 12, 2, c.dark);
    if (twitch > 1.5) art.rect(ctx, -5, -30, 2, 4, c.eye);
    if (b.phase === 2) art.glow(ctx, 0, -40, 83, c.core, 0.1);
  }

  function drawRei(ctx, b, time) {
    const c = b.cfg.colors;
    const phase2 = b.phase === 2;
    const breath = Math.sin(time * 0.05) * 1.5;
    // capa
    ctx.fillStyle = c.cape;
    ctx.beginPath();
    ctx.moveTo(-22, -80);
    ctx.lineTo(-42 - Math.sin(time * 0.04) * 4, -34);
    ctx.lineTo(-34, -6);
    ctx.lineTo(-8, -18);
    ctx.lineTo(4, -4);
    ctx.lineTo(30, -22);
    ctx.lineTo(38, -44);
    ctx.lineTo(20, -80);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(30,10,12,.4)";
    ctx.fillRect(-30, -68, 12, 38);
    // pernas
    art.rect(ctx, -18, -32, 14, 32, c.armor);
    art.rect(ctx, 4, -32, 14, 32, c.armor);
    art.rect(ctx, -20, -9, 18, 9, "#0e0d10");
    art.rect(ctx, 2, -9, 20, 9, "#0e0d10");
    art.rect(ctx, -18, -17, 14, 3, c.gold);
    art.rect(ctx, 4, -17, 14, 3, c.gold);
    // torso
    art.rect(ctx, -22, -79, 44, 49, c.armor);
    art.rect(ctx, -16, -73, 32, 20, "#25232a");
    art.rect(ctx, -2, -72, 4, 36, c.gold);
    art.rect(ctx, -20, -39, 40, 5, c.gold);
    // ombreiras
    ctx.fillStyle = c.armor;
    ctx.beginPath(); ctx.moveTo(-22, -78); ctx.lineTo(-37, -70); ctx.lineTo(-34, -54); ctx.lineTo(-18, -58); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -78); ctx.lineTo(37, -70); ctx.lineTo(34, -54); ctx.lineTo(18, -58); ctx.closePath(); ctx.fill();
    art.rect(ctx, -36, -68, 4, 9, c.gold);
    art.rect(ctx, 32, -68, 4, 9, c.gold);
    // cabeça/elmo
    art.rect(ctx, -14, -97, 28, 19, c.armor);
    art.rect(ctx, -11, -93, 22, 3, "#0e0d10");
    art.rect(ctx, -8, -88, 5, 3, c.eye);
    art.rect(ctx, 3, -88, 5, 3, c.eye);
    art.glow(ctx, 0, -86, 20, c.eye, 0.22);
    // coroa
    art.rect(ctx, -15, -104, 30, 7, c.crown);
    art.rect(ctx, -15, -111, 5, 8, c.crown);
    art.rect(ctx, -4, -115, 6, 12, c.crown);
    art.rect(ctx, 9, -110, 5, 7, c.crown);
    art.pixelCircle(ctx, 0, -112, 2, "#ffdf9c");
    // espada longa
    ctx.save();
    ctx.translate(30, -56);
    ctx.rotate(b.state === "telegraph" ? -0.7 : 0.22);
    art.rect(ctx, -2, 0, 5, 17, "#3a2a20");
    art.rect(ctx, -8, -3, 17, 4, c.gold);
    art.rect(ctx, -2, -62, 4, 60, "#c7c5bd");
    art.rect(ctx, 1, -62, 2, 58, "#7d8087");
    ctx.fillStyle = "#e4e0d4";
    ctx.beginPath(); ctx.moveTo(-2, -62); ctx.lineTo(0, -73); ctx.lineTo(2, -62); ctx.closePath(); ctx.fill();
    if (phase2) art.glow(ctx, 0, -40, 30, "#ff6a52", 0.28);
    ctx.restore();
    // aura da fase 2
    if (phase2) {
      art.glow(ctx, 0, -55, 85, "#ff5d3a", 0.13);
      for (let i = 0; i < 8; i++) {
        const a = time * 0.03 + (i / 8) * Math.PI * 2;
        const x = Math.cos(a) * (36 + (i % 3) * 8);
        const y = -55 + Math.sin(a) * (42 + (i % 2) * 12);
        ctx.globalAlpha = 0.3 + Math.sin(time * 0.1 + i) * 0.15;
        ctx.fillStyle = i % 2 ? "#ff8d5c" : "#a8362c";
        ctx.fillRect(x, y, 2, 5);
      }
      ctx.globalAlpha = 1;
    }
    // respiração
    ctx.globalAlpha = 0.08;
    art.rect(ctx, -22, -79 + breath, 44, 2, "#ffb06e");
    ctx.globalAlpha = 1;
  }

  function drawTitao(ctx, b, time) {
    const c = b.cfg.colors;
    const pulse = Math.sin(time * 0.07) * 2;
    const step = Math.sin(time * 0.06) * 4;
    // pernas hidráulicas
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = 8;
    for (let i = 0; i < 2; i++) {
      const sx = -28 + i * 56;
      ctx.beginPath();
      ctx.moveTo(sx, -34);
      ctx.lineTo(sx - 16 - i * 4, -16);
      ctx.lineTo(sx - 24 - i * 5 + step, 0);
      ctx.stroke();
      ctx.fillStyle = c.metal;
      ctx.fillRect(sx - 32 - i * 5 + step, -6, 18, 7);
    }
    // torso
    art.rect(ctx, -42, -76, 84, 44, c.metal);
    art.rect(ctx, -34, -70, 68, 22, c.dark);
    art.rect(ctx, -10, -72, 20, 36, c.rust);
    art.rect(ctx, -38, -78, 76, 7, c.rust);
    // placas e parafusos
    art.rect(ctx, -32, -62, 10, 4, "#b58a62");
    art.rect(ctx, 22, -62, 10, 4, "#b58a62");
    art.rect(ctx, -28, -48, 8, 3, c.dark);
    art.rect(ctx, 20, -48, 8, 3, c.dark);
    // núcleo
    art.pixelCircle(ctx, 0, -53, 15, "#1a100c");
    art.pixelCircle(ctx, 0, -53, 10, c.core);
    art.pixelCircle(ctx, -2, -55, 4, c.glow);
    art.glow(ctx, 0, -53, 58 + pulse, c.glow, 0.18);
    // cabeça
    art.rect(ctx, -22, -93, 44, 20, c.metal);
    art.rect(ctx, -16, -98, 32, 7, c.rust);
    art.rect(ctx, -12, -88, 8, 4, c.eye);
    art.rect(ctx, 4, -88, 8, 4, c.eye);
    art.glow(ctx, 0, -86, 24, c.eye, 0.24);
    // chaminés
    art.rect(ctx, -38, -96, 8, 22, c.dark);
    art.rect(ctx, 30, -92, 8, 18, c.dark);
    ctx.globalAlpha = 0.2;
    for (let i = 0; i < 3; i++) {
      art.pixelCircle(ctx, -34 + Math.sin(time * 0.03 + i) * 5, -104 - i * 8, 5 + i * 2, "#c7a58c");
      art.pixelCircle(ctx, 34 + Math.sin(time * 0.025 + i) * 4, -100 - i * 7, 4 + i * 2, "#c7a58c");
    }
    ctx.globalAlpha = 1;
    // braço-martelo
    ctx.save();
    ctx.translate(44, -64);
    ctx.rotate(b.state === "telegraph" ? -0.5 : 0.18);
    art.rect(ctx, -4, 0, 9, 34, c.dark);
    art.rect(ctx, -12, 32, 26, 16, c.rust);
    art.rect(ctx, -8, 35, 18, 5, c.metal);
    if (b.phase === 2) art.glow(ctx, 0, 36, 26, c.core, 0.2);
    ctx.restore();
    if (b.phase === 2) art.glow(ctx, 0, -50, 92, c.core, 0.12);
  }

  function drawGuardiao(ctx, b, time) {
    const c = b.cfg.colors;
    // pernas
    art.rect(ctx, -28, -34, 20, 34, c.dark);
    art.rect(ctx, 8, -34, 20, 34, c.dark);
    art.rect(ctx, -30, -8, 24, 8, c.stone);
    art.rect(ctx, 6, -8, 24, 8, c.stone);
    // torso de pedra
    art.rect(ctx, -34, -78, 68, 48, c.stone);
    art.rect(ctx, -28, -74, 56, 18, c.dark);
    art.rect(ctx, -6, -76, 12, 38, c.moss);
    art.rect(ctx, -30, -80, 60, 6, c.gold);
    // rachaduras
    art.rect(ctx, -22, -62, 3, 14, c.dark);
    art.rect(ctx, -19, -52, 10, 3, c.dark);
    art.rect(ctx, 12, -70, 3, 18, c.dark);
    // ombreiras
    ctx.fillStyle = c.dark;
    ctx.beginPath(); ctx.moveTo(-34, -76); ctx.lineTo(-48, -66); ctx.lineTo(-42, -48); ctx.lineTo(-26, -54); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(34, -76); ctx.lineTo(48, -66); ctx.lineTo(42, -48); ctx.lineTo(26, -54); ctx.closePath(); ctx.fill();
    art.rect(ctx, -46, -62, 4, 9, c.gold);
    art.rect(ctx, 42, -62, 4, 9, c.gold);
    // cabeça
    art.rect(ctx, -20, -98, 40, 22, c.stone);
    art.rect(ctx, -16, -101, 32, 6, c.gold);
    art.rect(ctx, -12, -90, 7, 4, c.eye);
    art.rect(ctx, 5, -90, 7, 4, c.eye);
    art.glow(ctx, 0, -88, 24, c.eye, 0.18);
    // barba de pedra
    art.rect(ctx, -13, -80, 26, 4, c.moss);
    // escudo
    ctx.save();
    ctx.translate(-46, -56);
    ctx.fillStyle = c.dark;
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(24, -14); ctx.lineTo(22, 20); ctx.lineTo(0, 32); ctx.lineTo(-22, 20); ctx.lineTo(-24, -14);
    ctx.closePath(); ctx.fill();
    art.rect(ctx, -10, -10, 20, 18, c.stone);
    art.rect(ctx, -2, -18, 4, 34, c.gold);
    ctx.restore();
    // lança
    ctx.save();
    ctx.translate(44, -58);
    ctx.rotate(b.state === "telegraph" ? -0.5 : -0.08);
    art.rect(ctx, -2, -52, 4, 82, "#6b5a3d");
    ctx.fillStyle = "#d8c58a";
    ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(0, -74); ctx.lineTo(6, -52); ctx.closePath(); ctx.fill();
    if (b.phase === 2) art.glow(ctx, 0, -60, 26, c.gold, 0.2);
    ctx.restore();
    // poeira
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 5; i++) {
      art.pixelCircle(ctx, -30 + i * 15, -10 + Math.sin(time * 0.05 + i) * 3, 4 + (i % 2) * 2, c.gold);
    }
    ctx.globalAlpha = 1;
    if (b.phase === 2) art.glow(ctx, 0, -50, 86, c.eye, 0.1);
  }

  function drawFarao(ctx, b, time) {
    const c = b.cfg.colors;
    const float = Math.sin(time * 0.05) * 3;
    // pernas / faixas
    art.rect(ctx, -20, -34 + float, 14, 34, c.bandage2);
    art.rect(ctx, 6, -34 + float, 14, 34, c.bandage2);
    art.rect(ctx, -24, -8 + float, 20, 8, c.gold);
    art.rect(ctx, 4, -8 + float, 20, 8, c.gold);
    // torso
    art.rect(ctx, -28, -76 + float, 56, 45, c.bandage);
    art.rect(ctx, -24, -70 + float, 48, 8, c.bandage2);
    art.rect(ctx, -24, -54 + float, 48, 7, c.bandage2);
    art.rect(ctx, -24, -38 + float, 48, 5, c.bandage2);
    // colar
    art.rect(ctx, -22, -78 + float, 44, 6, c.gold);
    art.pixelCircle(ctx, 0, -75 + float, 4, c.glass);
    // braços
    art.rect(ctx, -40, -72 + float, 12, 38, c.bandage2);
    art.rect(ctx, 28, -72 + float, 12, 38, c.bandage2);
    art.rect(ctx, -42, -38 + float, 14, 7, c.gold);
    art.rect(ctx, 28, -38 + float, 14, 7, c.gold);
    // cabeça
    art.rect(ctx, -17, -95 + float, 34, 22, c.bandage);
    art.rect(ctx, -14, -92 + float, 28, 5, c.bandage2);
    art.rect(ctx, -9, -86 + float, 6, 3, c.eye);
    art.rect(ctx, 4, -86 + float, 6, 3, c.eye);
    art.glow(ctx, 0, -85 + float, 18, c.eye, 0.2);
    // nemes
    art.rect(ctx, -24, -101 + float, 48, 7, c.gold);
    art.rect(ctx, -20, -107 + float, 40, 7, c.gold);
    art.rect(ctx, -26, -96 + float, 8, 22, c.gold);
    art.rect(ctx, 18, -96 + float, 8, 22, c.gold);
    art.rect(ctx, -2, -110 + float, 4, 10, c.glass);
    // cajado de vidro
    ctx.save();
    ctx.translate(36, -58 + float);
    ctx.rotate(b.state === "telegraph" ? -0.35 : 0.1);
    art.rect(ctx, -2, -34, 4, 74, c.gold);
    art.pixelCircle(ctx, 0, -38, 10, c.glass);
    art.pixelCircle(ctx, -2, -40, 4, "#e9ffff");
    art.glow(ctx, 0, -38, 28, c.glass, 0.22);
    ctx.restore();
    // escaravelhos de vidro
    for (let i = 0; i < 4; i++) {
      const a = time * 0.03 + i * 1.7;
      const x = Math.cos(a) * (38 + i * 5);
      const y = -52 + Math.sin(a * 1.3) * 24 + float;
      ctx.fillStyle = c.glass;
      ctx.fillRect(x, y, 4, 3);
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(x + 1, y - 1, 1, 1);
    }
    if (b.phase === 2) art.glow(ctx, 0, -50 + float, 84, c.glass, 0.12);
  }

  function drawImperador(ctx, b, time) {
    const c = b.cfg.colors;
    const float = Math.sin(time * 0.045) * 5;
    // manto flutuante
    ctx.fillStyle = c.cloak;
    ctx.beginPath();
    ctx.moveTo(-26, -78 + float);
    ctx.lineTo(-54 - Math.sin(time * 0.04) * 6, -30 + float);
    ctx.lineTo(-38, -2 + float);
    ctx.lineTo(-10, -18 + float);
    ctx.lineTo(6, -4 + float);
    ctx.lineTo(38, -22 + float);
    ctx.lineTo(52, -42 + float);
    ctx.lineTo(24, -78 + float);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = c.cloak2;
    ctx.beginPath();
    ctx.moveTo(-18, -70 + float);
    ctx.lineTo(-34, -28 + float);
    ctx.lineTo(-18, -14 + float);
    ctx.lineTo(0, -48 + float);
    ctx.lineTo(18, -12 + float);
    ctx.lineTo(34, -30 + float);
    ctx.lineTo(16, -70 + float);
    ctx.closePath(); ctx.fill();
    // torso
    art.rect(ctx, -20, -82 + float, 40, 42, c.cloak2);
    art.rect(ctx, -14, -76 + float, 28, 8, c.gold);
    art.rect(ctx, -2, -74 + float, 4, 30, c.gold);
    // ombreiras
    ctx.fillStyle = c.void;
    ctx.beginPath(); ctx.moveTo(-20, -80 + float); ctx.lineTo(-38, -70 + float); ctx.lineTo(-30, -52 + float); ctx.lineTo(-14, -60 + float); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -80 + float); ctx.lineTo(38, -70 + float); ctx.lineTo(30, -52 + float); ctx.lineTo(14, -60 + float); ctx.closePath(); ctx.fill();
    // cabeça
    art.rect(ctx, -14, -100 + float, 28, 20, c.cloak2);
    art.rect(ctx, -10, -96 + float, 20, 4, c.void);
    art.rect(ctx, -7, -89 + float, 5, 3, c.eye);
    art.rect(ctx, 2, -89 + float, 5, 3, c.eye);
    art.glow(ctx, 0, -88 + float, 20, c.eye, 0.18);
    // coroa de vazio
    art.rect(ctx, -16, -108 + float, 32, 5, c.gold);
    art.rect(ctx, -14, -116 + float, 4, 9, c.gold);
    art.rect(ctx, -3, -120 + float, 6, 13, c.gold);
    art.rect(ctx, 10, -114 + float, 4, 7, c.gold);
    art.pixelCircle(ctx, 0, -118 + float, 3, c.glow);
    // orbe
    art.pixelCircle(ctx, 0, -58 + float, 13, "#0b0814");
    art.pixelCircle(ctx, 0, -58 + float, 8, c.void);
    art.pixelCircle(ctx, -2, -60 + float, 3, c.eye);
    art.glow(ctx, 0, -58 + float, 44, c.glow, 0.2);
    // tentáculos de vazio
    ctx.strokeStyle = c.glow;
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = time * 0.03 + i * 1.25;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 22, -54 + float + Math.sin(a) * 18);
      ctx.lineTo(Math.cos(a) * 42, -34 + float + Math.sin(a) * 28);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (b.phase === 2) art.glow(ctx, 0, -56 + float, 100, c.glow, 0.1);
  }

  function drawArcanjo(ctx, b, time) {
    const c = b.cfg.colors;
    const float = Math.sin(time * 0.04) * 4;
    const wingSwing = Math.sin(time * 0.05) * 8;
    // asas (as quebradas viram tocos de pena)
    const broken = b.brokenWingSides || [];
    ctx.save();
    ctx.translate(0, -62 + float);
    for (let side = -1; side <= 1; side += 2) {
      if (broken.indexOf(side) >= 0) {
        ctx.fillStyle = c.wing2;
        for (let f = 0; f < 2; f++) {
          ctx.beginPath();
          ctx.moveTo(side * 10, 0);
          ctx.lineTo(side * (22 + f * 8), -6 - f * 4);
          ctx.lineTo(side * (30 + f * 6), 4 + f * 3);
          ctx.lineTo(side * (16 + f * 4), 8);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = f % 2 ? c.wing : c.wing2;
        }
        ctx.fillStyle = c.dark;
        art.rect(ctx, side * 14 - 3, -4, 6, 9, c.dark);
        continue;
      }
      ctx.fillStyle = c.wing;
      for (let f = 0; f < 5; f++) {
        ctx.beginPath();
        ctx.moveTo(side * 12, 0);
        ctx.lineTo(side * (30 + f * 14), -22 - f * 7 + wingSwing * (f / 5));
        ctx.lineTo(side * (42 + f * 16), -2 - f * 5 + wingSwing * (f / 5));
        ctx.lineTo(side * (24 + f * 12), 12 - f * 2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = f % 2 ? c.wing2 : c.wing;
      }
    }
    ctx.restore();
    // robe
    ctx.fillStyle = c.robe;
    ctx.beginPath();
    ctx.moveTo(-24, -74 + float);
    ctx.lineTo(-34, -18 + float);
    ctx.lineTo(-18, -6 + float);
    ctx.lineTo(0, -22 + float);
    ctx.lineTo(18, -6 + float);
    ctx.lineTo(34, -18 + float);
    ctx.lineTo(24, -74 + float);
    ctx.closePath(); ctx.fill();
    art.rect(ctx, -18, -70 + float, 36, 34, c.dark);
    art.rect(ctx, -2, -72 + float, 4, 42, c.gold);
    // torso / ombros
    art.rect(ctx, -20, -82 + float, 40, 18, c.robe);
    art.rect(ctx, -24, -80 + float, 8, 22, c.gold);
    art.rect(ctx, 16, -80 + float, 8, 22, c.gold);
    // cabeça
    art.rect(ctx, -12, -100 + float, 24, 20, "#d8c7a8");
    art.rect(ctx, -8, -95 + float, 5, 3, c.eye);
    art.rect(ctx, 3, -95 + float, 5, 3, c.eye);
    art.glow(ctx, 0, -94 + float, 18, c.eye, 0.16);
    // cabelo / auréola
    art.rect(ctx, -14, -104 + float, 28, 6, c.wing2);
    ctx.strokeStyle = c.halo;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -116 + float, 22, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    art.glow(ctx, 0, -116 + float, 34, c.halo, 0.18);
    // lança de luz
    ctx.save();
    ctx.translate(40, -58 + float);
    ctx.rotate(b.state === "telegraph" ? -0.5 : 0.08);
    art.rect(ctx, -2, -46, 4, 84, c.gold);
    ctx.fillStyle = c.halo;
    ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(0, -72); ctx.lineTo(8, -46); ctx.closePath(); ctx.fill();
    art.glow(ctx, 0, -58, 30, c.halo, 0.2);
    ctx.restore();
    // penas soltas
    for (let i = 0; i < 7; i++) {
      const a = time * 0.025 + i * 0.9;
      const x = Math.cos(a) * (38 + (i % 3) * 8);
      const y = -46 + float + Math.sin(a * 1.4) * 28;
      ctx.globalAlpha = 0.3 + (i % 3) * 0.08;
      ctx.fillStyle = i % 2 ? c.halo : c.wing;
      ctx.fillRect(x, y, 4, 2);
    }
    ctx.globalAlpha = 1;
    if (b.phase === 2) art.glow(ctx, 0, -58 + float, 112, c.halo, 0.12);
  }

  /* ============================================================
     PROJÉTEIS
     ============================================================ */
  S.drawProjectile = function (ctx, pr, time) {
    const x = Math.round(pr.x), y = Math.round(pr.y);
    if (pr.kind === "arrow") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(pr.vy || 0, pr.vx || 1));
      art.rect(ctx, -7, -1, 14, 2, "#d9cda9");
      art.rect(ctx, 5, -2, 4, 4, "#e7dfc7");
      art.rect(ctx, -9, -3, 3, 6, pr.color || "#c9a15e");
      art.rect(ctx, -12, -1, 4, 1, "rgba(220,235,220,.4)");
      ctx.restore();
      return;
    }
    if (pr.kind === "pickaxe") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(pr.vy || 0, pr.vx || 1) + Math.PI * 0.25);
      // cabo de madeira
      art.rect(ctx, -11, -1, 15, 3, "#8a6b45");
      art.rect(ctx, -11, -1, 15, 1, "#a07f52");
      // cabeça de ferro
      art.rect(ctx, 3, -7, 5, 15, "#b9b09a");
      art.rect(ctx, 4, -8, 8, 3, "#d6cdb6");
      art.rect(ctx, 4, 6, 8, 3, "#d6cdb6");
      art.rect(ctx, 4, -2, 2, 5, "#8d8676");
      ctx.restore();
      return;
    }
    if (pr.kind === "spell") {
      art.glow(ctx, x, y, 22, pr.color || "#c9a6ff", 0.4);
      art.pixelCircle(ctx, x, y, pr.r || 5, pr.color || "#a988e8");
      art.pixelCircle(ctx, x - 1, y - 1, Math.max(2, (pr.r || 5) - 3), "#f1e7ff");
      return;
    }
    if (pr.kind === "rock") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.08);
      ctx.fillStyle = pr.color || "#8d8063";
      ctx.beginPath();
      ctx.moveTo(-7, -5); ctx.lineTo(2, -8); ctx.lineTo(8, -2); ctx.lineTo(5, 6); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect(-3, -4, 5, 2);
      ctx.restore();
      return;
    }
    if (pr.kind === "feather") {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((pr.rot || 0) + time * 0.14);
      ctx.fillStyle = pr.color || "#8fa3bd";
      ctx.beginPath();
      ctx.moveTo(-6, 1); ctx.lineTo(2, -4); ctx.lineTo(7, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(15,18,26,.35)";
      ctx.fillRect(-2, 0, 1, 10);
      ctx.restore();
      return;
    }
    if (pr.kind === "shock") {
      const w = pr.w || 34, h = pr.h || 38;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = pr.color || "#e6ad64";
      for (let i = 0; i < 4; i++) {
        const sx = x - w / 2 + i * (w / 4);
        const hh = h * (0.55 + (i % 2) * 0.35);
        ctx.beginPath();
        ctx.moveTo(sx, y + h);
        ctx.lineTo(sx + w / 8, y + h - hh);
        ctx.lineTo(sx + w / 4, y + h);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#fff0c4";
      ctx.fillRect(x - w / 2, y + h - 4, w, 3);
      ctx.restore();
      return;
    }
    if (pr.kind === "beam") {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = pr.color || "#ffb06e";
      ctx.fillRect(x - 3, y - (pr.h || 50), 6, pr.h || 50);
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x - 9, y - (pr.h || 50) + 3, 18, (pr.h || 50) - 4);
      ctx.restore();
      return;
    }
    if (pr.kind === "pillar") {
      if (pr.warning > 0) {
        ctx.save();
        ctx.globalAlpha = 0.25 + Math.sin(time * 0.4) * 0.1;
        ctx.fillStyle = pr.color || "#ff8054";
        ctx.fillRect(x - 16, 0, 32, TP.art.GROUND_Y);
        ctx.strokeStyle = pr.color || "#ffb07e";
        ctx.strokeRect(x - 12, 0, 24, TP.art.GROUND_Y);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = pr.color || "#ff8d54";
        for (let i = 0; i < 7; i++) {
          const ww = 18 - i * 2;
          ctx.fillRect(x - ww / 2 + Math.sin(time * 0.2 + i) * 2, TP.art.GROUND_Y - i * 28, ww, 30);
        }
        art.glow(ctx, x, TP.art.GROUND_Y - 80, 45, pr.color || "#ff9d54", 0.25);
        ctx.restore();
      }
      return;
    }
    if (pr.kind === "skull") {
      ctx.save();
      ctx.translate(x, y);
      const wob = Math.sin(time * 0.18 + x) * 2;
      art.glow(ctx, 0, 0, 24, pr.color || "#c79bff", 0.3);
      // chamas atrás da caveira
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.35 - i * 0.08;
        art.rect(ctx, -4 + i - 2, 4 + i * 3 + wob, 8 - i * 1.5, 7, i === 0 ? "#8b5bd6" : "#c79bff");
      }
      ctx.globalAlpha = 1;
      art.rect(ctx, -6, -7, 12, 10, "#ded4bd");
      art.rect(ctx, -5, -8, 10, 2, "#f0e8d2");
      art.rect(ctx, -4, -8, 3, 3, "#2a2233");
      art.rect(ctx, 2, -8, 3, 3, "#2a2233");
      art.rect(ctx, -2, -3, 4, 3, "#2a2233");
      art.rect(ctx, -3, 3, 2, 3, "#ded4bd");
      art.rect(ctx, 2, 3, 2, 3, "#ded4bd");
      ctx.restore();
      return;
    }
    if (pr.kind === "crescent") {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(pr.vx < 0 ? -1 : 1, 1);
      art.glow(ctx, 0, 0, 34, pr.color || "#9fc8ff", 0.34);
      ctx.fillStyle = pr.color || "#9fc8ff";
      ctx.beginPath();
      ctx.arc(0, 0, 21, -1.12, 1.12);
      ctx.arc(-9, 0, 19, 1.06, -1.06, true);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.8)";
      ctx.beginPath();
      ctx.arc(1, 0, 17, -0.85, 0.85);
      ctx.arc(-5, 0, 15, 0.9, -0.9, true);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.35;
      art.rect(ctx, -24, -1, 10, 2, "#ffffff");
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }
    if (pr.kind === "gear") {
      ctx.save();
      ctx.translate(x, y);
      const rot = (pr.rot || 0) + time * 0.08;
      ctx.rotate(rot);
      art.glow(ctx, 0, 0, 28, pr.color || "#ffb066", 0.28);
      ctx.fillStyle = "#3e3a35";
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 / 8) * i;
        ctx.save();
        ctx.rotate(a);
        art.rect(ctx, -3, -15, 6, 6, "#6f675a");
        ctx.restore();
      }
      art.pixelCircle(ctx, 0, 0, 12, "#6f675a");
      art.pixelCircle(ctx, 0, 0, 9, pr.color || "#ffb066");
      art.pixelCircle(ctx, 0, 0, 4, "#3e3a35");
      art.rect(ctx, -1, -10, 2, 6, "rgba(255,255,255,.35)");
      ctx.restore();
      return;
    }
    if (pr.kind === "tendril") {
      ctx.save();
      const baseY = TP.art.GROUND_Y;
      art.glow(ctx, x, baseY - 30, 30, pr.color || "#8b5bd6", 0.26);
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(time * 0.1 + i * 1.4 + x * 0.03) * (2 + i * 0.8);
        const yy = baseY - 6 - i * 9;
        const ww = 16 - i * 2;
        ctx.globalAlpha = 0.78 - i * 0.08;
        art.rect(ctx, x - ww / 2 + sway, yy, ww, 10, i > 2 ? "#c79bff" : (pr.color || "#8b5bd6"));
        art.rect(ctx, x - ww / 4 + sway, yy - 2, ww / 2, 3, "rgba(230,210,255,.5)");
      }
      // braços laterais do tentáculo
      ctx.strokeStyle = pr.color || "#8b5bd6";
      ctx.lineWidth = 3;
      for (let side = -1; side <= 1; side += 2) {
        ctx.beginPath();
        ctx.moveTo(x + side * 4, baseY - 16);
        ctx.quadraticCurveTo(x + side * 20, baseY - 34 + Math.sin(time * 0.09 + side) * 5, x + side * 14, baseY - 48);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      return;
    }
    if (pr.kind === "bird") {
      ctx.save();
      ctx.translate(x, y);
      const flap = Math.sin(time * 0.35 + x * 0.08) * 4;
      ctx.scale(pr.vx < 0 ? -1 : 1, 1);
      art.glow(ctx, 0, 0, 18, pr.color || "#9fc8ff", 0.18);
      art.rect(ctx, -8, -2, 16, 4, "#dbe7f7");
      art.rect(ctx, 5, -3, 4, 3, "#f4f8ff");
      art.rect(ctx, 8, -1, 3, 2, "#e8c36a");
      art.rect(ctx, -3, -6 - flap * 0.4, 5, 3, pr.color || "#9fc8ff");
      art.rect(ctx, -12, -8 - flap, 10, 4, "#cfe0f7");
      art.rect(ctx, -13, -5 - flap, 5, 2, "#9fc8ff");
      art.rect(ctx, -3, 3 + flap * 0.4, 5, 3, "#7fa9d8");
      art.rect(ctx, -13, 4 + flap, 10, 4, "#a9c9ec");
      art.rect(ctx, -3, -1, 2, 2, "#2c3442");
      ctx.restore();
      return;
    }
    // orb / wisp / spit
    const r = pr.r || 6;
    art.glow(ctx, x, y, r * 3.4, pr.color || "#ffb06e", 0.32);
    art.pixelCircle(ctx, x, y, r, pr.color || "#ffb06e");
    art.pixelCircle(ctx, x - 1, y - 1, Math.max(1, r - 3), "#ffe9c2");
  };

  /* ============================================================
     COLETÁVEIS E CENÁRIO INTERATIVO
     ============================================================ */
  S.drawMemory = function (ctx, m, time) {
    if (m.taken) return;
    const y = m.y + Math.sin(time * 0.05 + m.x) * 3;
    const pulse = 0.5 + Math.sin(time * 0.07 + m.x) * 0.2;
    art.glow(ctx, m.x, y, 27, "#ffd58a", pulse * 0.35);
    ctx.save();
    ctx.translate(m.x, y);
    ctx.rotate(Math.sin(time * 0.02) * 0.15);
    ctx.fillStyle = "#b98b44";
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(9, 0); ctx.lineTo(0, 12); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe6a6";
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.lineTo(5, 0); ctx.lineTo(0, 8); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8e6b32";
    ctx.fillRect(-1, -5, 2, 10);
    ctx.fillRect(-4, -1, 8, 2);
    ctx.restore();
    // faíscas orbitando
    for (let i = 0; i < 3; i++) {
      const a = time * 0.03 + i * 2.1;
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = "#ffe8b0";
      ctx.fillRect(m.x + Math.cos(a) * 14, y + Math.sin(a) * 9, 1, 1);
    }
    ctx.globalAlpha = 1;
  };

  S.drawHeal = function (ctx, h, time) {
    if (h.taken) return;
    const y = h.y + Math.sin(time * 0.05 + h.x) * 2;
    art.glow(ctx, h.x, y, 17, "#ff8c72", 0.2);
    art.rect(ctx, h.x - 4, y - 7, 8, 4, "#b9a980");
    art.rect(ctx, h.x - 3, y - 5, 6, 2, "#6c4930");
    art.rect(ctx, h.x - 5, y - 3, 10, 9, "#762f2c");
    art.rect(ctx, h.x - 4, y - 2, 8, 7, "#c25042");
    art.rect(ctx, h.x - 2, y, 4, 3, "#ffb39c");
    art.rect(ctx, h.x - 6, y + 6, 12, 2, "#473329");
  };

  S.drawCheckpoint = function (ctx, cp, time, theme) {
    const y = cp.y;
    art.shadow(ctx, cp.x, y + 2, 14, 0.3);
    // pedestal de pedra
    art.rect(ctx, cp.x - 8, y - 18, 16, 18, "#4d493e");
    art.rect(ctx, cp.x - 10, y - 8, 20, 5, "#655f4d");
    art.rect(ctx, cp.x - 6, y - 23, 12, 6, "#39362e");
    if (cp.lit) {
      art.glow(ctx, cp.x, y - 30, 40, "#ffb15e", 0.22 + Math.sin(time * 0.09) * 0.04);
      for (let i = 0; i < 3; i++) {
        const fw = 8 - i * 2;
        ctx.fillStyle = i === 0 ? "#e36e3a" : i === 1 ? "#ffad5a" : "#ffe6a0";
        ctx.fillRect(cp.x - fw / 2 + Math.sin(time * 0.14 + i) * 1, y - 34 - i * 5, fw, 9 + i * 2);
      }
    } else {
      art.rect(ctx, cp.x - 3, y - 27, 6, 5, "#2c2a25");
      art.rect(ctx, cp.x - 1, y - 31, 2, 5, "#4a4030");
    }
  };

  S.drawGate = function (ctx, x, time, active) {
    if (!active) return;
    ctx.save();
    const g = ctx.createLinearGradient(x, 0, x + 20, 0);
    g.addColorStop(0, "rgba(255,150,80,0)");
    g.addColorStop(0.5, "rgba(255,164,92,.22)");
    g.addColorStop(1, "rgba(255,150,80,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 14, 80, 48, 240);
    ctx.strokeStyle = "rgba(255,190,110,.5)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const yy = 120 + i * 38;
      ctx.beginPath();
      ctx.moveTo(x - 8, yy + Math.sin(time * 0.05 + i) * 3);
      ctx.lineTo(x + 8, yy + 20 + Math.cos(time * 0.05 + i) * 3);
      ctx.stroke();
    }
    ctx.restore();
  };

  /* ============================================================
     PORTAL E RETRATO DE CHEFE
     ============================================================ */
  /* Cada chefe abre um portal com silhueta própria. O desenho é
     procedural, mas a leitura (pedra, fumaça, vento, engrenagem,
     chama, forja, templo, espelho, vazio, asa) muda por completo. */
  const PORTAL_STYLES = {};

  function portalShadow(ctx, w, h) {
    art.shadow(ctx, 0, h / 2 + 2, w * 0.58, 0.3);
  }

  function portalCore(ctx, rx, ry, color, alpha) {
    art.glow(ctx, 0, 0, Math.max(rx, ry) * 2.2, color, alpha == null ? 0.2 : alpha);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(rx, ry));
    g.addColorStop(0, "rgba(255,255,255,.42)");
    g.addColorStop(0.42, color);
    g.addColorStop(1, "rgba(8,6,12,.88)");
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function portalRunes(ctx, w, h, color, time, count) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < (count || 6); i++) {
      const a = i * Math.PI * 2 / (count || 6) + time * 0.018;
      const rx = w * 0.52;
      const ry = h * 0.42;
      ctx.fillRect(Math.cos(a) * rx - 2, Math.sin(a) * ry - 2, 4, 4);
    }
    ctx.restore();
  }

  PORTAL_STYLES.colosso = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.3, h * 0.33, "#405f43", 0.18);
    const stone = "#666655";
    const stoneLit = "#8d8a68";
    const stoneDark = "#3f4136";
    // pilares em blocos
    for (let side = -1; side <= 1; side += 2) {
      const px = side * w * 0.39 - w * 0.1;
      for (let i = 0; i < 3; i++) {
        art.rect(ctx, px, -h * 0.28 + i * h * 0.24, w * 0.2, h * 0.22, i === 1 ? stone : stoneDark);
        art.rect(ctx, px + 1, -h * 0.26 + i * h * 0.24, w * 0.17, 2, stoneLit);
      }
    }
    // lintel e arco de pedra
    art.rect(ctx, -w * 0.52, -h * 0.43, w * 1.04, h * 0.11, stone);
    art.rect(ctx, -w * 0.46, -h * 0.47, w * 0.92, h * 0.05, stoneLit);
    art.rect(ctx, -w * 0.52, -h * 0.32, w * 0.08, h * 0.11, stoneDark);
    art.rect(ctx, w * 0.44, -h * 0.32, w * 0.08, h * 0.11, stoneDark);
    // rachaduras com seiva antiga
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-w * 0.2, -h * 0.43);
    ctx.lineTo(-w * 0.14, -h * 0.36);
    ctx.lineTo(-w * 0.2, -h * 0.31);
    ctx.lineTo(-w * 0.11, -h * 0.26);
    ctx.moveTo(w * 0.16, -h * 0.42);
    ctx.lineTo(w * 0.22, -h * 0.37);
    ctx.lineTo(w * 0.15, -h * 0.33);
    ctx.stroke();
    ctx.restore();
    // musgo escorrendo
    art.rect(ctx, -w * 0.36, -h * 0.33, 4, h * 0.18, "#6b7e4f");
    art.rect(ctx, w * 0.33, -h * 0.33, 3, h * 0.12, "#738b55");
    art.rect(ctx, -w * 0.08, -h * 0.44, 6, h * 0.08, "#5f7347");
    // poeira que sobe
    for (let i = 0; i < 5; i++) {
      const yy = h * 0.38 - ((t * 0.35 + i * 17) % (h * 0.7));
      const xx = Math.sin(t * 0.03 + i * 2) * w * 0.26;
      ctx.globalAlpha = 0.32;
      ctx.fillStyle = color;
      ctx.fillRect(xx, yy, 2, 2);
    }
    ctx.globalAlpha = 1;
    portalRunes(ctx, w, h, color, t, 4);
  };

  PORTAL_STYLES.vulto = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.28, h * 0.35, "#4b2f6e", 0.24);
    // silhueta de lágrima/olho vertical
    ctx.save();
    ctx.strokeStyle = "#8b5bd6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.48);
    ctx.quadraticCurveTo(w * 0.4, -h * 0.18, w * 0.26, h * 0.3);
    ctx.quadraticCurveTo(0, h * 0.48, -w * 0.26, h * 0.3);
    ctx.quadraticCurveTo(-w * 0.4, -h * 0.18, 0, -h * 0.48);
    ctx.stroke();
    ctx.restore();
    // foices/crescentes laterais
    for (let side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.strokeStyle = "#b98bff";
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w * 0.18, 0, h * 0.34, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = "#4b2f6e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.24, 0, h * 0.27, -1.15, 1.15);
      ctx.stroke();
      ctx.restore();
    }
    // crânio-selo no topo
    art.glow(ctx, 0, -h * 0.36, 20, "#c79bff", 0.28);
    art.rect(ctx, -6, -h * 0.43, 12, 10, "#ded4bd");
    art.rect(ctx, -4, -h * 0.43 + 3, 3, 3, "#2a2233");
    art.rect(ctx, 2, -h * 0.43 + 3, 3, 3, "#2a2233");
    art.rect(ctx, -2, -h * 0.43 + 7, 4, 2, "#2a2233");
    // olhos verdes flutuando
    ctx.globalAlpha = 0.8;
    art.rect(ctx, -w * 0.2, -h * 0.08, 4, 2, "#9be8a8");
    art.rect(ctx, w * 0.14, h * 0.04, 4, 2, "#9be8a8");
    // névoa
    for (let i = 0; i < 6; i++) {
      const a = t * 0.02 + i * 1.3;
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = "#9be8a8";
      ctx.fillRect(Math.cos(a) * w * 0.34, h * 0.36 - ((t * 0.2 + i * 13) % (h * 0.6)), 3, 3);
    }
    ctx.globalAlpha = 1;
    portalRunes(ctx, w, h, "#b98bff", t, 5);
  };

  PORTAL_STYLES.corvo = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.3, h * 0.34, "#4c7fa8", 0.24);
    // asas abertas
    for (let side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = "#8fb6d6";
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, -h * 0.1);
      ctx.quadraticCurveTo(w * 0.55, -h * 0.42, w * 0.68, -h * 0.12);
      ctx.quadraticCurveTo(w * 0.55, -h * 0.2, w * 0.42, -h * 0.04);
      ctx.quadraticCurveTo(w * 0.55, h * 0.08, w * 0.68, h * 0.28);
      ctx.quadraticCurveTo(w * 0.42, h * 0.06, w * 0.1, h * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // anéis de vento girando
    ctx.save();
    ctx.strokeStyle = "#cfe8ff";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = 0.55 - i * 0.12;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * (0.34 + i * 0.07), h * (0.3 + i * 0.05), i * 0.6 + t * 0.01, 0.3, Math.PI * 1.7);
      ctx.stroke();
    }
    ctx.restore();
    // penas soltas
    for (let i = 0; i < 4; i++) {
      const a = t * 0.03 + i * 1.7;
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = i % 2 ? "#cfe8ff" : "#8fb6d6";
      ctx.fillRect(Math.cos(a) * w * 0.46 - 2, Math.sin(a * 0.7) * h * 0.36, 3, 7);
    }
    ctx.globalAlpha = 1;
    portalRunes(ctx, w, h, "#8fc7ff", t, 6);
  };

  PORTAL_STYLES.ferrugem = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.3, h * 0.3, "#8a4c25", 0.24);
    // engrenagem externa
    ctx.save();
    ctx.rotate(t * 0.006);
    ctx.fillStyle = "#6f675a";
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.rotate(Math.PI * 2 / 10 * i);
      art.rect(ctx, -4, -h * 0.43, 8, 10, "#6f675a");
      ctx.restore();
    }
    ctx.strokeStyle = "#9b917e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#ffb066";
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.29, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // rebites e núcleo de fornalha
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + t * 0.01;
      art.pixelCircle(ctx, Math.cos(a) * w * 0.29, Math.sin(a) * h * 0.27, 2, "#d6cdb6");
    }
    ctx.globalAlpha = 1;
    // chaminés e fumaça
    art.rect(ctx, -w * 0.42, h * 0.3, w * 0.12, h * 0.18, "#514c43");
    art.rect(ctx, w * 0.3, h * 0.3, w * 0.12, h * 0.18, "#514c43");
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#d6cdb6";
      ctx.fillRect(-w * 0.4 + Math.sin(t * 0.04 + i) * 5, h * 0.2 - ((t * 0.3 + i * 11) % (h * 0.4)), 5, 5);
    }
    ctx.globalAlpha = 1;
  };

  PORTAL_STYLES.rei = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.28, h * 0.35, "#7d2f25", 0.24);
    // arco gótico
    ctx.save();
    ctx.fillStyle = "#4a3530";
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, h * 0.42);
    ctx.lineTo(-w * 0.5, -h * 0.08);
    ctx.quadraticCurveTo(-w * 0.46, -h * 0.48, 0, -h * 0.54);
    ctx.quadraticCurveTo(w * 0.46, -h * 0.48, w * 0.5, -h * 0.08);
    ctx.lineTo(w * 0.5, h * 0.42);
    ctx.lineTo(w * 0.34, h * 0.42);
    ctx.lineTo(w * 0.34, -h * 0.06);
    ctx.quadraticCurveTo(w * 0.3, -h * 0.36, 0, -h * 0.42);
    ctx.quadraticCurveTo(-w * 0.3, -h * 0.36, -w * 0.34, -h * 0.06);
    ctx.lineTo(-w * 0.34, h * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // espada vertical atrás do fogo
    art.rect(ctx, -2, -h * 0.5, 4, h * 0.82, "#c9b58c");
    art.rect(ctx, -w * 0.14, -h * 0.2, w * 0.28, 4, "#8a6b45");
    art.rect(ctx, -3, -h * 0.56, 6, h * 0.08, "#f0cf7c");
    // coroa de brasas
    for (let i = -2; i <= 2; i++) {
      const bx = i * w * 0.11;
      const bh = (i === 0 ? h * 0.12 : Math.abs(i) === 1 ? h * 0.09 : h * 0.06);
      ctx.fillStyle = i === 0 ? "#ffcf6e" : "#b04a2e";
      ctx.beginPath();
      ctx.moveTo(bx - 4, -h * 0.47);
      ctx.lineTo(bx, -h * 0.47 - bh);
      ctx.lineTo(bx + 4, -h * 0.47);
      ctx.closePath();
      ctx.fill();
    }
    // brasas subindo
    for (let i = 0; i < 7; i++) {
      const yy = h * 0.4 - ((t * 0.5 + i * 19) % (h * 0.9));
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = i % 2 ? "#ffb066" : "#ff6a3d";
      ctx.fillRect(Math.sin(t * 0.04 + i * 2) * w * 0.28, yy, 2, 3);
    }
    ctx.globalAlpha = 1;
    portalRunes(ctx, w, h, "#ff8a45", t, 5);
  };

  PORTAL_STYLES.titao = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.28, h * 0.3, "#6b4523", 0.22);
    // moldura hexagonal
    ctx.save();
    ctx.strokeStyle = "#8d8676";
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i - Math.PI / 2;
      const px = Math.cos(a) * w * 0.5;
      const py = Math.sin(a) * h * 0.44;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#b9b09a";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    // pistões laterais
    for (let side = -1; side <= 1; side += 2) {
      const px = side * w * 0.48 - 4;
      art.rect(ctx, px, -h * 0.14, 8, h * 0.28, "#514c43");
      art.rect(ctx, px, -h * 0.1 + Math.sin(t * 0.12 + side) * 4, 8, h * 0.08, "#ffb066");
    }
    // grelha da fornalha
    for (let i = 0; i < 4; i++) {
      art.rect(ctx, -w * 0.24, -h * 0.16 + i * h * 0.09, w * 0.48, 4, "#3e3a35");
    }
    ctx.globalAlpha = 0.6;
    art.glow(ctx, 0, h * 0.08, w * 0.5, "#ff9b4e", 0.25);
    ctx.globalAlpha = 1;
    // parafusos
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i - Math.PI / 2;
      art.pixelCircle(ctx, Math.cos(a) * w * 0.42, Math.sin(a) * h * 0.36, 2, "#d6cdb6");
    }
  };

  PORTAL_STYLES.guardiao = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.26, h * 0.3, "#5f5a3e", 0.2);
    // colunas
    for (let side = -1; side <= 1; side += 2) {
      const px = side * w * 0.4;
      art.rect(ctx, px - w * 0.08, -h * 0.3, w * 0.16, h * 0.72, "#8d8676");
      art.rect(ctx, px - w * 0.1, -h * 0.34, w * 0.2, h * 0.06, "#b9b09a");
      art.rect(ctx, px - w * 0.1, h * 0.38, w * 0.2, h * 0.06, "#b9b09a");
      art.rect(ctx, px - w * 0.02, -h * 0.24, 2, h * 0.56, "#6f675a");
    }
    // frontão
    ctx.fillStyle = "#8d8676";
    ctx.beginPath();
    ctx.moveTo(-w * 0.55, -h * 0.32);
    ctx.lineTo(0, -h * 0.54);
    ctx.lineTo(w * 0.55, -h * 0.32);
    ctx.closePath();
    ctx.fill();
    art.rect(ctx, -w * 0.56, -h * 0.33, w * 1.12, h * 0.05, "#b9b09a");
    // disco solar e olho
    art.glow(ctx, 0, -h * 0.1, w * 0.55, "#f0cf7c", 0.26);
    ctx.strokeStyle = "#f0cf7c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -h * 0.1, Math.min(w, h) * 0.21, 0, Math.PI * 2);
    ctx.stroke();
    art.rect(ctx, -w * 0.13, -h * 0.12, w * 0.26, 3, "#f0cf7c");
    art.rect(ctx, -5, -h * 0.12, 4, 4, "#fff6d8");
    // raios
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + t * 0.01;
      ctx.globalAlpha = 0.5;
      art.rect(ctx, Math.cos(a) * w * 0.3 - 1, -h * 0.1 + Math.sin(a) * h * 0.24, 3, 3, "#f0cf7c");
    }
    ctx.globalAlpha = 1;
  };

  PORTAL_STYLES.farao = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.27, h * 0.31, "#256b69", 0.22);
    // losango/moldura de espelho
    ctx.save();
    ctx.strokeStyle = "#e8c36a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.52);
    ctx.lineTo(w * 0.5, -h * 0.04);
    ctx.lineTo(0, h * 0.44);
    ctx.lineTo(-w * 0.5, -h * 0.04);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = "#7fd8cf";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.4);
    ctx.lineTo(w * 0.39, -h * 0.03);
    ctx.lineTo(0, h * 0.33);
    ctx.lineTo(-w * 0.39, -h * 0.03);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    // pirâmide/ankh no topo
    ctx.fillStyle = "#e8c36a";
    ctx.beginPath();
    ctx.moveTo(-w * 0.12, -h * 0.52);
    ctx.lineTo(0, -h * 0.64);
    ctx.lineTo(w * 0.12, -h * 0.52);
    ctx.closePath();
    ctx.fill();
    art.rect(ctx, -2, -h * 0.5, 4, h * 0.09, "#7fd8cf");
    // espelhos flutuantes
    for (let i = 0; i < 3; i++) {
      const a = t * 0.03 + i * 2.1;
      const xx = Math.cos(a) * w * 0.44;
      const yy = Math.sin(a * 0.7) * h * 0.3;
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = "#9fe8df";
      ctx.beginPath();
      ctx.moveTo(xx, yy - 6);
      ctx.lineTo(xx + 4, yy);
      ctx.lineTo(xx, yy + 6);
      ctx.lineTo(xx - 4, yy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  PORTAL_STYLES.imperador = function (ctx, w, h, t, color, variant) {
    portalShadow(ctx, w, h);
    const hue = variant === 1 ? "#7fe6ff" : "#b48cff";
    portalCore(ctx, w * 0.24, h * 0.34, "#24183d", 0.26);
    // fenda vertical irregular
    ctx.save();
    ctx.fillStyle = "#151020";
    ctx.beginPath();
    ctx.moveTo(-w * 0.12, -h * 0.5);
    ctx.lineTo(w * 0.05, -h * 0.38);
    ctx.lineTo(-w * 0.08, -h * 0.2);
    ctx.lineTo(w * 0.12, -h * 0.06);
    ctx.lineTo(w * 0.02, h * 0.14);
    ctx.lineTo(w * 0.13, h * 0.34);
    ctx.lineTo(-w * 0.04, h * 0.5);
    ctx.lineTo(-w * 0.2, h * 0.28);
    ctx.lineTo(-w * 0.1, h * 0.1);
    ctx.lineTo(-w * 0.22, -h * 0.1);
    ctx.lineTo(-w * 0.06, -h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = hue;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    // arcos orbitais
    ctx.save();
    ctx.strokeStyle = hue;
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      ctx.globalAlpha = 0.55 - i * 0.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * (0.44 + i * 0.08), h * (0.4 + i * 0.06), (i ? -0.5 : 0.5) + t * 0.006, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    // estilhaços
    for (let i = 0; i < 7; i++) {
      const a = t * 0.02 + i * 0.9;
      const xx = Math.cos(a) * w * (0.46 + (i % 3) * 0.05);
      const yy = Math.sin(a * 1.3) * h * 0.44;
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = i % 2 ? hue : "#e8e0ff";
      ctx.beginPath();
      ctx.moveTo(xx, yy - 4);
      ctx.lineTo(xx + 3, yy);
      ctx.lineTo(xx, yy + 4);
      ctx.lineTo(xx - 3, yy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    portalRunes(ctx, w, h, hue, t, 7);
  };

  PORTAL_STYLES.arcanjo = function (ctx, w, h, t, color) {
    portalShadow(ctx, w, h);
    portalCore(ctx, w * 0.27, h * 0.32, "#c9b98a", 0.26);
    // halo
    art.glow(ctx, 0, -h * 0.42, w * 0.65, "#fff0b0", 0.28);
    ctx.strokeStyle = "#fff0b0";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.42, w * 0.3, h * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,246,216,.35)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.42, w * 0.38, h * 0.13, 0, 0, Math.PI * 2);
    ctx.stroke();
    // asas
    for (let side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.fillStyle = "#e7dfc4";
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, -h * 0.2);
      ctx.quadraticCurveTo(w * 0.48, -h * 0.45, w * 0.62, -h * 0.18);
      ctx.quadraticCurveTo(w * 0.4, -h * 0.22, w * 0.27, -h * 0.02);
      ctx.quadraticCurveTo(w * 0.46, h * 0.02, w * 0.6, h * 0.2);
      ctx.quadraticCurveTo(w * 0.3, h * 0.12, w * 0.1, h * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#f0cf7c";
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, -h * 0.08);
      ctx.quadraticCurveTo(w * 0.34, -h * 0.12, w * 0.42, -h * 0.02);
      ctx.quadraticCurveTo(w * 0.3, 0, w * 0.14, h * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // porta de luz
    art.rect(ctx, -w * 0.17, -h * 0.2, w * 0.34, h * 0.58, "rgba(255,246,216,.16)");
    // penas caindo
    for (let i = 0; i < 5; i++) {
      const yy = h * 0.44 - ((t * 0.24 + i * 16) % (h * 0.9));
      const xx = Math.sin(t * 0.03 + i * 1.8) * w * 0.4;
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = i % 2 ? "#fff6d8" : "#e7dfc4";
      ctx.fillRect(xx, yy, 2, 6);
    }
    ctx.globalAlpha = 1;
  };

  S.drawBossPortal = function (ctx, portal, time) {
    if (!portal) return;
    const x = portal.x + (portal.w || 60) / 2;
    const y = portal.y + (portal.h || 90) / 2;
    const w = portal.w || 60;
    const h = portal.h || 90;
    const color = portal.color || "#ff7d5c";
    const t = portal.t == null ? time : portal.t;
    const style = PORTAL_STYLES[portal.bossKey || portal.style];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (style) {
      style(ctx, w, h, t, color, portal.variant || 0);
    } else {
      // portal genérico de segurança
      portalShadow(ctx, w, h);
      const pulse = 1 + Math.sin(t * 0.05) * 0.12;
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * pulse * 0.62, h * pulse * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.42, h * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      portalRunes(ctx, w, h, color, t, 6);
      portalCore(ctx, w * 0.38, h * 0.34, color, 0.2);
    }
    ctx.restore();
  };

  S.bossPortrait = function (bossKey) {
    const cfg = TP.DATA.BOSSES && TP.DATA.BOSSES[bossKey];
    if (!cfg) return null;
    const key = "boss:" + bossKey;
    if (S.bossPortraitCache && S.bossPortraitCache[key]) return S.bossPortraitCache[key];
    const c = document.createElement("canvas");
    c.width = 96; c.height = 96;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const pal = cfg.colors || {};
    const glow = pal.glow || pal.eye || "#d8b06a";
    ctx.fillStyle = "#0f0c0e";
    ctx.fillRect(0, 0, 96, 96);
    ctx.save();
    ctx.translate(48, 88);
    ctx.scale(0.72, 0.72);
    ctx.globalAlpha = 0.9;
    art.glow(ctx, 0, -12, 60, glow, 0.25);
    const fake = {
      x: -cfg.w / 2, y: -cfg.h, w: cfg.w, h: cfg.h, cfg, key: bossKey,
      facing: 1, state: "idle", flash: 0, dead: false, anim: 0, timer: 0,
      phase: 1, armor: 0, coreOpen: false, wingsBroken: false,
      shieldFlash: 0, summonCount: 0, burn: 0
    };
    S.drawBoss(ctx, fake, 0);
    ctx.restore();
    // nome pequeno do chefe abaixo do retrato
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(cfg.name.toUpperCase().slice(0, 10), 48, 88);
    const url = c.toDataURL("image/png");
    if (!S.bossPortraitCache) S.bossPortraitCache = {};
    S.bossPortraitCache[key] = url;
    return url;
  };

  TP.sprites = S;
})();
