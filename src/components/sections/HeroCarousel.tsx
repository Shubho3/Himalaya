"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";
import type { CarouselSlide } from "@/data/carousel";
import { cn } from "@/lib/cn";
import styles from "./HeroCarousel.module.css";

interface HeroCarouselProps {
  slides: CarouselSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const total = slides.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const currentSlide = slides[safeIndex];

  useEffect(() => {
    if (paused || prefersReducedMotion || total <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion, total]);

  if (!currentSlide) {
    return null;
  }

  return (
    <div>
      <div
        className={styles.carousel}
        aria-roledescription="carousel"
        aria-label="Himalaya Air Cooler gallery"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={cn(styles.slide, index === safeIndex && styles.active)}
            aria-hidden={index !== safeIndex}
          >
            <Image
              src={slide.image.src}
              alt={slide.image.alt}
              width={slide.image.width}
              height={slide.image.height}
              priority={index === 0}
              sizes="(max-width: 1280px) 100vw, 1216px"
              className={styles.image}
            />
          </div>
        ))}

        <div className={styles.scrim}>
          <div>
            <p className={styles.tag}>{currentSlide.tag}</p>
            <p className={styles.title}>{currentSlide.title}</p>
          </div>
          <div className={styles.controls}>
            <button
              id="carousel-prev"
              type="button"
              className={styles.controlBtn}
              aria-label="Previous slide"
              onClick={() => setActiveIndex((prev) => (prev - 1 + total) % total)}
            >
              ‹
            </button>
            <button
              id="carousel-next"
              type="button"
              className={styles.controlBtn}
              aria-label="Next slide"
              onClick={() => setActiveIndex((prev) => (prev + 1) % total)}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.dots}>
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              className={cn(styles.dot, index === safeIndex && styles.dotActive)}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>
        <span className={styles.counter}>
          {String(safeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
