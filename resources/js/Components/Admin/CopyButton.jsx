import { useState } from 'react';
import { showToast } from '../../lib/toast';

export default function CopyButton({ text, label = 'تم النسخ' }) {
    const [copied, setCopied] = useState(false);
    return (
        <button
            type="button"
            className="copy-btn"
            title="نسخ"
            onClick={() => {
                navigator.clipboard.writeText(text).then(() => {
                    setCopied(true);
                    showToast(label, 'success');
                    setTimeout(() => setCopied(false), 1500);
                });
            }}
        >
            <i className={copied ? 'ri-check-line' : 'ri-file-copy-line'}></i>
        </button>
    );
}
