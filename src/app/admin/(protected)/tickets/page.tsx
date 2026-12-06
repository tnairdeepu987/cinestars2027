import AdminOnly from "@/components/AdminOnly";
import TicketsPageClient from "@/components/TicketsPageClient";

export default function TicketsPage() {
  return (
    <AdminOnly>
      <TicketsPageClient />
    </AdminOnly>
  );
}
