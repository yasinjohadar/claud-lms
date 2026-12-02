<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TeamMember;
use App\Services\TeamMemberService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TeamMemberController extends Controller
{
    public function __construct(
        protected TeamMemberService $teamService
    ) {}

    public function index(Request $request)
    {
        ['members' => $members, 'stats' => $stats] = $this->buildIndexData($request);

        return Inertia::render('Admin/TeamMembers/Index', [
            'members' => $members,
            'stats' => $stats,
            'filters' => [
                'search' => $request->input('search', ''),
                'team_group' => $request->input('team_group', ''),
                'source' => $request->input('source', ''),
                'status' => $request->input('status', ''),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/TeamMembers/Create', [
            'roleFilters' => $this->teamService->roleFilterOptions(),
            'socialPlatforms' => TeamMember::SOCIAL_PLATFORMS,
            'teamGroups' => TeamMember::TEAM_GROUPS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->teamService->validatePayload($request);
        $this->teamService->store($validated, $request->file('avatar_file'));

        return redirect()
            ->route('admin.team-members.index')
            ->with('success', 'تم إضافة عضو الفريق بنجاح');
    }

    public function edit(TeamMember $teamMember)
    {
        $teamMember->load('user');

        return Inertia::render('Admin/TeamMembers/Edit', [
            'member' => $teamMember,
            'roleFilters' => $this->teamService->roleFilterOptions(),
            'socialPlatforms' => TeamMember::SOCIAL_PLATFORMS,
            'teamGroups' => TeamMember::TEAM_GROUPS,
        ]);
    }

    public function update(Request $request, TeamMember $teamMember): RedirectResponse
    {
        $validated = $this->teamService->validatePayload($request, true, $teamMember);
        $this->teamService->update($teamMember, $validated, $request->file('avatar_file'));

        return redirect()
            ->route('admin.team-members.index')
            ->with('success', 'تم تحديث عضو الفريق بنجاح');
    }

    public function destroy(TeamMember $teamMember): RedirectResponse
    {
        $this->teamService->destroy($teamMember);

        return redirect()
            ->route('admin.team-members.index')
            ->with('success', 'تم حذف عضو الفريق بنجاح');
    }

    public function usersPicker(Request $request): JsonResponse
    {
        return response()->json([
            'users' => $this->teamService->usersForPicker(
                $request->query('role'),
                $request->query('search')
            ),
        ]);
    }

    /**
     * @return array{members: \Illuminate\Contracts\Pagination\LengthAwarePaginator, stats: array<string, int>}
     */
    private function buildIndexData(Request $request): array
    {
        $query = TeamMember::query()->with('user');

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('role_title', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($uq) => $uq->where('name', 'like', "%{$search}%"));
            });
        }

        if ($request->filled('team_group') && in_array($request->team_group, TeamMember::TEAM_GROUPS, true)) {
            $query->where('team_group', $request->team_group);
        }

        if ($request->filled('status')) {
            $query->where('is_published', $request->status === 'published');
        }

        if ($request->filled('source')) {
            if ($request->source === 'user') {
                $query->whereNotNull('user_id');
            } elseif ($request->source === 'manual') {
                $query->whereNull('user_id');
            }
        }

        $members = $query->orderBy('sort_order')->orderBy('id')->paginate(20)->withQueryString();

        $stats = [
            'total' => TeamMember::count(),
            'published' => TeamMember::where('is_published', true)->count(),
            'instructors' => TeamMember::where('team_group', 'instructor')->count(),
            'linked' => TeamMember::whereNotNull('user_id')->count(),
            'filtered' => $members->total(),
        ];

        return compact('members', 'stats');
    }
}
