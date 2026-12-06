import AdminOnly from "@/components/AdminOnly";
import TeamsPageClient from "@/components/TeamsPageClient";

export default function TeamsPage() {
  return (
    <AdminOnly>
      <TeamsPageClient />
    </AdminOnly>
  );
}
