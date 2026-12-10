<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AppNotification extends Model
{
    protected $table = 'notifications';

    protected $fillable = ['user_id', 'type', 'title', 'message', 'target_route', 'is_read', 'school_id'];

    protected $casts = ['is_read' => 'boolean'];
}
