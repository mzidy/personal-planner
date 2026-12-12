import { parseRoborockMap, toMapView } from '~~/server/utils/roborock-map'
import { resolveVacuum, smartHomeHttpError } from '~~/server/utils/smart-home-vacuum'

/** The vacuum's current map, cropped and ready to draw. */
export default defineEventHandler(async event => {
  const user = await requireAppUser(event)
  await assertRateLimit(event, 'vacuum-map', 10, 60_000)
  const vacuum = await resolveVacuum(user.id, getRouterParam(event, 'id') || '')
  if (!vacuum.fetchMap) {
    throw createError({ statusCode: 409, message: 'Zemljevid je za zdaj na voljo samo za sesalnike, povezane prek Xiaomi Home.' })
  }

  let raw: Buffer
  try {
    raw = await vacuum.fetchMap()
  } catch (error) {
    throw smartHomeHttpError(error)
  }
  try {
    return toMapView(parseRoborockMap(raw), new Date().toISOString())
  } catch (error) {
    throw createError({ statusCode: 502, message: `Zemljevida ni bilo mogoče prebrati: ${(error as Error).message}.` })
  }
})
