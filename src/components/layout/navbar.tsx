"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Menu, X, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { name: "Features", href: "#features" },
  { name: "How It Works", href: "#how-it-works" },
  { name: "About", href: "#about" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Close menu when clicking a link
  const closeMenu = () => setIsOpen(false);

  return (
    <nav 
      className={cn(
        "fixed top-0 z-50 w-full transition-all duration-300",
        scrolled 
          ? "bg-background/60 backdrop-blur-xl border-b py-3 shadow-sm" 
          : "bg-transparent py-5"
      )}
    >
      <div className="container mx-auto px-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-3 group relative z-50">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-brand text-primary-foreground font-black text-lg sm:text-xl shadow-lg shadow-primary/20 transition-transform group-hover:scale-110">
            TA
          </div>
          <span className="text-xl sm:text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-brand hidden xs:block">
            Trinity Attend
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name}
              href={link.href} 
              className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors hover:translate-y-[-1px] active:translate-y-0"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          
          <div className="hidden sm:flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" className="font-semibold px-4 sm:px-6 rounded-full hover:bg-primary/5 transition-colors">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="font-bold px-6 sm:px-8 rounded-full shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
                Get Started
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden relative z-50 p-2 text-foreground"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Sidebar */}
      <div 
        className={cn(
          "fixed inset-0 z-40 bg-background/95 backdrop-blur-2xl md:hidden transition-all duration-500 ease-in-out px-6 pt-24 h-screen w-screen",
          isOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"
        )}
      >
        <div className="flex flex-col gap-6">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href}
              onClick={closeMenu}
              className="text-3xl font-black tracking-tight text-foreground hover:text-primary transition-colors"
            >
              {link.name}
            </Link>
          ))}
          
          <div className="h-px bg-border my-4" />
          
          <div className="flex flex-col gap-4">
            <Link href="/login" onClick={closeMenu}>
              <Button variant="outline" className="w-full h-14 rounded-2xl font-bold text-lg border-2">
                Sign In
              </Button>
            </Link>
            <Link href="/signup" onClick={closeMenu}>
              <Button className="w-full h-14 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20">
                Get Started
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
