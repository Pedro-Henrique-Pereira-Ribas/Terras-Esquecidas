import { z } from "zod";

const namePattern = /^[^\u0000-\u001f<>]+$/u;

const charKey = z.string().min(1).max(40);
const itemKey = z.string().min(1).max(120);

const wardrobeSchema = z.object({
  owned: z.record(itemKey, z.boolean()).default({}),
  equipped: z.record(charKey, z.string().min(1).max(80)).default({})
});

const armorySchema = z.record(
  charKey,
  z.object({
    cls: z.string().min(1).max(40),
    tier: z.number().int().min(0).max(100),
    owned: z.record(itemKey, z.boolean()).default({})
  })
);

const enchantmentSchema = z.record(
  charKey,
  z.object({
    owned: z.record(itemKey, z.boolean()).default({}),
    enabled: z.boolean().default(true)
  })
);

/* ============================================================
   JORNADAS NOMEADAS
   Definido antes de saveSchema para evitar dead-zone temporal,
   pois saveSchema referencia journeysSchema.
   O progresso da corrida (run) fica dentro da jornada; carteira,
   armario, trajes e encantamentos continuam sendo campos de conta
   (fora de run) e nao sao tocados pelo schema de jornada.
   ============================================================ */
const journeyMetaSchema = z
  .object({
    charId: z.string().min(1).max(40),
    charName: z.string().max(40).default("Viajante"),
    diffId: z.string().min(1).max(40),
    diffName: z.string().max(40).default("Selva"),
    act: z.number().int().min(1).max(2).default(1),
    levelIndex: z.number().int().min(0).max(9).default(0),
    levelName: z.string().max(80).default("Ruínas Antigas"),
    memories: z.number().int().min(0).max(30).default(0),
    memoryGoal: z.number().int().min(1).max(30).default(15),
    coins: z.number().finite().min(0).max(1_000_000_000_000).default(0),
    deaths: z.number().int().min(0).max(100000).default(0)
  })
  .passthrough();

const journeyRunSnapshotSchema = z
  .object({
    charId: z.string().min(1).max(40),
    outfitId: z.string().nullable().optional(),
    diffId: z.string().min(1).max(40),
    playerName: z.string().max(40).default("Viajante"),
    serverName: z.string().max(40).default("Reino Sem Nome"),
    levelIndex: z.number().int().min(0).max(9).default(0),
    act: z.number().int().min(1).max(2).default(1),
    coins: z.number().finite().min(0).max(1_000_000_000_000).default(0),
    weaponClass: z.string().max(20).default("espada"),
    weaponTier: z.number().int().min(0).max(20).default(0),
    ownedWeapons: z.record(z.boolean()).default({}),
    memories: z.number().int().min(0).max(30).default(0),
    memoryGoal: z.number().int().min(1).max(30).default(15),
    memoryIds: z.array(z.string().max(12)).max(40).default([]),
    checkpoints: z.record(z.unknown()).default({}),
    bossCoins: z.array(z.boolean()).max(10).default([]),
    finalCoinClaimed: z.boolean().default(false),
    finalForgeDone: z.boolean().default(false),
    lastDrop: z.unknown().nullable().optional(),
    deaths: z.number().int().min(0).max(100000).default(0),
    quests: z.record(z.unknown()).default({}),
    npcPositions: z.record(z.unknown()).default({}),
    startedAt: z.number().int().min(0).max(1_000_000_000_000).default(0),
    ending: z.string().max(20).nullable().optional(),
    act1Ending: z.string().max(20).nullable().optional(),
    act2Ending: z.string().max(20).nullable().optional()
  })
  .passthrough();

const journeyResumeSchema = z
  .object({
    type: z.enum(["checkpoint", "camp", "arena"]).default("checkpoint"),
    levelIndex: z.number().int().min(0).max(9).default(0),
    camp: z.record(z.unknown()).nullable().optional()
  })
  .passthrough();

export const journeySchema = z
  .object({
    id: z.string().min(1).max(80),
    name: z.string().max(80).default("Jornada"),
    createdAt: z.number().int().min(0).max(1_000_000_000_000),
    updatedAt: z.number().int().min(0).max(1_000_000_000_000),
    completed: z.boolean().default(false),
    meta: journeyMetaSchema.optional(),
    run: journeyRunSnapshotSchema,
    resume: journeyResumeSchema.default({ type: "checkpoint", levelIndex: 0 })
  })
  .passthrough();

export const journeysSchema = z.array(journeySchema).max(5).default([]);

export type JourneyData = z.infer<typeof journeySchema>;

export const saveSchema = z
  .object({
    version: z.number().int().min(1).max(100).default(1),
    wallet: z.record(charKey, z.number().finite().min(0).max(1_000_000_000_000)).default({}),
    wardrobe: wardrobeSchema.default({ owned: {}, equipped: {} }),
    armory: armorySchema.default({}),
    enchantments: enchantmentSchema.default({}),
    progress: z.record(z.string().max(80), z.unknown()).default({}),
    journeys: journeysSchema.default([]),
    activeJourneyId: z.string().nullable().optional()
  })
  .passthrough();

export type SaveData = z.infer<typeof saveSchema>;

export const accountNameSchema = z
  .string()
  .trim()
  .min(3, "O nome precisa ter entre 3 e 18 caracteres.")
  .max(18, "O nome precisa ter entre 3 e 18 caracteres.")
  .regex(namePattern, "O nome contém caracteres inválidos.")
  .transform((value) => value.replace(/\s+/g, " "));

export const pinSchema = z
  .string()
  .regex(/^\d{4}$/, "A chave de acesso precisa ter exatamente 4 números.");

export const serverSchema = z
  .string()
  .trim()
  .min(3, "Escolha um servidor com 3 a 24 caracteres.")
  .max(24, "Escolha um servidor com 3 a 24 caracteres.")
  .regex(namePattern, "O servidor contém caracteres inválidos.");

export const createAccountSchema = z
  .object({
    name: accountNameSchema,
    pin: pinSchema,
    server: serverSchema,
    save: saveSchema.optional()
  })
  .strict();

export const loginSchema = z
  .object({
    name: accountNameSchema,
    pin: pinSchema
  })
  .strict();

export const updateSaveSchema = z
  .object({
    save: saveSchema
  })
  .strict();

export const changePinSchema = z
  .object({
    currentPin: pinSchema,
    newPin: pinSchema
  })
  .strict();

/** E-mail usado para entrar no painel de administracao. */
export const emailSchema = z
  .string()
  .trim()
  .min(5, "O e-mail precisa ter pelo menos 5 caracteres.")
  .max(120, "O e-mail precisa ter no máximo 120 caracteres.")
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Informe um e-mail válido.");

export const adminLoginSchema = z
  .object({
    email: emailSchema,
    pin: pinSchema
  })
  .strict();

export const adminCreateAccountSchema = z
  .object({
    name: accountNameSchema,
    pin: pinSchema,
    server: serverSchema,
    email: emailSchema.optional(),
    isAdmin: z.boolean().default(false)
  })
  .strict();

export const adminUpdateAccountSchema = z
  .object({
    pin: pinSchema.optional(),
    email: emailSchema.nullable().optional(),
    isAdmin: z.boolean().optional()
  })
  .strict();

/** Pedido de conta feito por quem ainda nao tem conta. */
export const accountRequestSchema = z
  .object({
    name: accountNameSchema,
    pin: pinSchema,
    server: serverSchema,
    email: emailSchema.optional(),
    note: z.string().trim().max(240, "O recado pode ter até 240 caracteres.").optional()
  })
  .strict();

export function emptySave(): SaveData {
  return saveSchema.parse({});
}

export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue ? issue.message : "Dados inválidos.";
}
