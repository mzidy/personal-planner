import { resetPasswordSchema } from '~~/shared/schemas/auth'

export default defineEventHandler(async event => {
  await assertRateLimit(event, 'reset-password', 5, 60_000)
  const repository = usePlannerRepository()
  const body = resetPasswordSchema.parse(await readBody(event))
  const token = await repository.consumePasswordResetToken(body.token)

  if (!token) {
    throw createError({ statusCode: 400, message: 'Povezava za ponastavitev ni veljavna ali je potekla.' })
  }

  const user = await repository.updateUserPassword(token.userId, await hashPassword(body.password))

  if (!user) {
    throw createError({ statusCode: 404, message: 'Računa ni mogoče najti.' })
  }

  await repository.createAuditEvent(user.id, 'reset-password', 'user', user.id)

  return {
    ok: true
  }
})
