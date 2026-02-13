"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { RiDashboardHorizontalLine } from "react-icons/ri";
import { GrMoney } from "react-icons/gr";
import { TbHealthRecognition } from "react-icons/tb";
import { MdSettingsApplications } from "react-icons/md";

const navItems = [
  { label: "dashboard", icon: <RiDashboardHorizontalLine />, path: "/dashboard" },
  { label: "wealth", icon: <GrMoney />, path: "/dashboard/wealth" },
  { label: "health", icon: <TbHealthRecognition />, path: "/dashboard/health" },
  { label: "settings", icon: <MdSettingsApplications />, path: "/dashboard/settings" },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const navRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(() =>
    navItems.findIndex((item) => item.path === pathname) || 0
  );

  // ✅ Prefetch all nav routes for faster navigation
  useEffect(() => {
    navItems.forEach((item) => {
      router.prefetch(item.path);
    });
  }, [router]);

  // ✅ Keyboard navigation (Left/Right/Home/End)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === "ArrowRight") {
        const nextIndex = (activeIndex + 1) % navItems.length;
        setActiveIndex(nextIndex);
        router.push(navItems[nextIndex].path);
        navRefs.current[nextIndex]?.focus();
      }

      if (e.key === "ArrowLeft") {
        const prevIndex = (activeIndex - 1 + navItems.length) % navItems.length;
        setActiveIndex(prevIndex);
        router.push(navItems[prevIndex].path);
        navRefs.current[prevIndex]?.focus();
      }

      if (e.key === "Home") {
        setActiveIndex(0);
        router.push(navItems[0].path);
        navRefs.current[0]?.focus();
      }

      if (e.key === "End") {
        setActiveIndex(navItems.length - 1);
        router.push(navItems[navItems.length - 1].path);
        navRefs.current[navItems.length - 1]?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, router]);

  // ✅ Update activeIndex when route changes
  useEffect(() => {
    const index = navItems.findIndex((item) => item.path === pathname);
    if (index !== -1) {
      setActiveIndex(index);
    }
  }, [pathname]);

  return (
    <div className="min-h-screen pb-16">
      {children}

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 w-full bg-gray-900 h-16 flex justify-around items-center shadow-lg z-50">
        {navItems.map(({ label, icon, path }, index) => {
          const isActive = pathname === path;
          return (
            <Link key={label} href={path} prefetch>
              <button
                ref={(el) => (navRefs.current[index] = el)}
                className={`flex flex-col items-center justify-center text-sm px-3 py-1 transition-all duration-300 ease-in-out focus:outline-none ${
                  isActive
                    ? "text-green-500 bg-gray-600 rounded-sm border-b-2 border-b-blue-400 scale-110 shadow-md"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <div className="text-2xl">{icon}</div>
                <span className="text-xs mt-1">{label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
