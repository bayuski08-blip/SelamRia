import { runAccessExpiryReminderSweep } from "@/lib/expiry-reminder-scheduler";

async function main() {
  const windowArg = Number(process.argv[2] ?? "3");
  const windowDays = Number.isFinite(windowArg) && windowArg > 0 ? windowArg : 3;
  const result = await runAccessExpiryReminderSweep({ windowDays });
  console.log(
    `[Pengingat Masa Akses] Selesai pada ${result.checkedAt}: ${result.sentCount} email dikirim, ${result.skippedAlreadyReminded} sudah pernah dikirim, ${result.expiredMarkedCount} akses berakhir ditandai.`
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Penjadwal pengingat masa akses gagal:", err);
    process.exit(1);
  });
