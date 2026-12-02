<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ConsultationRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConsultationRequestController extends Controller
{
    public function index(Request $request)
    {
        $query = ConsultationRequest::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('topic', 'like', "%{$search}%");
            });
        }

        if ($request->filled('consultation_type')) {
            $query->where('consultation_type', $request->consultation_type);
        }

        if ($request->filled('read')) {
            if ($request->read === 'read') {
                $query->where('is_read', true);
            } elseif ($request->read === 'unread') {
                $query->where('is_read', false);
            }
        }

        $filteredCount = (clone $query)->count();

        $requests = $query->orderByDesc('created_at')->paginate(15)->withQueryString();

        $stats = [
            'total' => ConsultationRequest::count(),
            'unread' => ConsultationRequest::unread()->count(),
            'read' => ConsultationRequest::where('is_read', true)->count(),
            'filtered' => $filteredCount,
        ];

        return Inertia::render('Admin/ConsultationRequests/Index', [
            'requests' => $requests,
            'stats' => $stats,
            'filters' => [
                'search' => $request->input('search', ''),
                'consultation_type' => $request->input('consultation_type', ''),
                'read' => $request->input('read', ''),
            ],
        ]);
    }

    public function show(ConsultationRequest $consultationRequest)
    {
        $consultationRequest->markAsRead();

        return Inertia::render('Admin/ConsultationRequests/Show', [
            'consultationRequest' => $consultationRequest,
        ]);
    }

    public function destroy(ConsultationRequest $consultationRequest)
    {
        $consultationRequest->delete();

        return redirect()->route('admin.consultation-requests.index')
            ->with('success', 'تم حذف طلب الاستشارة بنجاح.');
    }
}
