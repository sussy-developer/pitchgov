import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ProblemSection.css';

import Pattern from './Pattern';
import SpinningText from './SpinningText';
import FlowDiagram from './FlowDiagram';

gsap.registerPlugin(ScrollTrigger);

function ProblemSection() {
  const sectionRef = useRef(null);
  const bgBoxRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    let ctx = gsap.context(() => {
      let mm = gsap.matchMedia();

      // Desktop: Complex Morphing and Staggered Reveal
      mm.add("(min-width: 769px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 95%", 
            end: "top 20%",   
            scrub: 1.5,       
          }
        });

        // 1. Morph background
        tl.fromTo(bgBoxRef.current, 
          { scale: 0.85, borderRadius: "80px", opacity: 0, boxShadow: "0 40px 100px rgba(0,0,0,0.3)" },
          { scale: 1, borderRadius: "40px", opacity: 1, boxShadow: "0 0px 0px rgba(0,0,0,0)", ease: "power3.inOut" }
        );

        // 2. Stagger text
        const textElements = contentRef.current.querySelectorAll('.problem-left-text > *');
        tl.fromTo(textElements,
          { y: 80, opacity: 0, scale: 0.95, filter: "blur(10px)" },
          { y: 0, opacity: 1, scale: 1, filter: "blur(0px)", ease: "power2.out", duration: 1, stagger: 0.4 },
          "<0.2"
        );
      });

      // Mobile: Simple fade-in without scrubbing or morphing (keeps layout stable)
      mm.add("(max-width: 768px)", () => {
        // Just make sure the box is visible natively
        gsap.set(bgBoxRef.current, { scale: 1, borderRadius: "30px", opacity: 1, boxShadow: "none" });

        const textElements = contentRef.current.querySelectorAll('.problem-left-text > *');
        gsap.fromTo(textElements,
          { opacity: 0, y: 30 },
          { 
            opacity: 1, 
            y: 0, 
            duration: 0.8, 
            stagger: 0.2, 
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              once: true
            }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="problem-section" ref={sectionRef}>
      <div className="problem-bg-box" ref={bgBoxRef}>
        <Pattern />
      </div>
      <div className="problem-content" ref={contentRef}>
        <div className="problem-left-text">
          <h2>
            Government has problems.<br />
            Startups build<SpinningText />
          </h2>
          <h3 className="problem-subtext">But they don't always find each other.</h3>
          <p className="problem-paragraph">
            Traditional procurement takes years, effectively locking out agile innovators. Meanwhile, emerging tech startups struggle to navigate the complex compliance maze. <strong>Pitch-Gov</strong> bridges this broken gap, connecting real public needs with cutting-edge solutions.
          </p>
        </div>
        <div className="problem-right-graphic">
          <FlowDiagram />
        </div>
      </div>
    </section>
  );
}

export default ProblemSection;
