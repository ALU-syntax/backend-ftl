import { Router } from "express";
import { listRuanganUnit, linkUnitRuangan, unlinkUnitRuangan } from "../controllers/ruanganUnit.controller.js";
import { validate } from "../middlewares/validate.js";
import { pivotLinkSchema } from "../schemas/ruang.schema.js";

const r = Router();

r.get("/", listRuanganUnit);
r.post("/", validate(pivotLinkSchema), linkUnitRuangan);
r.delete("/", validate(pivotLinkSchema), unlinkUnitRuangan);

export default r;
