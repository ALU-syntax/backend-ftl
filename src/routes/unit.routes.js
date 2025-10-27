import { Router } from "express";
import { listUnit, getUnit } from "../controllers/unit.controller.js";

const r = Router();
r.get("/", listUnit);
r.get("/:id", getUnit);
export default r;
