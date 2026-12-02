<script>
(function () {
    'use strict';

    var modalEl = document.getElementById('studentImpersonateModal');
    if (!modalEl) return;

    var titleEl = modalEl.querySelector('[data-impersonate-title]');
    var linkInput = modalEl.querySelector('[data-impersonate-link-input]');
    var expiryEl = modalEl.querySelector('[data-impersonate-expiry]');
    var copiedAlert = modalEl.querySelector('[data-impersonate-copied-alert]');

    function copyLink(url, showAlert) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(url).then(function () {
            if (showAlert && copiedAlert) {
                copiedAlert.classList.remove('d-none');
            }
        }).catch(function () {
            if (copiedAlert) copiedAlert.classList.add('d-none');
        });
    }

    document.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-impersonate-student]');
        if (!btn) return;

        var url = btn.getAttribute('data-impersonate-url');
        var studentName = btn.getAttribute('data-student-name') || '';

        btn.disabled = true;

        fetch(url, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                'Accept': 'application/json',
            },
        })
            .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
            .then(function (result) {
                btn.disabled = false;

                if (!result.ok || !result.data.success) {
                    if (window.adminUiToast) {
                        window.adminUiToast(result.data.message || 'حدث خطأ أثناء إنشاء رابط الدخول', 'error');
                    }
                    return;
                }

                if (titleEl) titleEl.textContent = 'الدخول كـ ' + (result.data.student_name || studentName);
                if (linkInput) linkInput.value = result.data.url;
                if (expiryEl) expiryEl.textContent = result.data.expires_in_minutes || 60;
                if (copiedAlert) copiedAlert.classList.add('d-none');

                copyLink(result.data.url, true);

                bootstrap.Modal.getOrCreateInstance(modalEl).show();
            })
            .catch(function () {
                btn.disabled = false;
                if (window.adminUiToast) {
                    window.adminUiToast('تعذّر الاتصال بالخادم', 'error');
                }
            });
    });

    var copyAgainBtn = modalEl.querySelector('[data-impersonate-copy-again]');
    if (copyAgainBtn) {
        copyAgainBtn.addEventListener('click', function () {
            if (linkInput && linkInput.value) copyLink(linkInput.value, true);
        });
    }
})();
</script>
