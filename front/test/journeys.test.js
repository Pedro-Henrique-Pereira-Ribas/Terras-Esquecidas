import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "js", "journeys.js"),
  "utf8"
);

function loadJourneys() {
  const store = new Map();
  const win = {
    localStorage: {
      getItem: (key) => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: (key) => store.delete(key)
    }
  };
  win.window = win;
  const factory = new Function("window", SOURCE);
  factory(win);
  return win.TP.journeys;
}

function makeRun(overrides = {}) {
  return {
    char: { id: "guerreiro", outfitId: null },
    diff: { id: "selva" },
    charId: "guerreiro", charName: "Guerreiro", diffId: "selva", diffName: "Selva",
    act: 1, levelIndex: 3, levelName: "Ruínas Antigas",
    memories: 7, memoryGoal: 15, coins: 420, deaths: 2,
    weaponClass: "espada", weaponTier: 1, ownedWeapons: {},
    memoryIds: ["r1"], checkpoints: { cp1: 1 }, bossCoins: [true, false, false],
    finalCoinClaimed: false, finalForgeDone: false, lastDrop: null,
    quests: {}, npcPositions: {}, startedAt: Date.now(),
    ending: null, act1Ending: null, act2Ending: null,
    ...overrides
  };
}

test("sanitizeName remove colchetes de tags e colapsa espacos", () => {
  const J = loadJourneys();
  assert.equal(J.sanitizeName("<script>x</script>", "Jornada"), "script x /script");
  assert.equal(J.sanitizeName("   ", "Fallback"), "Fallback");
  assert.equal(J.sanitizeName("A".repeat(40), "Fallback").length, J.NAME_MAX);
});

test("snapshotRun nao vaza campos de conta (wallet/armory/outfits/enchantments)", () => {
  const J = loadJourneys();
  const run = makeRun({
    wallet: { guerreiro: 999999 },
    armory: { guerreiro: { cls: "espada", tier: 5, owned: { "espada:5": true } } },
    outfits: { guerreiro: { owned: { o1: true }, equipped: "o1" } },
    enchantments: { guerreiro: { owned: { e1: true }, enabled: true } }
  });
  const snap = J.snapshotRun(run);
  assert.equal(snap.wallet, undefined);
  assert.equal(snap.armory, undefined);
  assert.equal(snap.outfits, undefined);
  assert.equal(snap.enchantments, undefined);
  assert.equal(snap.coins, 420);
  assert.equal(snap.memories, 7);
});

test("normalizeMeta usa act da run quando meta nao informa", () => {
  const J = loadJourneys();
  const act2Run = makeRun({ act: 2, levelIndex: 8, memories: 22 });
  const meta = J.normalizeMeta({}, act2Run);
  assert.equal(meta.act, 2);
  assert.equal(meta.memoryGoal, 30);
  assert.equal(meta.levelIndex, 8);

  const meta1 = J.normalizeMeta({}, makeRun({ act: 1 }));
  assert.equal(meta1.act, 1);
  assert.equal(meta1.memoryGoal, 15);
});

test("create/list/ativo/limite de 5 jornadas", () => {
  const J = loadJourneys();
  const ids = [];
  for (let i = 0; i < 7; i++) {
    const j = J.create({ run: makeRun(), name: "Jornada " + (i + 1) });
    ids.push(j.id);
  }
  const list = J.list();
  assert.equal(list.length, J.LIMIT);
  // as mais antigas sao removidas, mantendo as 5 mais recentes (nova primeiro)
  assert.equal(list[0].name, "Jornada 7");
  assert.equal(list[list.length - 1].name, "Jornada 3");

  // ativo e a ultima criada
  assert.equal(J.active().id, ids[ids.length - 1]);

  // setActive invalido nao altera
  J.setActive("nao-existe");
  assert.equal(J.active().id, ids[ids.length - 1]);

  // remove ativo escolhe o proximo
  J.remove(ids[ids.length - 1]);
  assert.notEqual(J.active().id, ids[ids.length - 1]);
  assert.equal(J.list().length, J.LIMIT - 1);
});

test("upsert atualiza jornada existente e preserve createdAt", () => {
  const J = loadJourneys();
  const created = J.create({ run: makeRun(), name: "Original" });
  const id = created.id;
  const before = J.get(id).createdAt;
  const updated = J.upsert({ id, name: "Atualizada", createdAt: before, updatedAt: Date.now(), completed: false, meta: {}, run: makeRun() });
  assert.equal(updated.name, "Atualizada");
  assert.equal(updated.createdAt, before);
  assert.equal(J.get(id).name, "Atualizada");
});

test("marcar completed exclui da contagem de abertas implicitamente", () => {
  const J = loadJourneys();
  const created = J.create({ run: makeRun(), name: "A concluir" });
  const id = created.id;
  J.upsert({ id, name: "A concluir", createdAt: Date.now(), updatedAt: Date.now(), completed: true, meta: {}, run: makeRun() });
  const list = J.list();
  assert.equal(list[0].completed, true);
});

test("clear esvia o armazenamento", () => {
  const J = loadJourneys();
  J.create({ run: makeRun(), name: "Tmp" });
  assert.equal(J.count(), 1);
  J.clear();
  assert.equal(J.count(), 0);
});
