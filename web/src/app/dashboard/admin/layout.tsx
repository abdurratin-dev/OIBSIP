export const metadata = {
  title: 'Admin Dashboard',
  description: 'PizzaDash Admin Panel',
};

export default function AdminRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
