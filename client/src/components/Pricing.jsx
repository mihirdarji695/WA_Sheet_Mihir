import React from 'react';
import { Check } from 'lucide-react';

const Pricing = () => {
    const plans = [
        {
            name: "Free",
            price: "₹0",
            period: "/month",
            features: ["100 Messages per month", "Google Sheets Integration", "Basic Support"],
            button: "Get Started",
            highlight: false
        },
        {
            name: "Basic",
            price: "₹399",
            period: "/month",
            features: ["1,000 Messages per month", "Excel Upload", "Text Personalization", "Priority Support"],
            button: "Buy Now",
            highlight: true
        },
        {
            name: "Pro",
            price: "₹799",
            period: "/month",
            features: ["Unlimited Messages", "All Features", "Attachment Support", "24/7 Support"],
            button: "Buy Now",
            highlight: false
        }
    ];

    return (
        <section id="pricing" className="section">
            <div className="container">
                <div className="text-center mb-4">
                    <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
                    <p className="text-xl text-gray">Choose the plan that fits your needs.</p>
                </div>

                <div className="grid grid-cols-1 grid-cols-3" style={{ marginTop: '4rem' }}>
                    {plans.map((plan, index) => (
                        <div key={index} style={{
                            border: plan.highlight ? '2px solid #2563EB' : '1px solid #E5E7EB',
                            borderRadius: '1rem',
                            padding: '2rem',
                            backgroundColor: 'white',
                            position: 'relative',
                            boxShadow: plan.highlight ? '0 20px 25px -5px rgba(0, 0, 0, 0.1)' : 'none',
                            transform: plan.highlight ? 'scale(1.05)' : 'none',
                            zIndex: plan.highlight ? 10 : 1
                        }}>
                            {plan.highlight && (
                                <div style={{ position: 'absolute', top: '-12px', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#2563EB', color: 'white', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: 'bold' }}>
                                    Most Popular
                                </div>
                            )}
                            <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                            <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '1.5rem' }}>
                                <span className="text-4xl font-bold">{plan.price}</span>
                                <span className="text-gray">{plan.period}</span>
                            </div>

                            <ul style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {plan.features.map((feat, i) => (
                                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Check size={20} className="text-primary" />
                                        <span>{feat}</span>
                                    </li>
                                ))}
                            </ul>

                            <button className={`btn w-full ${plan.highlight ? 'btn-primary' : 'btn-outline'}`}>
                                {plan.button}
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
