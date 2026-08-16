import Link from "next/link";
import Image from "next/image";
import { company } from "@/data/company";

export function Footer() {
  return (
    <footer className="bg-[var(--color-primary-dark)] text-[var(--color-text-primary)] pt-24 pb-12 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-purple)]/5 blur-[100px] pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative w-12 h-12">
                <Image src="/brand/seabiz-logo-transparent.png" alt="SEABIZ Logo" fill className="object-contain" />
              </div>
              <h2 className="font-heading text-5xl text-[var(--color-text-primary)] tracking-wide">
                {company.name}
              </h2>
            </div>
            <p className="text-[var(--color-text-secondary)] font-medium max-w-sm mb-6 leading-relaxed">
              {company.tagline} Connecting products with markets through a premium digital catalogue.
            </p>
          </div>
          
          <div>
            <h3 className="font-heading tracking-widest text-xl text-[var(--color-magenta)] mb-6">NAVIGATION</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/#about" className="text-[var(--color-text-secondary)] hover:text-white transition-colors font-medium">
                  ABOUT
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-[var(--color-text-secondary)] hover:text-white transition-colors font-medium">
                  PRODUCTS
                </Link>
              </li>
              <li>
                <Link href="/#categories" className="text-[var(--color-text-secondary)] hover:text-white transition-colors font-medium">
                  CATEGORIES
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-heading tracking-widest text-xl text-[var(--color-magenta)] mb-6">CONTACT</h3>
            <ul className="space-y-4 text-[var(--color-text-secondary)] font-medium">
              <li>{company.contact.email}</li>
              <li>{company.contact.phone1}</li>
              <li className="max-w-[200px]">{company.contact.address}</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-[var(--color-text-secondary)]">
          <p>&copy; {new Date().getFullYear()} {company.name}. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6 mt-4 md:mt-0 font-medium">
            <Link href="#" className="hover:text-white transition-colors">PRIVACY POLICY</Link>
            <Link href="#" className="hover:text-white transition-colors">TERMS OF SERVICE</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
