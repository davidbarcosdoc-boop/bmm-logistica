import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { StoreProvider } from '@/lib/store';
import { DashboardPage } from '@/routes/dashboard';
import { EstoquePage } from '@/routes/estoque';
import { MotoristasPage } from '@/routes/motoristas';
import { PedidosPage } from '@/routes/pedidos';
import { PedidosNovoPage } from '@/routes/pedidos.novo';
import { TransportadorasPage } from '@/routes/transportadoras';
import { TransportesPage } from '@/routes/transportes';

export const App: React.FC = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pedidos" element={<PedidosPage />} />
            <Route path="/pedidos/novo" element={<PedidosNovoPage />} />
            <Route path="/pedidos/:id/editar" element={<PedidosNovoPage />} />
            <Route path="/coletas" element={<EstoquePage />} />
            <Route path="/estoque" element={<EstoquePage />} />
            <Route path="/transportes" element={<TransportesPage />} />
            <Route path="/transportadoras" element={<TransportadorasPage />} />
            <Route path="/motoristas" element={<MotoristasPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;
