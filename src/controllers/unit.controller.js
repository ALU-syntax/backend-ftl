import { prisma } from "../libs/db.js";

/**
 * GET /api/unit
 * Query:
 *  - q        : string (cari by name)
 *  - page     : number (default 1)
 *  - perPage  : number (default 10)
 *  - sortBy   : "id" | "name" (default "id")
 *  - order    : "asc" | "desc" (default "asc")
 *  - withRooms: "1" untuk include relasi ruangan
 */
export async function listUnit(req, res, next) {
  try {
    const {
      q,
      page = 1,
      perPage = 10,
      sortBy = "id",
      order = "asc",
      withRooms,
    } = req.query;

    const where = q
      ? { name: { contains: q, mode: "insensitive" } }
      : undefined;

    const take = Math.max(1, Number(perPage));
    const skip = (Math.max(1, Number(page)) - 1) * take;

    const [total, rows] = await Promise.all([
      prisma.unit.count({ where }),
      prisma.unit.findMany({
        where,
        orderBy: { [sortBy]: order === "desc" ? "desc" : "asc" },
        skip,
        take,
        include: withRooms === "1"
          ? { ruangan_unit: { include: { ruangan: true } } }
          : undefined,
      }),
    ]);

    res.json({
      data: rows,
      meta: {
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

/** GET /api/unit/:id */
export async function getUnit(req, res, next) {
  try {
    const { id } = req.params;
    const { withRooms } = req.query;

    const unit = await prisma.unit.findUnique({
      where: { id: Number(id) },
      include: withRooms === "1"
        ? { ruangan_unit: { include: { ruangan: true } } }
        : undefined,
    });

    if (!unit) return res.status(404).json({ error: "Unit tidak ditemukan" });
    res.json({ data: unit });
  } catch (err) {
    next(err);
  }
}
