'use client';

import { useEffect, useState, useMemo } from 'react';

export type PerformanceTier = 'high' | 'medium' | 'low';

export interface PerformanceConfig {
  tier: PerformanceTier;
  isMobile: boolean;
  isTablet: boolean;
  isTouch: boolean;
  prefersReducedMotion: boolean;
  // Feature flags based on tier
  enable3DScene: boolean;
  enableCustomCursor: boolean;
  enableParticles: boolean;
  enableBlur: boolean;
  enableComplexAnimations: boolean;
  // Scaled values
  particleCount: number;
  starCount: number;
  dpr: [number, number];
}

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
  connection?: {
    effectiveType?: string;
    saveData?: boolean;
  };
}

function getPerformanceTier(): PerformanceTier {
  if (typeof window === 'undefined') return 'medium';

  const nav = navigator as NavigatorWithMemory;
  
  let score = 0;
  
  // Check hardware concurrency (CPU cores)
  const cores = navigator.hardwareConcurrency || 4;
  if (cores >= 8) score += 3;
  else if (cores >= 4) score += 2;
  else score += 1;
  
  // Check device memory (if available)
  const memory = nav.deviceMemory;
  if (memory !== undefined) {
    if (memory >= 8) score += 3;
    else if (memory >= 4) score += 2;
    else score += 1;
  } else {
    score += 2; // Assume medium if unknown
  }
  
  // Check connection type
  const connection = nav.connection;
  if (connection) {
    if (connection.saveData) score -= 2;
    const effectiveType = connection.effectiveType;
    if (effectiveType === '4g') score += 1;
    else if (effectiveType === '3g') score -= 1;
    else if (effectiveType === '2g' || effectiveType === 'slow-2g') score -= 2;
  }
  
  // Check if WebGL is available and performant
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        // Check for integrated graphics (generally lower performance)
        if (/Intel|Mali|Adreno/i.test(renderer)) {
          score -= 1;
        }
        // Check for dedicated GPU
        if (/NVIDIA|AMD|Radeon/i.test(renderer)) {
          score += 2;
        }
      }
    } else {
      score -= 3; // No WebGL support
    }
  } catch {
    score -= 1;
  }
  
  // Check screen resolution (higher res = more GPU work)
  const pixelRatio = window.devicePixelRatio || 1;
  const screenPixels = window.screen.width * window.screen.height * pixelRatio;
  if (screenPixels > 4000000) score -= 1; // Very high res
  
  // Determine tier
  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

function checkIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  
  // Check user agent
  const ua = navigator.userAgent;
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  
  // Also check screen width as a fallback
  const isSmallScreen = window.innerWidth < 768;
  
  return mobileRegex.test(ua) || isSmallScreen;
}

function checkIsTablet(): boolean {
  if (typeof window === 'undefined') return false;
  
  const ua = navigator.userAgent;
  const isIPad = /iPad/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroidTablet = /Android/i.test(ua) && !/Mobile/i.test(ua);
  const isMediumScreen = window.innerWidth >= 768 && window.innerWidth < 1024;
  
  return isIPad || isAndroidTablet || (checkIsTouch() && isMediumScreen);
}

function checkIsTouch(): boolean {
  if (typeof window === 'undefined') return false;
  
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

function checkReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function usePerformance(): PerformanceConfig {
  const [config, setConfig] = useState<PerformanceConfig>(() => ({
    tier: 'medium',
    isMobile: false,
    isTablet: false,
    isTouch: false,
    prefersReducedMotion: false,
    enable3DScene: true,
    enableCustomCursor: true,
    enableParticles: true,
    enableBlur: true,
    enableComplexAnimations: true,
    particleCount: 100,
    starCount: 3000,
    dpr: [1, 2],
  }));

  useEffect(() => {
    const tier = getPerformanceTier();
    const isMobile = checkIsMobile();
    const isTablet = checkIsTablet();
    const isTouch = checkIsTouch();
    const prefersReducedMotion = checkReducedMotion();

    // Determine feature flags and values based on tier
    let newConfig: PerformanceConfig;

    if (prefersReducedMotion) {
      // Minimal animations for reduced motion
      newConfig = {
        tier: 'low',
        isMobile,
        isTablet,
        isTouch,
        prefersReducedMotion: true,
        enable3DScene: false,
        enableCustomCursor: false,
        enableParticles: false,
        enableBlur: false,
        enableComplexAnimations: false,
        particleCount: 0,
        starCount: 0,
        dpr: [1, 1],
      };
    } else if (tier === 'high' && !isMobile) {
      // Full experience for high-end desktop
      newConfig = {
        tier,
        isMobile,
        isTablet,
        isTouch,
        prefersReducedMotion,
        enable3DScene: true,
        enableCustomCursor: true,
        enableParticles: true,
        enableBlur: true,
        enableComplexAnimations: true,
        particleCount: 150,
        starCount: 5000,
        dpr: [1, 2],
      };
    } else if (tier === 'medium' || isTablet) {
      // Reduced experience for medium tier or tablets
      newConfig = {
        tier: 'medium',
        isMobile,
        isTablet,
        isTouch,
        prefersReducedMotion,
        enable3DScene: true,
        enableCustomCursor: !isTouch,
        enableParticles: true,
        enableBlur: true,
        enableComplexAnimations: true,
        particleCount: 75,
        starCount: 2000,
        dpr: [1, 1.5],
      };
    } else {
      // Minimal experience for low tier or mobile
      newConfig = {
        tier: 'low',
        isMobile,
        isTablet,
        isTouch,
        prefersReducedMotion,
        enable3DScene: !isMobile, // Disable 3D on mobile
        enableCustomCursor: false,
        enableParticles: false,
        enableBlur: false,
        enableComplexAnimations: false,
        particleCount: 30,
        starCount: 500,
        dpr: [1, 1],
      };
    }

    setConfig(newConfig);

    // Listen for reduced motion changes
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => {
      setConfig(prev => ({
        ...prev,
        prefersReducedMotion: mediaQuery.matches,
      }));
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return config;
}

// Singleton for non-hook usage (e.g., in components that can't use hooks)
let cachedConfig: PerformanceConfig | null = null;

export function getPerformanceConfig(): PerformanceConfig {
  if (typeof window === 'undefined') {
    return {
      tier: 'medium',
      isMobile: false,
      isTablet: false,
      isTouch: false,
      prefersReducedMotion: false,
      enable3DScene: true,
      enableCustomCursor: true,
      enableParticles: true,
      enableBlur: true,
      enableComplexAnimations: true,
      particleCount: 100,
      starCount: 3000,
      dpr: [1, 2],
    };
  }

  if (cachedConfig) return cachedConfig;

  const tier = getPerformanceTier();
  const isMobile = checkIsMobile();
  const isTablet = checkIsTablet();
  const isTouch = checkIsTouch();
  const prefersReducedMotion = checkReducedMotion();

  // Same logic as hook
  if (prefersReducedMotion || (tier === 'low' && isMobile)) {
    cachedConfig = {
      tier: 'low',
      isMobile,
      isTablet,
      isTouch,
      prefersReducedMotion,
      enable3DScene: false,
      enableCustomCursor: false,
      enableParticles: false,
      enableBlur: false,
      enableComplexAnimations: false,
      particleCount: 0,
      starCount: 0,
      dpr: [1, 1],
    };
  } else if (tier === 'high' && !isMobile) {
    cachedConfig = {
      tier,
      isMobile,
      isTablet,
      isTouch,
      prefersReducedMotion,
      enable3DScene: true,
      enableCustomCursor: true,
      enableParticles: true,
      enableBlur: true,
      enableComplexAnimations: true,
      particleCount: 150,
      starCount: 5000,
      dpr: [1, 2],
    };
  } else {
    cachedConfig = {
      tier: 'medium',
      isMobile,
      isTablet,
      isTouch,
      prefersReducedMotion,
      enable3DScene: true,
      enableCustomCursor: !isTouch,
      enableParticles: true,
      enableBlur: true,
      enableComplexAnimations: true,
      particleCount: 75,
      starCount: 2000,
      dpr: [1, 1.5],
    };
  }

  return cachedConfig;
}




