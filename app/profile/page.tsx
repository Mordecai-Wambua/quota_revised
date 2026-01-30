import { Suspense } from "react";
import ProfileClient from "./ProfileClient";
import Loading from "@/components/ui/loading"; // Create a loading component

export default function ProfilePage() {
  return (
    <Suspense fallback={<Loading />}>
      <ProfileClient />
    </Suspense>
  );
}