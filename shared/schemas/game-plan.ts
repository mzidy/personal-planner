import { z } from 'zod'

export const gamePlanStepPatchSchema = z
  .object({
    done: z.boolean().optional(),
    note: z.string().max(4000, 'Zapisek naj ima manj kot 4000 znakov.').optional()
  })
  .refine(patch => patch.done !== undefined || patch.note !== undefined, 'Ni ničesar za shraniti.')

export type GamePlanStepPatch = z.infer<typeof gamePlanStepPatchSchema>
