import { prisma } from "../libs/db.js";

// util: handle duplicate key (Prisma P2002)
function handlePrismaError(err, res, next) {
  if (err?.code === "P2002") {
    return res.status(409).json({ error: "Nama ruangan sudah digunakan" });
  }
  return next(err);
}

// LIST
export async function listRuang(req, res, next) {
  try {
    const {
      q, page = 1, perPage = 10,
      sortBy = "id", order = "asc",
      withUnits,
    } = req.query;

    const where = q ? { name: { contains: q, mode: "insensitive" } } : undefined;
    const take = Math.max(1, Number(perPage));
    const skip = (Math.max(1, Number(page)) - 1) * take;

    const [total, rows] = await Promise.all([
      prisma.ruang.count({ where }),
      prisma.ruang.findMany({
        where,
        orderBy: { [sortBy]: order === "desc" ? "desc" : "asc" },
        skip, take,
        include: withUnits === "1"
          ? { ruangan_unit: { include: { unit: true } } }
          : undefined,
      }),
    ]);

    res.json({
      data: rows,
      meta: { total, page: Number(page), perPage: take, totalPages: Math.ceil(total / take) },
    });
  } catch (err) { next(err); }
}

// DETAIL
export async function getRuang(req, res, next) {
  try {
    const { id } = req.params;
    const { withUnits } = req.query;
    const ruang = await prisma.ruang.findUnique({
      where: { id: Number(id) },
      include: withUnits === "1"
        ? { ruangan_unit: { include: { unit: true } } }
        : undefined,
    });
    if (!ruang) return res.status(404).json({ error: "Ruangan tidak ditemukan" });
    res.json({ data: ruang });
  } catch (err) { next(err); }
}

// CREATE
export async function createRuang(req, res, next) {
  try {
    const { name, kapasitas, unitIds = [] } = req.body;
    const data = await prisma.ruang.create({
      data: {
        name, kapasitas,
        ruangan_unit: unitIds.length
          ? { create: unitIds.map((u) => ({ unitId: u })) }
          : undefined,
      },
      include: { ruangan_unit: { include: { unit: true } } },
    });
    res.status(201).json({ data });
  } catch (err) { handlePrismaError(err, res, next); }
}

// UPDATE (bisa sekalian replace seluruh link unitIds)
export async function updateRuang(req, res, next) {
  try {
    const { id } = req.params;
    const { name, kapasitas, unitIds } = req.body;

    // pastikan ada
    const exist = await prisma.ruang.findUnique({ where: { id: Number(id) } });
    if (!exist) return res.status(404).json({ error: "Ruangan tidak ditemukan" });

    const data = await prisma.ruang.update({
      where: { id: Number(id) },
      data: {
        name,
        kapasitas,
        ...(Array.isArray(unitIds)
          ? {
              ruangan_unit: {
                deleteMany: {}, // hapus semua link lama
                create: unitIds.map((u) => ({ unitId: u })),
              },
            }
          : {}),
      },
      include: { ruangan_unit: { include: { unit: true } } },
    });
    res.json({ data });
  } catch (err) { handlePrismaError(err, res, next); }
}

// DELETE (hapus pivot + ruang)
export async function deleteRuang(req, res, next) {
  try {
    const { id } = req.params;
    await prisma.ruanganUnit.deleteMany({ where: { ruanganId: Number(id) } });
    await prisma.rapat.deleteMany({ where: { ruanganId: Number(id) } }); // opsional: kalau mau cegah, hapus baris ini & pakai FK on delete restrict
    await prisma.ruang.delete({ where: { id: Number(id) } });
    res.json({ message: "Ruangan dihapus" });
  } catch (err) { next(err); }
}

export async function listRuangByUnit(req, res, next) {
  try {
    const { unitId } = req.params;
    const {
      q, page = 1, perPage = 10,
      sortBy = "id", order = "asc",
      withPivot,
    } = req.query;

    const unitIdNum = Number(unitId);

    // (opsional) pastikan unit exist → 404 kalau tidak ada
    const unit = await prisma.unit.findUnique({ where: { id: unitIdNum } });
    if (!unit) return res.status(404).json({ error: "Unit tidak ditemukan" });

    const where = {
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ruangan_unit: { some: { unitId: unitIdNum } }, // filter via pivot
    };

    const take = Math.max(1, Number(perPage));
    const skip = (Math.max(1, Number(page)) - 1) * take;

    const [total, rows] = await Promise.all([
      prisma.ruang.count({ where }),
      prisma.ruang.findMany({
        where,
        orderBy: { [sortBy]: order === "desc" ? "desc" : "asc" },
        skip, take,
        include: withPivot === "1"
          ? { ruangan_unit: { where: { unitId: unitIdNum }, include: { unit: true } } }
          : undefined,
      }),
    ]);

    res.json({
      data: rows,
      meta: {
        unit: { id: unit.id, name: unit.name },
        total,
        page: Number(page),
        perPage: take,
        totalPages: Math.ceil(total / take),
      },
    });
  } catch (err) {
    next(err);
  }
}