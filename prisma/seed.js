import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function atDateTime(dateLike, hhmm) {
  const d = new Date(dateLike);
  const [h, m] = hhmm.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d;
}

async function main() {
  // 1) Master data
  const [sekret, keu] = await Promise.all([
    prisma.unit.upsert({
      where: { name: "Sekretariat" },
      update: {},
      create: { name: "Sekretariat" },
    }),
    prisma.unit.upsert({
      where: { name: "Keuangan" },
      update: {},
      create: { name: "Keuangan" },
    }),
  ]);

  const [rr1, rr2] = await Promise.all([
    prisma.ruang.upsert({
      where: { name: "Ruang Rapat 1" },
      update: {},
      create: { name: "Ruang Rapat 1", kapasitas: 20 },
    }),
    prisma.ruang.upsert({
      where: { name: "Ruang Rapat 2" },
      update: {},
      create: { name: "Ruang Rapat 2", kapasitas: 12 },
    }),
  ]);

  // relasi unit-ruang (pivot ruangan_unit)
  await prisma.ruanganUnit.upsert({
    where: { unitId_ruanganId: { unitId: sekret.id, ruanganId: rr1.id } },
    update: {},
    create: { unitId: sekret.id, ruanganId: rr1.id },
  });
  await prisma.ruanganUnit.upsert({
    where: { unitId_ruanganId: { unitId: keu.id, ruanganId: rr2.id } },
    update: {},
    create: { unitId: keu.id, ruanganId: rr2.id },
  });

  const [snack, lunch, coffee] = await Promise.all([
    prisma.konsumsi.upsert({
      where: { name: "Snack Box" }, update: {}, create: { name: "Snack Box" },
    }),
    prisma.konsumsi.upsert({
      where: { name: "Lunch" }, update: {}, create: { name: "Lunch" },
    }),
    prisma.konsumsi.upsert({
      where: { name: "Coffee Break" }, update: {}, create: { name: "Coffee Break" },
    }),
  ]);

  // 2) Data rapat contoh (tanpa bentrok)
  const tgl = "2025-11-01";
  const waktu_mulai = "09:00";
  const waktu_selesai = "11:00";
  const startAt = atDateTime(tgl, waktu_mulai);
  const endAt   = atDateTime(tgl, waktu_selesai);

  await prisma.rapat.create({
    data: {
      unitId: sekret.id,
      ruanganId: rr1.id,
      kapasitas_ruangan: rr1.kapasitas,
      tgl_rapat: new Date(new Date(tgl).toDateString()), // normalize ke 00:00
      waktu_mulai,
      waktu_selesai,
      jumlah_peserta: 15,
      nominal_konsumsi: 750000,
      startAt,
      endAt,
      konsumsi: {
        create: [
          { konsumsiId: snack.id },
          { konsumsiId: coffee.id },
        ],
      },
    },
  });

  console.log("✅ Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
