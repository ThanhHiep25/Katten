import { type FormEvent, useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/useLanguage';

interface ShellSwatch {
  id: string;
  code: string;
  name: string;
  nameVi: string;
  priceDelta: number;
  textureStyle: string;
}

interface WeaveSwatch {
  id: string;
  code: string;
  name: string;
  nameVi: string;
  priceDelta: number;
  textureStyle: string;
}

interface MedallionOption {
  id: string;
  code: string;
  label: string;
  labelVi: string;
  priceDelta: number;
}

interface ConfiguratorProps {
  selectedShell: string;
  onSelectShell: (id: string) => void;
  selectedWeave: string;
  onSelectWeave: (id: string) => void;
}

const BASE_EXHIBITION_PRICE = 399;

const SHELL_SWATCHES: ShellSwatch[] = [
  {
    id: 'al-dark',
    code: 'AL',
    name: 'Dark Brushed Aluminum',
    nameVi: 'Nhôm phay xước tối',
    priceDelta: 0,
    textureStyle:
      'repeating-linear-gradient(125deg, #242423 0px, #242423 2px, #161615 2px, #161615 4px)',
  },
  {
    id: 'al-silver',
    code: 'SL',
    name: 'Bead-Blasted Silver',
    nameVi: 'Nhôm phun cát bạc',
    priceDelta: 30,
    textureStyle:
      'radial-gradient(circle at 30% 30%, #E5E3DD 0%, #B8B5AE 65%, #96938C 100%)',
  },
];

const WEAVE_SWATCHES: WeaveSwatch[] = [
  {
    id: 'canvas-cream',
    code: 'CNV',
    name: 'Natural Cream Canvas',
    nameVi: 'Vải Canvas kem tự nhiên',
    priceDelta: 0,
    textureStyle:
      'repeating-linear-gradient(0deg, #E2DACB 0px, #E2DACB 2px, #D3C9B7 2px, #D3C9B7 4px), repeating-linear-gradient(90deg, rgba(20,20,19,0.06) 0px, rgba(20,20,19,0.06) 1px, transparent 1px, transparent 3px)',
  },
  {
    id: 'linen-charcoal',
    code: 'LIN',
    name: 'Charcoal Linen',
    nameVi: 'Vải Linen xám than',
    priceDelta: 25,
    textureStyle:
      'repeating-linear-gradient(45deg, #2F2E2B 0px, #2F2E2B 2px, #22211F 2px, #22211F 4px)',
  },
];

const MEDALLION_OPTIONS: MedallionOption[] = [
  { id: 'cat', code: 'CAT', label: 'Cat', labelVi: 'Mèo', priceDelta: 0 },
  { id: 'wave', code: 'WAV', label: 'Wave', labelVi: 'Sóng âm', priceDelta: 15 },
  { id: 'mono', code: 'KMN', label: 'Monogram', labelVi: 'Chữ K', priceDelta: 15 },
  { id: 'none', code: 'NON', label: 'None', labelVi: 'Trơn', priceDelta: 0 },
];

function MedallionIcon({ id }: { id: string }) {
  if (id === 'cat') {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4.5 8.5L5.5 4l3 2.5h3L14.5 4l1 4.5a5.5 5.5 0 1 1-11 0Z" />
        <circle cx="8" cy="10.5" r="0.7" fill="currentColor" stroke="none" />
        <circle cx="12" cy="10.5" r="0.7" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (id === 'wave') {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        <path d="M3 10h2l2-4 3 8 3-6 2 2h2" />
      </svg>
    );
  }
  if (id === 'mono') {
    return (
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4.5v11M14 4.5L7.5 10 14 15.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <circle cx="10" cy="10" r="5.5" />
    </svg>
  );
}

export function Configurator({
  selectedShell,
  onSelectShell,
  selectedWeave,
  onSelectWeave,
}: ConfiguratorProps) {
  const { locale } = useLanguage();
  const [selectedMedallion, setSelectedMedallion] = useState(
    MEDALLION_OPTIONS[0].id,
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [reserveEmail, setReserveEmail] = useState('');
  const [reserved, setReserved] = useState(false);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen]);

  const shell =
    SHELL_SWATCHES.find((s) => s.id === selectedShell) ?? SHELL_SWATCHES[0];
  const weave =
    WEAVE_SWATCHES.find((w) => w.id === selectedWeave) ?? WEAVE_SWATCHES[0];
  const medallion =
    MEDALLION_OPTIONS.find((m) => m.id === selectedMedallion) ??
    MEDALLION_OPTIONS[0];

  const totalPrice =
    BASE_EXHIBITION_PRICE +
    shell.priceDelta +
    weave.priceDelta +
    medallion.priceDelta;

  const buildCode = `K01-${shell.code}-${weave.code}-${medallion.code}`;

  const shellName = locale === 'vi' ? shell.nameVi : shell.name;
  const weaveName = locale === 'vi' ? weave.nameVi : weave.name;
  const medallionLabel = locale === 'vi' ? medallion.labelVi : medallion.label;

  const handleConfirmReserve = (e: FormEvent) => {
    e.preventDefault();
    if (!reserveEmail.trim()) return;
    setReserved(true);
    setReserveEmail('');
  };

  return (
    <section
      id="configurator"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-border-subtle bg-[#F5F2EB] py-16 md:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span className="whitespace-nowrap font-sans text-[11vw] font-black leading-none tracking-[-0.05em] text-[#141414]/[0.05]">
          BESPOKE // 01
        </span>
      </div>

      <div className="katten-container relative z-30 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h2 className="font-sans text-[clamp(34px,4.4vw,56px)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#141414]">
            {locale === 'vi' ? 'Tùy chỉnh bản phối.' : 'Tailor your mix.'}
          </h2>
          <div className="mt-2.5 text-[11px] font-medium tracking-[0.14em] text-[#5E5B54]">
            {locale === 'vi' ? 'MÃ CẤU HÌNH' : 'BUILD ID'}: {buildCode}
          </div>
        </div>

        <div className="hidden text-right text-xs text-[#5E5B54] md:block">
          <span>
            {shellName} · {weaveName} ·{' '}
            {locale === 'vi'
              ? `Huy hiệu ${medallionLabel}`
              : `${medallionLabel} Medallion`}
          </span>
        </div>
      </div>

      <div
        className="min-h-[260px] flex-1 sm:min-h-[340px] lg:min-h-[420px]"
        aria-hidden="true"
      />

      <div className="katten-container relative z-30 flex flex-col items-stretch justify-between gap-4 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-5 rounded-3xl border border-[#141413]/12 bg-[#EAE4D7]/70 px-5 py-3.5 backdrop-blur-md sm:gap-7 sm:rounded-full sm:px-7">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium tracking-[0.08em] text-[#5E5B54]">
              {locale === 'vi' ? '01 Vỏ tai' : '01 Shell'}
            </span>
            <div className="flex items-center gap-2">
              {SHELL_SWATCHES.map((item) => {
                const active = item.id === selectedShell;
                const label = locale === 'vi' ? item.nameVi : item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={active}
                    onClick={() => onSelectShell(item.id)}
                    className={`h-7 w-7 cursor-pointer rounded-full border transition-all duration-200 ${
                      active
                        ? 'scale-110 border-[#141413] ring-2 ring-[#141413] ring-offset-2 ring-offset-[#EAE4D7]'
                        : 'border-[#141413]/20 opacity-75 hover:opacity-100'
                    }`}
                    style={{ background: item.textureStyle }}
                  />
                );
              })}
            </div>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[#141413]/15 sm:block"
          />

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium tracking-[0.08em] text-[#5E5B54]">
              {locale === 'vi' ? '02 Sợi dệt' : '02 Weave'}
            </span>
            <div className="flex items-center gap-2">
              {WEAVE_SWATCHES.map((item) => {
                const active = item.id === selectedWeave;
                const label = locale === 'vi' ? item.nameVi : item.name;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={active}
                    onClick={() => onSelectWeave(item.id)}
                    className={`h-7 w-7 cursor-pointer rounded-full border transition-all duration-200 ${
                      active
                        ? 'scale-110 border-[#141413] ring-2 ring-[#141413] ring-offset-2 ring-offset-[#EAE4D7]'
                        : 'border-[#141413]/20 opacity-75 hover:opacity-100'
                    }`}
                    style={{ background: item.textureStyle }}
                  />
                );
              })}
            </div>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px bg-[#141413]/15 sm:block"
          />

          <div className="flex items-center gap-3">
            <span className="text-[11px] font-medium tracking-[0.08em] text-[#5E5B54]">
              {locale === 'vi' ? '03 Huy hiệu' : '03 Medallion'}
            </span>
            <div className="flex items-center gap-1.5">
              {MEDALLION_OPTIONS.map((item) => {
                const active = item.id === selectedMedallion;
                const label = locale === 'vi' ? item.labelVi : item.label;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={active}
                    onClick={() => setSelectedMedallion(item.id)}
                    className={`grid h-8 w-8 cursor-pointer place-items-center rounded-full transition-all duration-200 ${
                      active
                        ? 'bg-[#141413] text-[#F5F2EB] shadow-sm'
                        : 'bg-[#F5F2EB]/60 text-[#5E5B54] hover:bg-[#F5F2EB] hover:text-[#141413]'
                    }`}
                  >
                    <MedallionIcon id={item.id} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-5 rounded-full border border-[#141413]/12 bg-[#EAE4D7]/70 py-2 pr-2 pl-6 backdrop-blur-md sm:w-auto sm:self-end xl:self-auto">
          <span className="font-sans text-2xl font-extrabold tracking-[-0.03em] text-[#141414]">
            ${totalPrice}
          </span>

          <button
            type="button"
            onClick={() => {
              setReserved(false);
              setSheetOpen(true);
            }}
            className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#141413] px-6 py-3 text-xs font-semibold tracking-[0.02em] text-[#F5F2EB] transition-all duration-200 hover:-translate-y-px hover:bg-[#292926]"
          >
            <span>
              {locale === 'vi' ? 'Giữ suất đặt' : 'Reserve Build'}
            </span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </button>
        </div>
      </div>

      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Build Allocation Sheet"
          onClick={() => setSheetOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/60 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-angle-in w-full max-w-lg border border-[#141414]/15 bg-[#F5F2EB] p-8 shadow-[0_32px_80px_rgba(20,20,19,0.28)]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#141414]/15 pb-5">
              <div>
                <div className="text-[11px] font-medium tracking-[0.14em] text-[#5E5B54]">
                  {locale === 'vi' ? 'MÃ CẤU HÌNH' : 'BUILD ID'}: {buildCode}
                </div>
                <h3 className="mt-1.5 font-sans text-2xl font-extrabold tracking-[-0.03em] text-[#141414]">
                  {locale === 'vi'
                    ? 'Giữ suất Đợt 04'
                    : 'Batch 04 Allocation'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close build sheet"
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-[#141414]/15 text-xs font-medium text-[#141414] transition-colors hover:bg-[#141414] hover:text-[#F5F2EB]"
              >
                ✕
              </button>
            </div>

            <div className="divide-y divide-[#141414]/12 py-2 text-sm">
              <div className="flex items-center justify-between py-3">
                <span className="text-[#5E5B54]">
                  {locale === 'vi' ? '01 Vỏ tai' : '01 Shell'}
                </span>
                <span className="font-medium text-[#141414]">{shellName}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#5E5B54]">
                  {locale === 'vi' ? '02 Sợi dệt' : '02 Weave'}
                </span>
                <span className="font-medium text-[#141414]">{weaveName}</span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#5E5B54]">
                  {locale === 'vi' ? '03 Huy hiệu' : '03 Medallion'}
                </span>
                <span className="font-medium text-[#141414]">
                  {medallionLabel}
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-[#5E5B54]">
                  {locale === 'vi' ? 'Thời gian hoàn thiện' : 'Lead Time'}
                </span>
                <span className="font-medium text-[#141414]">
                  {locale === 'vi'
                    ? 'Một kỹ thuật viên lắp ráp trong 14 ngày'
                    : 'Assembled by one technician in 14 days'}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-baseline justify-between border-t border-[#141414]/20 pt-5">
              <span className="text-xs font-medium uppercase tracking-[0.1em] text-[#5E5B54]">
                {locale === 'vi' ? 'Tổng cộng' : 'Total'}
              </span>
              <span className="font-sans text-3xl font-extrabold tracking-[-0.03em] text-[#141414]">
                ${totalPrice}
              </span>
            </div>

            {reserved ? (
              <div className="mt-6 border border-[#141414]/20 bg-[#EAE4D7]/70 p-4 text-xs leading-relaxed text-[#141414]">
                {locale === 'vi' ? (
                  <>
                    Đã giữ suất cho cấu hình <strong>{buildCode}</strong>. Xác
                    nhận từ xưởng đã được gửi qua email.
                  </>
                ) : (
                  <>
                    Allocation slot reserved for <strong>{buildCode}</strong>.
                    Studio confirmation and invoice dispatched.
                  </>
                )}
              </div>
            ) : (
              <form
                onSubmit={handleConfirmReserve}
                className="mt-6 flex items-center gap-3 border-b border-[#141414]/30 pb-2 focus-within:border-[#141414]"
              >
                <input
                  type="email"
                  required
                  value={reserveEmail}
                  onChange={(e) => setReserveEmail(e.target.value)}
                  placeholder={
                    locale === 'vi'
                      ? 'Nhập email để giữ suất'
                      : 'Enter email to hold slot'
                  }
                  aria-label="Email for reservation"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#141414] outline-none placeholder:text-[#5E5B54]/70"
                />
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#141414] px-5 py-2 text-xs font-semibold text-[#F5F2EB] transition-colors hover:bg-[#292926]"
                >
                  {locale === 'vi' ? 'Xác nhận →' : 'Confirm Slot →'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
