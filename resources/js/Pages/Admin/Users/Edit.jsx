import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import UserForm from '../../../Components/Admin/UserForm';

export default function Edit({ user, roles }) {
    const form = useForm({
        name: user.name || '', username: user.username || '', email: user.email || '', phone: user.phone || '',
        password: '', password_confirmation: '',
        status: user.status, is_active: !!user.is_active,
        roles: user.roles?.map((r) => r.name) || [],
        photo: null,
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.users.update', user.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل المستخدم" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'المستخدمون', url: route('admin.users.index'), inertia: true },
                            { label: user.name },
                        ]}
                        title="تعديل المستخدم"
                        subtitle={user.email}
                        actions={(
                            <Link href={route('admin.users.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />
                    <form onSubmit={submit}>
                        <UserForm
                            form={form}
                            isEdit
                            roles={roles}
                            currentPhotoUrl={user.photo ? `/storage/${user.photo}` : null}
                            submitLabel="حفظ التعديلات"
                        />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
