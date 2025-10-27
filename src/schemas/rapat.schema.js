import { z } from "zod";

const HHmm = z.string().regex(/^\d{2}:\d{2}$/, "Gunakan format HH:mm");

export const createRapatSchema = z.object({
  body: z.object({
    unitId: z.number().int().positive(),
    ruanganId: z.number().int().positive(),
    tgl_rapat: z.string().or(z.coerce.date()),
    waktu_mulai: HHmm,
    waktu_selesai: HHmm,
    jumlah_peserta: z.number().int().positive(),
    nominal_konsumsi: z.number().int().nonnegative(),
    konsumsiIds: z.array(z.number().int().positive()).default([])
  }),
});

export const updateRapatSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/) }),
  body: z.object({
    unitId: z.number().int().positive().optional(),
    ruanganId: z.number().int().positive().optional(),
    tgl_rapat: z.string().or(z.coerce.date()).optional(),
    waktu_mulai: HHmm.optional(),
    waktu_selesai: HHmm.optional(),
    jumlah_peserta: z.number().int().positive().optional(),
    nominal_konsumsi: z.number().int().nonnegative().optional(),
    konsumsiIds: z.array(z.number().int().positive()).optional()
  }),
});
