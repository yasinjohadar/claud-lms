import { Head, Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/Admin/AdminLayout';
import PageHeader from '../../../Components/Admin/PageHeader';
import Alerts from '../../../Components/Admin/Alerts';
import PermissionsForm from '../../../Components/Admin/PermissionsForm';

export default function Edit({ role, rolePermissions, permissionGroups }) {
    const form = useForm({ name: role.name, permissions: rolePermissions });

    function submit(e) {
        e.preventDefault();
        form.transform((data) => ({
            name: data.name,
            permissions: Object.fromEntries(data.permissions.map((name) => [name, true])),
        }));
        form.put(route('admin.roles.update', role.id));
    }

    return (
        <AdminLayout>
            <Head title="تعديل الدور" />
            <div className="main-content app-content">
                <div className="container-fluid">
                    <Alerts />
                    <PageHeader
                        title="تعديل الدور"
                        subtitle={<span className="badge-soft badge bg-primary-transparent text-primary fw-semibold">{role.name}</span>}
                        actions={(
                            <Link href={route('admin.roles.index')} className="btn btn-light border btn-wave">
                                <i className="ri-arrow-right-line me-1"></i> رجوع للقائمة
                            </Link>
                        )}
                    />

                    <form onSubmit={submit}>
                        <div className="card custom-card form-card mb-4">
                            <div className="card-header">
                                <h6 className="mb-0 fw-semibold fs-15">
                                    <i className="ri-shield-user-line me-1 text-primary"></i> بيانات الدور
                                </h6>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-6 col-lg-5">
                                        <label className="form-label fw-semibold">اسم الدور</label>
                                        <input
                                            type="text" className={`form-control form-input-enhanced ${form.errors.name ? 'is-invalid' : ''}`}
                                            value={form.data.name} onChange={(e) => form.setData('name', e.target.value)}
                                            placeholder="مثال: admin"
                                        />
                                        {form.errors.name && <div className="invalid-feedback">{form.errors.name}</div>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card custom-card form-card mb-4">
                            <div className="card-body">
                                <PermissionsForm
                                    groups={permissionGroups}
                                    selected={form.data.permissions}
                                    onChange={(names) => form.setData('permissions', names)}
                                />
                            </div>
                        </div>

                        <div className="card custom-card form-card">
                            <div className="card-body py-3">
                                <div className="form-actions border-0 pt-0 mt-0">
                                    <Link href={route('admin.roles.index')} className="btn btn-light border px-4">
                                        <i className="ri-close-line me-1"></i> إلغاء
                                    </Link>
                                    <button type="submit" className="btn btn-primary px-4 btn-wave">
                                        <i className="ri-save-line me-1"></i> حفظ التعديلات
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AdminLayout>
    );
}
