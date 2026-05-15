import type { Metadata } from 'next';
import { AuthProvider, TaskProvider } from '@/context'; //context! wrap app to provide auth and tasks/categories/prorities crud states
import { ToastProvider } from '@/components/Toast';
import { ConfirmProvider } from '@/components/ConfirmDialog';
import Header from '@/components/Header';
import './globals.css';

//server component - metadata + doesnt use ant client features (usestate, useeffect etc)
//+childern can also be server componets + clients

//server function - something only server component can do
//defines the shape of the metadata object: browser tab title, SEO
//a special constant next.js reads to auto inject head tags into the page.
export const metadata: Metadata = {
  title: 'Todo App',
  description: 'Todo application with JWT authentication',
};

export default function RootLayout({
  //nextjs will match the matched page here
  children, //destructing props object to extract children, which is the content of the page being rendered
}: {
  children: React.ReactNode; //type annotation for children, which is a ReactNode (any valid React element or string)
}) {
  //each provider wraps the app to provide context values to all components in the tree, 
  //allowing them to access auth state, task state, and show toasts or confirm dialogs without prop drilling
  //taskprovider is inside authprovider, bcs task operations need to access auth token
  //{children} injects current page, only dynamic part, rest always wraps everything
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
