import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import AuthButton from "@/components/AuthButton";
import CafeSpecSheet from "@/components/CafeSpecSheet";
import { getCurrentUser } from "@/lib/auth";
import { getApprovedCafeById } from "@/lib/cafes";
import { APP_NAME } from "@/lib/config";

interface CafeDetailLoaderProps {
  params: Promise<{ id: string }>;
}

export default async function CafeDetailLoader({ params }: CafeDetailLoaderProps) {
  await connection();
  const { id } = await params;
  const [cafe, currentUser] = await Promise.all([getApprovedCafeById(id), getCurrentUser()]);

  if (!cafe) {
    notFound();
  }

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border bg-surface px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-opacity duration-150 hover:opacity-75"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Kembali ke peta
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden font-serif text-base font-semibold text-foreground sm:inline">
              {APP_NAME}
            </span>
            <AuthButton currentUser={currentUser} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-12">
        <div className="rounded-[12px] border border-border bg-surface p-5 md:p-7">
          <p className="mb-2 text-[11px] font-medium tracking-[0.12em] text-muted uppercase">
            Spec-Sheet Kafe
          </p>
          <CafeSpecSheet cafe={cafe} headingAs="h1" />
        </div>
      </main>
    </div>
  );
}
