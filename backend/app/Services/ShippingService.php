<?php

namespace App\Services;

class ShippingService
{
    /**
     * Base shipping calculation.
     * In production, this can be hooked into RajaOngkir / Biteship / JNE API.
     */
    public function calculateShippingCost(string $destinationCity, int $totalWeightGrams, string $courier = 'jne'): array
    {
        // Convert weight to kg, rounding up to nearest kg (minimum 1kg)
        $weightKg = max(1, (int) ceil($totalWeightGrams / 1000));

        // Base rate per kg depending on city/region tier
        $baseRatePerKg = 15000; // default standard Jabodetabek / Java

        $normalizedCity = strtolower(trim($destinationCity));
        if (str_contains($normalizedCity, 'jakarta') || str_contains($normalizedCity, 'depok') || str_contains($normalizedCity, 'tangerang') || str_contains($normalizedCity, 'bekasi')) {
            $baseRatePerKg = 10000;
        } elseif (str_contains($normalizedCity, 'surabaya') || str_contains($normalizedCity, 'bandung') || str_contains($normalizedCity, 'semarang') || str_contains($normalizedCity, 'yogyakarta')) {
            $baseRatePerKg = 15000;
        } elseif (str_contains($normalizedCity, 'medan') || str_contains($normalizedCity, 'makassar') || str_contains($normalizedCity, 'denpasar') || str_contains($normalizedCity, 'palembang')) {
            $baseRatePerKg = 25000;
        } else {
            $baseRatePerKg = 35000; // outer islands
        }

        $cost = $baseRatePerKg * $weightKg;

        return [
            'courier' => strtoupper($courier),
            'service' => 'REG',
            'weight_grams' => $totalWeightGrams,
            'weight_kg' => $weightKg,
            'cost' => $cost,
            'estimated_days' => '2-3',
        ];
    }
}
