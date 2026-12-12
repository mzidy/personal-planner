import { describe, expect, it } from 'vitest'
import { requestErrorMessage } from '../../shared/utils/request-error'
import { decimal, enumLabel, plural } from '../../shared/utils/slovene'

describe('Slovenian wording', () => {
  it('counts in four forms, by the last two digits', () => {
    const days = (count: number) => plural(count, 'dan', 'dneva', 'dnevi', 'dni')
    expect([0, 1, 2, 3, 4, 5, 11, 12, 21, 100].map(days)).toEqual([
      'dni', 'dan', 'dneva', 'dnevi', 'dnevi', 'dni', 'dni', 'dni', 'dni', 'dni'
    ])
    expect([101, 102, 103, 112].map(days)).toEqual(['dan', 'dneva', 'dnevi', 'dni'])
  })

  it('writes a decimal comma', () => {
    expect(decimal(84.25, 1)).toBe('84,3')
    expect(decimal(12345.5, 2)).toBe('12.345,50')
  })

  it('names stored values and leaves unknown ones alone', () => {
    expect(enumLabel('critical')).toBe('nujno')
    expect(enumLabel('something-new')).toBe('something-new')
    expect(enumLabel(null)).toBe('')
  })
})

describe('requestErrorMessage', () => {
  it("prefers the server's sentence, with its č, š and ž", () => {
    expect(requestErrorMessage({ data: { message: 'Geslo naj ima vsaj 10 znakov – žal.' } }, 'Ni uspelo.')).toBe('Geslo naj ima vsaj 10 znakov – žal.')
  })

  it('falls back when the server only says that it failed', () => {
    expect(requestErrorMessage({ data: { message: 'Server Error' } }, 'Ni uspelo.')).toBe('Ni uspelo.')
    expect(requestErrorMessage({ data: { message: '[ { "code": "too_small" } ]' } }, 'Ni uspelo.')).toBe('Ni uspelo.')
    expect(requestErrorMessage(new Error('[POST] "/api/x": 500'), 'Ni uspelo.')).toBe('Ni uspelo.')
    expect(requestErrorMessage(undefined, 'Ni uspelo.')).toBe('Ni uspelo.')
  })
})
