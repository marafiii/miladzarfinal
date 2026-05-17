import { Navigate, Route } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { AdminLayout } from '../components/layout/AdminLayout';
import { AdminLoginPage } from '../pages/AdminLoginPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { AdminProductsPage } from '../pages/AdminProductsPage';
import { AdminAttributesPage } from '../pages/AdminAttributesPage';
import { AdminCategoriesPage } from '../pages/AdminCategoriesPage';
import { AdminCollectionsPage } from '../pages/AdminCollectionsPage';
import { AdminBrandsPage } from '../pages/AdminBrandsPage';
import { AdminOrdersPage } from '../pages/AdminOrdersPage';
import { AdminDiscountsPage } from '../pages/AdminDiscountsPage';
import { AdminReviewsPage } from '../pages/AdminReviewsPage';
import { AdminGoldPage } from '../pages/AdminGoldPage';
import { AdminSeoPage } from '../pages/AdminSeoPage';
import { AdminRolesPage } from '../pages/AdminRolesPage';

function AdminProtected({ children }: { children: React.ReactNode }) {
  const { admin } = useAdminAuth();
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

/** Admin route elements — use as children of the root `<Routes>` in App. */
export function AdminRoutes() {
  return (
    <>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <AdminProtected>
            <AdminLayout />
          </AdminProtected>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="attributes" element={<AdminAttributesPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="collections" element={<AdminCollectionsPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="discounts" element={<AdminDiscountsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="gold" element={<AdminGoldPage />} />
        <Route path="seo" element={<AdminSeoPage />} />
        <Route path="roles" element={<AdminRolesPage />} />
      </Route>
    </>
  );
}
