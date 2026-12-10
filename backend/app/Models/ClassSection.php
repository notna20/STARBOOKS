<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ClassSection extends Model
{
    use HasFactory;

    protected $table = 'class_sections';

    protected $fillable = [
        'class_name',
        'theme_id',
        'created_by',
        'school_id',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function roster()
    {
        return $this->hasMany(SectionRoster::class, 'section_id');
    }

    public function students()
    {
        return $this->belongsToMany(User::class, 'section_roster', 'section_id', 'user_id')
            ->withPivot('enrolled_at');
    }

    public function sectionModules()
    {
        return $this->hasMany(SectionModule::class, 'section_id');
    }

    public function modules()
    {
        return $this->belongsToMany(DataModule::class, 'section_module', 'section_id', 'module_id')
            ->withPivot(['assigned_by', 'assigned_at']);
    }

    public function announcements()
    {
        return $this->hasMany(Announcement::class, 'section_id');
    }
}
