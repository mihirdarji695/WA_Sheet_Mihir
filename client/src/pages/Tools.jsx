import React, { useState } from 'react';
import Header from '../components/Header';
import { Link } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Tools = () => {
    const { user } = useAuth();
    const token = user?.token;
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    const [generatedLink, setGeneratedLink] = useState('');
    const [bulkText, setBulkText] = useState('');
    const [recipients, setRecipients] = useState('');
    const [queuedCount, setQueuedCount] = useState(null);
    const [queueLoading, setQueueLoading] = useState(false);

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

    const queueBulkMessages = async () => {
        if (!token) {
            alert('Please login to queue messages');
            return;
        }
        const list = recipients.split(/\r?\n/).map(r => r.trim()).filter(Boolean);
        if (!bulkText || list.length === 0) {
            alert('Enter message and recipients');
            return;
        }
        setQueueLoading(true);
        try {
            const messages = list.map(r => ({ recipient: r, text: bulkText }));
            const res = await fetch('/api/messages/queue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ messages })
            });
            const data = await res.json();
            setQueuedCount(data.count || 0);
        } catch (e) {
            alert('Queue failed');
        } finally {
            setQueueLoading(false);
        }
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

                    {/* Bulk Messaging Queue */}
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #E5E7EB' }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-2 bg-green-100 rounded-lg text-primary">
                                📤
                            </div>
                            <h2 className="text-xl font-bold">Bulk Messaging Queue</h2>
                        </div>
                        <p className="text-gray mb-6">Queue messages for your Chrome extension to send via WhatsApp Web.</p>

                        <div className="flex flex-col gap-4">
                            <div>
                                <label className="block mb-2 font-medium">Message Text</label>
                                <textarea
                                    placeholder="Hi, this is a bulk message..."
                                    className="w-full p-2 border rounded"
                                    value={bulkText}
                                    onChange={e => setBulkText(e.target.value)}
                                    rows={4}
                                />
                            </div>

                            <div>
                                <label className="block mb-2 font-medium">Recipients (one per line)</label>
                                <textarea
                                    placeholder="919876543210\n919876543211\n..."
                                    className="w-full p-2 border rounded"
                                    value={recipients}
                                    onChange={e => setRecipients(e.target.value)}
                                    rows={8}
                                />
                            </div>

                            <button onClick={queueBulkMessages} className="btn btn-primary w-full" disabled={queueLoading}>
                                {queueLoading ? 'Queuing...' : 'Queue Messages'}
                            </button>

                            {queuedCount !== null && (
                                <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                                    <p className="text-sm text-gray">Queued {queuedCount} messages. Open WhatsApp Web and your extension will send them.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Tools;
