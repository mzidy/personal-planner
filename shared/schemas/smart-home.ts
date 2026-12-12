import { z } from 'zod'

export const roborockCodeRequestSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200)
})

export const roborockLoginSchema = z.object({
  code: z.string().trim().regex(/^\d{4,8}$/, 'Koda iz e-pošte ima 4 do 8 števk.')
})

export const vacuumCommandSchema = z.object({
  action: z.enum(['start', 'pause', 'stop', 'dock', 'find', 'fan']),
  value: z.number().int().optional()
})
