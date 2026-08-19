import { Outlet } from "react-router";
import { MotionConfig } from "motion/react";
import ProfileProvider from "../../features/profile/ProfileProvider";
import SidebarNavigation from "./SidebarNavigation";
import Header from "./Header";
import Footer from "./Footer";
import useScrollToHash from "../../hooks/useScrollToHash";

export default function Layout() {
  useScrollToHash();

  return (
    <MotionConfig reducedMotion="user">
      <ProfileProvider>
        <div className="flex min-h-dvh flex-col bg-background text-foreground lg:flex-row">
          <SidebarNavigation />
          <Header />

          <div className="flex min-h-dvh flex-1 flex-col pt-14 lg:ml-[200px] lg:pt-0">
            <main className="flex-1">
              <Outlet />
            </main>
            <Footer />
          </div>
        </div>
      </ProfileProvider>
    </MotionConfig>
  );
}
