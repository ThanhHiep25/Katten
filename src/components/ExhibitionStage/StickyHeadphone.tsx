import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

interface StickyHeadphoneProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  selectedShell: string;
  selectedWeave: string;
}

export function StickyHeadphone({
  containerRef,
  selectedShell,
  selectedWeave,
}: StickyHeadphoneProps) {
  const entranceRef = useRef<HTMLDivElement | null>(null);
  const scrollRigRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const tiltRigRef = useRef<HTMLDivElement | null>(null);
  const rimLightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const entranceEl = entranceRef.current;
    const scrollRig = scrollRigRef.current;
    const shadowEl = shadowRef.current;

    if (!container || !entranceEl || !scrollRig || !shadowEl) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        entranceEl,
        {
          scale: 0.35,
          opacity: 0,
          rotateY: -360,
          transformPerspective: 1200,
        },
        {
          scale: 1,
          opacity: 1,
          rotateY: 0,
          duration: 1.5,
          ease: "power3.out",
          clearProps: "transform",
        },
      );

      gsap.fromTo(
        shadowEl,
        { scale: 0.4, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.4, ease: "power3.out" },
      );

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom 20%",
            scrub: 1.15,
          },
        });

        tl.to(
          scrollRig,
          {
            x: "24vw",
            y: "1vh",
            rotateY: -42,
            rotateZ: 8,
            scale: 1.14,
            transformPerspective: 1200,
            ease: "power2.inOut",
            duration: 0.3,
          },
          0.08,
        ).to(
          shadowEl,
          {
            x: "24vw",
            scale: 1.15,
            opacity: 0.75,
            ease: "power2.inOut",
            duration: 0.3,
          },
          0.08,
        );

        tl.to(
          scrollRig,
          {
            x: "0vw",
            y: "-3vh",
            rotateY: 0,
            rotateZ: 0,
            scale: 0.94,
            transformPerspective: 1200,
            ease: "power2.inOut",
            duration: 0.28,
          },
          0.46,
        ).to(
          shadowEl,
          {
            x: "0vw",
            scale: 0.92,
            opacity: 0.9,
            ease: "power2.inOut",
            duration: 0.28,
          },
          0.46,
        );

        tl.to(
          scrollRig,
          {
            y: "-12vh",
            scale: 0.82,
            opacity: 0,
            ease: "power2.in",
            duration: 0.16,
          },
          0.78,
        ).to(
          shadowEl,
          {
            opacity: 0,
            ease: "power2.in",
            duration: 0.16,
          },
          0.78,
        );
      });

      mm.add("(max-width: 1023px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom 20%",
            scrub: 1,
          },
        });

        tl.to(
          scrollRig,
          {
            y: "-10vh",
            scale: 0.72,
            opacity: 0,
            duration: 0.25,
          },
          0.1,
        )
          .to(
            shadowEl,
            {
              opacity: 0,
              duration: 0.25,
            },
            0.1,
          )
          .to(
            scrollRig,
            {
              y: "-4vh",
              scale: 0.86,
              opacity: 1,
              duration: 0.28,
            },
            0.46,
          )
          .to(
            shadowEl,
            {
              opacity: 0.85,
              duration: 0.28,
            },
            0.46,
          )
          .to(
            scrollRig,
            {
              y: "-12vh",
              opacity: 0,
              duration: 0.16,
            },
            0.78,
          )
          .to(
            shadowEl,
            {
              opacity: 0,
              duration: 0.16,
            },
            0.78,
          );
      });
    }, container);

    return () => ctx.revert();
  }, [containerRef]);

  useEffect(() => {
    let rafId = 0;
    const pointer = { tx: 0, ty: 0, cx: 0, cy: 0 };

    const onMouseMove = (e: MouseEvent) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };

    const tick = () => {
      pointer.cx += (pointer.tx - pointer.cx) * 0.06;
      pointer.cy += (pointer.ty - pointer.cy) * 0.06;

      if (tiltRigRef.current) {
        const rx = (-pointer.cy * 8).toFixed(2);
        const ry = (pointer.cx * 8).toFixed(2);
        tiltRigRef.current.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      if (rimLightRef.current) {
        const lx = 50 + pointer.cx * 40;
        const ly = 40 + pointer.cy * 30;
        rimLightRef.current.style.background = `radial-gradient(circle at ${lx}% ${ly}%, rgba(255, 246, 232, 0.42) 0%, rgba(255, 246, 232, 0.1) 38%, transparent 68%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const shellFilter =
    selectedShell === "al-silver"
      ? "brightness(1.12) contrast(0.95)"
      : selectedWeave === "linen-charcoal"
        ? "brightness(0.94) contrast(1.06)"
        : "none";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none sticky top-0 z-20 mb-[-100svh] grid h-svh w-full place-items-center overflow-x-clip"
    >
      <div className="col-start-1 row-start-1 grid -translate-y-[84px] place-items-center md:-translate-y-[60px]">
        <div
          ref={shadowRef}
          className="col-start-1 row-start-1 mt-[min(220px,42vw)] h-6 w-[min(240px,46vw)] rounded-full bg-[#141414]/15 blur-xl will-change-transform md:mt-[min(360px,54vw)] md:w-[min(280px,48vw)]"
        />

        <div
          ref={scrollRigRef}
          className="col-start-1 row-start-1 will-change-transform"
        >
        <div ref={entranceRef} className="relative will-change-transform">
          <div ref={tiltRigRef} className="relative will-change-transform">
            <div
              ref={rimLightRef}
              className="pointer-events-none absolute -inset-8 rounded-full opacity-80 blur-2xl"
              style={{
                background:
                  "radial-gradient(circle at 50% 40%, rgba(255, 246, 232, 0.42) 0%, rgba(255, 246, 232, 0.1) 38%, transparent 68%)",
              }}
            />

            <img
              src="/zteak/headphone.png"
              alt=""
              className="relative z-10 h-[min(470px,74vw)] w-[min(520px,84vw)] object-contain transition-[filter] duration-500"
              style={{ filter: shellFilter }}
            />
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
