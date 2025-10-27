import { prisma } from "../libs/db.js";

// LIST pivot dengan filter opsional
export async function listRuanganUnit(req, res, next) {
  try {
    const { unitId, ruanganId } = req.query;
    const where = {
      ...(unitId ? { unitId: Number(unitId) } : {}),
      ...(ruanganId ? { ruanganId: Number(ruanganId) } : {}),
    };
    const data = await prisma.ruanganUnit.findMany({
      where,
      include: { unit: true, ruangan: true },
      orderBy: [{ unitId: "asc" }, { ruanganId: "asc" }],
    });
    res.json({ data });
  } catch (err) { next(err); }
}

// LINK (create pivot)
export async function linkUnitRuangan(req, res, next) {
  try {
    const { unitId, ruanganId } = req.body;

    // validasi keberadaan
    const [u, r] = await Promise.all([
      prisma.unit.findUnique({ where: { id: unitId } }),
      prisma.ruang.findUnique({ where: { id: ruanganId } }),
    ]);
    if (!u) return res.status(404).json({ error: "Unit tidak ditemukan" });
    if (!r) return res.status(404).json({ error: "Ruangan tidak ditemukan" });

    const data = await prisma.ruanganUnit.upsert({
      where: { unitId_ruanganId: { unitId, ruanganId } },
      update: {}, // jika sudah ada, biarkan
      create: { unitId, ruanganId },
    });
    res.status(201).json({ data });
  } catch (err) { next(err); }
}

// UNLINK (delete pivot)
export async function unlinkUnitRuangan(req, res, next) {
  try {
    const { unitId, ruanganId } = req.body;
    await prisma.ruanganUnit.delete({
      where: { unitId_ruanganId: { unitId, ruanganId } },
    });
    res.json({ message: "Relasi unit-ruangan dihapus" });
  } catch (err) {
    // jika belum ada, Prisma akan error; tangkap dan balas 404
    if (err?.code === "P2025") {
      return res.status(404).json({ error: "Relasi tidak ditemukan" });
    }
    next(err);
  }
}
