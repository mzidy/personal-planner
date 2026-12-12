import { and, eq } from 'drizzle-orm'
import type { GamePlanStepPatch } from '~~/shared/schemas/game-plan'
import type { GamePlanStates } from '~~/shared/utils/game-plans'
import { useDatabase } from '~~/server/database/client'
import * as tables from '~~/server/database/schema'
import { createId } from '~~/server/utils/id'

type StepFields = Partial<Pick<typeof tables.gamePlanSteps.$inferInsert, 'doneAt' | 'note' | 'addedAt'>>

export function useGamePlanRepository() {
  async function upsert(userId: string, stepId: string, fields: StepFields) {
    const now = new Date().toISOString()
    await useDatabase()
      .insert(tables.gamePlanSteps)
      .values({ id: createId('gplan'), userId, stepId, ...fields, createdAt: now, updatedAt: now })
      .onConflictDoUpdate({
        target: [tables.gamePlanSteps.userId, tables.gamePlanSteps.stepId],
        set: { ...fields, updatedAt: now }
      })
  }

  return {
    async states(userId: string): Promise<GamePlanStates> {
      const rows = await useDatabase().select().from(tables.gamePlanSteps).where(eq(tables.gamePlanSteps.userId, userId))
      return Object.fromEntries(rows.map(row => [row.stepId, { done: row.doneAt !== null, note: row.note, added: row.addedAt !== null }]))
    },

    async save(userId: string, stepId: string, patch: GamePlanStepPatch) {
      await upsert(userId, stepId, {
        ...(patch.done === undefined ? {} : { doneAt: patch.done ? new Date().toISOString() : null }),
        ...(patch.note === undefined ? {} : { note: patch.note.trim() })
      })
    },

    async isAdded(userId: string, stepId: string) {
      const [row] = await useDatabase()
        .select({ addedAt: tables.gamePlanSteps.addedAt })
        .from(tables.gamePlanSteps)
        .where(and(eq(tables.gamePlanSteps.userId, userId), eq(tables.gamePlanSteps.stepId, stepId)))
        .limit(1)
      return Boolean(row?.addedAt)
    },

    async markAdded(userId: string, stepId: string) {
      await upsert(userId, stepId, { addedAt: new Date().toISOString() })
    }
  }
}
