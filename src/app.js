import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rapat from "./routes/rapat.routes.js";
import unit from "./routes/unit.routes.js";
import ruang from "./routes/ruang.routes.js";
import ruanganUnit from "./routes/ruanganUnit.routes.js";

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/rapat", rapat);
app.use("/api/unit", unit);
app.use("/api/ruang", ruang);
app.use("/api/ruangan-unit", ruanganUnit);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.get("/health", (_req, res) => res.json({ ok: true }));

export default app;