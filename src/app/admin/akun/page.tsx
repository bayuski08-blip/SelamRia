import AdminShell from "@/components/admin/AdminShell";
import AdminUsersManagerSection from "@/components/admin/AdminUsersManagerSection";

export default function AdminAkunPage() {
  return (
    <AdminShell activeSection="akun">
      <div className="space-y-6">
        <AdminUsersManagerSection />
      </div>
    </AdminShell>
  );
}
