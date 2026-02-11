<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Employee-specific task updates
Broadcast::channel('tasks.user.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Admin receives all task updates
Broadcast::channel('tasks.admin', function ($user) {
    return $user->role === 'admin';
});
