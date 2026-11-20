import test from "node:test";
import assert from "node:assert/strict";
import {
  createAccountSchema,
  emptySave,
  journeySchema,
  journeysSchema,
  loginSchema,
  saveSchema,
  updateSaveSchema
} from "../src/validation";

test("save vazio recebe todos os campos padrão", () => {
  const save = emptySave();
  assert.equal(save.version, 1);
  assert.deepEqual(save.wallet, {});
  assert.deepEqual(save.wardrobe, { owned: {}, equipped: {} });
  assert.deepEqual(save.armory, {});
  assert.deepEqual(save.enchantments, {});
  assert.deepEqual(save.progress, {});
});

test("save completo é aceito", () => {
  const parsed = saveSchema.parse({
    version: 1,
    wallet: { guerreiro: 500 },
    wardrobe: { owned: { "guerreiro:imperial": true }, equipped: { guerreiro: "imperial" } },
    armory: {
      guerreiro: { cls: "espada", tier: 2, owned: { "espada:0": true, "espada:2": true } }
    },
    enchantments: { guerreiro: { owned: { lamina_vidro: true }, enabled: false } },
    progress: { memories: 10 }
  });
  assert.equal(parsed.wallet.guerreiro, 500);
  assert.equal(parsed.armory.guerreiro.tier, 2);
  assert.equal(parsed.enchantments.guerreiro.enabled, false);
});

test("save rejeita valores negativos e tiers inválidos", () => {
  assert.throws(() => saveSchema.parse({ wallet: { guerreiro: -1 } }));
  assert.throws(() => saveSchema.parse({ armory: { guerreiro: { cls: "espada", tier: -1 } } }));
  assert.throws(() => saveSchema.parse({ armory: { guerreiro: { cls: "espada", tier: 1.5 } } }));
});

test("cadastro e login validam nome, chave e servidor", () => {
  assert.throws(() => createAccountSchema.parse({ name: "ab", pin: "1234", server: "Reino Sem Nome" }));
  assert.throws(() => createAccountSchema.parse({ name: "Pedro", pin: "123", server: "Reino Sem Nome" }));
  assert.throws(() => createAccountSchema.parse({ name: "Pedro", pin: "abcd", server: "Reino Sem Nome" }));
  assert.throws(() => createAccountSchema.parse({ name: "Pedro", pin: "1234", server: "ab" }));
  assert.throws(() => loginSchema.parse({ name: "Pedro", pin: "1234", extra: true }));
  assert.throws(() => updateSaveSchema.parse({ save: { wallet: { guerreiro: -5 } } }));
});

test("uma jornada valida e aceita", () => {
  const parsed = journeySchema.parse({
    id: "j_abc123",
    name: "Minha jornada",
    createdAt: 1000,
    updatedAt: 2000,
    completed: false,
    meta: { charId: "guerreiro", diffId: "selva", act: 1, levelIndex: 3, memories: 7, coins: 420 },
    run: {
      charId: "guerreiro",
      diffId: "selva",
      levelIndex: 3,
      act: 1,
      coins: 420,
      memories: 7,
      weaponClass: "espada",
      weaponTier: 1,
      bossCoins: [true, false, false],
      finalCoinClaimed: false,
      finalForgeDone: false,
      deaths: 2,
      startedAt: 1000
    },
    resume: { type: "checkpoint", levelIndex: 3 }
  });
  assert.equal(parsed.id, "j_abc123");
  assert.equal(parsed.completed, false);
  assert.equal(parsed.run.charId, "guerreiro");
});

const baseMeta = { charId: "guerreiro", diffId: "selva", act: 1, levelIndex: 0, memories: 0, coins: 0 };
const baseRun = {
  charId: "guerreiro",
  diffId: "selva",
  levelIndex: 0,
  act: 1,
  coins: 0,
  memories: 0,
  weaponClass: "espada",
  weaponTier: 0,
  bossCoins: [],
  finalCoinClaimed: false,
  finalForgeDone: false,
  deaths: 0,
  startedAt: 1000
};

test("journeys aceita ate 5 e rejeita a sexta", () => {
  const base = {
    id: "j_x",
    name: "J",
    createdAt: 1000,
    updatedAt: 2000,
    meta: baseMeta,
    run: baseRun
  };
  const cinco = Array.from({ length: 5 }, (_, i) => ({ ...base, id: "j_" + i, name: "J " + i }));
  assert.doesNotThrow(() => journeysSchema.parse(cinco));
  const seis = cinco.concat({ ...base, id: "j_5", name: "J 5" });
  assert.throws(() => journeysSchema.parse(seis));
});

test("save aceja e guarda jornadas, limitando a cinco", () => {
  const cinco = Array.from({ length: 5 }, (_, i) => ({
    id: "j_" + i,
    name: "J " + i,
    createdAt: 1000,
    updatedAt: 2000,
    meta: baseMeta,
    run: baseRun
  }));
  const parsed = saveSchema.parse({
    journeys: cinco,
    activeJourneyId: "j_0"
  });
  assert.equal(parsed.journeys.length, 5);
  assert.equal(parsed.activeJourneyId, "j_0");

  const seis = cinco.concat({ id: "j_5", name: "J 5", createdAt: 1000, updatedAt: 2000, meta: baseMeta, run: baseRun });
  assert.throws(() => saveSchema.parse({ journeys: seis }));
});

test("campo de conta nao e exigido dentro da run da jornada", () => {
  // wallet/armory/outfits/enchantments nao fazem parte do snapshot de run
  const parsed = journeySchema.parse({
    id: "j_sem_conta",
    name: "Sem conta",
    createdAt: 1000,
    updatedAt: 2000,
    meta: baseMeta,
    run: baseRun
  });
  assert.equal(parsed.run.wallet, undefined);
  assert.equal(parsed.run.armory, undefined);
});
