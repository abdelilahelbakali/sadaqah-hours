// apps/web/app/(public)/layout.tsx
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Navbar is already rendered at the root layout. Keep this layout minimal.
  return <>{children}</>;
}
