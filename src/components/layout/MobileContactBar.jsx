import { Phone, MessageCircle, Send } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { useLangBase } from '../../i18n/routing';

/**
 * Phone-only bottom bar: 电话 · 微信 · 在线询价 (EN: Call · WhatsApp · Get a Quote).
 * Hidden from md and up, and on admin pages. The page reserves space for it
 * through the `.has-mobile-bar` padding in index.css.
 */
export const MobileContactBar = ({ onWeChatClick }) => {
  const { t, dict, lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const base = useLangBase();
  const homePath = base || '/';

  if (location.pathname.startsWith('/admin')) return null;

  const contact = dict.contact;
  const tel = `tel:${contact.phones[0].replace(/\s/g, '')}`;
  const whatsappLink = `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`;

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }
    return false;
  };

  const handleQuote = (e) => {
    e.preventDefault();
    if (location.pathname !== homePath) {
      navigate(homePath);
      window.setTimeout(() => {
        if (!scrollToContact()) window.setTimeout(scrollToContact, 400);
      }, 350);
    } else {
      scrollToContact();
    }
  };

  const itemClass =
    'flex-1 h-14 flex flex-col items-center justify-center gap-0.5 text-[12px] font-medium tracking-wide active:bg-slate-100 transition-colors';

  return (
    <nav
      aria-label={t('nav.contact')}
      className="md:hidden fixed bottom-0 inset-x-0 z-[95] flex bg-white/95 backdrop-blur border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <a href={tel} className={`${itemClass} text-slate-700`}>
        <Phone className="w-5 h-5 text-[#00A29A]" />
        {t('mobileBar.call')}
      </a>
      {lang === 'en' ? (
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className={`${itemClass} text-slate-700 border-x border-slate-100`}>
          <MessageCircle className="w-5 h-5 text-[#25D366]" />
          {t('mobileBar.wechat')}
        </a>
      ) : (
        <button type="button" onClick={onWeChatClick} className={`${itemClass} text-slate-700 border-x border-slate-100`}>
          <MessageCircle className="w-5 h-5 text-[#07C160]" />
          {t('mobileBar.wechat')}
        </button>
      )}
      <a
        href={`${base}/#contact`}
        onClick={handleQuote}
        className={`${itemClass} flex-[1.3] bg-[#00A29A] text-white active:bg-[#008f88]`}
      >
        <Send className="w-5 h-5" />
        {t('mobileBar.quote')}
      </a>
    </nav>
  );
};
