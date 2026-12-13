import { useEffect, useRef, useState } from "react";
import { BASE_PRICE } from "../../data/kattenData";
import { useLanguage } from "../../i18n/useLanguage";

const LINKS = [
  { href: "#craft", en: "Craft", vi: "Chế tác" },
  { href: "#configurator", en: "Configurator", vi: "Tùy chỉnh" },
  { href: "#specs", en: "Specs", vi: "Thông số" },
];

export function Navbar() {
  const { locale, setLocale } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("#craft");

  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const y = window.scrollY;
      const isScrolled = y > 24;
      setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));

      if (progressRef.current) {
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0;
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const sectionIds = LINKS.map((link) => link.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveHref(`#${visible.target.id}`);
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 px-3 pt-2.5 md:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-px bg-[#141414]/10"
      >
        <div
          ref={progressRef}
          className="h-full origin-left bg-[#141414]/65 will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <div
        className={`mx-auto flex h-14 w-full max-w-290 items-center justify-between gap-4 rounded-full px-5 transition-[background-color,box-shadow,transform] duration-300 ease-out ${
          scrolled
            ? "translate-y-1 bg-[#F5F2EB]/85 shadow-[0_12px_32px_rgba(20,20,19,0.08)] backdrop-blur-xl"
            : "translate-y-0 bg-transparent shadow-none"
        }`}
      >
        <a
          href="#hero"
          className="group inline-flex items-center"
          aria-label="KATTEN Home"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/zlogo/katten_32.png"
            alt=""
            className="h-5 w-5 object-contain transition-transform duration-300 group-hover:scale-105"
            width={20}
            height={20}
          />
          <span className="font-sans text-[13px] font-bold tracking-[0.18em] text-ink">
            ATTEN
          </span>
        </a>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Primary navigation"
        >
          {LINKS.map((link) => {
            const isActive = activeHref === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveHref(link.href)}
                className={`relative inline-flex items-center gap-1.5 py-1.5 text-xs font-medium outline-none transition-colors duration-200 ${
                  isActive ? "text-ink" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <span>{locale === "vi" ? link.vi : link.en}</span>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left rounded-full bg-ink transition-transform duration-200 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div
            role="group"
            aria-label="Language switcher"
            className="hidden items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] sm:inline-flex"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`cursor-pointer px-1 py-0.5 transition-colors ${
                locale === "en"
                  ? "font-semibold text-[#141414]"
                  : "text-[#5E5B54]/65 hover:text-[#141414]"
              }`}
            >
              EN
            </button>
            <span className="text-[#141414]/20" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => setLocale("vi")}
              aria-pressed={locale === "vi"}
              className={`cursor-pointer px-1 py-0.5 transition-colors ${
                locale === "vi"
                  ? "font-semibold text-[#141414]"
                  : "text-[#5E5B54]/65 hover:text-[#141414]"
              }`}
            >
              VI
            </button>
          </div>

          <a
            href="#configurator"
            className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold tracking-[0.01em] text-canvas transition-transform duration-200 hover:-translate-y-px hover:bg-[#292926]"
          >
            <span>{locale === "vi" ? "Đặt trước" : "Pre-order"}</span>
            <span className="font-sans text-[11px] text-canvas/75">
              ${BASE_PRICE}
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>

          <button
            type="button"
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-surface text-ink outline-none transition-colors hover:bg-surface-hover md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <span className="flex flex-col gap-1">
              <span
                className={`block h-[1.5px] w-4 bg-ink transition-transform duration-200 ${
                  mobileOpen ? "translate-y-[5.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-4 bg-ink transition-opacity duration-200 ${
                  mobileOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-[1.5px] w-4 bg-ink transition-transform duration-200 ${
                  mobileOpen ? "-translate-y-[5.5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="absolute inset-x-3 top-full z-50 mx-auto mt-2 max-w-[1160px] rounded-3xl bg-[#F5F2EB]/95 p-4 shadow-[0_18px_40px_rgba(20,20,19,0.12)] backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveHref(link.href);
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-ink transition-colors hover:bg-surface"
              >
                <span>{locale === "vi" ? link.vi : link.en}</span>
                <span className="font-sans text-[11px] text-ink-muted">
                  0{idx + 1}
                </span>
              </a>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-[#141414]/10 px-4 pt-3 text-xs">
              <span className="text-[#5E5B54]">
                {locale === "vi" ? "Ngôn ngữ" : "Language"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={
                    locale === "en"
                      ? "font-semibold text-[#141414]"
                      : "text-[#5E5B54]"
                  }
                >
                  EN
                </button>
                <span className="text-[#141414]/20">/</span>
                <button
                  type="button"
                  onClick={() => setLocale("vi")}
                  className={
                    locale === "vi"
                      ? "font-semibold text-[#141414]"
                      : "text-[#5E5B54]"
                  }
                >
                  VI
                </button>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
