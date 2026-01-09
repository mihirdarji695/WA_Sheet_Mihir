import React from 'react';
import { FileSpreadsheet, FileText, UserCheck, ShieldCheck } from 'lucide-react';

const features = [
    {
        title: "Google Sheets Integration",
        description: "Send personalized messages directly from your Google Sheet. No need to upload CSVs manually every time.",
        icon: <FileSpreadsheet size={32} className="text-primary" />,
        reverse: false
    },
    {
        title: "Excel File Support",
        description: "Upload your Excel files directly and start sending messages to your customers without saving their numbers.",
        icon: <FileText size={32} className="text-primary" />,
        reverse: true
    },
    {
        title: "Deep Personalization",
        description: "Use variables like {{Name}}, {{Order_ID}} to make every message feel unique and personal.",
        icon: <UserCheck size={32} className="text-primary" />,
        reverse: false
    },
    {
        title: "Anti-Ban Technology",
        description: "Built-in random time gaps and batching to keep your WhatsApp number safe from bans.",
        icon: <ShieldCheck size={32} className="text-primary" />,
        reverse: true
    }
];

const Features = () => {
    return (
        <section id="features" className="section" style={{ backgroundColor: '#F9FAFB' }}>
            <div className="container">
                <div className="text-center mb-4">
                    <h2 className="text-4xl font-bold mb-4">Why use SheetWA?</h2>
                    <p className="text-xl text-gray">Everything you need to scale your WhatsApp marketing.</p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', marginTop: '4rem' }}>
                    {features.map((feature, index) => (
                        <div key={index} className={`flex flex-col md:flex-row items-center gap-8 ${feature.reverse ? 'md:flex-row-reverse' : ''}`}>
                            <div className="w-full" style={{ flex: 1 }}>
                                <div style={{ backgroundColor: 'white', height: '300px', borderRadius: '1rem', border: '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                                    {/* Placeholder for feature image */}
                                    <span className="text-gray text-lg">Feature Image</span>
                                </div>
                            </div>
                            <div className="w-full" style={{ flex: 1, textAlign: 'left' }}>
                                <div style={{ marginBottom: '1rem' }}>{feature.icon}</div>
                                <h3 className="text-2xl font-bold mb-2">{feature.title}</h3>
                                <p className="text-gray text-lg">{feature.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {/* Add style for flex-direction reverse handled by my simplified CSS or inline check */}
            <style>{`
          @media(min-width: 768px) {
            .md\\:flex-row-reverse { flex-direction: row-reverse; }
          }
      `}</style>
        </section>
    );
};

export default Features;
