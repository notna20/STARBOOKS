<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    use HasFactory;

    protected $table = 'announcements';

    protected $fillable = [
        'section_id',
        'author_id',
        'type',
        'module_id',
        'body_text',
        'school_id',
    ];

    public function section()
    {
        return $this->belongsTo(ClassSection::class, 'section_id');
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function module()
    {
        return $this->belongsTo(DataModule::class, 'module_id');
    }

    public function comments()
    {
        return $this->hasMany(CommentThread::class, 'announcement_id');
    }
}
