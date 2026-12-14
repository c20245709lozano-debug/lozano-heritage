
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const isMobile = window.matchMedia("(max-width: 767px)").matches;

// Stop animations for visitors who prefer reduced motion.
if (prefersReducedMotion) {
  document.querySelectorAll(".reveal").forEach((element) => {
    element.style.opacity = "1";
    element.style.transform = "none";
  });
} else {
  // 1. Homepage introduction timeline
  if (document.querySelector(".home-hero")) {
   
const heroTimeline = gsap.timeline({
  defaults: {
    ease: "power3.out",
    duration: 0.65,
  },
  onComplete: () => {
    gsap.set(
      [
        ".home-hero .hero-eyebrow",
        ".home-hero .hero-title",
        ".home-hero .hero-description",
        ".home-hero .hero-button",
        ".home-hero .hero-secondary",
      ],
      { clearProps: "all" }
    );
  },
});

heroTimeline
  .from(".home-hero .hero-eyebrow", {
    opacity: 0,
    y: 15,
  })
  .from(
    ".home-hero .hero-title",
    {
      opacity: 0,
      y: 30,
    },
    "-=0.4"
  )
  .from(
    ".home-hero .hero-description",
    {
      opacity: 0,
      y: 20,
    },
    "-=0.4"
  )
  .from(
    ".home-hero .hero-button",
    {
      opacity: 0,
      y: 15,
    },
    "-=0.4"
  )
  .from(
    ".home-hero .hero-secondary",
    {
      opacity: 0,
      y: 15,
    },
    "-=0.4"
  )
  .from(
  ".home-hero .hero-secondary",
  {
    opacity: 0,
    y: 15,
    duration: 0.65,
  },
  "-=0.45"
);


  }

  // 2. Inner-page header reveal
 if (!document.querySelector(".home-hero")) {
  gsap.from(".page-header-image", {
    scale: 1.12,
    duration: 2,
    ease: "power2.out",
  });

  gsap.from(".page-header-content", {
    opacity: 0,
    y: 35,
    duration: 0.9,
    ease: "power3.out",
  });
}

  // 3. Scroll reveal animations
  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.fromTo(
      element,
      {
        opacity: 0,
        y: isMobile ? 25 : 45,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      }
    );
  });
}

// 4. Scroll progress indicator
const progressBar = document.querySelector(".scroll-progress");

if (progressBar) {
  gsap.to(progressBar, {
    scaleX: 1,
    ease: "none",
    onUpdate: () => {
      const progress = Math.round(
        Number(gsap.getProperty(progressBar, "scaleX")) * 100
      );
      progressBar.setAttribute("aria-valuenow", String(progress));
    },
    scrollTrigger: {
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
  });
}
