import { describe, expect, it } from 'vitest'
import { gamePlanStepPatchSchema } from '../../shared/schemas/game-plan'
import { objectiveSchema } from '../../shared/schemas/planner'
import { routineEntrySchema } from '../../shared/schemas/routine'
import { GAME_PLANS, findGamePlanStep, gamePlanProgress, gamePlanStepId } from '../../shared/utils/game-plans'

const steps = GAME_PLANS.flatMap(plan => plan.steps.map(step => ({ plan, step })))

describe('game plans', () => {
  it('turns each of the six saved posts into a full guide', () => {
    expect(GAME_PLANS).toHaveLength(6)
    expect(new Set(GAME_PLANS.map(plan => plan.source.url)).size).toBe(6)
    for (const plan of GAME_PLANS) {
      expect(plan.steps.length, plan.slug).toBeGreaterThanOrEqual(6)
      expect(plan.realityCheck, plan.slug).not.toBe('')
      expect(plan.steps.every(step => step.actions.length > 0 && step.when && step.doneWhen), plan.slug).toBe(true)
    }
  })

  it('gives every step an id of its own, which progress is stored under', () => {
    const ids = steps.map(({ plan, step }) => gamePlanStepId(plan, step))
    expect(new Set(ids).size).toBe(ids.length)
    expect(findGamePlanStep(ids[0]!)?.step).toBe(GAME_PLANS[0]!.steps[0])
    expect(findGamePlanStep('nope.nope')).toBeUndefined()
  })

  it('only offers tasks and routine items the planner accepts', () => {
    for (const { plan, step } of steps) {
      if (step.add?.kind === 'routine') {
        expect(routineEntrySchema.safeParse({ description: step.add.text }).success, step.key).toBe(true)
      } else if (step.add) {
        const detail = `Personal Game Plan · ${plan.title}: ${step.title}`
        expect(objectiveSchema.safeParse({ title: step.add.text, detail }).success, step.key).toBe(true)
      }
    }
  })

  it('counts progress and finds the next open step', () => {
    const plan = GAME_PLANS[0]!
    const done = { done: true, note: '', added: false }
    expect(gamePlanProgress(plan, {})).toMatchObject({ done: 0, total: 7, percent: 0, next: plan.steps[0] })
    expect(gamePlanProgress(plan, { [gamePlanStepId(plan, plan.steps[0]!)]: done })).toMatchObject({ done: 1, percent: 14, next: plan.steps[1] })
    const all = Object.fromEntries(plan.steps.map(step => [gamePlanStepId(plan, step), done]))
    expect(gamePlanProgress(plan, all)).toMatchObject({ percent: 100, next: null })
  })

  it('needs something to save', () => {
    expect(gamePlanStepPatchSchema.safeParse({}).success).toBe(false)
    expect(gamePlanStepPatchSchema.safeParse({ done: true }).success).toBe(true)
    expect(gamePlanStepPatchSchema.safeParse({ note: 'x'.repeat(4001) }).success).toBe(false)
  })
})
