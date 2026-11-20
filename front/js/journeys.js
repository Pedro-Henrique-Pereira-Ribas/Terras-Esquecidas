/* ============================================================
   TERRA PERDIDA — jornadas nomeadas
   Guarda até cinco jornadas por navegador/conta. O módulo é puro:
   não conhece o DOM nem o estado do jogo, só o formato do save.
   ============================================================ */
(function () {
  "use strict";
  const TP = (window.TP = window.TP || {});

  const KEY = "terraPerdida.journeys.v1";
  const VERSION = 1;
  const LIMIT = 5;
  const NAME_MAX = 24;

  function now() {
    return Date.now();
  }

  function int(value, fallback, min, max) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    const rounded = Math.floor(n);
    return Math.max(min, Math.min(max, rounded));
  }

  function bool(value) {
    return value === true;
  }

  function sanitizeName(name, fallback) {
    let clean = String(name == null ? "" : name)
      .replace(/[\u0000-\u001f\u007f<>]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) clean = String(fallback == null ? "" : fallback).replace(/\s+/g, " ").trim();
    if (!clean) clean = "Nova jornada";
    return clean.slice(0, NAME_MAX).trim() || "Nova jornada";
  }

  function clone(value) {
    if (value == null) return value;
    try { return JSON.parse(JSON.stringify(value)); }
    catch (err) { return null; }
  }

  function makeId() {
    return "j_" + now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  // Campos que pertencem à jornada. Carteira, armas, trajes e
  // encantamentos continuam sendo progresso da conta/herói.
  function snapshotRun(run) {
    if (!run || !run.char) return null;
    const checkpoints = clone(run.checkpoints || {}) || {};
    const quests = clone(run.quests || {}) || {};
    const npcPositions = clone(run.npcPositions || {}) || {};
    const owned = clone(run.ownedWeapons || {}) || {};
    const memoryIds = Array.isArray(run.memoryIds) ? run.memoryIds.filter(function (id) {
      return typeof id === "string" && id.length <= 12;
    }).slice(0, 40) : [];
    const bossCoins = Array.isArray(run.bossCoins) ? run.bossCoins.map(function (v) { return !!v; }).slice(0, 10) : [];
    while (bossCoins.length < 10) bossCoins.push(false);
    return {
      charId: run.char.id,
      outfitId: run.char.outfitId || null,
      diffId: run.diff && run.diff.id,
      playerName: String(run.playerName || "Viajante").slice(0, 40),
      serverName: String(run.serverName || "Reino Sem Nome").slice(0, 40),
      levelIndex: int(run.levelIndex, 0, 0, 9),
      act: run.act === 2 ? 2 : 1,
      coins: int(run.coins, 0, 0, 1000000000000),
      weaponClass: String(run.weaponClass || "espada").slice(0, 20),
      weaponTier: int(run.weaponTier, 0, 0, 20),
      ownedWeapons: owned,
      memories: int(run.memories, 0, 0, 30),
      memoryGoal: run.act === 2 ? 30 : 15,
      memoryIds: memoryIds,
      checkpoints: checkpoints,
      bossCoins: bossCoins,
      finalCoinClaimed: bool(run.finalCoinClaimed),
      finalForgeDone: bool(run.finalForgeDone),
      lastDrop: clone(run.lastDrop || null),
      deaths: int(run.deaths, 0, 0, 100000),
      quests: quests,
      npcPositions: npcPositions,
      startedAt: int(run.startedAt, 0, 0, 1000000000000),
      ending: typeof run.ending === "string" ? run.ending.slice(0, 20) : null,
      act1Ending: typeof run.act1Ending === "string" ? run.act1Ending.slice(0, 20) : null,
      act2Ending: typeof run.act2Ending === "string" ? run.act2Ending.slice(0, 20) : null
    };
  }

  function normalizeSnapshot(snap) {
    if (!snap || typeof snap !== "object") return null;
    if (typeof snap.charId !== "string" || !snap.charId) return null;
    if (typeof snap.diffId !== "string" || !snap.diffId) return null;
    const out = snapshotRun({
      char: { id: snap.charId, outfitId: typeof snap.outfitId === "string" ? snap.outfitId : null },
      diff: { id: snap.diffId },
      playerName: snap.playerName,
      serverName: snap.serverName,
      levelIndex: snap.levelIndex,
      act: snap.act,
      coins: snap.coins,
      weaponClass: snap.weaponClass,
      weaponTier: snap.weaponTier,
      ownedWeapons: snap.ownedWeapons,
      memories: snap.memories,
      memoryIds: snap.memoryIds,
      checkpoints: snap.checkpoints,
      bossCoins: snap.bossCoins,
      finalCoinClaimed: snap.finalCoinClaimed,
      finalForgeDone: snap.finalForgeDone,
      lastDrop: snap.lastDrop,
      deaths: snap.deaths,
      quests: snap.quests,
      npcPositions: snap.npcPositions,
      startedAt: snap.startedAt,
      ending: snap.ending,
      act1Ending: snap.act1Ending,
      act2Ending: snap.act2Ending
    });
    return out;
  }

  function normalizeResume(resume) {
    if (!resume || typeof resume !== "object") return { type: "checkpoint", levelIndex: 0 };
    const levelIndex = int(resume.levelIndex, 0, 0, 9);
    const type = resume.type === "camp" || resume.type === "arena" ? resume.type : "checkpoint";
    const out = { type: type, levelIndex: levelIndex };
    if (type === "camp" && resume.camp && typeof resume.camp === "object") {
      out.camp = clone(resume.camp);
    }
    return out;
  }

  function normalizeMeta(meta, run) {
    const out = meta && typeof meta === "object" ? meta : {};
    const charId = typeof out.charId === "string" ? out.charId : (run && run.charId) || "";
    const diffId = typeof out.diffId === "string" ? out.diffId : (run && run.diffId) || "";
    const act = out.act === 2 || (out.act == null && run && run.act === 2) ? 2 : 1;
    return {
      charId: charId.slice(0, 40),
      charName: String(out.charName || "Viajante").slice(0, 40),
      diffId: diffId.slice(0, 40),
      diffName: String(out.diffName || "Selva").slice(0, 40),
      act: act,
      levelIndex: int(out.levelIndex, (run && run.levelIndex) || 0, 0, 9),
      levelName: String(out.levelName || "Ruínas Antigas").slice(0, 80),
      memories: int(out.memories, (run && run.memories) || 0, 0, 30),
      memoryGoal: act === 2 ? 30 : 15,
      coins: int(out.coins, (run && run.coins) || 0, 0, 1000000000000),
      deaths: int(out.deaths, (run && run.deaths) || 0, 0, 100000)
    };
  }

  function normalizeJourney(journey) {
    if (!journey || typeof journey !== "object") return null;
    const id = typeof journey.id === "string" && journey.id.length <= 80 ? journey.id : "";
    if (!id) return null;
    const run = normalizeSnapshot(journey.run);
    if (!run) return null;
    const created = int(journey.createdAt, now(), 0, 1000000000000);
    const updated = int(journey.updatedAt, created, 0, 1000000000000);
    const resume = normalizeResume(journey.resume);
    return {
      id: id,
      name: sanitizeName(journey.name, "Jornada de " + run.charId),
      createdAt: created,
      updatedAt: Math.max(created, updated),
      completed: bool(journey.completed),
      meta: normalizeMeta(journey.meta, run),
      run: run,
      resume: resume
    };
  }

  function normalizeStore(raw) {
    let store = raw;
    if (typeof raw === "string") {
      try { store = JSON.parse(raw); }
      catch (err) { store = null; }
    }
    let items = [];
    let activeId = null;
    if (Array.isArray(store)) {
      items = store;
      activeId = items[0] && items[0].id || null;
    } else if (store && typeof store === "object") {
      items = Array.isArray(store.list) ? store.list : Array.isArray(store.journeys) ? store.journeys : [];
      activeId = typeof store.activeId === "string" ? store.activeId : null;
    }
    const list = [];
    const seen = {};
    items.forEach(function (item) {
      const journey = normalizeJourney(item);
      if (!journey || seen[journey.id]) return;
      seen[journey.id] = true;
      list.push(journey);
    });
    list.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
    const limited = list.slice(0, LIMIT);
    if (!limited.some(function (j) { return j.id === activeId; })) {
      activeId = limited.length ? limited[0].id : null;
    }
    return { version: VERSION, activeId: activeId, list: limited };
  }

  function readStore() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return normalizeStore(raw);
    } catch (err) {
      return normalizeStore(null);
    }
  }

  function writeStore(store) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(store));
      return true;
    } catch (err) {
      return false;
    }
  }

  function saveStore(store) {
    const normalized = normalizeStore(store);
    writeStore(normalized);
    return normalized;
  }

  function list() {
    return readStore().list;
  }

  function get(id) {
    return list().find(function (j) { return j.id === id; }) || null;
  }

  function active() {
    const store = readStore();
    return store.list.find(function (j) { return j.id === store.activeId; }) || null;
  }

  function setActive(id) {
    const store = readStore();
    store.activeId = store.list.some(function (j) { return j.id === id; }) ? id : (store.list[0] && store.list[0].id || null);
    return saveStore(store);
  }

  function create(input) {
    const run = normalizeSnapshot(input && input.run);
    if (!run) return null;
    const createdAt = int(input.createdAt, now(), 0, 1000000000000);
    const journey = normalizeJourney({
      id: (input && input.id) || makeId(),
      name: sanitizeName(input && input.name, "Jornada de " + run.charId),
      createdAt: createdAt,
      updatedAt: int(input.updatedAt, createdAt, 0, 1000000000000),
      completed: !!(input && input.completed),
      meta: input && input.meta,
      run: run,
      resume: input && input.resume
    });
    if (!journey) return null;
    const store = readStore();
    store.list = [journey].concat(store.list.filter(function (j) { return j.id !== journey.id; })).slice(0, LIMIT);
    store.activeId = journey.id;
    saveStore(store);
    return journey;
  }

  function upsert(journey, makeActive) {
    const normalized = normalizeJourney(journey);
    if (!normalized) return null;
    const store = readStore();
    const index = store.list.findIndex(function (j) { return j.id === normalized.id; });
    if (index >= 0) store.list[index] = normalized;
    else store.list.unshift(normalized);
    store.list = store.list.slice(0, LIMIT);
    if (makeActive !== false) store.activeId = normalized.id;
    saveStore(store);
    return normalized;
  }

  function remove(id) {
    const store = readStore();
    store.list = store.list.filter(function (j) { return j.id !== id; });
    if (store.activeId === id) store.activeId = store.list[0] && store.list[0].id || null;
    saveStore(store);
    return store;
  }

  function clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch (err) { /* armazenamento indisponível */ }
  }

  function replaceAll(raw) {
    const store = normalizeStore(raw);
    writeStore(store);
    return store;
  }

  function exportStore() {
    return readStore();
  }

  function count() {
    return list().length;
  }

  TP.journeys = {
    KEY: KEY,
    VERSION: VERSION,
    LIMIT: LIMIT,
    NAME_MAX: NAME_MAX,
    sanitizeName: sanitizeName,
    snapshotRun: snapshotRun,
    normalizeSnapshot: normalizeSnapshot,
    normalizeMeta: normalizeMeta,
    normalizeJourney: normalizeJourney,
    normalizeStore: normalizeStore,
    readStore: readStore,
    saveStore: saveStore,
    list: list,
    get: get,
    active: active,
    setActive: setActive,
    create: create,
    upsert: upsert,
    remove: remove,
    clear: clear,
    replaceAll: replaceAll,
    exportStore: exportStore,
    count: count,
    makeId: makeId
  };
})();
