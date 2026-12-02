<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\AuthRedirect;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class ImpersonateController extends Controller
{
    /**
     * استهلاك رابط "الدخول كطالب": يبحث عن الرمز في الكاش، يسجّل دخول الأدمن
     * كالمستخدم المستهدف، ثم يحذف الرمز فوراً (استخدام واحد فقط).
     */
    public function consume(string $token): RedirectResponse
    {
        $data = Cache::pull("impersonate:{$token}");

        if (! $data || empty($data['user_id'])) {
            return redirect()->route('login')->withErrors([
                'email' => 'رابط الدخول غير صالح أو منتهي الصلاحية، يرجى طلب رابط جديد.',
            ]);
        }

        $user = User::find($data['user_id']);

        if (! $user) {
            return redirect()->route('login')->withErrors([
                'email' => 'تعذّر العثور على حساب الطالب المرتبط بهذا الرابط.',
            ]);
        }

        if (Auth::check()) {
            Auth::logout();
            request()->session()->invalidate();
            request()->session()->regenerateToken();
        }

        Auth::login($user);
        request()->session()->regenerate();

        Log::info('Admin impersonation link consumed', [
            'impersonator_id' => $data['impersonator_id'] ?? null,
            'target_user_id' => $user->id,
            'ip' => request()->ip(),
        ]);

        return redirect(AuthRedirect::intendedFor($user));
    }
}
