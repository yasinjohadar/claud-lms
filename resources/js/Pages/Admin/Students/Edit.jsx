import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import StudentForm from '../../../Components/Admin/StudentForm';

export default function Edit({ student, statusOptions }) {
    const user = student.user;

    const form = useForm({
        name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
        status: student.status, gender: student.gender || '', date_of_birth: student.date_of_birth || '',
        nationality: student.nationality || '', country: student.country || '', city: student.city || '',
        education_level: student.education_level || '', university: student.university || '', major: student.major || '',
        address: student.address || '', learning_goals: student.learning_goals || '', admin_notes: student.admin_notes || '',
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.students.update', student.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل طالب" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'الطلاب', url: route('admin.students.index'), inertia: true },
                            { label: user?.name || 'طالب', url: route('admin.students.show', student.id), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title="تعديل ملف الطالب"
                        actions={(
                            <Link href={route('admin.students.show', student.id)} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <StudentForm form={form} isEdit statusOptions={statusOptions} studentCode={student.student_code} />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
