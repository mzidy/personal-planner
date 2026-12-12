import { z } from 'zod'

export const savingsGoalSchema = z.object({
  title: z.string().trim().min(1, 'Cilju daj ime.').max(60, 'Ime naj ima manj kot 60 znakov.'),
  targetAmount: z.number().finite().positive('Ciljni znesek mora biti večji od nič.').max(1_000_000),
  savedAmount: z.number().finite().min(0, 'Privarčevani znesek ne more biti negativen.').max(1_000_000),
  weeklyAllowance: z.number().finite().positive('Žepnina mora biti večja od nič ali prazna.').max(100_000).nullable().default(null)
})

export type SavingsGoalInput = z.infer<typeof savingsGoalSchema>
