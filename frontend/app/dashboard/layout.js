import Sidebar from "@/components/dashboard/Sidebar";
import RequireAuth from "@/components/auth/RequireAuth";

export const metadata = {
  title: "Dashboard — ScrapeFlow",
};

export default function DashboardLayout({ children }) {
  return (
    <RequireAuth>
      <div className="flex min-h-screen bg-neutral-50">
        <Sidebar />
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </RequireAuth>
  );
}
