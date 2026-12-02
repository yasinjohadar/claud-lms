import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const TINYMCE_SRC = 'https://cdn.jsdelivr.net/npm/tinymce@6.8.3/tinymce.min.js';
let tinymceLoadPromise = null;

function loadTinyMce() {
    if (window.tinymce) return Promise.resolve(window.tinymce);
    if (!tinymceLoadPromise) {
        tinymceLoadPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = TINYMCE_SRC;
            script.referrerPolicy = 'origin';
            script.onload = () => resolve(window.tinymce);
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }
    return tinymceLoadPromise;
}

// React wrapper around the CDN-loaded TinyMCE editor used by the legacy Blade
// post form (admin/blog/posts/{create,edit}.blade.php) — same config, just
// bridged to a textarea ref instead of a global selector/script. Exposes
// setContent() via ref for callers (e.g. the AI generator) that need to push
// content in imperatively without fighting the user's own typing/cursor.
const TinyMceEditor = forwardRef(function TinyMceEditor({ id, value, onChange, height = 600 }, ref) {
    const textareaRef = useRef(null);
    const editorRef = useRef(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useImperativeHandle(ref, () => ({
        setContent: (html) => editorRef.current?.setContent(html || ''),
    }), []);

    useEffect(() => {
        let cancelled = false;

        loadTinyMce().then((tinymce) => {
            if (cancelled || !textareaRef.current) return;

            tinymce.init({
                target: textareaRef.current,
                height,
                directionality: 'rtl',
                language: 'ar',
                language_url: 'https://cdn.jsdelivr.net/npm/tinymce-i18n@latest/langs6/ar.js',
                promotion: false,
                branding: false,
                plugins: 'advlist autolink lists link image charmap preview anchor searchreplace visualblocks code codesample fullscreen insertdatetime media table help wordcount emoticons directionality',
                toolbar: 'undo redo | blocks | bold italic underline | forecolor backcolor | alignleft aligncenter alignright alignjustify | bullist numlist | link image media table | codesample code | fullscreen | help',
                menubar: 'file edit view insert format tools table help',
                content_style: 'body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; font-size: 14px; direction: rtl; }',
                elementpath: true,
                resize: true,
                paste_data_images: true,
                relative_urls: false,
                remove_script_host: false,
                image_advtab: true,
                codesample_global_prismjs: true,
                setup: (ed) => {
                    editorRef.current = ed;
                    ed.on('init', () => ed.setContent(value || ''));
                    ed.on('change keyup undo redo', () => onChangeRef.current?.(ed.getContent()));
                },
            }).catch(() => {});
        });

        return () => {
            cancelled = true;
            if (editorRef.current) editorRef.current.remove();
            editorRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    return <textarea ref={textareaRef} id={id} defaultValue={value} />;
});

export default TinyMceEditor;
