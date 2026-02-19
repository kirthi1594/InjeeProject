import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout, { AdminGuard } from './components/Layout';

import Auth       from './pages/Auth';
import Dashboard  from './pages/Dashboard';
import Books      from './pages/Books';
import BookDetail from './pages/BookDetail';
import BookForm   from './pages/BookForm';
import Borrows    from './pages/Borrows';
import MyBorrows  from './pages/MyBorrows';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/auth" element={<Auth />} />

            {/* Protected (logged-in users) */}
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="/books" element={<Books />} />
              <Route path="/books/:id" element={<BookDetail />} />
              <Route path="/my-borrows" element={<MyBorrows />} />

              {/* Admin only */}
              <Route element={<AdminGuard />}>
                <Route path="/books/new" element={<BookForm />} />
                <Route path="/books/:id/edit" element={<BookForm />} />
                <Route path="/borrows" element={<Borrows />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
