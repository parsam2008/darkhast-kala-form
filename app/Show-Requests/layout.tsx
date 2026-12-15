import Header from '@/app/Header';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-6xl px-6 py-10 md:px-12">
        {children}
      </main>
    </div>
  );
}