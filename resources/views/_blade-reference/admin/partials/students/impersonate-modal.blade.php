<div class="modal fade" id="studentImpersonateModal" tabindex="-1" aria-labelledby="studentImpersonateModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header bg-success text-fixed-white border-0">
                <h5 class="modal-title fw-bold" id="studentImpersonateModalLabel">
                    <i class="ri-shield-user-line me-2"></i>
                    <span data-impersonate-title>الدخول كطالب</span>
                </h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="إغلاق"></button>
            </div>
            <div class="modal-body pt-3">
                <div class="alert alert-success d-flex align-items-center gap-2 mb-3" data-impersonate-copied-alert>
                    <i class="ri-checkbox-circle-fill fs-18"></i>
                    <span>تم نسخ الرابط تلقائياً!</span>
                </div>

                <div class="border rounded p-3 mb-3">
                    <p class="fw-semibold mb-2"><i class="ri-keyboard-line me-1"></i> الخطوات:</p>
                    <ol class="mb-0 ps-3 fs-13">
                        <li class="mb-1">اضغط <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd> لفتح نافذة مخفية</li>
                        <li class="mb-1">اضغط <kbd>Ctrl</kbd> + <kbd>V</kbd> للصق الرابط</li>
                        <li>اضغط <kbd>Enter</kbd></li>
                    </ol>
                </div>

                <label class="form-label fs-12 text-muted mb-1">الرابط (تم نسخه):</label>
                <div class="input-group mb-2">
                    <input type="text" class="form-control" readonly dir="ltr" data-impersonate-link-input>
                    <button class="btn btn-outline-secondary" type="button" data-impersonate-copy-again title="نسخ مرة أخرى">
                        <i class="ri-file-copy-line"></i>
                    </button>
                </div>
                <p class="text-center text-muted fs-12 mb-0">
                    <i class="ri-time-line"></i> صالح لمدة <span data-impersonate-expiry>60</span> دقيقة، ولمرة واحدة فقط
                </p>
            </div>
            <div class="modal-footer border-0 pt-0">
                <button type="button" class="btn btn-light border" data-bs-dismiss="modal">إغلاق</button>
            </div>
        </div>
    </div>
</div>
