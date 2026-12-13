import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/useLanguage';

interface CraftModalData {
  index: string;
  title: string;
  src: string;
  alt: string;
  note: string;
}

const MATERIALS = {
  en: [
    {
      index: '01 / 6061-T6 ALUMINUM',
      title: 'Milled from solid 6061-T6 billet',
      body: 'Acoustic shells CNC-machined from solid 6061-T6 aluminum, finely brushed and dark-anodized to eliminate enclosure resonance.',
      src: '/zteak/3_hai_ben_tai.png',
      alt: '6061-T6 Dark Brushed Anodized Aluminum earcup acoustic shells',
      note: 'Each acoustic shell is CNC-milled from a single block of 6061-T6 aluminum and dark-anodized for zero-resonance rigidity.',
    },
    {
      index: '02 / WOVEN CANVAS',
      title: 'Loomed beige cotton-linen trim',
      body: 'Custom-loomed raw cotton-linen canvas wraps the breathable headband and earcup trim, distributing 310g evenly without trapping heat.',
      src: '/zteak/2_thanh_ben.png',
      alt: 'Loomed beige cotton-linen canvas headband and earcup trim',
      note: 'Open-weave natural cotton-linen fabric breathes continuously during extended studio sessions.',
    },
    {
      index: '03 / BESPOKE MEDALLION',
      title: 'Laser-engraved anodized badge',
      body: 'Assembled by one technician in 14 days and finished with a laser-etched cat medallion directly on the anodized shell.',
      src: '/zteak/1_ben_tai.png',
      alt: 'Laser-engraved cat medallion on dark brushed anodized aluminum earcup',
      note: 'Precision laser engraving etches the bespoke cat emblem permanently into the brushed anodized aluminum surface.',
    },
  ],
  vi: [
    {
      index: '01 / NHÔM 6061-T6',
      title: 'Phay nguyên khối từ phôi nhôm 6061-T6',
      body: 'Vỏ khoang âm được phay CNC từ nhôm hàng không, xử lý phay xước mịn và anodized tối màu nhằm triệt tiêu cộng hưởng vỏ.',
      src: '/zteak/3_hai_ben_tai.png',
      alt: 'Vỏ tai nghe nhôm 6061-T6 phay xước anodized tối màu',
      note: 'Mỗi vỏ khoang âm được tiện CNC từ một khối nhôm 6061-T6 nguyên chất và anodized tối màu để đạt độ cứng tối đa.',
    },
    {
      index: '02 / VẢI DỆT COTTON-LINEN',
      title: 'Vải dệt cotton-linen màu kem tự nhiên',
      body: 'Sợi vải cotton-linen dệt thô bọc quanh headband và viền đệm tai, phân bổ đều trọng lượng 310g và thoáng khí khi đeo lâu.',
      src: '/zteak/2_thanh_ben.png',
      alt: 'Headband vải dệt cotton-linen màu kem thoáng khí',
      note: 'Kiểu dệt thưa từ sợi bông và lanh tự nhiên giúp thoát nhiệt liên tục trong suốt phiên thu âm dài.',
    },
    {
      index: '03 / HUY HIỆU KHẮC LASER',
      title: 'Huy hiệu nhôm anodized khắc laser',
      body: 'Do một kỹ thuật viên lắp ráp hoàn chỉnh trong 14 ngày, hoàn thiện bằng huy hiệu mèo khắc laser trực tiếp lên vỏ nhôm.',
      src: '/zteak/1_ben_tai.png',
      alt: 'Huy hiệu mèo khắc laser trên vỏ nhôm anodized',
      note: 'Tia laser khắc vĩnh viễn biểu tượng mèo lên bề mặt nhôm phay xước anodized.',
    },
  ],
};

export function CraftSection() {
  const { locale } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [lightbox, setLightbox] = useState<CraftModalData | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    const updateParallax = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const center = rect.top + rect.height / 2 - window.innerHeight / 2;
      setScrollOffset(Math.max(-1, Math.min(1, center / window.innerHeight)));
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateParallax);
    };
    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const materials = MATERIALS[locale];

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F5F2EB] py-32 md:py-44"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-14 flex select-none justify-center overflow-hidden"
      >
        <span
          className="whitespace-nowrap font-sans text-[19vw] font-black leading-[0.82] tracking-[-0.05em] text-[#141414]/[0.05] will-change-transform"
          style={{ transform: `translate3d(${scrollOffset * -50}px, 0, 0)` }}
        >
          SCULPTED
        </span>
      </div>

      <div className="katten-container relative z-30 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div
          className={`lg:col-span-6 transition-all duration-1000 ease-out ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <h2 className="mb-14 font-sans text-[clamp(38px,5vw,64px)] font-extrabold leading-[0.96] tracking-[-0.04em] text-[#141414]">
            {locale === 'vi' ? (
              <>
                Cộng hưởng tự nhiên,
                <br />
                tạc trên kim loại &amp; sợi dệt.
              </>
            ) : (
              <>
                Natural resonance,
                <br />
                sculpted in metal &amp; weave.
              </>
            )}
          </h2>

          <div className="flex flex-col">
            {materials.map((item) => (
              <div
                key={item.index}
                className="border-t border-[#141414]/15 py-7 last:border-b"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#5E5B54]">
                    {item.index}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightbox(item)}
                    className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#141414] underline-offset-4 hover:underline"
                  >
                    <span>
                      {locale === 'vi' ? 'Soi cận cảnh' : 'Inspect macro'}
                    </span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </button>
                </div>

                <h3 className="mt-2.5 font-sans text-xl font-bold tracking-[-0.02em] text-[#141414]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5E5B54]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden lg:col-span-6 lg:block" aria-hidden="true" />
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/65 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-angle-in w-full max-w-2xl overflow-hidden bg-[#F5F2EB] shadow-[0_32px_80px_rgba(20,20,19,0.3)]"
          >
            <div className="relative aspect-[16/10] w-full bg-[#0D0D0D]">
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close preview"
                className="absolute top-4 right-4 grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-[#F5F2EB]/90 text-sm font-medium text-[#141414] backdrop-blur-sm transition-transform hover:scale-105"
              >
                ✕
              </button>
            </div>
            <div className="p-7">
              <div className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#5E5B54]">
                {lightbox.index}
              </div>
              <h3 className="mt-2 font-sans text-xl font-bold tracking-[-0.02em] text-[#141414]">
                {lightbox.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5B54]">
                {lightbox.note}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
