import { prisma } from "../libs/db.js";

// helper buat jam
function atDateTime(dateLike, hhmm) {
  const d = new Date(dateLike);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

// Cek bentrok jadwal
async function isRuanganAvailable(ruanganId, startAt, endAt, excludeId = null) {
  const conflict = await prisma.rapat.findFirst({
    where: {
      ruanganId,
      NOT: excludeId ? { id: excludeId } : undefined,
      AND: [{ startAt: { lt: endAt } }, { endAt: { gt: startAt } }],
    },
  });
  return !conflict;
}

// CREATE
export async function createRapat(req, res, next) {
  try {
    const {
      unitId, ruanganId, tgl_rapat,
      waktu_mulai, waktu_selesai,
      jumlah_peserta, nominal_konsumsi,
      konsumsiIds = []
    } = req.body;

    const ruang = await prisma.ruang.findUnique({ where: { id: ruanganId } });
    if (!ruang) return res.status(404).json({ error: "Ruangan tidak ditemukan" });

    if (jumlah_peserta > ruang.kapasitas)
      return res.status(422).json({ error: "Jumlah peserta melebihi kapasitas ruangan" });

    const startAt = atDateTime(tgl_rapat, waktu_mulai);
    const endAt = atDateTime(tgl_rapat, waktu_selesai);
    if (endAt <= startAt) return res.status(422).json({ error: "Waktu selesai harus lebih besar dari waktu mulai" });

    const ok = await isRuanganAvailable(ruanganId, startAt, endAt);
    if (!ok) return res.status(409).json({ error: "Ruangan sudah terpakai di waktu tersebut" });

    const rapat = await prisma.rapat.create({
      data: {
        unitId,
        ruanganId,
        kapasitas_ruangan: ruang.kapasitas,
        tgl_rapat: new Date(new Date(tgl_rapat).toDateString()),
        waktu_mulai,
        waktu_selesai,
        jumlah_peserta,
        nominal_konsumsi,
        startAt,
        endAt,
        konsumsi: { create: konsumsiIds.map((id) => ({ konsumsiId: id })) },
      },
      include: {
        unit: true,
        ruangan: true,
        konsumsi: { include: { konsumsi: true } },
      },
    });

    res.status(201).json({ data: rapat });
  } catch (err) {
    next(err);
  }
}

// READ (List all)
export async function listRapat(req, res, next) {
  try {
    const data = await prisma.rapat.findMany({
      include: {
        unit: true,
        ruangan: true,
        konsumsi: { include: { konsumsi: true } },
      },
      orderBy: [{ tgl_rapat: "asc" }, { waktu_mulai: "asc" }],
    });
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

// READ (Detail by ID)
export async function getRapat(req, res, next) {
  try {
    const { id } = req.params;
    const rapat = await prisma.rapat.findUnique({
      where: { id: Number(id) },
      include: {
        unit: true,
        ruangan: true,
        konsumsi: { include: { konsumsi: true } },
      },
    });
    if (!rapat) return res.status(404).json({ error: "Rapat tidak ditemukan" });
    res.json({ data: rapat });
  } catch (err) {
    next(err);
  }
}

// UPDATE
export async function updateRapat(req, res, next) {
  try {
    const { id } = req.params;
    const rapat = await prisma.rapat.findUnique({ where: { id: Number(id) } });
    if (!rapat) return res.status(404).json({ error: "Rapat tidak ditemukan" });

    const payload = req.body;
    let startAt = rapat.startAt;
    let endAt = rapat.endAt;

    if (payload.tgl_rapat || payload.waktu_mulai || payload.waktu_selesai) {
      const tgl = payload.tgl_rapat || rapat.tgl_rapat;
      const mulai = payload.waktu_mulai || rapat.waktu_mulai;
      const selesai = payload.waktu_selesai || rapat.waktu_selesai;
      startAt = atDateTime(tgl, mulai);
      endAt = atDateTime(tgl, selesai);

      const ok = await isRuanganAvailable(
        payload.ruanganId || rapat.ruanganId,
        startAt,
        endAt,
        Number(id)
      );
      if (!ok)
        return res.status(409).json({ error: "Ruangan sudah terpakai di waktu tersebut" });
    }

    const updated = await prisma.rapat.update({
      where: { id: Number(id) },
      data: {
        ...payload,
        startAt,
        endAt,
        konsumsi: payload.konsumsiIds
          ? {
              deleteMany: {},
              create: payload.konsumsiIds.map((kid) => ({ konsumsiId: kid })),
            }
          : undefined,
      },
      include: {
        unit: true,
        ruangan: true,
        konsumsi: { include: { konsumsi: true } },
      },
    });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
}

// DELETE
export async function deleteRapat(req, res, next) {
  try {
    const { id } = req.params;
    await prisma.rapatKonsumsi.deleteMany({ where: { rapatId: Number(id) } });
    await prisma.rapat.delete({ where: { id: Number(id) } });
    res.json({ message: "Rapat berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}
