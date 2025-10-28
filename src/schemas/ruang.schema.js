import { z } from "zod";

export const createRuangSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    kapasitas: z.number().int().positive(),
    unitIds: z.array(z.number().int().positive()).optional(), // langsung link ke unit
  }),
});

export const updateRuangSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/) }),
  body: z.object({
    name: z.string().min(1).optional(),
    kapasitas: z.number().int().positive().optional(),
    unitIds: z.array(z.number().int().positive()).optional(), // replace seluruh link
  }),
});

export const queryListRuangSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    page: z.coerce.number().int().positive().default(1).optional(),
    perPage: z.coerce.number().int().positive().default(10).optional(),
    withUnits: z.enum(["0", "1"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
    sortBy: z.enum(["id", "name", "kapasitas"]).optional(),
  }),
});

export const paramIdSchema = z.object({
  params: z.object({ id: z.string().regex(/^\d+$/) }),
});

export const pivotLinkSchema = z.object({
  body: z.object({
    unitId: z.number().int().positive(),
    ruanganId: z.number().int().positive(),
  }),
});

export const listRuangByUnitSchema = z.object({
  params: z.object({ 
    unitId: z.string().regex(/^\d+$/) 
  }),
  query: z.object({
    q: z.string().optional(),                                   // keyword name
    page: z.coerce.number().int().positive().default(1).optional(),
    perPage: z.coerce.number().int().positive().default(10).optional(),
    sortBy: z.enum(["id", "name", "kapasitas"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
    withPivot: z.enum(["0", "1"]).optional(),                   // ikutkan data pivot?
  }),
});