export default function Footer() {
    return (
        <footer className="footer mt-auto py-3 bg-white text-center">
            <div className="container">
                <span className="text-muted">
                    © <span>{new Date().getFullYear()}</span> جميع الحقوق محفوظة —
                    تصميم وبرمجة <span className="fw-semibold text-primary">شركة كلاود سوفت</span>
                    بواسطة <span className="fw-semibold text-dark">ياسين جوخدار</span>
                </span>
            </div>
        </footer>
    );
}
