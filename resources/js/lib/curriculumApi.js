// Thin fetch wrapper for the curriculum JSON endpoints (CourseCurriculumController) —
// mirrors the request()/requestFormData() helpers from admin-course-curriculum.js.
function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content;
}

async function handle(res) {
    const data = await res.json().catch(() => null);
    if (!res.ok) {
        const error = new Error(data?.message || 'حدث خطأ');
        error.data = data;
        throw error;
    }
    return data;
}

export function request(url, method, body) {
    return fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-CSRF-TOKEN': csrfToken(),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
    }).then(handle);
}

export function requestFormData(url, method, formData) {
    return fetch(url, {
        method,
        headers: {
            Accept: 'application/json',
            'X-CSRF-TOKEN': csrfToken(),
        },
        body: formData,
    }).then(handle);
}

export function formatErrors(error) {
    const errors = error?.data?.errors;
    if (errors) return Object.values(errors).flat().join(' — ');
    return error?.message || 'حدث خطأ';
}
