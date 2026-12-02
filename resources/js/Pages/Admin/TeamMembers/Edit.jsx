import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import TeamMemberForm from '../../../Components/Admin/TeamMemberForm';

export default function Edit({ member, roleFilters, socialPlatforms, teamGroups }) {
    const form = useForm({
        source_type: member.user_id ? 'user' : 'manual',
        user_id: member.user_id || '',
        name: member.name || '',
        role_title: member.role_title,
        bio: member.bio || '',
        rating: member.rating ?? '',
        courses_count: member.courses_count ?? '',
        team_group: member.team_group,
        sort_order: member.sort_order,
        accent_color: member.accent_color,
        show_on_home: member.show_on_home,
        show_on_page: member.show_on_page,
        is_published: member.is_published,
        avatar_type: member.avatar_type,
        avatar_icon: member.avatar_icon || 'fas fa-user',
        avatar_file: null,
        social_links: member.social_links && member.social_links.length > 0 ? member.social_links : [{ platform: '', url: '' }],
    });

    function submit(e) {
        e.preventDefault();
        form.put(route('admin.team-members.update', member.id));
    }

    return (
        <AdminLayout>
            <Head title={`تعديل: ${member.display_name}`} />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        breadcrumbs={[
                            { label: 'لوحة التحكم', url: route('admin.dashboard'), inertia: true },
                            { label: 'فريق العمل', url: route('admin.team-members.index'), inertia: true },
                            { label: 'تعديل' },
                        ]}
                        title={`تعديل: ${member.display_name}`}
                        subtitle="تحديث بيانات عضو الفريق"
                        actions={(
                            <Link href={route('admin.team-members.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <TeamMemberForm form={form} member={member} roleFilters={roleFilters} socialPlatforms={socialPlatforms} teamGroups={teamGroups} submitLabel="حفظ التعديلات" />
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
