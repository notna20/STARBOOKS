<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SystemActivityLog extends Model
{
    protected $fillable = ['actor_id', 'message'];

    public function actor()
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
