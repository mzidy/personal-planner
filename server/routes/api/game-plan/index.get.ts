import { useGamePlanRepository } from '~~/server/utils/game-plan-repository'

export default defineEventHandler(async event => {
  const user = await requireAppUser(event)
  return useGamePlanRepository().states(user.id)
})
