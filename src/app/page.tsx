import { ProfilePage } from "@/components/profile/ProfilePage";
import { getProfileData } from "@/lib/get-profile-data";

export default async function Home() {
  const data = await getProfileData();
  return <ProfilePage data={data} />;
}
