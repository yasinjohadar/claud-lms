import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import UserForm from '../../../Components/Admin/UserForm';

export default function Create({ roles }) {
    const form = useForm({
        name: '', username: '', email: '', phone: '',
        password: '', password_confirmation: '',
        status: 'active', is_active: true, roles: [], photo: null,
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.users.store'));
    }

    return (
        <AdminLayout>
            <Head title="إنشاء مستخدم جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المستخدمون', url: route('admin.users.index'), inertia: true },
                            { label: 'إنشاء مستخدم' },
                        ]}
                        title="إنشاء مستخدم جديد"
                        subtitle="أضف حساباً جديداً وحدّد أدواره وصلاحياته"
                        actions={(
                            <Link href={route('admin.users.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />
                    <form onSubmit={submit}>
                        <UserForm form={form} isEdit={false} roles={roles} submitLabel="حفظ بيانات المستخدم" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
