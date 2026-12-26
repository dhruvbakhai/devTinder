import { QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { Background } from './components/Background'
import './index.css'
import { queryClient } from './lib/queryClient'
import { router } from './router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* TanStack Query keeps server data (feed, requests...) cached and fresh. */}
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" turns animations down for people who ask their system to. */}
      <MotionConfig reducedMotion="user">
        <Background />
        <RouterProvider router={router} />
      </MotionConfig>
    </QueryClientProvider>
  </StrictMode>,
)
