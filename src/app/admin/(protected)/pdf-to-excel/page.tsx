import AdminOnly from "@/components/AdminOnly";
import PdfToExcel from "@/components/PdfToExcel";

export default function PdfToExcelPage() {
  return (
    <AdminOnly>
      <PdfToExcel />
    </AdminOnly>
  );
}
