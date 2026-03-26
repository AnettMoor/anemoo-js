import type { Metadata } from 'next';
import { AuthProvider, TaskProvider } from '@/context';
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
            {children}
          </TaskProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
