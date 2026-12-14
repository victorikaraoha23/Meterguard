import { NextResponse } from "next/server";
import { SchedulerService } from "@/lib/scheduler/service";

// Vercel Cron endpoint for scheduled reconciliation
// Configured in vercel.json to run hourly
export async function GET(req: Request) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET;

  if (expectedSecret && authHeader !== `Bearer ${expectedSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const results = await SchedulerService.runAllDueReconciliations();

    return NextResponse.json({
      status: "completed",
      timestamp: new Date().toISOString(),
      reconciliations: results.length,
      results,
    });
  } catch (err) {
    return NextResponse.json({ error: { code: "INTERNAL_SERVER_ERROR", message: err instanceof Error ? err.message : String(err) ?? "Scheduled reconciliation failed" } }, { status: 500 });
  }
}