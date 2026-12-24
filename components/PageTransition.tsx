"use client"
export const instant = false
import { Suspense, type ReactNode, useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";


gsap.registerPlugin(useGSAP);

export default function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const overlay = useRef<HTMLDivElement | null>(null);
  const container = useRef<HTMLDivElement | null>(null);
  const isTransitioning = useRef(false);
  const previousPathname = useRef<string | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      gsap.set(overlay.current, {
        yPercent: -100,
        scaleY: 1,
        opacity: 1,
        transformOrigin: "top",
      });
      tl.current = gsap.timeline({ paused: true });
    },
    { scope: container },
  );

  const handlePathnameChange = useCallback((pathname: string) => {
    const coverPage = contextSafe((url: string) => {
      const timeline = tl.current;
      if (!timeline || !overlay.current) return;

      gsap.set(overlay.current, {
        yPercent: -100,
        scaleY: 1,
        opacity: 1,
        transformOrigin: "top",
      });
      timeline.clear();
      timeline.eventCallback("onComplete", () => router.push(url));
      timeline.to(overlay.current, {
        yPercent: 0,
        duration: 0.4,
        ease: "power2.inOut",
      });
      timeline.play(0);
    });

    const revealPage = contextSafe(() => {
      const timeline = tl.current;
      if (!timeline || !overlay.current) return;

      timeline.clear();
      timeline.eventCallback("onComplete", () => {
        isTransitioning.current = false;
        gsap.set(overlay.current, { yPercent: -100, scaleY: 1, opacity: 1 });
      });
      timeline.to(overlay.current, {
        scaleY: 0,
        opacity: 0,
        duration: 0.3,
        ease: "power2.inOut",
        transformOrigin: "top",
      });
      timeline.play(0);
    });

    if (
      previousPathname.current !== null &&
      previousPathname.current !== pathname
    ) {
      previousPathname.current = pathname;
      revealPage();
    } else {
      previousPathname.current = pathname;
    }

    const handleClick = (e: MouseEvent) => {
      const link = e.currentTarget;
      if (!(link instanceof HTMLAnchorElement)) return;

      e.preventDefault();
      const url = new URL(link.href).pathname;
      if (url !== pathname && !isTransitioning.current) {
        isTransitioning.current = true;
        coverPage(url);
      }
    };

    const links = document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]');
    links.forEach((link) => link.addEventListener("click", handleClick));

    return () => {
      links.forEach((link) => link.removeEventListener("click", handleClick));
    };
  }, [contextSafe, router]);

  return (
    <>
      <div ref={container}>
        <div
          ref={overlay}
          className="fixed inset-0 z-100 origin-top bg-gray-200"
        />
        <Suspense fallback={null}>
          <PathnameObserver onPathnameChange={handlePathnameChange} />
        </Suspense>
      </div>
      {children}
    </>
  );
}

function PathnameObserver({
  onPathnameChange,
}: {
  onPathnameChange: (pathname: string) => () => void;
}) {
  const pathname = usePathname();

  useEffect(
    () => onPathnameChange(pathname),
    [onPathnameChange, pathname],
  );

  return null;
}
