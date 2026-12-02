import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import CopyButton from '../../../Components/Admin/CopyButton';
import { showToast } from '../../../lib/toast';
import { confirmAction } from '../../../lib/confirm';
import { formatDate } from '../../../lib/labels';

export default function Show({ contactMessage }) {
    function confirmDelete() {
        confirmAction({
            title: 'تأكيد حذف الرسالة',
            message: 'لا يمكن التراجع عن هذا الإجراء.',
            subject: contactMessage.name,
            variant: 'danger',
            confirmText: 'نعم، احذف',
            onConfirm: () => new Promise((resolve) => {
                router.delete(route('admin.contact-messages.destroy', contactMessage.id), {
                    onSuccess: () => showToast('تم حذف الرسالة بنجاح', 'success'),
                    onFinish: resolve,
                });
            }),
        });
    }

    return (
        <AdminLayout>
            <Head title={`رسالة من ${contactMessage.name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'رسائل التواصل', url: route('admin.contact-messages.index'), inertia: true },
                            { label: contactMessage.name },
                        ]}
                        title={`رسالة من ${contactMessage.name}`}
                        subtitle={`${formatDate(contactMessage.created_at, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })} — ${contactMessage.subject_label}`}
                        actions={(
                            <div className="d-flex gap-2">
                                <Link href={route('admin.contact-messages.index')} className="btn btn-light border btn-wave">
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
                            <h6 className="mb-0 fw-semibold fs-15"><i className="ri-information-line me-1 text-primary"></i> تفاصيل الرسالة</h6>
                        </div>
                        <div className="card-body">
                            <div className="row g-3 mb-2">
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">الاسم الكامل</div>
                                    <div className="fw-semibold">{contactMessage.name}</div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">البريد الإلكتروني</div>
                                    <span className="email-copy-wrap">
                                        <a href={`mailto:${contactMessage.email}`} dir="ltr" className="fw-semibold text-primary text-decoration-none">{contactMessage.email}</a>
                                        <CopyButton text={contactMessage.email} label="تم نسخ البريد الإلكتروني" />
                                    </span>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">رقم الهاتف</div>
                                    <div>{contactMessage.phone || '—'}</div>
                                </div>
                                <div className="col-md-6">
                                    <div className="text-muted fs-12 mb-1">الموضوع</div>
                                    <span className="badge-soft badge-soft-primary">{contactMessage.subject_label}</span>
                                </div>
                            </div>
                            <div className="mb-3">
                                <div className="text-muted fs-12 mb-1">الرسالة</div>
                                <div className="p-3 bg-light rounded" style={{ whiteSpace: 'pre-line' }}>{contactMessage.message}</div>
                            </div>
                            <div>
                                <div className="text-muted fs-12 mb-1">تاريخ الإرسال</div>
                                <div>{formatDate(contactMessage.created_at, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</div>
                                {contactMessage.read_at && (
                                    <div className="text-muted fs-12 mt-1">
                                        تمت القراءة: {formatDate(contactMessage.read_at, { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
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
