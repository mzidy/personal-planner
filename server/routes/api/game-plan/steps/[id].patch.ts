import { gamePlanStepPatchSchema } from '~~/shared/schemas/game-plan'
import { findGamePlanStep } from '~~/shared/utils/game-plans'
import { useGamePlanRepository } from '~~/server/utils/game-plan-repository'

/** Ticks a step or saves what was written on it. */
export default defineEventHandler(async event => {
  const user = await requireAppUser(event)
  const id = getRouterParam(event, 'id') || ''
  if (!findGamePlanStep(id)) {
    throw createError({ statusCode: 404, message: 'Ta korak ni del akcijskega načrta.' })
  }
  const parsed = gamePlanStepPatchSchema.safeParse(await readBody(event))
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.issues[0]?.message || 'Tega ni bilo mogoče shraniti.' })
  }
  const repository = useGamePlanRepository()
  await repository.save(user.id, id, parsed.data)
  return repository.states(user.id)
})
