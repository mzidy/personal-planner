import { claudemyFeedbackSchema } from '~~/shared/schemas/claudemy'
import { useClaudemyRepository } from '~~/server/utils/claudemy-repository'

/** Writes the sample lesson again with the learner's feedback, before anything else is made. */
export default defineEventHandler(async event => {
  const user = await requireAppUser(event)
  const courseId = getRouterParam(event, 'id') || ''
  const body = claudemyFeedbackSchema.parse(await readBody(event))
  const repository = useClaudemyRepository()

  const course = await repository.findCourse(user.id, courseId)
  if (!course) {
    throw createError({ statusCode: 404, message: 'Tečaja ni mogoče najti.' })
  }
  if (course.stage !== 'feedback') {
    throw createError({ statusCode: 409, message: 'Vzorčna lekcija ne čaka na pripombe.' })
  }
  if (!body.feedback) {
    throw createError({ statusCode: 400, message: 'Povej, kaj naj se v vzorčni lekciji spremeni.' })
  }

  const [first] = await repository.listLessons(courseId)
  if (first) {
    await repository.updateLesson(first.id, { status: 'planned', attempts: 0, problems: [], heardAt: null })
  }
  await repository.updateCourse(courseId, { feedback: body.feedback, stage: 'sample', error: '' })
  return repository.view(user.id, courseId)
})
