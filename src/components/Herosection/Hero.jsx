import React, { useEffect, useRef } from 'react';
import HeroVidedo from './herovidedo';
import ScrollBadge from './ScrollBadge';
import './Hero.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function Hero() {
  const heroRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      let mm = gsap.matchMedia();

      // Only run the complex pinning animation on screens larger than 768px (tablets/desktops)
      mm.add("(min-width: 769px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            pin: true,
            pinSpacing: false,
          }
        });

        tl.to(heroRef.current, {
          scale: 0.92,
          filter: "blur(15px)",
          ease: "power2.inOut"
        });
      });

      // For mobile, just do a simple fade/blur without pinning to avoid layout locking
      mm.add("(max-width: 768px)", () => {
        gsap.to(heroRef.current, {
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true
          },
          filter: "blur(10px)",
          opacity: 0.5
        });
      });
    }, heroRef);

    return () => ctx.revert(); // Automatically cleans up matchMedia and scroll triggers!
  }, []);

  return (
    <section className="hero-container" ref={heroRef}>
      <HeroVidedo />
      <div className="hero-content">
      </div>
      
      <div className="hero-scroll-wrapper">
        <ScrollBadge />
      </div>
    </section>
  );
}

export default Hero;

