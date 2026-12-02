export default function OrderingFields({ data, setData }) {
    const items = data.order_items || [];

    function updateItem(index, value) {
        setData('order_items', items.map((it, i) => (i === index ? value : it)));
    }

    function addItem() {
        setData('order_items', [...items, '']);
    }

    function removeItem(index) {
        if (items.length <= 2) return;
        setData('order_items', items.filter((_, i) => i !== index));
    }

    return (
        <div className="card custom-card form-card mb-4">
            <div className="card-header">
                <h6 className="mb-0 fw-semibold fs-15"><i className="ri-sort-asc me-1 text-primary"></i> عناصر الترتيب (بالترتيب الصحيح)</h6>
            </div>
            <div className="card-body">
                <p className="text-muted fs-12">أدخل العناصر بترتيبها الصحيح — سيتم عرضها للطالب بترتيب عشوائي.</p>
                {items.map((item, index) => (
                    <div className="input-group mb-2" key={index}>
                        <span className="input-group-text">{index + 1}</span>
                        <input type="text" className="form-control form-input-enhanced" value={item} onChange={(e) => updateItem(index, e.target.value)} />
                        <button type="button" className="btn btn-danger-light" disabled={items.length <= 2} onClick={() => removeItem(index)}>
                            <i className="ri-delete-bin-line"></i>
                        </button>
                    </div>
                ))}
                <button type="button" className="btn btn-light border btn-sm" onClick={addItem}>
                    <i className="ri-add-line me-1"></i> إضافة عنصر
                </button>
            </div>
        </div>
    );
}
