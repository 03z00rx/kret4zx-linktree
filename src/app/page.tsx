import { ProfilePage } from "@/components/profile/ProfilePage";
import { mockData } from "@/lib/mock-data";

export default function Home() {
  return <ProfilePage data={mockData} />;
}
