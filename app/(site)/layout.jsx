import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";

export default function SiteLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-0 md:pt-20  md:pb-0">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
    </>
  );
}
