"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  ArrowRight, 
  QrCode, 
  BarChart3, 
  Users, 
  ShieldCheck, 
  FileSpreadsheet, 
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "@/components/layout/navbar";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const wordsRef = useRef<HTMLSpanElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const shardsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Rotating words animation
    const words = ["Redefined", "Digitalized", "Simplified", "Elevated"];
    let currentIndex = 0;

    const rotateWords = () => {
      if (!wordsRef.current) return;
      
      const nextIndex = (currentIndex + 1) % words.length;
      
      gsap.to(wordsRef.current, {
        y: -10,
        opacity: 0,
        duration: 0.3, // Faster exit
        onComplete: () => {
          if (wordsRef.current) {
            wordsRef.current.textContent = words[nextIndex];
            gsap.fromTo(wordsRef.current, {
              y: 10,
              opacity: 0
            }, {
              y: 0,
              opacity: 1,
              duration: 0.3 // Faster entry
            });
          }
          currentIndex = nextIndex;
        }
      });
    };

    const interval = setInterval(rotateWords, 2000);

    // Hero Entry Animation
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      
      tl.from(".hero-content > *", {
        y: 40,
        opacity: 0,
        duration: 0.6, // Faster hero entry
        stagger: 0.1, // Faster stagger
        ease: "power4.out"
      });

      // Shard Generation and Animation
      // Shard Generation and Animation
      if (shardsContainerRef.current) {
        shardsContainerRef.current.innerHTML = ""; // Clear any existing shards
        const numShards = 15; // Increased count
        
        // Mouse movement handler
        const handleMouseMove = (e: MouseEvent) => {
          const { clientX, clientY } = e;
          const xPos = (clientX / window.innerWidth - 0.5) * 2; // -1 to 1
          const yPos = (clientY / window.innerHeight - 0.5) * 2; // -1 to 1

          gsap.to(".glass-shard", {
            x: (i, target) => {
              const depth = parseFloat(target.dataset.depth || "20");
              return xPos * depth;
            },
            y: (i, target) => {
              const depth = parseFloat(target.dataset.depth || "20");
              return yPos * depth;
            },
            duration: 1,
            ease: "power2.out"
          });
        };
        
        window.addEventListener("mousemove", handleMouseMove);

        for (let i = 0; i < numShards; i++) {
          const shard = document.createElement("div");
          shard.className = "glass-shard";
          // Random depth for parallax
          shard.dataset.depth = gsap.utils.random(20, 100).toString();
          
          shardsContainerRef.current.appendChild(shard);

          const size = gsap.utils.random(40, 150);
          const x = gsap.utils.random(0, 100);
          const y = gsap.utils.random(0, 100);
          
          gsap.set(shard, {
            width: size,
            height: size,
            left: `${x}%`,
            top: `${y}%`,
            rotate: gsap.utils.random(0, 360),
            scale: 0,
            opacity: 0
          });

          // Entry animation
          tl.to(shard, {
            scale: 1,
            opacity: gsap.utils.random(0.2, 0.5), // Increased opacity for glow visibility
            duration: 1,
            ease: "back.out(1.7)",
          }, 0.2 + (i * 0.03));
        }
      }
    });

    // Scroll reveal animations
    const cards = gsap.utils.toArray(".reveal-card");
    cards.forEach((card: any) => {
      gsap.from(card, {
        scrollTrigger: {
          trigger: card,
          start: "top bottom-=100",
          toggleActions: "play none none reverse"
        },
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
      });
    });

    return () => {
      clearInterval(interval);
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const xPos = (clientX / window.innerWidth - 0.5) * 50; // multiplier
      const yPos = (clientY / window.innerHeight - 0.5) * 50;

      gsap.to(".glass-shard", {
        x: (i, target) => {
          const depth = Number(target.dataset.depth || 1);
          return xPos * (depth * 0.05);
        },
        y: (i, target) => {
          const depth = Number(target.dataset.depth || 1);
          return yPos * (depth * 0.05);
        },
        rotation: (i, target) => {
           return (xPos + yPos) * 0.1;
        },
        duration: 1,
        ease: "power2.out"
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background selection:bg-primary/30 selection:text-primary overflow-x-hidden">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section ref={heroRef} className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32 min-h-[90vh] flex items-center">
          {/* Animated Background Elements */}
          <div className="absolute top-0 -left-10 w-96 h-96 bg-primary/10 rounded-full mix-blend-screen filter blur-[100px] opacity-50 animate-pulse" />
          <div className="absolute bottom-0 -right-10 w-96 h-96 bg-secondary/10 rounded-full mix-blend-screen filter blur-[100px] opacity-50 animate-pulse [animation-delay:2s]" />
          
          {/* Glass Shards Container */}
          <div ref={shardsContainerRef} className="absolute inset-0 z-0 pointer-events-none" />

          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="hero-content flex flex-col items-center text-center max-w-5xl mx-auto">
              <div className="inline-flex items-center rounded-full border px-4 py-1.5 mb-8 bg-white/5 backdrop-blur-md border-white/10 shadow-3xl transition-all hover:border-white/20">
                <Sparkles className="h-4 w-4 text-primary mr-2" />
                <span className="text-sm font-semibold tracking-wide">TRINITY ATTEND V2.0</span>
              </div>
              
              <h1 className="text-5xl font-black leading-none tracking-tight md:text-7xl lg:text-9xl mb-8 flex flex-col items-center">
                Trinity Attend <br />
                <span ref={wordsRef} className="bg-clip-text text-transparent bg-brand leading-normal inline-block min-w-[200px]">
                  Redefined
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground sm:text-xl max-w-3xl mb-12 font-medium leading-relaxed">
                Seamlessly track academic progression with our dynamic QR engine <br className="hidden md:block" />
                and real-time analytics designed for the modern university.
              </p>

              <div className="flex flex-col sm:flex-row gap-6 w-full sm:w-auto">
                <Link href="/signup" className="w-full sm:w-auto">
                  <Button size="lg" className="h-16 px-12 w-full rounded-2xl text-xl font-black shadow-2xl shadow-primary/30 gap-3 hover:scale-105 active:scale-95 transition-all">
                    Get Started
                    <ArrowRight className="h-6 w-6" />
                  </Button>
                </Link>
                <Link href="#features" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="h-16 px-12 w-full rounded-2xl text-xl font-black border-2 bg-white/5 backdrop-blur-md hover:bg-white/10 transition-all">
                    How it works
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" ref={featuresRef} className="py-24 md:py-32 relative">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="text-center max-w-4xl mx-auto mb-20 md:mb-32">
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-black mb-8 tracking-tighter">
                Built for <span className="text-primary italic">Scale</span>
              </h2>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium">
                Everything you need to manage a modern academic attendance system with elite-level security.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              <FeatureCard 
                icon={<QrCode className="h-10 w-10 text-primary" />}
                title="Instant Scanning"
                description="Unique, dynamic QR codes for every session. Students scan and register in seconds with multi-layered verification."
                color="bg-primary/10"
                className="reveal-card"
              />
              <FeatureCard 
                icon={<BarChart3 className="h-10 w-10 text-blue-500" />}
                title="Real-time Analytics"
                description="Monitor attendance trends, track student progress, and identify issues before they become critical with our data engine."
                color="bg-blue-500/10"
                className="reveal-card"
              />
              <FeatureCard 
                icon={<Users className="h-10 w-10 text-indigo-500" />}
                title="Role-Based Portals"
                description="Dedicated interfaces for Students and Lecturers, tailored to streamline academic workflows and administration."
                color="bg-indigo-500/10"
                className="reveal-card"
              />
              <FeatureCard 
                icon={<ShieldCheck className="h-10 w-10 text-green-500" />}
                title="Anti-Fraud Engine"
                description="Built-in security measures including geo-fencing and device fingerprinting to prevent proxy attendance."
                color="bg-green-500/10"
                className="reveal-card"
              />
              <FeatureCard 
                icon={<FileSpreadsheet className="h-10 w-10 text-orange-500" />}
                title="Automated Reports"
                description="Generate comprehensive attendance reports in CSV or PDF format for every course and semester automatically."
                color="bg-orange-500/10"
                className="reveal-card"
              />
              <FeatureCard 
                icon={<Sparkles className="h-10 w-10 text-purple-500" />}
                title="Global Sync"
                description="Cloud-based synchronization ensures that attendance data is accessible anytime, anywhere on any device."
                color="bg-purple-500/10"
                className="reveal-card"
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 md:py-32 relative overflow-hidden bg-muted/20">
          <div className="container px-4 md:px-6 mx-auto relative z-10">
            <div className="text-center max-w-4xl mx-auto mb-20 md:mb-32">
              <h2 className="text-4xl md:text-6xl lg:text-7xl font-black mb-8 tracking-tighter">Streamlined Flow</h2>
              <p className="text-xl md:text-2xl text-muted-foreground font-medium italic">Seamlessly transitioning from paper to digital in three simple steps</p>
            </div>

            <div className="grid gap-12 lg:grid-cols-3 relative px-4 md:px-0">
              <StepCard 
                number="01"
                title="Account Setup"
                description="Students and Lecturers create specialized accounts tailored to their academic roles."
                icon={<Users className="h-8 w-8" />}
              />
              <StepCard 
                number="02"
                title="Live Sessions"
                description="Lecturers initiate sessions with dynamic QR codes. Students scan to instantly register presence."
                icon={<QrCode className="h-8 w-8" />}
              />
              <StepCard 
                number="03"
                title="Deep Insights"
                description="Generate comprehensive reports and monitor academic standing with real-time analytics."
                icon={<BarChart3 className="h-8 w-8" />}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background py-16 md:py-24">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-primary-foreground font-black text-xl">
                  TA
                </div>
                <span className="text-2xl font-bold tracking-tight">Trinity Attend</span>
              </div>
              <p className="text-muted-foreground text-lg max-w-sm mb-8 font-medium">
                Pioneering the future of academic attendance management with secure, scalable, and intuitive technology.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Connect</h4>
              <ul className="space-y-4 text-muted-foreground font-medium">
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">Twitter</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">LinkedIn</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">GitHub</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-lg mb-6">Product</h4>
              <ul className="space-y-4 text-muted-foreground font-medium">
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors hover:pl-2 duration-300">Security</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-12 border-t flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-muted-foreground font-medium">
              © 2026 Trinity Attend. All rights reserved.
            </p>
            <div className="flex gap-8">
               <Sparkles className="h-6 w-6 text-primary/40" />
               <Sparkles className="h-6 w-6 text-primary/20" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  color,
  className
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  className?: string;
}) {
  return (
    <div className={cn("glass-card p-8 md:p-12 rounded-[2.5rem] group transition-all duration-500 hover:-translate-y-2 border-white/5", className)}>
      <div className={cn("w-20 h-20 flex items-center justify-center rounded-3xl mb-10 group-hover:scale-110 transition-transform shadow-lg", color)}>
        {icon}
      </div>
      <h3 className="text-2xl md:text-3xl font-black mb-6 tracking-tight">{title}</h3>
      <p className="text-muted-foreground leading-relaxed text-lg font-medium text-balance">
        {description}
      </p>
    </div>
  );
}

function StepCard({ 
  number, 
  title, 
  description, 
  icon 
}: { 
  number: string; 
  title: string; 
  description: string; 
  icon: React.ReactNode 
}) {
  return (
    <div className="reveal-card glass-card p-10 md:p-14 rounded-[3rem] relative group border-white/5 shadow-2xl hover:bg-white/5 transition-all">
      <div className="absolute -top-10 -left-6 h-20 w-20 rounded-3xl bg-brand text-white flex items-center justify-center font-black text-3xl shadow-2xl shadow-primary/30 rotate-[-12deg] group-hover:rotate-0 transition-transform">
        {number}
      </div>
      <div className="h-20 w-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-3xl font-black mb-6">{title}</h3>
      <p className="text-muted-foreground font-medium leading-relaxed text-lg">{description}</p>
    </div>
  );
}
