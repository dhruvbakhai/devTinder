import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout, GuestLayout } from './components/AppLayout'
import { ConnectionsPage } from './pages/ConnectionsPage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage, RouteErrorPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RequestsPage } from './pages/RequestsPage'
import { SignupPage } from './pages/SignupPage'

// Every page in the app and its address.
export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      // Only for logged-out visitors.
      {
        element: <GuestLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/signup', element: <SignupPage /> },
        ],
      },
      // Only for logged-in users.
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <Navigate to="/feed" replace /> },
          { path: '/feed', element: <FeedPage /> },
          { path: '/requests', element: <RequestsPage /> },
          { path: '/connections', element: <ConnectionsPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
