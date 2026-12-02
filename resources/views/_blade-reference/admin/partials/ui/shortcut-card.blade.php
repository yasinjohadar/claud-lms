{{--
    @include('admin.partials.ui.shortcut-card', [
        'url' => route('admin.users.index'),
        'title' => 'المستخدمون',
        'description' => 'إدارة المستخدمين',
        'icon' => 'ri-group-line',
        'icon_color' => 'primary',
        'badge' => null,
        'col' => 'col-lg-2 col-md-4 col-sm-6',
    ])
--}}
<div class="{{ $col ?? 'col-lg-2 col-md-4 col-sm-6' }}">
    <a href="{{ $url }}" class="shortcut-card shortcut-card--{{ $icon_color ?? 'primary' }} text-decoration-none">
        <span class="shortcut-card__shine" aria-hidden="true"></span>
        <span class="shortcut-card__accent" aria-hidden="true"></span>
        <span class="shortcut-card__icon-wrap">
            <span class="shortcut-card__icon-ring" aria-hidden="true"></span>
            <span class="shortcut-card__icon shortcut-card__icon--{{ $icon_color ?? 'primary' }}">
                <i class="{{ $icon }}"></i>
            </span>
        </span>
        <div class="shortcut-card__title">{{ $title }}</div>
        <div class="shortcut-card__desc">{{ $description }}</div>
        @if(!empty($badge))
            <span class="shortcut-card__badge">{{ $badge }}</span>
        @endif
        <span class="shortcut-card__arrow" aria-hidden="true"><i class="ri-arrow-left-s-line"></i></span>
    </a>
</div>
