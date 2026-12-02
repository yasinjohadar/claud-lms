import { usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Alerts() {
    const { flash, errors } = usePage().props;
    const [dismissed, setDismissed] = useState({});

    useEffect(() => setDismissed({}), [flash?.success, flash?.error]);

    const errorList = Object.values(errors || {});

    return (
        <>
            {flash?.success && !dismissed.success && (
                <div className="alert alert-success alert-dismissible fade show border-0 shadow-sm" role="alert">
                    <i className="ri-checkbox-circle-line me-2"></i>{flash.success}
                    <button type="button" className="btn-close" onClick={() => setDismissed((d) => ({ ...d, success: true }))}></button>
                </div>
            )}
            {flash?.error && !dismissed.error && (
                <div className="alert alert-danger alert-dismissible fade show border-0 shadow-sm" role="alert">
                    <i className="ri-error-warning-line me-2"></i>{flash.error}
                    <button type="button" className="btn-close" onClick={() => setDismissed((d) => ({ ...d, error: true }))}></button>
                </div>
            )}
            {errorList.length > 0 && !dismissed.validation && (
                <div className="alert alert-danger alert-dismissible fade show border-0 shadow-sm" role="alert">
                    <ul className="mb-0">
                        {errorList.map((message, i) => <li key={i}>{message}</li>)}
                    </ul>
                    <button type="button" className="btn-close" onClick={() => setDismissed((d) => ({ ...d, validation: true }))}></button>
                </div>
            )}
        </>
    );
}
