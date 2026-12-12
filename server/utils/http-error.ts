import { isError } from 'h3'

/** The sentence a request error carries for the user, or nothing for a crash. */
export function httpErrorMessage(error: unknown) {
  return isError(error) && !error.unhandled ? error.message : ''
}
