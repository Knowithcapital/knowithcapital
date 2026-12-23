"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { fraunces, manrope, ibmMono } from "@/fonts";
import "./(website)/website.css";

export default function NotFound() {
  return (
    <div className={`${fraunces.variable} ${manrope.variable} ${ibmMono.variable} ${manrope.className}`}>
      <Navbar />
      <main className="section-light" style={{ minHeight: '65vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '120px 20px' }}>
        <h1 style={{ fontSize: '6rem', marginBottom: '1rem', color: 'var(--gold)', lineHeight: 1 }}>404</h1>
        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--ink)' }}>Page Not Found</h2>
        <p style={{ maxWidth: '500px', margin: '0 auto 2.5rem', color: 'var(--slate)', fontSize: '1.1rem' }}>
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link href="/" className="btn btn-gold">
          Return to Homepage
        </Link>
      </main>
      <Footer />
    </div>
  );
}
