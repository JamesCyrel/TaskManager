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
        // Only employees should be assignable to tasks (admins create tasks, not receive them)
        $users = User::where('role', 'employee')
            ->select('id', 'name', 'email', 'role')
            ->orderBy('name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $users
        ], 200);
    }
}

