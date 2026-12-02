import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StudentForm from '../../../Components/Admin/StudentForm';

export default function Create({ availableUsers, statusOptions }) {
    const form = useForm({
        source_type: 'new_user',
        name: '', email: '', phone: '', password: '', password_confirmation: '', user_id: '',
        status: 'active', gender: '', date_of_birth: '', nationality: '', country: '', city: '',
        education_level: '', university: '', major: '', address: '', learning_goals: '', admin_notes: '',
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.students.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة طالب" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلاب', url: route('admin.students.index'), inertia: true },
                            { label: 'إضافة طالب' },
                        ]}
                        title="إضافة طالب جديد"
                        subtitle="إنشاء مستخدم جديد أو ربط مستخدم موجود"
                        actions={(
                            <Link href={route('admin.students.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <StudentForm form={form} isEdit={false} availableUsers={availableUsers} statusOptions={statusOptions} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
