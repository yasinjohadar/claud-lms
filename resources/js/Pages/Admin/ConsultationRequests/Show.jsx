import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { formatDate } from '../../../lib/labels';

const DATETIME = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' };
const DATE = { year: 'numeric', month: '2-digit', day: '2-digit' };

export default function Show({ consultationRequest: item }) {
    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف الطلب',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: item.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.consultation-requests.destroy', item.id), {
                    onSuccess: () => showToast('تم حذف طلب الاستشارة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title={`طلب استشارة من ${item.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'طلبات الاستشارة', url: route('admin.consultation-requests.index'), inertia: true },
                            { label: item.name },
                        ]}
                        title={`طلب استشارة من ${item.name}`}
                        subtitle={`${formatDate(item.created_at, DATETIME)} — ${item.consultation_type_label}`}
                        actions={(
                            <div className="d-flex gap-2">
                                <Link href={route('admin.consultation-requests.index')} className="btn btn-light border btn-wave">
                                    <i className="ri-arrow-right-line me-1"></i> العودة للقائمة
                                </Link>
                                <button type="button" className="btn btn-danger-light btn-wave" onClick={confirmDelete}>
                                    <i className="ri-delete-bin-line me-1"></i> حذف
                                </button>
                            </div>
                        )}
                    />

                    <div className="card custom-card form-card">
                        <div className="card-header">
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> تفاصيل الطلب</h6>
                        </div>
                        <div className="card-body">
                            <div className="row g-3 mb-2">
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">الاسم الكامل</div>
                                    <div className="fw-semibold">{item.name}</div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">البريد الإلكتروني</div>
                                    <span className="email-copy-wrap">
                                        <a href={`mailto:${item.email}`} dir="ltr" className="fw-semibold text-primary text-decoration-none">{item.email}</a>
                                        <CopyButton text={item.email} label="تم نسخ البريد الإلكتروني" />
                                    </span>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">رقم الهاتف / واتساب</div>
                                    <div dir="ltr" className="text-end">{item.phone || '—'}</div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">نوع الاستشارة</div>
                                    <span className="badge-soft badge-soft-primary">{item.consultation_type_label}</span>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">التاريخ المفضل</div>
                                    <div>{item.preferred_date ? formatDate(item.preferred_date, DATE) : '—'}</div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">الوقت المفضل</div>
                                    <div>{item.preferred_time_label}</div>
                                </div>
                            </div>
                            <div className="mb-3">
                                <div className="text-muted fs-12 mb-1">موضوع الاستشارة / وصف مختصر</div>
                                <div className="p-3 bg-light rounded" style={{ whiteSpace: 'pre-line' }}>{item.topic}</div>
                            </div>
                            {item.notes && (
                                <div className="mb-3">
                                    <div className="text-muted fs-12 mb-1">ملاحظات إضافية</div>
                                    <div className="p-3 bg-light rounded" style={{ whiteSpace: 'pre-line' }}>{item.notes}</div>
                                </div>
                            )}
                            <div>
                                <div className="text-muted fs-12 mb-1">تاريخ الإرسال</div>
                                <div>{formatDate(item.created_at, DATETIME)}</div>
                                {item.read_at && (
                                    <div className="text-muted fs-12 mt-1">
                                        تمت القراءة: {formatDate(item.read_at, DATETIME)}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
