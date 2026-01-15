import { fetchMarketData } from "@/lib/api";
import { Dashboard } from "@/components/dashboard/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const marketData = await fetchMarketData();

  return <Dashboard initialData={marketData} />;
}
