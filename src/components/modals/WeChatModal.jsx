import { useState } from 'react';
import { X, MessageCircle, Copy, Check } from 'lucide-react';
import { QR_WECHAT } from '../../assets/qr';
import { useLanguage } from '../../i18n/LanguageContext';

const WECHAT_ID = 'wxid_bol1pjica7ek22';

export const WeChatModal = ({ onClose }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const copyId = () => {
    navigator.clipboard?.writeText(WECHAT_ID).then(() => setCopied(true)).catch(() => {});
  };

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative bg-white rounded-3xl p-6 max-w-sm w-full text-center z-10 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 text-slate-400 hover:text-[#00A29A] hover:bg-slate-100 rounded-full transition-all"
          aria-label={t('common.close')}
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-12 h-12 bg-[#07C160]/10 rounded-full flex items-center justify-center mx-auto mb-3">
          <MessageCircle className="w-6 h-6 text-[#07C160]" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-4">{t('wechatModal.title')}</h3>
        <div className="w-52 h-52 bg-white rounded-xl mx-auto mb-4 p-2 border border-slate-200">
          <img src={QR_WECHAT} alt="WeChat QR" className="w-full h-full object-contain" />
        </div>
        <p className="text-slate-500 text-sm leading-relaxed mb-4">{t('wechatModal.hint')}</p>
        <button
          type="button"
          onClick={copyId}
          className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#07C160] hover:bg-[#06AD56] text-white rounded-xl font-semibold text-sm transition-colors"
        >
          {copied ? t('contact.wechatCopied') : t('contact.wechatCopy')}
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
