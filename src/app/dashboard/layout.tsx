import { AuthGuard } from "@/components/auth-guard";
import { BottomNav } from "@/components/nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen pb-20">
        {children}
        <BottomNav />
      </div>
    </AuthGuard>
  );
}
