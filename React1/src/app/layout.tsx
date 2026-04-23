import type { Metadata } from 'next';
import { AuthProvider, TaskProvider } from '@/context';
import { ToastProvider } from '@/components/Toast';
import { ConfirmProvider } from '@/components/ConfirmDialog';
import Header from '@/components/Header';
import './globals.css';

export const metadata: Metadata = {
  title: 'Todo App',
  description: 'Todo application with JWT authentication',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <TaskProvider>
            <ToastProvider>
              <ConfirmProvider>
                <Header />
                <main className="app-main">
                  {children}
                </main>
              </ConfirmProvider>
            </ToastProvider>
          </TaskProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
