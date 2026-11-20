<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class PreprovisionedAccountsSeeder extends Seeder
{
    public function run()
    {
        $accounts = config('starbooks.accounts');

        foreach ($accounts as $account) {
            if (! is_string($account['password']) || strlen($account['password']) < 12) {
                throw new RuntimeException(
                    "Set a unique password of at least 12 characters for {$account['email']} in backend/.env."
                );
            }
        }

        $passwords = array_column($accounts, 'password');

        if (count(array_unique($passwords)) !== count($passwords)) {
            throw new RuntimeException('Each pre-provisioned Starbooks account must have a different password.');
        }

        foreach ($accounts as $account) {
            $user = User::firstOrNew(['email' => $account['email']]);
            $isNewUser = ! $user->exists;

            $user->name = $account['name'];
            $user->role = $account['role'];

            if ($isNewUser) {
                $user->password = Hash::make($account['password']);
            }

            $user->save();
        }
    }
}
