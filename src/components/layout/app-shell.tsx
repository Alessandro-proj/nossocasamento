"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { CoupleAvatar } from "@/components/layout/couple-avatar";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { usePlanner } from "@/components/layout/planner-provider";
import { WelcomeTutorialModal } from "@/components/onboarding/welcome-tutorial-modal";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { currentUser, ready } = usePlanner();
  const [tutorialOpen, setTutorialOpen] = useState(false);

  useEffect(() => {
    if (ready && !currentUser) {
      router.replace("/login");
    }
  }, [currentUser, ready, router]);

  useEffect(() => {
    if (!ready || !currentUser) {
      return;
    }

    const shouldOpenTutorial =
      window.sessionStorage.getItem("showWelcomeTutorial") === "1";

    if (!shouldOpenTutorial) {
      return;
    }

    window.sessionStorage.removeItem("showWelcomeTutorial");
    setTutorialOpen(true);
  }, [currentUser, ready]);

  if (!ready || !currentUser) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <p className="font-script text-5xl text-gold">Do Sim ao Nosso Lar</p>
          <p className="mt-3 text-sm text-muted">Preparando o espaço do casal...</p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-0 lg:pl-72">
      <AppSidebar />
      <header className="sticky top-0 z-20 border-b border-cocoa/10 bg-linen/90 px-3 py-2.5 backdrop-blur-xl sm:px-4 sm:py-3 lg:hidden">
        <CoupleAvatar />
      </header>
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto w-full max-w-[1520px] px-3 py-4 sm:px-4 sm:py-6 md:px-7 lg:px-10 lg:py-9"
      >
        {children}
      </motion.main>
      <MobileNavigation />
      {currentUser ? (
        <WelcomeTutorialModal
          open={tutorialOpen}
          currentUser={currentUser}
          onClose={() => setTutorialOpen(false)}
        />
      ) : null}
    </div>
  );
}
