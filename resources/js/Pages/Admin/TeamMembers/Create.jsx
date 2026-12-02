import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import TeamMemberForm from '../../../Components/Admin/TeamMemberForm';

export default function Create({ roleFilters, socialPlatforms, teamGroups }) {
    const form = useForm({
        source_type: 'manual',
        user_id: '',
        name: '',
        role_title: '',
        bio: '',
        rating: '',
        courses_count: '',
        team_group: 'instructor',
        sort_order: 0,
        accent_color: '#059669',
        show_on_home: true,
        show_on_page: true,
        is_published: true,
        avatar_type: 'icon',
        avatar_icon: 'fas fa-user',
        avatar_file: null,
        social_links: [{ platform: '', url: '' }],
    });

    function submit(e) {
        e.preventDefault();
        form.post(route('admin.team-members.store'));
    }

    return (
        <AdminLayout>
            <Head title="إضافة عضو جديد" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'فريق العمل', url: route('admin.team-members.index'), inertia: true },
                            { label: 'إضافة' },
                        ]}
                        title="إضافة عضو جديد"
                        subtitle="أضف عضواً جديداً لفريق العمل"
                        actions={(
                            <Link href={route('admin.team-members.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <TeamMemberForm form={form} member={null} roleFilters={roleFilters} socialPlatforms={socialPlatforms} teamGroups={teamGroups} submitLabel="حفظ العضو" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
