<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    /**
     * List all employees (for the assignment dropdown).
     * 
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        // Get all users (you can filter by role if needed)
        // For now, returning all users as the requirement says "employees"
        // In a real scenario, you might want to filter: ->where('role', 'employee')
        $users = User::select('id', 'name', 'email', 'role')
                    ->orderBy('name')
                    ->get();

        return response()->json([
            'success' => true,
            'data' => $users
        ], 200);
    }
}

