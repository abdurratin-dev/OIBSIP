import { Navbar } from "@/components/navbar";

export default function Layout({children} : LayoutProps<"/">) {
  
  return <>
  <Navbar />
  <main>
    {children}
  </main>
  </>
}