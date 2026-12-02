import { Head, usePage } from '@inertiajs/react';
import AdminLayout from '../../Layouts/Admin/AdminLayout';
import StatCardGradient from '../../Components/Admin/StatCardGradient';
import ShortcutCard from '../../Components/Admin/ShortcutCard';

export default function Dashboard({ roleLabel, stats, shortcuts }) {
    const { auth } = usePage().props;

    return (
        <AdminLayout>
            <Head title="لوحة التحكم" />

            <div className="main-content app-content">
                <div className="container-fluid">
                    <div className="dashboard-welcome mb-4">
                        <h4 className="dashboard-welcome__title mb-1">
                            مرحباً {auth?.user?.name}، أهلاً بعودتك!
                        </h4>
                        <p className="dashboard-welcome__subtitle mb-0">
                            أنت مسجل الدخول كـ {roleLabel}
                        </p>
                    </div>

                    <div className="row g-3 mb-4">
                        <StatCardGradient
                            variant="purple"
                            icon="ri-group-line"
                            label="إجمالي المستخدمين"
                            value={stats.users_total.toLocaleString()}
                            hint={`${stats.users_online.toLocaleString()} متصل الآن`}
                        />
                        <StatCardGradient
                            variant="green"
                            icon="ri-article-line"
                            label="مقالات المدونة"
                            value={stats.blog_published.toLocaleString()}
                            hint={`من أصل ${stats.blog_total.toLocaleString()} مقال`}
                        />
                        <StatCardGradient
                            variant="cyan"
                            icon="ri-mail-line"
                            label="رسائل التواصل"
                            value={stats.contact_total.toLocaleString()}
                            hint={`${stats.contact_unread.toLocaleString()} غير مقروءة`}
                        />
                        <StatCardGradient
                            variant="orange"
                            icon="ri-mail-send-line"
                            label="مشتركو النشرة"
                            value={stats.newsletter_active.toLocaleString()}
                            hint={`${stats.newsletter_today.toLocaleString()} اشترك اليوم`}
                        />
                    </div>

                    <div className="shortcut-section">
                        <div className="shortcut-section__header mb-3">
                            <h5 className="shortcut-section__title mb-1">
                                <span className="shortcut-section__icon"><i className="ri-flashlight-line"></i></span>
                                اختصارات سريعة
                            </h5>
                            <p className="shortcut-section__subtitle mb-0">انتقل مباشرة إلى أقسام الإدارة</p>
                        </div>
                        <div className="row g-3 shortcut-grid">
                            {shortcuts.map((shortcut, i) => (
                                <ShortcutCard
                                    key={i}
                                    url={shortcut.url}
                                    title={shortcut.title}
                                    description={shortcut.description}
                                    icon={shortcut.icon}
                                    icon_color={shortcut.icon_color || 'primary'}
                                    badge={shortcut.badge}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
