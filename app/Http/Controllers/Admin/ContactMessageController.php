<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ContactMessageController extends Controller
{
    public function index(Request $request)
    {
        $query = ContactMessage::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('message', 'like', "%{$search}%");
            });
        }

        if ($request->filled('subject')) {
            $query->where('subject', $request->subject);
        }

        if ($request->filled('read')) {
            if ($request->read === 'read') {
                $query->where('is_read', true);
            } elseif ($request->read === 'unread') {
                $query->where('is_read', false);
            }
        }

        $filteredCount = (clone $query)->count();

        $messages = $query->orderByDesc('created_at')->paginate(15)->withQueryString();

        $stats = [
            'total' => ContactMessage::count(),
            'unread' => ContactMessage::unread()->count(),
            'read' => ContactMessage::where('is_read', true)->count(),
            'filtered' => $filteredCount,
        ];

        return Inertia::render('Admin/ContactMessages/Index', [
            'messages' => $messages,
            'stats' => $stats,
            'filters' => [
                'search' => $request->input('search', ''),
                'subject' => $request->input('subject', ''),
                'read' => $request->input('read', ''),
            ],
        ]);
    }

    public function show(ContactMessage $contactMessage)
    {
        $contactMessage->markAsRead();

        return Inertia::render('Admin/ContactMessages/Show', [
            'contactMessage' => $contactMessage,
        ]);
    }

    public function destroy(ContactMessage $contactMessage)
    {
        $contactMessage->delete();

        return redirect()->route('admin.contact-messages.index')
            ->with('success', 'تم حذف الرسالة بنجاح.');
    }
}
