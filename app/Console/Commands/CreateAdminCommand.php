<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use App\Support\Phone;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class CreateAdminCommand extends Command
{
    protected $signature = 'auliro:create-admin {--email=} {--name=Administrator} {--phone=} {--password=}';
    protected $description = 'Securely create or promote an Administrator user for Auliro';

    public function handle(): int
    {
        $email = $this->option('email') ?: $this->ask('Admin email address');
        $name = $this->option('name') ?: $this->ask('Admin full name', 'Administrator');
        $phone = $this->option('phone') ?: $this->ask('Bangladesh mobile number (optional)', '');
        $password = $this->option('password') ?: $this->secret('Strong password (min 10 chars)');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Invalid email address.');

            return self::FAILURE;
        }
        if (strlen((string) $password) < 10) {
            $this->error('Password must be at least 10 characters.');

            return self::FAILURE;
        }

        $user = User::query()->updateOrCreate(
            ['email' => strtolower(trim($email))],
            [
                'name' => trim($name),
                'phone' => $phone ?: null,
                'phone_normalized' => $phone ? Phone::normalizeBangladesh($phone) : null,
                'password' => Hash::make($password),
                'is_active' => true,
                'email_verified_at' => now(),
            ]
        );

        $role = Role::query()->where('slug', 'administrator')->first();
        if ($role) {
            $user->roles()->syncWithoutDetaching([$role->id]);
        }

        $this->info("Administrator account ready: {$user->email}");

        return self::SUCCESS;
    }
}
