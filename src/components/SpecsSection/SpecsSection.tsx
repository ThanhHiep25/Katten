import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/useLanguage';

const HERO_METRICS = {
  en: [
    { value: '50', unit: 'mm', label: 'Beryllium-Coated Driver' },
    { value: '32', unit: 'Ω', label: 'Nominal Impedance' },
    { value: '310', unit: 'g', label: 'Total Mass' },
  ],
  vi: [
    { value: '50', unit: 'mm', label: 'Màng loa phủ Beryllium' },
    { value: '32', unit: 'Ω', label: 'Trở kháng danh định' },
    { value: '310', unit: 'g', label: 'Trọng lượng tổng' },
  ],
};

const ARCHIVAL_SPECS = {
  en: [
    { label: 'Acoustic Chamber', value: '6061-T6 Anodized Aluminum' },
    { label: 'Clamping Force', value: '3.2 N Spring-Steel Yoke' },
    { label: 'Cable', value: '1.8m Braided OFC Dual 3.5mm' },
    { label: 'Assembly', value: 'Hand-Finished Serialized Batch' },
  ],
  vi: [
    { label: 'Khoang âm học', value: 'Nhôm anodized 6061-T6' },
    { label: 'Lực kẹp headband', value: '3.2 N Gọng thép lò xo' },
    { label: 'Dây dẫn', value: '1.8m Đồng OFC bọc dù Dual 3.5mm' },
    { label: 'Hoàn thiện', value: 'Lắp ráp thủ công đánh số seri' },
  ],
};

interface TuningMode {
  id: string;
  labelEn: string;
  labelVi: string;
  noteEn: string;
  noteVi: string;
  path: string;
  markerYs: [number, number, number, number];
  bandsEn: [string, string, string, string];
  bandsVi: [string, string, string, string];
}

const TUNING_MODES: TuningMode[] = [
  {
    id: 'flat',
    labelEn: 'Studio Flat',
    labelVi: 'Tham chiếu',
    noteEn: 'Neutral 0.0 dB reference target',
    noteVi: 'Đáp ứng phẳng chuẩn phòng thu 0.0 dB',
    path: 'M 0 58 C 48 48, 86 44, 138 46 C 194 48, 232 45, 282 36 C 324 29, 358 34, 420 62',
    markerYs: [54, 46, 36, 58],
    bandsEn: [
      'Sub-bass extension (+0.5 dB)',
      'Reference midrange (0.0 dB)',
      'Upper presence (+1.8 dB)',
      'Ultrasonic roll-off (-3.0 dB)',
    ],
    bandsVi: [
      'Dải trầm sâu (+0.5 dB)',
      'Dải trung tham chiếu (0.0 dB)',
      'Độ chi tiết cao (+1.8 dB)',
      'Ngưỡng siêu cao (-3.0 dB)',
    ],
  },
  {
    id: 'warm',
    labelEn: 'Warm Acoustic',
    labelVi: 'Âm ấm',
    noteEn: '+2.5 dB sub-bass & low-mid body',
    noteVi: 'Tăng +2.5 dB dải trầm & trung ấm',
    path: 'M 0 44 C 48 34, 86 35, 138 42 C 194 46, 232 48, 282 44 C 324 40, 358 46, 420 68',
    markerYs: [40, 42, 44, 65],
    bandsEn: [
      'Sub-bass lift (+2.5 dB)',
      'Warm vocal body (+0.8 dB)',
      'Smooth upper mids (-0.4 dB)',
      'Relaxed top-end (-4.0 dB)',
    ],
    bandsVi: [
      'Nhấn trầm sâu (+2.5 dB)',
      'Giọng hát dày ấm (+0.8 dB)',
      'Dải cao dịu (-0.4 dB)',
      'Ngưỡng siêu cao êm (-4.0 dB)',
    ],
  },
  {
    id: 'stage',
    labelEn: 'Open Stage',
    labelVi: 'Không gian mở',
    noteEn: '+2.2 dB air & upper-harmonic clarity',
    noteVi: 'Mở rộng +2.2 dB dải cao & độ thoáng',
    path: 'M 0 60 C 48 54, 86 50, 138 48 C 194 44, 232 34, 282 22 C 324 16, 358 24, 420 52',
    markerYs: [58, 48, 22, 48],
    bandsEn: [
      'Tight bass contour (-0.4 dB)',
      'Transparent midrange (0.0 dB)',
      'Airy presence lift (+2.2 dB)',
      'Extended upper harmonics (-1.5 dB)',
    ],
    bandsVi: [
      'Dải trầm gọn (-0.4 dB)',
      'Dải trung trong trẻo (0.0 dB)',
      'Độ thoáng sân khấu (+2.2 dB)',
      'Hài âm siêu cao (-1.5 dB)',
    ],
  },
];

const FREQ_AXIS = [
  { label: '20Hz', x: 18 },
  { label: '1kHz', x: 138 },
  { label: '10kHz', x: 282 },
  { label: '42kHz', x: 404 },
];

const STUDIO_GUARANTEES = {
  en: [
    {
      index: '01 / IN THE BOX',
      title: 'Canvas Flight Case',
      detail: '1.8m OFC cable, 6.3mm brass adapter & serialized card.',
    },
    {
      index: '02 / AUDITION',
      title: '30-Day Studio Trial',
      detail: 'Test in your own room. Return free if it is not your reference.',
    },
    {
      index: '03 / WARRANTY',
      title: '2-Year Coverage',
      detail: 'Direct atelier service for transducers, yokes, and hardware.',
    },
    {
      index: '04 / DISPATCH',
      title: 'Insured Express',
      detail: 'Shipped worldwide in 14 days upon batch completion.',
    },
  ],
  vi: [
    {
      index: '01 / TRONG HỘP',
      title: 'Hộp cứng lót vải',
      detail: 'Kèm dây OFC 1.8m, đầu chuyển đồng 6.3mm & thẻ số seri.',
    },
    {
      index: '02 / NGHE THỬ',
      title: '30 ngày tại phòng thu',
      detail: 'Trải nghiệm thực tế tại nhà. Hoàn trả miễn phí nếu chưa ưng ý.',
    },
    {
      index: '03 / BẢO HÀNH',
      title: 'Bảo hành 2 năm',
      detail: 'Hỗ trợ trực tiếp từ xưởng cho củ loa, gọng thép và linh kiện.',
    },
    {
      index: '04 / VẬN CHUYỂN',
      title: 'Giao nhanh bảo hiểm',
      detail: 'Giao toàn cầu trong 14 ngày ngay sau khi hoàn thiện đợt hàng.',
    },
  ],
};

export function SpecsSection({
  tuningMode,
  onChangeTuningMode,
}: {
  tuningMode: 'flat' | 'warm' | 'stage';
  onChangeTuningMode: (mode: 'flat' | 'warm' | 'stage') => void;
}) {
  const { locale } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [activeMarker, setActiveMarker] = useState<number | null>(null);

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
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const currentMode =
    TUNING_MODES.find((m) => m.id === tuningMode) ?? TUNING_MODES[0];

  const activeBandText =
    activeMarker !== null
      ? locale === 'vi'
        ? currentMode.bandsVi[activeMarker]
        : currentMode.bandsEn[activeMarker]
      : locale === 'vi'
        ? currentMode.noteVi
        : currentMode.noteEn;

  const metrics = HERO_METRICS[locale];
  const specs = ARCHIVAL_SPECS[locale];

  return (
    <section
      id="specs"
      ref={sectionRef}
      className="relative z-30 border-b border-border-subtle bg-[#F5F2EB] py-32 md:py-44"
    >
      <div className="katten-container grid grid-cols-1 items-start gap-16 lg:grid-cols-[45fr_55fr] lg:gap-20">
        <div
          className={`flex flex-col justify-between gap-14 transition-all duration-1000 ease-out ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <h2 className="font-sans text-[clamp(36px,4.6vw,58px)] font-extrabold leading-[0.96] tracking-[-0.04em] text-[#141414]">
            {locale === 'vi' ? (
              <>
                Kiến trúc
                <br />
                âm học.
              </>
            ) : (
              <>
                Acoustic
                <br />
                architecture.
              </>
            )}
          </h2>

          <div className="relative flex justify-center py-4">
            <img
              src="/zteak/headphone.png"
              alt="K-01 acoustic architecture silhouette"
              className="h-auto w-[min(360px,82%)] -rotate-6 object-contain opacity-95 transition-transform duration-700 ease-out hover:-rotate-3"
            />
          </div>

          <div className="pt-2">
            <div
              role="tablist"
              aria-label="Acoustic tuning modes"
              className="mb-4 flex flex-wrap items-center gap-5 border-b border-[#141414]/12 pb-2.5"
            >
              {TUNING_MODES.map((mode) => {
                const isSelected = mode.id === tuningMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() =>
                      onChangeTuningMode(mode.id as 'flat' | 'warm' | 'stage')
                    }
                    className={`relative cursor-pointer py-0.5 text-xs transition-colors ${
                      isSelected
                        ? 'font-semibold text-[#141414]'
                        : 'text-[#5E5B54] hover:text-[#141414]'
                    }`}
                  >
                    <span>{locale === 'vi' ? mode.labelVi : mode.labelEn}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-2.5 h-[1.5px] bg-[#141414] transition-transform duration-200 ${
                        isSelected ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mb-3 flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.06em] text-[#5E5B54]">
              <span>10 Hz — 42 kHz</span>
              <span className="text-right">{activeBandText}</span>
            </div>

            <svg
              viewBox="0 0 420 96"
              className="h-24 w-full overflow-visible"
              role="img"
              aria-label="Frequency response curve from 10 Hz to 42 kHz"
            >
              <line
                x1="0"
                y1="68"
                x2="420"
                y2="68"
                stroke="#141414"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <path
                d={currentMode.path}
                fill="none"
                stroke="#141414"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeDasharray="480"
                strokeDashoffset={visible ? 0 : 480}
                style={{
                  transition:
                    'd 0.55s cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              {FREQ_AXIS.map((marker, idx) => {
                const isActive = activeMarker === idx;
                const cy = currentMode.markerYs[idx];
                return (
                  <g key={marker.label}>
                    <line
                      x1={marker.x}
                      y1="64"
                      x2={marker.x}
                      y2="72"
                      stroke="#141414"
                      strokeOpacity={isActive ? 0.9 : 0.35}
                      strokeWidth="1"
                    />
                    <circle
                      cx={marker.x}
                      cy={cy}
                      r={isActive ? 3.5 : 2.2}
                      fill="#141414"
                      opacity={visible ? (isActive ? 1 : 0.5) : 0}
                      style={{
                        transition:
                          'cy 0.55s cubic-bezier(0.22, 1, 0.36, 1), r 0.2s ease, opacity 0.3s ease',
                      }}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="mt-1 flex items-center justify-between text-[11px] tracking-[0.06em] text-[#5E5B54]">
              {FREQ_AXIS.map((marker, idx) => (
                <button
                  key={marker.label}
                  type="button"
                  onMouseEnter={() => setActiveMarker(idx)}
                  onMouseLeave={() => setActiveMarker(null)}
                  onFocus={() => setActiveMarker(idx)}
                  onBlur={() => setActiveMarker(null)}
                  className={`cursor-pointer py-1 transition-colors ${
                    activeMarker === idx
                      ? 'font-semibold text-[#141414]'
                      : 'hover:text-[#141414]'
                  }`}
                >
                  {marker.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{ transitionDelay: '140ms' }}
          className={`flex flex-col justify-between gap-20 transition-all duration-1000 ease-out lg:pt-2 ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-3 sm:gap-y-0">
            {metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={
                  idx > 0
                    ? 'sm:border-l sm:border-[#141414]/15 sm:pl-7'
                    : 'sm:pr-6'
                }
              >
                <div className="flex items-baseline gap-1.5 font-sans text-[54px] font-light leading-none tracking-[-0.04em] text-[#141414] xl:text-[64px]">
                  <span>{metric.value}</span>
                  <span className="text-xl font-normal tracking-normal text-[#5E5B54]">
                    {metric.unit}
                  </span>
                </div>
                <div className="mt-3 text-xs font-medium text-[#5E5B54]">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-x-12 gap-y-10 sm:grid-cols-2">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="border-t border-[#141414]/15 pt-5"
              >
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#5E5B54]">
                  {spec.label}
                </div>
                <div className="mt-2.5 text-[15px] font-medium leading-snug text-[#141414]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="katten-container mt-24 border-t border-[#141414]/15 pt-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_GUARANTEES[locale].map((item) => (
            <div key={item.index}>
              <div className="text-[11px] font-medium tracking-[0.12em] text-[#5E5B54]">
                {item.index}
              </div>
              <div className="mt-2 text-sm font-semibold text-[#141414]">
                {item.title}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5E5B54]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
