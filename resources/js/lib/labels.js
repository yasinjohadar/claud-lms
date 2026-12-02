// Client-side mirrors of backend accessor label maps (CourseEnrollment::getStatusLabelAttribute,
// ::getSourceLabelAttribute, Order::getStatusLabelAttribute, Student::getStatusLabelAttribute) —
// these aren't in each model's $appends, so they don't serialize into Inertia props automatically.

export const ENROLLMENT_STATUS_LABEL = {
    pending: 'قيد الانتظار', active: 'نشط', completed: 'مكتمل',
    expired: 'منتهي', cancelled: 'ملغى', refunded: 'مسترد',
};

export const ENROLLMENT_STATUS_BADGE = {
    active: 'badge-soft-success', pending: 'badge-soft-warning', completed: 'badge-soft-primary',
    cancelled: 'badge-soft-danger', refunded: 'badge-soft-danger',
};

export const ENROLLMENT_SOURCE_LABEL = { purchase: 'شراء', admin_grant: 'منح إداري', free: 'مجاني', promo: 'عرض ترويجي' };

export const ORDER_STATUS_LABEL = { pending: 'قيد الانتظار', paid: 'مدفوع', failed: 'فشل', cancelled: 'ملغى', refunded: 'مسترد' };

export const STUDENT_STATUS_LABEL = { active: 'نشط', suspended: 'موقوف', inactive: 'غير نشط', graduated: 'متخرج' };
export const STUDENT_STATUS_BADGE = { active: 'badge-soft-success', suspended: 'badge-soft-warning', graduated: 'badge-soft-info' };

export const USER_STATUS_LABEL = { active: 'نشط', inactive: 'غير نشط', banned: 'محظور' };

export const BACKUP_STATUS_LABEL = {
    pending: 'معلق', running: 'قيد التنفيذ', completed: 'مكتمل',
    failed: 'فشل', restoring: 'قيد الاستعادة', restore_failed: 'فشل الاستعادة',
};
export const BACKUP_STATUS_BADGE = {
    pending: 'badge-soft-secondary', running: 'badge-soft-warning', completed: 'badge-soft-success',
    failed: 'badge-soft-danger', restoring: 'badge-soft-warning', restore_failed: 'badge-soft-danger',
};
export const BACKUP_TYPE_LABEL = { full: 'كامل', database: 'قاعدة البيانات', files: 'الملفات', config: 'الإعدادات' };
export const BACKUP_FREQUENCY_LABEL = { daily: 'يومي', weekly: 'أسبوعي', monthly: 'شهري', custom: 'مخصص' };
export const BACKUP_LOG_LEVEL_LABEL = { info: 'معلومات', warning: 'تحذير', error: 'خطأ' };
export const STORAGE_DRIVER_LABEL = {
    local: 'Local Storage', s3: 'Amazon S3', google_drive: 'Google Drive', dropbox: 'Dropbox',
    ftp: 'FTP', sftp: 'SFTP', azure: 'Azure Blob Storage', digitalocean: 'DigitalOcean Spaces',
    wasabi: 'Wasabi', backblaze: 'Backblaze B2', cloudflare_r2: 'Cloudflare R2', bunny: 'Bunny Storage',
};

// Mirrors the Arabic/English substring heuristic used server-side (backups/show.blade.php)
// to split a backup's logs into "backup" vs "restore" entries — there's no structured
// log_type column, so both sides of the app classify by scanning the message text.
export function isRestoreLogMessage(message) {
    const text = (message || '').toLowerCase();
    return text.includes('استعادة') || text.includes('restore') || text.includes('استرجاع');
}

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
    if (!value) return '—';
    return new Intl.DateTimeFormat('ar', options).format(new Date(value));
}

const RTF = typeof Intl.RelativeTimeFormat !== 'undefined' ? new Intl.RelativeTimeFormat('ar', { numeric: 'auto' }) : null;
const TIME_UNITS = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1],
];

// unixSeconds: a Unix timestamp (seconds) — matches the `sessions.last_activity` column.
export function timeAgo(unixSeconds) {
    if (!unixSeconds || !RTF) return '—';
    const diffSeconds = unixSeconds - Math.floor(Date.now() / 1000);
    const absSeconds = Math.abs(diffSeconds);
    for (const [unit, seconds] of TIME_UNITS) {
        if (absSeconds >= seconds || unit === 'second') {
            return RTF.format(Math.round(diffSeconds / seconds), unit);
        }
    }
    return '—';
}
