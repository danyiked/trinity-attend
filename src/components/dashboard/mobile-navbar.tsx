"use client";

import { useState } from "react";
import { Menu, X, LayoutDashboard, History, BookOpen, Settings, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function MobileNavbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="md:hidden fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5 bg-card/50 backdrop-blur-xl">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-black text-xl shadow-lg">
        TA
      </div>
      
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-xl border border-white/10"
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-card/95 backdrop-blur-2xl border-b border-white/5 p-6 space-y-4 shadow-2xl"
          >
            <nav className="space-y-2">
              <MobileNavItem icon={<LayoutDashboard className="h-5 w-5" />} label="Overview" active onClick={() => setIsOpen(false)} />
              <MobileNavItem icon={<History className="h-5 w-5" />} label="History" onClick={() => setIsOpen(false)} />
              <MobileNavItem icon={<BookOpen className="h-5 w-5" />} label="My Courses" onClick={() => setIsOpen(false)} />
              <MobileNavItem icon={<Settings className="h-5 w-5" />} label="Settings" onClick={() => setIsOpen(false)} />
            </nav>
            <div className="pt-4 border-t border-white/5">
              <button className="flex items-center gap-3 text-muted-foreground font-bold px-4 py-3">
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileNavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all",
        active 
          ? "bg-brand text-white shadow-lg shadow-primary/20" 
          : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
