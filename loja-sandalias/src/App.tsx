import { lazy, Suspense } from 'react'
import { createHashRouter, Navigate, RouterProvider } from 'react-router-dom'
import { StoreLayout } from './components/Layout'
import Cart from './pages/Cart'
import Catalog from './pages/Catalog'
import Checkout from './pages/Checkout'
import Customizer from './pages/Customizer'
import Home from './pages/Home'
import OrderConfirmation from './pages/OrderConfirmation'
import { Inspirations, News, ReadyMade } from './pages/Showcase'

// Painel carregado sob demanda (não pesa na loja)
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Orders = lazy(() => import('./pages/admin/Orders'))
const OrderDetail = lazy(() => import('./pages/admin/OrderDetail'))
const Production = lazy(() => import('./pages/admin/Production'))
const Products = lazy(() => import('./pages/admin/Products'))

const wrap = (el: React.ReactNode) => <Suspense fallback={<div className="min-h-screen bg-ivory" />}>{el}</Suspense>

// HashRouter: funciona em qualquer hospedagem estática sem configuração (ex.: /#/admin).
const router = createHashRouter([
  {
    element: <StoreLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/modelos', element: <Catalog /> },
      { path: '/personalizar', element: <Customizer /> },
      { path: '/personalizar/:modelId', element: <Customizer /> },
      { path: '/inspiracoes', element: <Inspirations /> },
      { path: '/pronta-entrega', element: <ReadyMade /> },
      { path: '/novidades', element: <News /> },
      { path: '/carrinho', element: <Cart /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/pedido/:id', element: <OrderConfirmation /> },
      { path: '*', element: <Home /> },
    ],
  },
  {
    path: '/admin',
    element: wrap(<AdminLayout />),
    children: [
      { index: true, element: wrap(<Dashboard />) },
      { path: 'pedidos', element: wrap(<Orders />) },
      { path: 'pedidos/:id', element: wrap(<OrderDetail />) },
      { path: 'producao', element: wrap(<Production />) },
      { path: 'produtos', element: wrap(<Products />) },
      { path: 'catalogo', element: <Navigate to="/admin/produtos" replace /> },
    ],
  },
], { future: { v7_relativeSplatPath: true, v7_fetcherPersist: true, v7_normalizeFormMethod: true, v7_partialHydration: true, v7_skipActionErrorRevalidation: true } })

export function App() {
  return <RouterProvider router={router} future={{ v7_startTransition: true }} />
}
