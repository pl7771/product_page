import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Phone, Mail, ArrowRight, Send, Copy, Check, AlertCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { submitInquiry } from '../../api/inquiries';
import { SectionHeading, SectionLead } from '../ui/SectionHeading';
import { useLanguage } from '../../i18n/LanguageContext';
import { QR_WECHAT, QR_WHATSAPP } from '../../assets/qr';
import { type } from '../../styles/typography';

export const QuickContacts = () => {
  const { t, dict, lang } = useLanguage();
  const [wechatCopied, setWechatCopied] = useState(false);
  const [formState, setFormState] = useState('idle'); // idle | sending | sent | error
  const [formError, setFormError] = useState('');
  const location = useLocation();
  const copiedTimerRef = useRef(null);
  const contact = dict.contact;

  useEffect(() => () => window.clearTimeout(copiedTimerRef.current), []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setWechatCopied(true);
      window.clearTimeout(copiedTimerRef.current);
      copiedTimerRef.current = window.setTimeout(() => setWechatCopied(false), 2500);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    setFormState('sending');
    setFormError('');
    try {
      await submitInquiry({
        name: data.get('name'),
        contact: data.get('contact'),
        projectType: data.get('projectType'),
        message: data.get('message'),
        website: data.get('website'),
        lang,
        page: location.pathname,
      });
      setFormState('sent');
      form.reset();
    } catch (error) {
      setFormState('error');
      if (error?.code === 'contact_required') setFormError(t('contact.errorContact'));
      else if (error?.status === 429) setFormError(t('contact.errorRate'));
      else setFormError(t('contact.errorGeneric'));
    }
  };

  const fieldClass =
    'w-full bg-white border border-slate-200 rounded-lg px-4 py-3 text-base sm:text-sm focus:outline-none focus:border-[#00A29A] focus:ring-1 focus:ring-[#00A29A]';

  const whatsappLink = `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`;

  return (
    <section id="contact" className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 bg-white section-mesh border-t border-slate-100">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <SectionHeading centered>{t('contact.title')}</SectionHeading>
          <SectionLead centered>{t('contact.subtitle')}</SectionLead>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          <div className="group surface-card p-6 flex flex-col items-center text-center hover:border-[#07C160] hover:shadow-xl hover:shadow-[#07C160]/10 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#07C160] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            <div className="mb-6 p-2 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
              <img src={QR_WECHAT} alt="WeChat QR" loading="lazy" className="w-40 h-40 object-contain" draggable={false} />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#07C160]/10 rounded-full flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-[#07C160]" />
              </div>
              <h3 className={type.cardTitleSm}>{t('contact.wechatTitle')}</h3>
            </div>
            <p className={`${type.bodySm} text-slate-500 mb-6`}>{t('contact.wechatDesc')}</p>
            <button
              onClick={() => copyToClipboard('wxid_bol1pjica7ek22')}
              aria-live="polite"
              className={`mt-auto w-full inline-flex items-center justify-center gap-2 py-3 text-white rounded-xl transition-colors ${type.btnStrong} shadow-md ${
                wechatCopied
                  ? 'bg-emerald-600 shadow-emerald-600/25'
                  : 'bg-[#07C160] hover:bg-[#06AD56] shadow-[#07C160]/25 hover:shadow-[#07C160]/40'
              }`}
            >
              {wechatCopied ? (
                <>
                  {t('contact.wechatCopied')} <Check className="w-4 h-4" />
                </>
              ) : (
                <>
                  {t('contact.wechatCopy')} <Copy className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {lang !== 'en' && (
          <div className="group surface-card p-6 flex flex-col items-center text-center hover:border-[#00A29A] hover:shadow-xl hover:shadow-[#00A29A]/10 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00A29A] to-teal-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            <div className="mb-6 p-2 bg-slate-50 rounded-xl border border-slate-100 shadow-inner flex flex-col items-center justify-center gap-3 w-40 h-40">
              <Phone className="w-12 h-12 text-[#00A29A]/70" />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#00A29A]/10 rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-[#00A29A]" />
              </div>
              <h3 className={type.cardTitleSm}>{t('contact.phoneTitle')}</h3>
            </div>
            <div className="mb-6 space-y-1">
              {contact.phones.map((phone) => (
                <a key={phone} href={`tel:${phone.replace(/\s/g, '')}`} className={`block ${type.bodySm} text-slate-600 hover:text-[#00A29A] tabular-nums`}>
                  {phone}
                </a>
              ))}
            </div>
            <a
              href={`tel:${contact.phones[0].replace(/\s/g, '')}`}
              className={`mt-auto w-full inline-flex items-center justify-center gap-2 py-3 bg-[#00A29A] hover:bg-[#008f88] text-white rounded-xl transition-colors ${type.btnStrong} shadow-md`}
            >
              {t('contact.phoneCall')} <Phone className="w-4 h-4" />
            </a>
          </div>
          )}

          {lang === 'en' && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="group surface-card p-6 flex flex-col items-center text-center hover:border-[#25D366] hover:shadow-xl hover:shadow-[#25D366]/10 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-[#25D366] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            <div className="mb-6 p-2 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
              <img src={QR_WHATSAPP} alt="WhatsApp QR" loading="lazy" className="w-40 h-40 object-contain" draggable={false} />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#25D366]/10 rounded-full flex items-center justify-center">
                <Phone className="w-5 h-5 text-[#25D366]" />
              </div>
              <h3 className={type.cardTitleSm}>{t('contact.whatsappTitle')}</h3>
            </div>
            <p className={`${type.bodySm} text-slate-500 mb-6`}>{t('contact.whatsappDesc')}</p>
            <span className={`mt-auto w-full inline-flex items-center justify-center gap-2 py-3 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-xl transition-colors ${type.btnStrong} shadow-md`}>
              {t('contact.whatsappOpen')} <ArrowRight className="w-4 h-4" />
            </span>
          </a>
          )}

          <a
            href={`mailto:${contact.emailAddress}`}
            className="group surface-card p-6 flex flex-col items-center text-center hover:border-[#00A29A] hover:shadow-xl hover:shadow-[#00A29A]/10 transition-all duration-300 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#00A29A] to-teal-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            <div className="mb-6 p-2 bg-slate-50 rounded-xl border border-slate-100 shadow-inner flex items-center justify-center w-40 h-40">
              <Mail className="w-16 h-16 text-slate-300" />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-[#00A29A]/10 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-[#00A29A]" />
              </div>
              <h3 className={type.cardTitleSm}>{t('contact.emailTitle')}</h3>
            </div>
            <p className={`${type.bodySm} text-slate-500 mb-6`}>{contact.emailAddress}</p>
            <span className={`mt-auto w-full inline-flex items-center justify-center gap-2 py-3 bg-[#00A29A] hover:bg-[#008f88] text-white rounded-xl transition-colors ${type.btnStrong} shadow-md`}>
              {t('contact.emailSend')} <ArrowRight className="w-4 h-4" />
            </span>
          </a>
        </div>

        <div className="surface-card bg-slate-50/80 p-6 sm:p-8 max-w-3xl mx-auto">
          <h3 className={`${type.cardTitle} mb-2 text-center`}>{t('contact.formTitle')}</h3>
          <p className={`${type.bodySm} text-slate-500 text-center mb-6`}>{t('contact.formSubtitle')}</p>
          {formState === 'sent' ? (
            <div aria-live="polite" className="flex flex-col items-center text-center gap-3 py-8">
              <div className="w-14 h-14 rounded-full bg-[#00A29A]/10 flex items-center justify-center">
                <Check className="w-7 h-7 text-[#00A29A]" />
              </div>
              <p className={`${type.cardTitleSm} text-[#00A29A]`}>{t('contact.sent')}</p>
              <p className={`${type.bodySm} text-slate-500`}>
                {t('contact.orCall')}{' '}
                <a href={`tel:${contact.phones[0].replace(/\s/g, '')}`} className="text-slate-700 hover:text-[#00A29A] font-medium tabular-nums">
                  {contact.phones[0]}
                </a>
              </p>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" name="name" autoComplete="name" maxLength={60} placeholder={t('contact.name')} aria-label={t('contact.name')} className={fieldClass} />
              <input
                type="text"
                name="contact"
                autoComplete={lang === 'en' ? 'email' : 'tel'}
                inputMode={lang === 'en' ? 'text' : 'tel'}
                minLength={5}
                maxLength={100}
                required
                placeholder={`${t('contact.contactField')} *`}
                aria-label={t('contact.contactField')}
                className={fieldClass}
              />
            </div>
            <select name="projectType" defaultValue="" aria-label={t('contact.projectType')} className={`${fieldClass} text-slate-700 has-[option[value='']:checked]:text-slate-400`}>
              <option value="">{t('contact.projectType')}</option>
              {(contact.projectTypes || []).map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
            <textarea name="message" maxLength={2000} placeholder={t('contact.message')} aria-label={t('contact.message')} rows={3} className={`${fieldClass} resize-none`} />
            {/* Honeypot: hidden from people, bots tend to fill it in. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
            <button
              type="submit"
              disabled={formState === 'sending'}
              className={`w-full py-3 bg-[#00A29A] hover:bg-[#008f88] disabled:opacity-70 disabled:cursor-wait text-white ${type.btnStrong} rounded-lg transition-all flex items-center justify-center gap-2 shadow-md`}
            >
              {formState === 'sending' ? t('contact.sending') : t('contact.submit')}
              <Send className="w-4 h-4" />
            </button>
            {formState === 'error' && formError && (
              <p aria-live="polite" className={`${type.bodySm} flex items-center justify-center gap-2 text-center text-red-600`}>
                <AlertCircle className="w-4 h-4 shrink-0" /> {formError}
              </p>
            )}
            <p className="text-xs text-center text-slate-400">{t('contact.privacyNote')}</p>
          </form>
          )}
        </div>
      </div>
    </section>
  );
};
