import React from 'react';
import { Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
    return (
        <footer style={{ backgroundColor: '#F9FAFB', borderTop: '1px solid #E5E7EB', padding: '4rem 0' }}>
            <div className="container">
                <div className="grid grid-cols-1 md:flex-row" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Main layout roughly: Logo col, Links cols */}
                    <div className="flex flex-col md:flex-row" style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: '2rem' }}>

                        <div style={{ flex: 1, minWidth: '250px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                                <div style={{ width: '32px', height: '32px', backgroundColor: '#2563EB', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>S</div>
                                <span style={{ fontWeight: 'bold', fontSize: '1.25rem' }}>SheetWA</span>
                            </div>
                            <p className="text-gray mb-4">
                                The easiest way to send bulk WhatsApp messages directly from Google Sheets.
                            </p>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <a href="#" className="text-gray hover:text-primary"><Twitter size={20} /></a>
                                <a href="#" className="text-gray hover:text-primary"><Facebook size={20} /></a>
                                <a href="#" className="text-gray hover:text-primary"><Instagram size={20} /></a>
                                <a href="#" className="text-gray hover:text-primary"><Linkedin size={20} /></a>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '4rem', flexWrap: 'wrap' }}>
                            <div>
                                <h4 className="font-bold mb-4">Company</h4>
                                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><a href="#" className="text-gray hover:text-primary">About Us</a></li>
                                    <li><a href="#" className="text-gray hover:text-primary">Careers</a></li>
                                    <li><a href="#" className="text-gray hover:text-primary">Contact</a></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="font-bold mb-4">Product</h4>
                                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><a href="#features" className="text-gray hover:text-primary">Features</a></li>
                                    <li><a href="#pricing" className="text-gray hover:text-primary">Pricing</a></li>
                                    <li><a href="#" className="text-gray hover:text-primary">FAQ</a></li>
                                </ul>
                            </div>

                            <div>
                                <h4 className="font-bold mb-4">Legal</h4>
                                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <li><a href="#" className="text-gray hover:text-primary">Privacy Policy</a></li>
                                    <li><a href="#" className="text-gray hover:text-primary">Terms of Service</a></li>
                                </ul>
                            </div>
                        </div>

                    </div>
                </div>

                <div style={{ marginTop: '4rem', paddingTop: '2rem', borderTop: '1px solid #E5E7EB', textAlign: 'center', color: '#6B7280' }}>
                    &copy; {new Date().getFullYear()} SheetWA Clone. All rights reserved.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
