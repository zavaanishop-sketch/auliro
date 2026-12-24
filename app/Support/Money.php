<?php

namespace App\Support;

final class Money
{
    public static function format(int $minor, string $currency = 'BDT', bool $showZeroDecimals = false): string
    {
        $symbol = $currency === 'BDT' ? '৳' : $currency.' ';
        $isNegative = $minor < 0;
        $abs = abs($minor);
        $whole = intdiv($abs, 100);
        $fraction = $abs % 100;

        $formattedWhole = self::formatIndianGrouping($whole);
        $value = ($fraction > 0 || $showZeroDecimals)
            ? $formattedWhole.'.'.str_pad((string) $fraction, 2, '0', STR_PAD_LEFT)
            : $formattedWhole;

        return ($isNegative ? '-' : '').$symbol.$value;
    }

    public static function formatIndianGrouping(int $number): string
    {
        $str = (string) $number;
        if (strlen($str) <= 3) {
            return $str;
        }

        $lastThree = substr($str, -3);
        $rest = substr($str, 0, -3);
        $rest = preg_replace('/\B(?=(\d{2})+(?!\d))/', ',', $rest) ?? $rest;

        return $rest.','.$lastThree;
    }

    public static function toMinor(string|int|float $major): int
    {
        $normalized = Phone::toAsciiDigits(trim((string) $major));
        $normalized = str_replace([',', '৳', 'BDT', ' '], '', $normalized);
        if ($normalized === '' || ! is_numeric($normalized)) {
            return 0;
        }

        return (int) round(((float) $normalized) * 100);
    }

    /**
     * Deterministically allocate a total integer amount across weighted lines using largest-remainder.
     *
     * @param  array<int, int>  $weights  Map of line index/id => non-negative weight (e.g. line subtotal minor)
     * @return array<int, int>  Map of line index/id => allocated minor amount
     */
    public static function allocate(int $totalMinor, array $weights): array
    {
        $sumWeights = array_sum($weights);
        if ($totalMinor <= 0 || $sumWeights <= 0 || empty($weights)) {
            return array_fill_keys(array_keys($weights), 0);
        }

        $allocations = [];
        $remainders = [];
        $allocatedSum = 0;

        foreach ($weights as $key => $weight) {
            if ($weight <= 0) {
                $allocations[$key] = 0;
                $remainders[$key] = -1;
                continue;
            }
            $exactNumerator = $totalMinor * $weight;
            $base = intdiv($exactNumerator, $sumWeights);
            $rem = $exactNumerator % $sumWeights;

            $allocations[$key] = $base;
            $remainders[$key] = $rem;
            $allocatedSum += $base;
        }

        $leftover = $totalMinor - $allocatedSum;
        if ($leftover > 0) {
            arsort($remainders);
            foreach (array_keys($remainders) as $key) {
                if ($leftover <= 0) {
                    break;
                }
                if ($remainders[$key] < 0) {
                    continue;
                }
                $allocations[$key]++;
                $leftover--;
            }
        }

        return $allocations;
    }
}
