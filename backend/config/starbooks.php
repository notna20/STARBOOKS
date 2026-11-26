<?php

return [
    'accounts' => [
        [
            'name' => 'Teacher',
            'email' => 'teacher@school.edu.ph',
            'role' => 'teacher',
            'password' => env('STARBOOKS_TEACHER_PASSWORD'),
        ],
        [
            'name' => 'School Administrator',
            'email' => 'schooladmin@school.edu.ph',
            'role' => 'school_admin',
            'password' => env('STARBOOKS_SCHOOL_ADMIN_PASSWORD'),
        ],
        [
            'name' => 'Student',
            'email' => 'student@school.edu.ph',
            'role' => 'student',
            'password' => env('STARBOOKS_STUDENT_PASSWORD'),
        ],
        [
            'name' => 'System Administrator',
            'email' => 'systemadmin@school.edu.ph',
            'role' => 'system_admin',
            'password' => env('STARBOOKS_SYSTEM_ADMIN_PASSWORD'),
        ],
    ],
];
