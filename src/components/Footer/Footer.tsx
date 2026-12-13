import { type FormEvent, useState } from 'react';
import { useLanguage } from '../../i18n/useLanguage';

const FOOTER_DATA = {
  en: [
    {
      title: 'Product',
      links: [
        { label: 'Katten Reference', href: '#hero' },
        { label: 'Materials', href: '#craft' },
        { label: 'Configurator', href: '#configurator' },
        { label: 'Specifications', href: '#specs' },
      ],
    },
    {
      title: 'Atelier',
      links: [
        { label: 'Acoustic Lab', href: '#craft' },
        { label: 'Metal & Weave', href: '#craft' },
        { label: 'Care & Service', href: '#specs' },
      ],
    },
    {
      title: 'Connect',
      links: [
        { label: 'Instagram', href: '#footer' },
        { label: 'Journal', href: '#footer' },
        { label: 'Support', href: '#footer' },
      ],
    },
  ],
  vi: [
    {
      title: 'Sản phẩm',
      links: [
        { label: 'Katten Reference', href: '#hero' },
        { label: 'Vật liệu', href: '#craft' },
        { label: 'Tùy chỉnh', href: '#configurator' },
        { label: 'Thông số', href: '#specs' },
      ],
    },
    {
      title: 'Xưởng chế tác',
      links: [
        { label: 'Phòng âm học', href: '#craft' },
        { label: 'Kim loại & Sợi dệt', href: '#craft' },
        { label: 'Bảo dưỡng', href: '#specs' },
      ],
    },
    {
      title: 'Kết nối',
      links: [
        { label: 'Instagram', href: '#footer' },
        { label: 'Nhật ký', href: '#footer' },
        { label: 'Hỗ trợ', href: '#footer' },
      ],
    },
  ],
};

export function Footer() {
  const { locale } = useLanguage();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const columns = FOOTER_DATA[locale];

  return (
    <footer id="footer" className="overflow-hidden bg-[#F5F2EB] pt-24 pb-6">
      <div className="katten-container">
        <div className="grid grid-cols-1 gap-14 border-b border-[#141414]/15 pb-16 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <p className="mb-8 max-w-sm font-sans text-xl font-semibold leading-[1.3] tracking-[-0.02em] text-[#141414]">
              {locale === 'vi'
                ? 'Nhận thông báo đợt xuất xưởng, lịch mở bán và ghi chép âm học.'
                : 'Studio dispatches, batch allocations, and acoustic notes.'}
            </p>

            <form
              className="flex max-w-md items-center gap-4 border-b border-[#141414]/25 pb-2.5 transition-colors focus-within:border-[#141414]"
              onSubmit={handleSubmit}
            >
              <input
                type="email"
                className="min-w-0 flex-1 bg-transparent text-sm text-[#141414] outline-none placeholder:text-[#5E5B54]/70"
                placeholder="you@studio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address"
                required
              />
              <button
                type="submit"
                className="group inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#141414] transition-opacity hover:opacity-70"
              >
                <span>
                  {subscribed
                    ? locale === 'vi'
                      ? 'Đã đăng ký ✓'
                      : 'Subscribed ✓'
                    : locale === 'vi'
                      ? 'Đăng ký'
                      : 'Subscribe'}
                </span>
                {!subscribed && (
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                )}
              </button>
            </form>
          </div>

          <div className="grid w-full max-w-lg grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-6 lg:justify-self-end">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[#5E5B54]">
                  {col.title}
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[13px] text-[#5E5B54] transition-colors duration-200 hover:text-[#141414]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-[11px] font-medium tracking-[0.06em] text-[#5E5B54]">
          <span>
            {locale === 'vi'
              ? '© 2026 KATTEN AUDIO ATELIER · ĐỢT 04 · LẮP RÁP TRONG 14 NGÀY'
              : '© 2026 KATTEN AUDIO ATELIER · BATCH 04 · ASSEMBLED IN 14 DAYS'}
          </span>
          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#141414] transition-opacity hover:opacity-75"
          >
            <span>{locale === 'vi' ? 'Lên đầu trang' : 'Back to top'}</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              ↑
            </span>
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-4 select-none overflow-hidden text-center font-sans text-[19.5vw] font-black leading-[0.8] tracking-[-0.05em] text-[#141414]/[0.09]"
      >
        KATTEN
      </div>
    </footer>
  );
}
