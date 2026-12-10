<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class School extends Model
{
    protected $fillable = ['name', 'domain', 'status'];

    public function users()
    {
        return $this->hasMany(User::class);
    }
}
