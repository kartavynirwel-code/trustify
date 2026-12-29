"use client";
import { useAnimate } from "framer-motion/mini";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function Reveal() {
  const path = usePathname();
  const [, animate] = useAnimate();
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const underline = document.querySelector<SVGElement>(
      ".intro h1 svg, .highlight svg",
    );
    const drawing =
      underline && !motion.matches
        ? animate(
            underline,
            { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
            { duration: 0.65, ease: "easeOut" },
          )
        : null;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const {
          target,
          isIntersecting,
          boundingClientRect: box,
        } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (motion.matches || box.top < innerHeight * 0.45) continue;
          const left = box.left + box.width / 2 < innerWidth / 2;
          target.animate(
            [
              {
                opacity: 0.5,
                transform: "translateX(" + (left ? -14 : 14) + "px)",
              },
              { opacity: 1, transform: "translateX(0)" },
            ],
            { duration: 540, easing: "ease-out" },
          );
        }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(".support>a,.cover-tile,.directory li,.guide article")
      .forEach((el) => {
        if (el.getBoundingClientRect().top > innerHeight) observer.observe(el);
      });
    return () => {
      observer.disconnect();
      drawing?.stop();
    };
  }, [path, animate]);
  return null;
}
