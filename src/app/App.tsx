import { RouterProvider } from 'react-router';
import { router } from './routes';
import { ElectionProvider } from './context/ElectionContext';
import { HeaderProvider } from './context/HeaderContext';
import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <HeaderProvider>
        <ElectionProvider>
          <RouterProvider router={router} />
        </ElectionProvider>
      </HeaderProvider>
    </ThemeProvider>
  );
}