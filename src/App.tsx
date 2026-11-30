import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryArchivePage } from './pages/CategoryArchivePage';
import { ArticleDetailsPage } from './pages/ArticleDetailsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { SupportUsPage } from './pages/SupportUsPage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { FounderPage } from './pages/FounderPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Full-width Admin CMS */}
        <Route path="/admin" element={<AdminDashboardPage />} />

        {/* Public Publication Pages wrapped in Editorial Layout */}
        <Route
          path="/*"
          element={
            <Layout showReadingProgress={true}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/articles" element={<ArticlesPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/category/:categoryId" element={<CategoryArchivePage />} />
                <Route path="/article/:slug" element={<ArticleDetailsPage />} />
                <Route path="/founder" element={<FounderPage />} />
                <Route path="/author/indrajit-yadav" element={<FounderPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/support-us" element={<SupportUsPage />} />
                <Route path="/search" element={<SearchResultsPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
