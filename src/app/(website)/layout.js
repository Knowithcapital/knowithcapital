import { fraunces, manrope, ibmMono } from "@/fonts";
import "./website.css";
import FloatingButtons from "@/components/FloatingButtons";

export default function WebsiteLayout({ children }) {
  return (
    <div className={`${fraunces.variable} ${manrope.variable} ${ibmMono.variable} ${manrope.className}`}>
      {children}
      <FloatingButtons />
    </div>
  );
}
