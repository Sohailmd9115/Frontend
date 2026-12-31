import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import Providers from './providers';
import FullPageLoader from '@/components/feedback/FullPageLoader';

export default function App() {
  return (
    <Providers>
      <Suspense fallback={<FullPageLoader />}>
        <RouterProvider router={router} />
      </Suspense>
    </Providers>
  );
}