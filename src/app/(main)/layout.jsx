import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";


export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar></Navbar>
      <div className="flex-1">{children}</div>
      <Footer></Footer>
    </div>
  );
}