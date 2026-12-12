import { findGamePlanStep } from '~~/shared/utils/game-plans'
import { useGamePlanRepository } from '~~/server/utils/game-plan-repository'
import { useRoutineRepository } from '~~/server/utils/routine-repository'

/** Puts the step's task or routine item into the planner, once. */
export default defineEventHandler(async event => {
  const user = await requireAppUser(event)
  const id = getRouterParam(event, 'id') || ''
  const found = findGamePlanStep(id)
  if (!found?.step.add) {
    throw createError({ statusCode: 404, message: 'Ta korak nima ničesar za dodati.' })
  }
  const { plan, step } = found
  const { kind, text } = found.step.add
  const repository = useGamePlanRepository()

  if (!(await repository.isAdded(user.id, id))) {
    if (kind === 'routine') {
      await useRoutineRepository().createTemplate(user.id, { description: text })
    } else {
      await usePlannerRepository().createObjective(user.id, {
        title: text,
        detail: `Osebni akcijski načrt · ${plan.title}: ${step.title}`,
        status: 'focus',
        urgency: 'medium',
        focusWindow: 'Jutranje poglobljeno delo',
        scheduledFor: null,
        dueDate: null
      })
    }
    await repository.markAdded(user.id, id)
    await usePlannerRepository().createAuditEvent(user.id, 'create', 'game-plan-step', id, { kind })
  }
  return repository.states(user.id)
})
