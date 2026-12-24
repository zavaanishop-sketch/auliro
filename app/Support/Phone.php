<?php

namespace App\Support;

final class Phone
{
    private const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    private const ASCII_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

    public static function toAsciiDigits(string $input): string
    {
        return str_replace(self::BANGLA_DIGITS, self::ASCII_DIGITS, $input);
    }

    public static function normalizeBangladesh(?string $phone): ?string
    {
        if ($phone === null) {
            return null;
        }

        $digits = preg_replace('/[^\d+]/', '', self::toAsciiDigits(trim($phone))) ?? '';
        if ($digits === '') {
            return null;
        }

        if (str_starts_with($digits, '+880')) {
            $digits = '0'.substr($digits, 4);
        } elseif (str_starts_with($digits, '880')) {
            $digits = '0'.substr($digits, 3);
        } elseif (str_starts_with($digits, '1') && strlen($digits) === 10) {
            $digits = '0'.$digits;
        }

        if (preg_match('/^01[3-9]\d{8}$/', $digits) === 1) {
            return '+88'.$digits;
        }

        return null;
    }

    public static function isValidBangladesh(?string $phone): bool
    {
        return self::normalizeBangladesh($phone) !== null;
    }
}
