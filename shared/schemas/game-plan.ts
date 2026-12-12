import { z } from 'zod'

export const gamePlanStepPatchSchema = z
  .object({
    done: z.boolean().optional(),
    note: z.string().max(4000, 'Keep the note under 4000 characters.').optional()
  })
  .refine(patch => patch.done !== undefined || patch.note !== undefined, 'Nothing to save.')

export type GamePlanStepPatch = z.infer<typeof gamePlanStepPatchSchema>
