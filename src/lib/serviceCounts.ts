import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { SERVICE_PACKAGES, type BookingStatus, type ServicePackage } from "@/lib/types";

type Client = Awaited<ReturnType<typeof createClient>>;

/** Booking counts per service (and in total) for the filter tabs. */
export async function serviceCounts(
  supabase: Client,
  statuses?: BookingStatus[],
): Promise<Record<ServicePackage | "all", number>> {
  const count = async (service?: ServicePackage) => {
    let q = supabase.from("bookings").select("id", { count: "exact", head: true });
    if (statuses) q = q.in("status", statuses);
    if (service) q = q.eq("service_package", service);
    const { count } = await q;
    return count ?? 0;
  };
  const [all, ...each] = await Promise.all([count(), ...SERVICE_PACKAGES.map((s) => count(s))]);
  return { all, ...Object.fromEntries(SERVICE_PACKAGES.map((s, i) => [s, each[i]])) } as Record<ServicePackage | "all", number>;
}
