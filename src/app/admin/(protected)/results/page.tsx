import AdminOnly from "@/components/AdminOnly";
import ResultsPageClient from "@/components/ResultsPageClient";

export default function ResultsPage() {
  return (
    <AdminOnly>
      <ResultsPageClient />
    </AdminOnly>
  );
}
