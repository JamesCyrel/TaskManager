<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TaskChanged implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public int $taskId,
        public string $action,
        public string $status,
        public ?int $userId = null,
    ) {}

    public function broadcastOn(): PrivateChannel
    {
        // If userId is provided, broadcast to that employee's private channel;
        // otherwise broadcast to admins.
        if ($this->userId) {
            return new PrivateChannel("tasks.user.{$this->userId}");
        }

        return new PrivateChannel('tasks.admin');
    }

    public function broadcastAs(): string
    {
        return 'TaskChanged';
    }

    public function broadcastWith(): array
    {
        return [
            'task_id' => $this->taskId,
            'action' => $this->action,
            'status' => $this->status,
        ];
    }
}


