import CafeDirectory from "@/components/CafeDirectory";
import { getCurrentUser } from "@/lib/auth";
import { getApprovedCafes } from "@/lib/cafes";

export default async function CafeDirectoryLoader() {
  const [cafes, currentUser] = await Promise.all([getApprovedCafes(), getCurrentUser()]);
  return <CafeDirectory cafes={cafes} currentUser={currentUser} />;
}
