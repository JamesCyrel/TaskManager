<?php

namespace App\Http\Controllers;

use App\Events\TaskChanged;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Validator;

class TaskController extends Controller
{
    /**
     * Get all tasks (for admin dashboard).
     * 
     * @return JsonResponse
     */
    public function index(): JsonResponse
    {
        // Get all tasks with their assigned users
        $tasks = Task::with('users:id,name,role')->get();

        return response()->json([
            'success' => true,
            'data' => $tasks
        ], 200);
    }

    /**
     * Create a new task and assign it to multiple users.
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:pending,in_progress,completed',
            'user_ids' => 'required|array',
            'user_ids.*' => 'exists:users,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        // Create the task
        $task = Task::create([
            'title' => $request->title,
            'description' => $request->description,
            'status' => $request->status ?? 'pending',
        ]);

        // Sync users to the task (Many-to-Many relationship)
        // This will attach the users and remove any that aren't in the array
        $task->users()->sync($request->user_ids);

        // Load the users relationship for the response
        $task->load('users:id,name,role');

        // Broadcast to admins
        broadcast(new TaskChanged($task->id, 'created', $task->status));

        // Broadcast to assigned employees only (no polling needed)
        foreach ($request->user_ids as $userId) {
            broadcast(new TaskChanged($task->id, 'assigned', $task->status, (int) $userId));
        }

        return response()->json([
            'success' => true,
            'message' => 'Task created and assigned successfully',
            'data' => $task
        ], 201);
    }

    /**
     * Update the status of a task.
     * 
     * @param Request $request
     * @param int $id
     * @return JsonResponse
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,in_progress,completed',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        $task = Task::find($id);

        if (!$task) {
            return response()->json([
                'success' => false,
                'message' => 'Task not found'
            ], 404);
        }

        $task->update([
            'status' => $request->status
        ]);

        // Load the users relationship for the response
        $task->load('users:id,name,role');

        // Broadcast to admins
        broadcast(new TaskChanged($task->id, 'status_updated', $task->status));

        // Broadcast to all assigned employees
        foreach ($task->users as $user) {
            broadcast(new TaskChanged($task->id, 'status_updated', $task->status, (int) $user->id));
        }

        return response()->json([
            'success' => true,
            'message' => 'Task status updated successfully',
            'data' => $task
        ], 200);
    }

    /**
     * Fetch tasks assigned to a specific user.
     * 
     * @param int $userId
     * @return JsonResponse
     */
    public function getUserTasks(int $userId): JsonResponse
    {
        $user = User::find($userId);

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'User not found'
            ], 404);
        }

        // Get all tasks assigned to this user through the Many-to-Many relationship
        $tasks = $user->tasks()->with('users:id,name,role')->get();

        return response()->json([
            'success' => true,
            'data' => $tasks
        ], 200);
    }
}

