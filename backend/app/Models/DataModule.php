<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $title
 * @property string|null $description
 * @property string $grade_level
 * @property string $subject
 * @property string $file_name
 * @property string $file_type
 * @property string|null $file_size
 * @property string|null $file_path
 * @property array|null $slides
 * @property string $status
 * @property int|null $uploaded_by
 */
class DataModule extends Model
{
    use HasFactory;

    protected $table = 'data_modules';

    protected $fillable = [
        'title',
        'description',
        'grade_level',
        'subject',
        'file_name',
        'file_type',
        'file_size',
        'file_path',
        'dost_cloud_url',
        'slides',
        'status',
        'uploaded_by',
    ];

    public function toModuleArray(?string $downloadBasePath = null): array
    {
        $fileUrl = $this->dost_cloud_url ?: null;
        if ($this->file_path) {
            if (str_starts_with($this->file_path, 'http://') || str_starts_with($this->file_path, 'https://')) {
                $fileUrl = $this->file_path;
            } else {
                $base = $downloadBasePath ?? '/api/modules';
                $fileUrl = "{$base}/{$this->id}/download";
            }
        }

        return [
            'id' => $this->id,
            'module_id' => $this->id,
            'title' => $this->title,
            'description' => $this->description ?? '',
            'grade_level' => $this->grade_level,
            'subject' => $this->subject,
            'file_name' => $this->file_name,
            'file_type' => strtoupper($this->file_type),
            'file_size' => $this->file_size ?? '',
            'file_url' => $fileUrl,
            'dost_cloud_url' => $this->dost_cloud_url,
            'slides' => $this->slides,
            'status' => $this->status,
            'uploader_role' => $this->uploader?->role,
            'source_label' => $this->uploader?->role === 'system_admin' || ! $this->uploaded_by
                ? 'DOST-STII'
                : 'School / Teacher Admin',
            'created_at' => $this->created_at?->toDateTimeString(),
            'updated_at' => $this->updated_at?->toDateString(),
        ];
    }

    protected $casts = [
        'slides' => 'array',
    ];

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
