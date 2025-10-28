import { Router } from "express";
import {
  listRuang, getRuang, createRuang, updateRuang, deleteRuang, listRuangByUnit
} from "../controllers/ruang.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  createRuangSchema, updateRuangSchema, queryListRuangSchema, paramIdSchema, listRuangByUnitSchema
} from "../schemas/ruang.schema.js";

const r = Router();

r.get("/", validate(queryListRuangSchema), listRuang);
r.get("/:id", validate(paramIdSchema), getRuang);
r.post("/", validate(createRuangSchema), createRuang);
r.get("/by-unit/:unitId", (req, res, next) => {
  console.log("Route terdeteksi, lanjut ke controller...");
  next();
}, validate(listRuangByUnitSchema), listRuangByUnit);
r.put("/:id", validate(updateRuangSchema), updateRuang);
r.delete("/:id", validate(paramIdSchema), deleteRuang);

export default r;
