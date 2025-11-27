'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Home, Briefcase, FileText, DollarSign, Star, User } from 'lucide-react';

const navItems = [
  { name: 'Home', to: 'hero', icon: Home },
  { name: 'Work', to: 'portfolio', icon: Briefcase },
  { name: 'Process', to: 'process', icon: FileText },
  { name: 'Prices', to: 'prices', icon: DollarSign },
  { name: 'Reviews', to: 'reviews', icon: Star },
  { name: 'Contact', to: 'contact', icon: User },
];

export default function Navbar() {
  const [activeTab, setActiveTab] = useState(navItems[0].name);
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const visibleSections = useRef<Set<string>>(new Set());

  // Intersection Observer for accurate section detection
  useEffect(() => {
    const sectionIds = navItems.map(item => item.to);
    
    const updateActiveFromVisible = () => {
      // Check if at bottom of page - prioritize Contact
      const isAtBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;
      if (isAtBottom && visibleSections.current.has('contact')) {
        setActiveTab('Contact');
        return;
      }

      // Find the topmost visible section (in DOM order)
      for (const item of navItems) {
        if (visibleSections.current.has(item.to)) {
          setActiveTab(item.name);
          break;
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const sectionId = entry.target.id;
          if (entry.isIntersecting) {
            visibleSections.current.add(sectionId);
          } else {
            visibleSections.current.delete(sectionId);
          }
        });

        updateActiveFromVisible();
      },
      {
        rootMargin: '-10% 0px -40% 0px', // Wider detection zone
        threshold: 0,
      }
    );

    // Observe all sections
    sectionIds.forEach(id => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    // Also listen for scroll to catch bottom of page
    const handleScroll = () => updateActiveFromVisible();
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 100; // Account for fixed navbar
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="fixed inset-x-0 top-6 z-50 flex justify-center pointer-events-none">
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="pointer-events-auto relative flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1.5 backdrop-blur-xl shadow-2xl shadow-black/50"
      >
        <div className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 blur-xl opacity-40" />
        
        {navItems.map((item) => {
          const isActive = activeTab === item.name;
          const isHovered = hoveredTab === item.name;
          const showExpanded = isActive || isHovered;
          
          return (
            <button
              key={item.name}
              onClick={() => scrollToSection(item.to)}
              onMouseEnter={() => setHoveredTab(item.name)}
              onMouseLeave={() => setHoveredTab(null)}
              className={`relative flex items-center justify-center cursor-pointer rounded-full h-10 px-3 transition-colors duration-200 ${
                isActive ? 'text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {/* Active pill background */}
              {isActive && (
                <motion.div
                  layoutId="navActivePill"
                  className="absolute inset-0 rounded-full bg-white/10 border border-white/10"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              {/* Hover background */}
              {isHovered && !isActive && (
                <div className="absolute inset-0 rounded-full bg-white/5" />
              )}

              <div className="relative flex items-center gap-2 z-10">
                <item.icon className="h-4 w-4 shrink-0" />
                
                <div
                  className={`overflow-hidden transition-all duration-200 ease-out ${
                    showExpanded ? 'max-w-[80px] opacity-100' : 'max-w-0 opacity-0'
                  }`}
                >
                  <span className="block whitespace-nowrap text-sm font-medium pr-1">
                    {item.name}
                  </span>
                </div>
              </div>

              {/* Active indicator dot */}
              {isActive && (
                <motion.div
                  layoutId="navActiveDot"
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </motion.nav>
    </div>
  );
}
