import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Copy, LogOut, Phone, RefreshCw, RotateCcw, Trash2 } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { AdminConfirmDialog } from '../../components/admin/AdminConfirmDialog';
import { AdminLanguageBar } from '../../components/admin/AdminLanguageBar';
import { PageSEO } from '../../components/seo/PageSEO';
import { fetchInquiries, removeInquiry, updateInquiryStatus } from '../../api/inquiries';
import { type } from '../../styles/typography';

const formatTime = (iso, lang) => {
  try {
    return new Date(iso).toLocaleString(lang === 'en' ? 'en-GB' : 'zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

// Looks like a phone number we can dial (digits, spaces, +, -).
const dialable = (value) => {
  const digits = value.replace(/[\s\-()]/g, '');
  return /^\+?\d{6,15}$/.test(digits) ? digits : null;
};

const InquiryCard = ({ inquiry, lang, t, onToggle, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const tel = dialable(inquiry.contact);
  const handled = inquiry.status === 'handled';

  const copy = () => {
    navigator.clipboard?.writeText(inquiry.contact).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <li className={`bg-white border rounded-2xl p-5 ${handled ? 'border-slate-200 opacity-70' : 'border-[#00A29A]/40 shadow-sm'}`}>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            handled ? 'bg-slate-100 text-slate-500' : 'bg-[#00A29A]/10 text-[#00A29A]'
          }`}
        >
          {handled ? t('admin.inquiries.statusHandled') : t('admin.inquiries.statusNew')}
        </span>
        <span className={`${type.bodySm} text-slate-500 tabular-nums`}>#{inquiry.id} · {formatTime(inquiry.createdAt, lang)}</span>
        {inquiry.projectType && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100">{inquiry.projectType}</span>
        )}
        <span className="text-xs text-slate-400 uppercase">{inquiry.lang}</span>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2">
        {inquiry.name && <p className={type.cardTitleSm}>{inquiry.name}</p>}
        <p className="text-lg font-semibold text-slate-900 tabular-nums break-all">{inquiry.contact}</p>
      </div>

      {inquiry.message && <p className={`${type.body} text-slate-700 whitespace-pre-line mb-3`}>{inquiry.message}</p>}
      {inquiry.page && (
        <p className="text-xs text-slate-400 mb-3">
          {t('admin.inquiries.page')}: {inquiry.page}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {tel && (
          <a href={`tel:${tel}`} className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#00A29A] hover:bg-[#008f88] text-white rounded-lg ${type.btn}`}>
            <Phone className="w-4 h-4" /> {t('admin.inquiries.call')}
          </a>
        )}
        <button type="button" onClick={copy} className={`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg hover:border-slate-300 ${type.btn}`}>
          {copied ? <Check className="w-4 h-4 text-[#00A29A]" /> : <Copy className="w-4 h-4" />}
          {copied ? t('admin.inquiries.copied') : t('admin.inquiries.copy')}
        </button>
        <button type="button" onClick={() => onToggle(inquiry)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg hover:border-[#00A29A] hover:text-[#00A29A] ${type.btn}`}>
          {handled ? <RotateCcw className="w-4 h-4" /> : <Check className="w-4 h-4" />}
          {handled ? t('admin.inquiries.markNew') : t('admin.inquiries.markHandled')}
        </button>
        <button type="button" onClick={() => onDelete(inquiry)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-red-600 hover:border-red-300 ${type.btn}`}>
          <Trash2 className="w-4 h-4" /> {t('admin.inquiries.delete')}
        </button>
      </div>
    </li>
  );
};

export const AdminInquiriesPage = () => {
  const { logout } = useAdminAuth();
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showHandled, setShowHandled] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = () =>
    fetchInquiries()
      .then((data) => {
        setInquiries(data);
        setLoadError(false);
      })
      .catch((error) => {
        if (error?.status === 401) {
          logout();
          navigate('/admin/login');
          return;
        }
        setLoadError(true);
      })
      .finally(() => setLoading(false));

  const refresh = () => {
    setLoading(true);
    load();
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const newCount = inquiries.filter((i) => i.status !== 'handled').length;
  const visible = useMemo(
    () => (showHandled ? inquiries : inquiries.filter((i) => i.status !== 'handled')),
    [inquiries, showHandled],
  );

  const toggle = async (inquiry) => {
    const next = inquiry.status === 'handled' ? 'new' : 'handled';
    try {
      const saved = await updateInquiryStatus(inquiry.id, next);
      setInquiries((list) => list.map((i) => (i.id === saved.id ? saved : i)));
    } catch {
      setLoadError(true);
    }
  };

  const confirmDelete = async () => {
    const target = pendingDelete;
    setPendingDelete(null);
    if (!target) return;
    try {
      await removeInquiry(target.id);
      setInquiries((list) => list.filter((i) => i.id !== target.id));
    } catch {
      setLoadError(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PageSEO title={t('seo.admin.title')} description={t('seo.admin.description')} path="/admin/inquiries" noindex />
      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('admin.inquiries.delete')}
        message={t('admin.inquiries.deleteConfirm')}
        confirmLabel={t('admin.inquiries.delete')}
        cancelLabel={t('admin.actions.cancel')}
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 space-y-3">
        <AdminLanguageBar />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className={type.cardTitle}>
              {t('admin.inquiries.title')}
              {newCount > 0 && (
                <span className="ml-2 align-middle text-sm font-semibold px-2 py-0.5 rounded-full bg-[#00A29A] text-white">{newCount}</span>
              )}
            </h1>
            <p className={type.bodySm}>{t('admin.inquiries.subtitle')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin/articles" className={`inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg hover:border-slate-300 ${type.btn}`}>
              <ArrowLeft className="w-4 h-4" /> {t('admin.inquiries.backToArticles')}
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/admin/login');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg hover:border-slate-300 ${type.btn}`}
            >
              <LogOut className="w-4 h-4" /> {t('admin.articles.logout')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <label className={`inline-flex items-center gap-2 ${type.bodySm} cursor-pointer select-none`}>
            <input type="checkbox" checked={showHandled} onChange={(e) => setShowHandled(e.target.checked)} className="accent-[#00A29A]" />
            {t('admin.inquiries.showHandled')}
          </label>
          <button type="button" onClick={refresh} className={`inline-flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-lg hover:border-slate-300 ${type.btn}`}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> {t('admin.inquiries.refresh')}
          </button>
        </div>

        {loadError && (
          <div className="bg-white border border-red-200 rounded-2xl p-6 text-center mb-6">
            <p className={`${type.lead} text-red-600`}>{t('admin.errors.network')}</p>
          </div>
        )}

        {!loading && !loadError && visible.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <p className={type.lead}>{t('admin.inquiries.empty')}</p>
          </div>
        )}

        <ul className="space-y-4">
          {visible.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              lang={lang}
              t={t}
              onToggle={toggle}
              onDelete={setPendingDelete}
            />
          ))}
        </ul>
      </main>
    </div>
  );
};
