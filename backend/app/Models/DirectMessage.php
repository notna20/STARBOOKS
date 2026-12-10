<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DirectMessage extends Model
{
    protected $table = 'messages';

    protected $fillable = ['sender_id', 'receiver_id', 'body', 'is_read', 'school_id'];

    protected $casts = ['is_read' => 'boolean'];

    public function sender() { return $this->belongsTo(User::class, 'sender_id'); }
    public function receiver() { return $this->belongsTo(User::class, 'receiver_id'); }
}
