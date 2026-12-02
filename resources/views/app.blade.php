<!DOCTYPE html>
<html lang="ar" dir="rtl" data-nav-layout="vertical" data-theme-mode="light" data-header-styles="light"
    data-menu-styles="light">

<head>

    @include('admin.layouts.theme-init')

    <meta charset="UTF-8">
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="Description" content="لوحة تحكم الإدارة — إديوماتيك">
    <meta name="Author" content="claudSoft">

    @include('admin.layouts.head')

    @routes
    @viteReactRefresh
    @vite(['resources/js/app.jsx'])
    @inertiaHead
</head>

<body class="admin-ui admin-portal">
    @inertia

    {{-- Bootstrap's JS is delegation-based (data-bs-toggle listeners on document),
         so — unlike the Ynex theme scripts — it's safe to load before React mounts. --}}
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
</body>

</html>
