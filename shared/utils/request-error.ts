/**
 * What to tell the user when a request failed. The server's own sentence
 * travels in `message`: the HTTP status text may only hold ASCII, so it would
 * lose every č, š and ž. "Server Error" (Nitro's stand-in for a crash) and the
 * list of issues h3 sends for an invalid body tell the user nothing, so the
 * page's own sentence is used instead.
 */
export function requestErrorMessage(error: unknown, fallback: string) {
  const message = (error as { data?: { message?: string } } | null | undefined)?.data?.message
  return message && message !== 'Server Error' && !/^[[{]/.test(message) ? message : fallback
}
