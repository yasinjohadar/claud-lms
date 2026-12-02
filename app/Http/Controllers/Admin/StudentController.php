<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Student;
use App\Models\User;
use App\Services\StudentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function __construct(
        protected StudentService $studentService
    ) {
        $this->middleware('auth');
        $this->middleware('permission:student-list')->only('index');
        $this->middleware('permission:student-create')->only(['create', 'store']);
        $this->middleware('permission:student-show')->only('show');
        $this->middleware('permission:student-edit')->only(['edit', 'update']);
        $this->middleware('permission:student-toggle-status')->only('toggleStatus');
        $this->middleware('permission:student-delete')->only('destroy');
        $this->middleware('permission:student-impersonate')->only('impersonate');
    }

    public function index(Request $request)
    {
        $data = $this->buildIndexData($request);

        return Inertia::render('Admin/Students/Index', [
            'students' => $data['students'],
            'stats' => $data['stats'],
            'statusOptions' => $this->statusOptions(),
            'filters' => [
                'search' => $request->input('search', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function create()
    {
        $availableUsers = User::query()
            ->whereDoesntHave('student')
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Admin/Students/Create', [
            'availableUsers' => $availableUsers,
            'statusOptions' => $this->statusOptions(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->studentService->validateStore($request);
        $this->studentService->store($validated, $request->user()->id);

        return redirect()
            ->route('admin.students.index')
            ->with('success', 'تم إنشاء ملف الطالب بنجاح');
    }

    public function show(Student $student)
    {
        $student->load([
            'user',
            'enrollments.course',
            'enrollments.order',
            'orders.items',
        ]);

        return Inertia::render('Admin/Students/Show', [
            'student' => $student,
        ]);
    }

    public function edit(Student $student)
    {
        $student->load('user');

        return Inertia::render('Admin/Students/Edit', [
            'student' => $student,
            'statusOptions' => $this->statusOptions(),
        ]);
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $validated = $this->studentService->validateUpdate($request, $student);
        $this->studentService->update($student, $validated);

        return redirect()
            ->route('admin.students.show', $student)
            ->with('success', 'تم تحديث ملف الطالب بنجاح');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $student->user?->delete();

        return redirect()
            ->route('admin.students.index')
            ->with('success', 'تم حذف الطالب بنجاح');
    }

    public function toggleStatus(Request $request, Student $student)
    {
        $user = $student->user;

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'لا يوجد حساب مستخدم مرتبط بهذا الطالب',
            ], 404);
        }

        if ($user->id === auth()->id()) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكنك إيقاف حسابك',
            ], 400);
        }

        $activate = $request->boolean('is_active', ! ($student->status === 'active' && $user->is_active));

        if ($activate) {
            $student->update(['status' => 'active']);
            $user->update(['is_active' => true]);
        } else {
            $student->update(['status' => 'suspended']);
            $user->update(['is_active' => false]);
        }

        $student->refresh();
        $user->refresh();

        return response()->json([
            'success' => true,
            'message' => $activate
                ? 'تم تفعيل الطالب بنجاح'
                : 'تم إيقاف الطالب بنجاح',
            'is_active' => $activate,
            'status' => $student->status,
            'status_label' => $student->status_label,
        ]);
    }

    /**
     * يولّد رابط دخول مؤقت (صالح لمرة واحدة خلال 60 دقيقة) يسجّل الدخول
     * تلقائياً كحساب هذا الطالب — لأغراض الدعم الفني/تشخيص المشاكل.
     */
    public function impersonate(Student $student): JsonResponse
    {
        $user = $student->user;

        if (! $user) {
            return response()->json([
                'success' => false,
                'message' => 'لا يوجد حساب مستخدم مرتبط بهذا الطالب',
            ], 404);
        }

        if (! $user->hasRole('student')) {
            return response()->json([
                'success' => false,
                'message' => 'لا يمكن الدخول كهذا الحساب من هذه الصفحة',
            ], 400);
        }

        $token = Str::random(48);

        Cache::put("impersonate:{$token}", [
            'user_id' => $user->id,
            'impersonator_id' => auth()->id(),
        ], now()->addMinutes(60));

        Log::info('Admin generated impersonation link', [
            'impersonator_id' => auth()->id(),
            'target_user_id' => $user->id,
        ]);

        return response()->json([
            'success' => true,
            'url' => route('impersonate.consume', $token),
            'student_name' => $user->name,
            'expires_in_minutes' => 60,
        ]);
    }

    /**
     * @return array{students: \Illuminate\Contracts\Pagination\LengthAwarePaginator, stats: array<string, int>}
     */
    private function buildIndexData(Request $request): array
    {
        $query = Student::query()
            ->with('user')
            ->withCount(['enrollments as active_enrollments_count' => fn ($q) => $q->where('status', 'active')]);

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('student_code', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%")
                            ->orWhere('phone', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('status') && in_array($request->status, Student::STATUSES, true)) {
            $query->where('status', $request->status);
        }

        $students = $query->orderByDesc('id')->paginate(20)->withQueryString();

        $stats = [
            'total' => Student::count(),
            'active' => Student::where('status', 'active')->count(),
            'enrolled' => Student::whereHas('enrollments', fn ($q) => $q->where('status', 'active'))->count(),
            'filtered' => $students->total(),
        ];

        return compact('students', 'stats');
    }

    /**
     * @return array<string, string>
     */
    private function statusOptions(): array
    {
        return collect(Student::STATUSES)
            ->mapWithKeys(fn ($status) => [$status => (new Student(['status' => $status]))->status_label])
            ->all();
    }
}
