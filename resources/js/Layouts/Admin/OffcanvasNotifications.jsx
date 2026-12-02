import { useState } from 'react';

// بيانات وهمية للعرض فقط — لا ترتبط بقاعدة البيانات بعد.
const messages = [
    { id: 1, name: 'أحمد الخطيب', color: 'indigo', text: 'هل يمكن تمديد مدة الوصول لدورة Laravel المتقدمة؟', time: 'منذ 5 دقائق', unread: true, online: true },
    { id: 2, name: 'سارة المصري', color: 'pink', text: 'شكراً على الرد، تم حل مشكلة الدفع بنجاح 🌸', time: 'منذ 25 دقيقة', unread: true, online: true },
    { id: 3, name: 'محمد العلي', color: 'amber', text: 'أريد الاستفسار عن موعد بدء الدفعة القادمة.', time: 'منذ ساعة', unread: false, online: false },
    { id: 4, name: 'ليلى حسن', color: 'emerald', text: 'أرسلت لك ملف المشروع النهائي للمراجعة.', time: 'منذ 3 ساعات', unread: false, online: true },
    { id: 5, name: 'خالد يوسف', color: 'sky', text: 'هل الشهادة معتمدة بعد إتمام الدورة؟', time: 'أمس', unread: false, online: false },
    { id: 6, name: 'رنا السيد', color: 'violet', text: 'الفيديو رقم 12 لا يعمل عندي.', time: 'منذ يومين', unread: false, online: false },
];

const initialNotifications = [
    { id: 1, type: 'enroll', icon: 'ri-user-add-line', title: 'تسجيل جديد', text: 'سجّل عمر حداد في دورة React من الصفر', time: 'منذ 3 دقائق', unread: true },
    { id: 2, type: 'order', icon: 'ri-shopping-bag-3-line', title: 'طلب شراء مكتمل', text: 'طلب رقم #1042 بقيمة 49$', time: 'منذ 18 دقيقة', unread: true },
    { id: 3, type: 'consult', icon: 'ri-calendar-check-line', title: 'طلب استشارة', text: 'نور الهدى طلبت مراجعة مشروع / كود', time: 'منذ ساعة', unread: true },
    { id: 4, type: 'quiz', icon: 'ri-award-line', title: 'اجتياز اختبار', text: 'أنهى 12 طالباً اختبار الوحدة الثالثة', time: 'منذ ساعتين', unread: false },
    { id: 5, type: 'contact', icon: 'ri-mail-line', title: 'رسالة تواصل', text: 'رسالة جديدة بخصوص تعاون وشراكة', time: 'منذ 5 ساعات', unread: false },
    { id: 6, type: 'backup', icon: 'ri-database-2-line', title: 'نسخة احتياطية', text: 'تم إنشاء النسخة الاحتياطية اليومية بنجاح', time: 'أمس', unread: false },
];

const team = [
    { id: 1, name: 'ياسين جوخدار', role: 'مدير المنصة', color: 'indigo', status: 'online' },
    { id: 2, name: 'هبة الأحمد', role: 'مدرّبة Frontend', color: 'pink', status: 'online' },
    { id: 3, name: 'فادي منصور', role: 'مدرّب Backend', color: 'amber', status: 'away' },
    { id: 4, name: 'دانة كريم', role: 'دعم فني', color: 'emerald', status: 'online' },
    { id: 5, name: 'سامر نجار', role: 'محرر محتوى', color: 'sky', status: 'offline' },
];

const STATUS_LABEL = { online: 'متصل', away: 'بعيد', offline: 'غير متصل' };

function initials(name) {
    return name.split(' ').slice(0, 2).map((p) => p[0]).join('');
}

function Avatar({ name, color, status }) {
    return (
        <span className={`activity-avatar activity-avatar--${color}`}>
            {initials(name)}
            {status && <span className={`activity-avatar__dot activity-avatar__dot--${status}`}></span>}
        </span>
    );
}

export default function OffcanvasNotifications() {
    const [tab, setTab] = useState('notifications');
    const [notifications, setNotifications] = useState(initialNotifications);

    const unreadMessages = messages.filter((m) => m.unread).length;
    const unreadNotifications = notifications.filter((n) => n.unread).length;
    const onlineTeam = team.filter((t) => t.status === 'online').length;

    const tabs = [
        { key: 'messages', label: 'الرسائل', icon: 'ri-chat-3-line', count: unreadMessages },
        { key: 'notifications', label: 'الإشعارات', icon: 'ri-notification-3-line', count: unreadNotifications },
        { key: 'team', label: 'الفريق', icon: 'ri-team-line', count: onlineTeam },
    ];

    function markAllRead() {
        setNotifications((list) => list.map((n) => ({ ...n, unread: false })));
    }

    return (
        <div className="offcanvas offcanvas-end activity-panel" tabIndex="-1" id="header-sidebar" aria-labelledby="sidebarLabel">
            <div className="offcanvas-header activity-panel__header">
                <div>
                    <h5 className="offcanvas-title" id="sidebarLabel">
                        <i className="ri-pulse-line me-1"></i> مركز النشاط
                    </h5>
                    <div className="activity-panel__subtitle">آخر الرسائل والإشعارات وحالة فريق العمل</div>
                </div>
                <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="إغلاق"></button>
            </div>

            <div className="offcanvas-body activity-panel__body">
                <div className="activity-panel__tabs" role="tablist">
                    {tabs.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            role="tab"
                            aria-selected={tab === t.key}
                            className={`activity-tab ${tab === t.key ? 'is-active' : ''}`}
                            onClick={() => setTab(t.key)}
                        >
                            <i className={t.icon}></i>
                            <span>{t.label}</span>
                            {t.count > 0 && <span className="activity-tab__count">{t.count}</span>}
                        </button>
                    ))}
                </div>

                <div className="activity-panel__content">
                    {tab === 'messages' && (
                        <>
                            <div className="activity-section-head">
                                <span>أحدث الرسائل</span>
                                <span className="activity-section-head__meta">{unreadMessages} غير مقروءة</span>
                            </div>
                            {messages.map((m) => (
                                <a href="#" onClick={(e) => e.preventDefault()} className={`activity-item ${m.unread ? 'is-unread' : ''}`} key={m.id}>
                                    <Avatar name={m.name} color={m.color} status={m.online ? 'online' : null} />
                                    <div className="activity-item__body">
                                        <div className="activity-item__top">
                                            <span className="activity-item__title">{m.name}</span>
                                            <span className="activity-item__time">{m.time}</span>
                                        </div>
                                        <div className="activity-item__text">{m.text}</div>
                                    </div>
                                    {m.unread && <span className="activity-item__unread"></span>}
                                </a>
                            ))}
                        </>
                    )}

                    {tab === 'notifications' && (
                        <>
                            <div className="activity-section-head">
                                <span>الإشعارات الأخيرة</span>
                                {unreadNotifications > 0 ? (
                                    <button type="button" className="activity-link-btn" onClick={markAllRead}>
                                        <i className="ri-check-double-line"></i> تحديد الكل كمقروء
                                    </button>
                                ) : (
                                    <span className="activity-section-head__meta">لا جديد</span>
                                )}
                            </div>
                            {notifications.map((n) => (
                                <div className={`activity-item ${n.unread ? 'is-unread' : ''}`} key={n.id}>
                                    <span className={`activity-icon activity-icon--${n.type}`}><i className={n.icon}></i></span>
                                    <div className="activity-item__body">
                                        <div className="activity-item__top">
                                            <span className="activity-item__title">{n.title}</span>
                                            <span className="activity-item__time">{n.time}</span>
                                        </div>
                                        <div className="activity-item__text">{n.text}</div>
                                    </div>
                                    {n.unread && <span className="activity-item__unread"></span>}
                                </div>
                            ))}
                        </>
                    )}

                    {tab === 'team' && (
                        <>
                            <div className="activity-section-head">
                                <span>فريق العمل</span>
                                <span className="activity-section-head__meta">{onlineTeam} متصل الآن</span>
                            </div>
                            {team.map((t) => (
                                <div className="activity-item" key={t.id}>
                                    <Avatar name={t.name} color={t.color} status={t.status} />
                                    <div className="activity-item__body">
                                        <div className="activity-item__title">{t.name}</div>
                                        <div className="activity-item__text">{t.role}</div>
                                    </div>
                                    <span className={`activity-status activity-status--${t.status}`}>{STATUS_LABEL[t.status]}</span>
                                    <button type="button" className="activity-action" title="مراسلة">
                                        <i className="ri-message-3-line"></i>
                                    </button>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
