"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Mail,
  LogOut,
  Trash2,
  ChevronRight,
  Shield,
  Info,
} from "lucide-react";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const displayName =
    user?.user_metadata?.name || user?.email?.split("@")[0] || "Teacher";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    router.replace("/");
  };

  return (
    <div className="px-4 py-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Settings</h1>

      <Card className="p-5 mb-4 rounded-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-500/20">
            {displayName[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">{displayName}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
      </Card>

      <Card className="rounded-xl overflow-hidden mb-4">
        <div className="divide-y divide-gray-100">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <User className="h-4 w-4 text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Name</p>
              <p className="text-xs text-gray-500">{displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <Mail className="h-4 w-4 text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Email</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <Shield className="h-4 w-4 text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">Plan</p>
              <p className="text-xs text-gray-500">Free</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="rounded-xl overflow-hidden mb-6">
        <div className="divide-y divide-gray-100">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <Info className="h-4 w-4 text-gray-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">About MarkMate</p>
              <p className="text-xs text-gray-500">
                AI-powered marking for primary school teachers
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Button
        variant="outline"
        className="w-full h-11 rounded-xl text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300"
        onClick={handleSignOut}
        disabled={signingOut}
      >
        <LogOut className="h-4 w-4 mr-2" />
        {signingOut ? "Signing out..." : "Sign Out"}
      </Button>
    </div>
  );
}
