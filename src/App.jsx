// src/App.jsx
import { Routes, Route, useLocation } from 'react-router-dom'; // ✅ Только Routes и Route, без BrowserRouter
import { useEffect, useLayoutEffect, useState } from 'react';

// Layout & Sections
import { Navigation } from './components/layout/Navigation';
import { Footer } from './components/layout/Footer';
import { BackToTop } from './components/ui/BackToTop';
import { MobileContactBar } from './components/layout/MobileContactBar';
import { HeroSection } from './components/sections/HeroSection';
import { IndustriesStrip } from './components/sections/IndustriesStrip';
import { ProductShowcase } from './components/sections/ProductShowcase';
import { TrustSection } from './components/sections/TrustSection';
import { FaqSection } from './components/sections/FaqSection';
import { QuickContacts } from './components/sections/QuickContacts';
import ProjectsSection from './components/ProjectsSection';

// Pages (Новые страницы)
import { ProjectCategoryPage } from './pages/ProjectCategoryPage';
import { SingleProjectPage } from './pages/SingleProjectPage';
import { ServiceAreasPage } from './pages/ServiceAreasPage';
import { ServiceAreaPage } from './pages/ServiceAreaPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { SolutionPage } from './pages/SolutionPage';
import { IndustryInformationPage } from './pages/IndustryInformationPage';
import { IndustryArticlePage } from './pages/IndustryArticlePage';
import { NotFound } from './pages/NotFound';

// Modals
import { LightboxModal } from './components/modals/LightboxModal';
import { InfoModal } from './components/modals/InfoModal';
import { WeChatModal } from './components/modals/WeChatModal';
import { preloadQrCodes } from './assets/qr';
import { ProductContactModal } from './components/modals/ProductContactModal';
import { GalleryCarouselModal } from './components/modals/GalleryCarouselModal';

import { PrivacyPolicy } from './pages/legal/PrivacyPolicy';
import { TermsOfService } from './pages/legal/TermsOfService';

import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminArticlesPage } from './pages/admin/AdminArticlesPage';
import { AdminArticleEditPage } from './pages/admin/AdminArticleEditPage';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage';
import { RequireAdmin } from './components/admin/RequireAdmin';
import { PageSEO } from './components/seo/PageSEO';
import { buildOrganizationSchema } from './seo/organizationSchema';
import { useLanguage } from './i18n/LanguageContext';

// Компонент Главной страницы
const HomePage = ({ onContactClick, onGalleryClick }) => {
  const { t, dict, lang } = useLanguage();

  return (
    <>
      <PageSEO
        title={t('seo.home.title')}
        description={t('seo.home.description')}
        path="/"
        keywords={t('meta.keywords')}
        jsonLd={buildOrganizationSchema(lang, dict.contact, dict.products?.list, dict.faq?.items)}
      />
      <Navigation />
      <HeroSection />
      <IndustriesStrip />
      <ProjectsSection />
      <ProductShowcase onContactClick={onContactClick} onGalleryClick={onGalleryClick} />
      <QuickContacts />
      <TrustSection />
      <FaqSection />
      <Footer />
    </>
  );
};

// Язык страницы определяется URL-префиксом: "/" — китайский, "/en/…" — английский.
const LangGate = ({ lang: target, children }) => {
  const { lang, setLang } = useLanguage();

  useLayoutEffect(() => {
    if (lang !== target) setLang(target);
  }, [lang, target, setLang]);

  return children;
};

// Публичные маршруты; смонтированы дважды — под "/" (zh) и "/en" (en).
const PublicRoutes = ({ onContactClick, onGalleryClick }) => (
  <Routes>
    <Route
      index
      element={<HomePage onContactClick={onContactClick} onGalleryClick={onGalleryClick} />}
    />
    <Route path="projects/:categoryId" element={<ProjectCategoryPage />} />
    <Route path="projects/:categoryId/:projectId" element={<SingleProjectPage />} />
    <Route path="service-areas" element={<ServiceAreasPage />} />
    <Route path="service-areas/:regionId" element={<ServiceAreaPage />} />
    <Route path="solutions" element={<SolutionsPage />} />
    <Route path="solutions/:solutionId" element={<SolutionPage />} />
    <Route path="industry-information" element={<IndustryInformationPage />} />
    <Route path="industry-information/:articleId" element={<IndustryArticlePage />} />
    <Route path="privacy-policy" element={<PrivacyPolicy />} />
    <Route path="terms-of-service" element={<TermsOfService />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default function App() {
  // Стейты для модалок (глобальные)
  const [lightboxImg, setLightboxImg] = useState(null);
  const [wechatModal, setWechatModal] = useState(false);
  const [infoProduct, setInfoProduct] = useState(null);
  const [productContactModal, setProductContactModal] = useState(null);
  const [galleryProduct, setGalleryProduct] = useState(null);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);

  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => preloadQrCodes(), []);

  const openProductGallery = (product, index = 0) => {
    setGalleryInitialIndex(index);
    setGalleryProduct(product);
  };

  const publicRoutes = (
    <PublicRoutes
      onContactClick={setProductContactModal}
      onGalleryClick={openProductGallery}
    />
  );

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-[#00A29A]/30 selection:text-[#00A29A] overflow-x-hidden ${isAdmin ? '' : 'max-md:pb-[calc(3.5rem+env(safe-area-inset-bottom))]'}`}>

      {/* Маршруты */}
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/articles"
          element={
            <RequireAdmin>
              <AdminArticlesPage />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/articles/:id"
          element={
            <RequireAdmin>
              <AdminArticleEditPage />
            </RequireAdmin>
          }
        />
        <Route
          path="/admin/inquiries"
          element={
            <RequireAdmin>
              <AdminInquiriesPage />
            </RequireAdmin>
          }
        />
        <Route path="/en/*" element={<LangGate lang="en">{publicRoutes}</LangGate>} />
        <Route path="/*" element={<LangGate lang="zh">{publicRoutes}</LangGate>} />
      </Routes>

      <BackToTop />
      <MobileContactBar onWeChatClick={() => setWechatModal(true)} />

      {/* Глобальные модалки */}
      {lightboxImg && <LightboxModal image={lightboxImg} onClose={() => setLightboxImg(null)} />}
      {infoProduct && <InfoModal product={infoProduct} onClose={() => setInfoProduct(null)} />}
      {wechatModal && <WeChatModal onClose={() => setWechatModal(false)} />}
      {productContactModal && <ProductContactModal product={productContactModal} onClose={() => setProductContactModal(null)} />}
      {galleryProduct && (
        <GalleryCarouselModal
          product={galleryProduct}
          initialIndex={galleryInitialIndex}
          onClose={() => setGalleryProduct(null)}
        />
      )}
    </div>
  );
}
