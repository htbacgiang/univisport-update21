import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, ExternalLink, MessageCircle } from 'lucide-react';

const CATEGORY_LABELS = {
  'doanh-nghiep': 'Doanh nghiệp',
  'fitness-gym': 'Fitness / Gym',
  'yoga-studio': 'Studio Yoga',
};

/**
 * Popup giới thiệu đối tác: logo, tên, mô tả, gallery áo đã đặt, link website.
 * onQuote: bấm "Nhận báo giá mẫu tương tự" (popup này đóng trước, rồi mở form liên hệ).
 */
export default function PartnerDetailModal({ partner, onClose, onQuote }) {
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);
  const gallery = Array.isArray(partner?.gallery) ? partner.gallery.filter(Boolean) : [];
  const count = gallery.length;

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { setActive(0); }, [partner]);

  const prev = useCallback(() => setActive((i) => (i - 1 + count) % count), [count]);
  const next = useCallback(() => setActive((i) => (i + 1) % count), [count]);

  // Khoá cuộn trang khi mở; trả lại đúng giá trị cũ khi đóng
  useEffect(() => {
    if (!partner) return undefined;
    const html = document.documentElement;
    const prevHtml = html.style.overflow;
    const prevBody = document.body.style.overflow;
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (count > 1 && e.key === 'ArrowLeft') prev();
      else if (count > 1 && e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      window.removeEventListener('keydown', onKey);
    };
  }, [partner, onClose, prev, next, count]);

  if (!mounted || !partner) return null;

  const categoryLabel = CATEGORY_LABELS[partner.category] || '';
  const description = (partner.description || '').trim();

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Giới thiệu ${partner.name}`}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-4 px-5 sm:px-6 py-4 border-b border-slate-100 shrink-0">
          <div className="w-20 h-14 sm:w-24 sm:h-16 shrink-0 rounded-lg border border-slate-100 bg-white flex items-center justify-center p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={partner.logo} alt={`${partner.name} logo`} className="max-w-full max-h-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            {categoryLabel && (
              <span className="inline-block mb-1 px-2 py-0.5 rounded-full bg-[#105d97]/10 text-[#105d97] text-[11px] font-semibold">
                Khách hàng {categoryLabel}
              </span>
            )}
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug truncate">{partner.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 sm:px-6 py-5 space-y-5">
          {count > 0 && (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-[4/3] sm:aspect-[16/10]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={gallery[active]}
                  src={gallery[active]}
                  alt={`Đồng phục ${partner.name} - ảnh ${active + 1}`}
                  className="w-full h-full object-contain"
                />
                {count > 1 && (
                  <>
                    <button type="button" onClick={prev} aria-label="Ảnh trước"
                      className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-slate-700 shadow hover:bg-white">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={next} aria-label="Ảnh sau"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-slate-700 shadow hover:bg-white">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-xs">
                      {active + 1}/{count}
                    </span>
                  </>
                )}
              </div>
              {count > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {gallery.map((url, i) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActive(i)}
                      aria-label={`Xem ảnh ${i + 1}`}
                      className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        i === active ? 'border-[#105d97]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {description ? (
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wide text-slate-500 mb-2">Giới thiệu</h4>
              <p className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">{description}</p>
            </div>
          ) : count === 0 ? (
            <p className="text-slate-600">
              {partner.name} là khách hàng đã tin tưởng đặt may đồng phục tại Univi.
            </p>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row gap-2 sm:justify-end px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50 shrink-0">
          {partner.link && (
            <a
              href={partner.link}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:border-[#105d97] hover:text-[#105d97] transition-colors"
            >
              <ExternalLink className="w-4 h-4" />Xem website đối tác
            </a>
          )}
          {onQuote && (
            <button
              type="button"
              onClick={onQuote}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#105d97] text-sm font-semibold text-white hover:bg-[#0d4a7a] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />Nhận báo giá mẫu tương tự
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
