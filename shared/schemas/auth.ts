import { z } from 'zod'
import { GENDERS, birthDateProblem } from '../utils/profile'

export const genderSchema = z.enum(GENDERS, 'Izberi spol ali »Ne želim povedati«.')

export const birthDateSchema = z.string().superRefine((value, ctx) => {
  const problem = birthDateProblem(value)
  if (problem) {
    ctx.addIssue({ code: 'custom', message: problem })
  }
})

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, 'Ime naj ima vsaj 2 znaka.').max(80, 'Ime naj ima manj kot 80 znakov.'),
  email: z.string().trim().toLowerCase().pipe(z.email('Vpiši veljaven e-naslov.')),
  password: z.string().min(10, 'Geslo naj ima vsaj 10 znakov.').max(128, 'Geslo naj ima manj kot 128 znakov.'),
  gender: genderSchema,
  birthDate: birthDateSchema
})

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(128)
})

export const requestPasswordResetSchema = z.object({
  email: z.email()
})

export const resetPasswordSchema = z.object({
  token: z.string().min(12),
  password: z.string().min(10).max(128)
})

export const verifyEmailSchema = z.object({
  token: z.string().min(12)
})
