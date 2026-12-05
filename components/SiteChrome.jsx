// Navbar + page + footer, shared by the public site layout and the admin preview.
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SiteChrome({ content, currentPath, children }) {
  return (
    <>
      <Navbar content={content} currentPath={currentPath} />
      <main className="pt-0 md:pt-20 md:pb-0">{children}</main>
      <Footer content={content} />
    </>
  );
}
