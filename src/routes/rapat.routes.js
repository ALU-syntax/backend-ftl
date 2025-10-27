import { Router } from "express";
import {
  listRapat,
  getRapat,
  createRapat,
  updateRapat,
  deleteRapat,
} from "../controllers/rapat.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  createRapatSchema,
  updateRapatSchema,
} from "../schemas/rapat.schema.js";

const r = Router();

r.get("/", listRapat);
r.get("/:id", getRapat);
r.post("/", validate(createRapatSchema), createRapat);
r.put("/:id", validate(updateRapatSchema), updateRapat);
r.delete("/:id", deleteRapat);

export default r;
