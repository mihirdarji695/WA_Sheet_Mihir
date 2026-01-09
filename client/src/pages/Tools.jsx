import React, { useState } from 'react';
import Header from '../components/Header';
import { Link } from 'lucide-react';

const Tools = () => {
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    const [generatedLink, setGeneratedLink] = useState('');

    const generateLink = (e) => {
        e.preventDefault();
        if (!phone) return;

        // Clean phone number
        const cleanPhone = phone.replace(/\D/g, '');
        const encodedMessage = encodeURIComponent(message);
        const link = `https://wa.me/${cleanPhone}${message ? `?text=${encodedMessage}` : ''}`;

        setGeneratedLink(link);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(generatedLink);
        alert('Link copied!');
    };

    return (
        <div style={{ backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
            <Header />
            <div className="container section" style={{ paddingTop: '2rem' }}>
                <h1 className="text-2xl font-bold mb-8">WhatsApp Tools</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Link Generator Card */}
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-2 bg-blue-100 rounded-lg text-primary">
                                <Link size={24} />
                            </div>
                            <h2 className="text-xl font-bold">WhatsApp Link Generator</h2>
                        </div>
                        <p className="text-gray mb-6">Create a click-to-chat link for your WhatsApp number with a pre-filled message.</p>

                        <form onSubmit={generateLink} className="flex flex-col gap-4">
                            <div>
                                <label className="block mb-2 font-medium">Phone Number (with country code)</label>
                                <input
                                    type="text"
                                    placeholder="e.g. 919876543210"
                                    className="w-full p-2 border rounded"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Message (Optional)</label>
                                <textarea
                                    placeholder="Hi, I'm interested in..."
                                    className="w-full p-2 border rounded"
                                    value={message}
                                    onChange={e => setMessage(e.target.value)}
                                />
                            </div>

                            <button type="submit" className="btn btn-primary w-full">Generate Link</button>
                        </form>

                        {generatedLink && (
                            <div className="mt-6 p-4 bg-gray-50 rounded border border-gray-200">
                                <p className="text-sm text-gray mb-2">Your Link:</p>
                                <div className="flex gap-2">
                                    <input type="text" readOnly value={generatedLink} className="w-full p-2 border rounded bg-white text-gray-600" />
                                    <button onClick={copyToClipboard} className="btn btn-outline" style={{ whiteSpace: 'nowrap' }}>Copy</button>
                                </div>
                                <div className="mt-2 text-center">
                                    <a href={generatedLink} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline">Test Link</a>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Coming Soon Tool */}
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #E5E7EB', opacity: 0.7, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                        <div className="p-4 bg-gray-100 rounded-full mb-4">
                            <span className="text-2xl">🚧</span>
                        </div>
                        <h2 className="text-xl font-bold mb-2">Number Validator</h2>
                        <p className="text-gray">Check if a phone number exists on WhatsApp.</p>
                        <div className="mt-4 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold uppercase">Coming Soon</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Tools;
