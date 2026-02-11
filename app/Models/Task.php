<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'description',
        'status',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'status' => 'string',
    ];

    /**
     * The users that are assigned to this task.
     * 
     * This defines a Many-to-Many relationship between Tasks and Users
     * through the task_user pivot table.
     */
    public function users()
    {
        return $this->belongsToMany(User::class, 'task_user')
                    ->withTimestamps();
    }
}

