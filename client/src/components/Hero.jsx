import React from 'react';
import { ArrowRight, Star } from 'lucide-react';

const Hero = () => {
    return (
        <section className="section" style={{ paddingBottom: '0' }}>
            <div className="container text-center">
                <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    padding: '4px 12px',
                    borderRadius: '9999px',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '1.5rem'
                }}>
                    <Star size={16} fill="currentColor" /> Chrome Featured
                </div>

                <h1 className="text-4xl font-bold mb-4" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: '1.1' }}>
                    Send Bulk WhatsApp Messages
                </h1>
                <p className="text-xl text-gray mb-8" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
                    So easy. So efficient. So amazing. <br />
                    Connect your Google Sheets and send messages instantly.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                    <a href="/signup" className="btn btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Get Started for Free <ArrowRight size={20} />
                    </a>
                    <p className="text-gray" style={{ fontSize: '0.875rem' }}>No credit card required</p>
                </div>

                {/* Dashboard Preview Placeholder */}
                <div style={{ marginTop: '4rem', border: '1px solid #E5E7EB', borderRadius: '1rem 1rem 0 0', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
                    <div style={{ backgroundColor: '#F9FAFB', padding: '0.75rem', borderBottom: '1px solid #E5E7EB', display: 'flex', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#EF4444' }}></div>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#F59E0B' }}></div>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#10B981' }}></div>
                    </div>
                    <div style={{ backgroundColor: 'white', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF' }}>
                        [Dashboard Preview Image]
                        {/* Ideally we would load a real image asset here */}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
