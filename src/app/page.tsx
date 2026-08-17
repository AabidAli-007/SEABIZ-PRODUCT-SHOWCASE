import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { CategorySection } from "@/components/CategorySection";
import BrandShowcase from "@/components/brands/BrandShowcase";
import { Footer } from "@/components/Footer";
import { MagneticButton } from "@/components/MagneticButton";
import { company } from "@/data/company";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--color-primary-dark)]">
      <Navbar />
      <Hero />
      
      {/* About Section */}
      <section id="about" className="py-32 bg-[var(--color-primary)] border-t border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 border-[1px] border-[var(--color-purple)]/10 rounded-full blur-sm" />
        <div className="container mx-auto px-6 max-w-7xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
            <div>
              <p className="text-[var(--color-magenta)] text-sm font-bold tracking-[0.2em] uppercase mb-8">
                ABOUT SEABIZ
              </p>
              <h2 className="font-heading text-6xl md:text-8xl leading-[0.85] text-[var(--color-text-primary)]">
                SHAKING<br />
                <span className="text-[var(--color-text-secondary)]">HANDS.</span><br />
                CONNECTING<br />
                <span className="text-[var(--color-purple)]">WORLDS.</span>
              </h2>
            </div>
            
            <div className="flex flex-col gap-16 pt-8">
              <p className="text-xl text-[var(--color-text-secondary)] leading-relaxed font-medium">
                {company.description === "[COMPANY DESCRIPTION]" 
                  ? "SEABIZ is a premier FMCG marketing and distribution company, dedicated to bridging the gap between quality products and dynamic markets. With an unwavering commitment to excellence, we curate and deliver a diverse portfolio of consumer goods."
                  : company.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                <div className="border-t border-white/10 pt-6">
                  <div className="font-heading text-4xl text-[var(--color-magenta)] mb-2">01</div>
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">COMPANY</h4>
                  <p className="font-heading text-2xl text-[var(--color-text-primary)]">{company.established}</p>
                </div>
                <div className="border-t border-white/10 pt-6">
                  <div className="font-heading text-4xl text-[var(--color-magenta)] mb-2">02</div>
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">MARKET</h4>
                  <p className="font-heading text-2xl text-[var(--color-text-primary)]">{company.market}</p>
                </div>
                <div className="border-t border-white/10 pt-6">
                  <div className="font-heading text-4xl text-[var(--color-magenta)] mb-2">03</div>
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">PRODUCTS</h4>
                  <p className="font-medium text-[var(--color-text-secondary)] uppercase text-sm leading-relaxed">{company.productCategories}</p>
                </div>
                <div className="border-t border-white/10 pt-6">
                  <div className="font-heading text-4xl text-[var(--color-magenta)] mb-2">04</div>
                  <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">REACH</h4>
                  <p className="font-heading text-2xl text-[var(--color-text-primary)]">{company.headquarters}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <BrandShowcase />

      <CategorySection />
      
      {/* Contact Section */}
      <section id="contact" className="py-32 bg-[var(--color-primary-dark)] text-[var(--color-text-primary)] relative border-t border-white/5 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[var(--color-orange)]/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="container mx-auto px-6 text-center max-w-4xl relative z-10">
          <p className="text-[var(--color-magenta)] text-sm font-bold tracking-[0.2em] uppercase mb-6">
            CONNECT WITH US
          </p>
          <h2 className="font-heading text-7xl md:text-9xl mb-12">
            TALK <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-magenta)]">PRODUCTS.</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 text-left">
             <div className="border border-white/10 bg-[var(--color-surface)] p-8">
               <h4 className="font-heading text-2xl text-[var(--color-text-secondary)] mb-4">EMAIL</h4>
               <p className="font-medium text-lg">{company.contact.email}</p>
             </div>
             <div className="border border-white/10 bg-[var(--color-surface)] p-8">
               <h4 className="font-heading text-2xl text-[var(--color-text-secondary)] mb-4">PHONE</h4>
               <p className="font-medium text-lg">{company.contact.phone1}</p>
             </div>
             <div className="border border-white/10 bg-[var(--color-surface)] p-8">
               <h4 className="font-heading text-2xl text-[var(--color-text-secondary)] mb-4">LOCATION</h4>
               <p className="font-medium text-lg">{company.contact.address}</p>
             </div>
          </div>
          <MagneticButton>
            <a
              href={`mailto:${company.contact.email}`}
              className="group relative inline-flex items-center justify-center px-12 py-6 font-heading tracking-widest text-2xl text-[var(--color-primary-dark)] bg-white overflow-hidden"
            >
              <span className="relative z-10 group-hover:text-white transition-colors duration-300">CONTACT SEABIZ</span>
              <div className="absolute inset-0 h-full w-0 bg-[var(--color-magenta)] transition-all duration-300 ease-out group-hover:w-full z-0"></div>
            </a>
          </MagneticButton>
        </div>
      </section>

      <Footer />
    </main>
  );
}
