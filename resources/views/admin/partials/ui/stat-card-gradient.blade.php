{{--
    @include('admin.partials.ui.stat-card-gradient', [
        'variant' => 'purple', // purple|green|cyan|orange
        'icon' => 'ri-group-line',
        'label' => 'إجمالي المستخدمين',
        'value' => '1,368',
        'hint' => 'حسب الفلاتر الحالية',
        'col' => 'col-sm-6 col-xl-3',
    ])
--}}
<div class="{{ $col ?? 'col-sm-6 col-xl-3' }}">
    <div class="stat-card-gradient stat-card-gradient--{{ $variant ?? 'purple' }}">
        <span class="stat-card-gradient__shine" aria-hidden="true"></span>
        <span class="stat-card-gradient__mesh" aria-hidden="true"></span>
        <span class="stat-card-gradient__bubble stat-card-gradient__bubble--1" aria-hidden="true"></span>
        <span class="stat-card-gradient__bubble stat-card-gradient__bubble--2" aria-hidden="true"></span>
        <span class="stat-card-gradient__bubble stat-card-gradient__bubble--3" aria-hidden="true"></span>
        <span class="stat-card-gradient__glow" aria-hidden="true"></span>
        <div class="stat-card-gradient__icon-wrap">
            <span class="stat-card-gradient__icon-ring" aria-hidden="true"></span>
            <div class="stat-card-gradient__icon"><i class="{{ $icon }}"></i></div>
        </div>
        <div class="stat-card-gradient__body">
            <div class="stat-card-gradient__label">{{ $label }}</div>
            <div class="stat-card-gradient__value"@if(!empty($valueId)) id="{{ $valueId }}"@endif>{{ $value }}</div>
            @if(!empty($hint))
                <div class="stat-card-gradient__hint">{{ $hint }}</div>
            @endif
        </div>
    </div>
</div>
