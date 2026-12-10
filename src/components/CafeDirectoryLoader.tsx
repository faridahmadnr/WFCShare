import CafeDirectory from "@/components/CafeDirectory";
import { getApprovedCafes } from "@/lib/cafes";

export default async function CafeDirectoryLoader() {
  const cafes = await getApprovedCafes();
  return <CafeDirectory cafes={cafes} />;
}
