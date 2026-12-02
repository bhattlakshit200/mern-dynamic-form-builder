import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell.jsx';
import { ToastProvider } from './components/layout/ToastProvider.jsx';
import { BuilderProvider } from './context/BuilderContext.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { FormBuilderPage } from './pages/FormBuilderPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { PublicFormPage } from './pages/PublicFormPage.jsx';
import { ResponsesPage } from './pages/ResponsesPage.jsx';

function App() {
  return (
    <ToastProvider>
      <BuilderProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/f/:shareId" element={<PublicFormPage />} />
            <Route
              path="*"
              element={
                <AppShell>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/forms/new" element={<FormBuilderPage />} />
                    <Route path="/forms/:id/edit" element={<FormBuilderPage />} />
                    <Route path="/forms/:id/responses" element={<ResponsesPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </AppShell>
              }
            />
          </Routes>
        </BrowserRouter>
      </BuilderProvider>
    </ToastProvider>
  );
}

export default App;
