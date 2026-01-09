import React, { useState } from 'react';
import { X } from 'lucide-react';

const CreateCampaignModal = ({ isOpen, onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [sheetUrl, setSheetUrl] = useState('');
    const [messageTemplate, setMessageTemplate] = useState('Hello {{Name}}, check this out!');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        await onCreate({ name, sheetUrl, messageTemplate });
        setIsSubmitting(false);
        onClose();
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', width: '90%', maxWidth: '500px', position: 'relative' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <X size={24} />
                </button>

                <h2 className="text-2xl font-bold mb-4">Create New Campaign</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <label className="block mb-2 font-bold">Campaign Name</label>
                        <input
                            type="text"
                            required
                            className="w-full p-2 border rounded"
                            placeholder="e.g. January Promo"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block mb-2 font-bold">Google Sheet URL</label>
                        <input
                            type="url"
                            required
                            className="w-full p-2 border rounded"
                            placeholder="https://docs.google.com/spreadsheets/d/..."
                            value={sheetUrl}
                            onChange={e => setSheetUrl(e.target.value)}
                        />
                        <p className="text-xs text-gray mt-1">Make sure the sheet is public or shared with the bot.</p>
                    </div>

                    <div>
                        <label className="block mb-2 font-bold">Message Template</label>
                        <textarea
                            required
                            className="w-full p-2 border rounded"
                            rows="4"
                            value={messageTemplate}
                            onChange={e => setMessageTemplate(e.target.value)}
                        />
                        <p className="text-xs text-gray mt-1">Use columns as variables, e.g. hello {'{{Name}}'}</p>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-primary w-full mt-4"
                    >
                        {isSubmitting ? 'Creating...' : 'Launch Campaign'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateCampaignModal;
