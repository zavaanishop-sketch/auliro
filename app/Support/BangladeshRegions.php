<?php

namespace App\Support;

final class BangladeshRegions
{
    /**
     * Editable default district/zone seed list for Bangladesh.
     *
     * @return array<int, string>
     */
    public static function districts(): array
    {
        return [
            'Dhaka',
            'Gazipur',
            'Narayanganj',
            'Savar',
            'Keraniganj',
            'Chattogram',
            'Sylhet',
            'Rajshahi',
            'Khulna',
            'Barishal',
            'Rangpur',
            'Mymensingh',
            'Cumilla',
            'Bogura',
            'Cox\'s Bazar',
            'Jessore',
            'Dinajpur',
            'Tangail',
            'Feni',
            'Noakhali',
            'Brahmanbaria',
            'Pabna',
            'Sirajganj',
            'Faridpur',
            'Kushtia',
            'Narsingdi',
            'Manikganj',
            'Munshiganj',
        ];
    }

    /**
     * @return array<string, array<int, string>>
     */
    public static function areasByDistrict(): array
    {
        return [
            'Dhaka' => [
                'Dhanmondi',
                'Gulshan',
                'Banani',
                'Uttara',
                'Mirpur',
                'Mohammadpur',
                'Bashundhara R/A',
                'Badda',
                'Motijheel',
                'Khilgaon',
                'Rampura',
                'Tejgaon',
                'Old Dhaka',
            ],
            'Gazipur' => ['Tongi', 'Joydebpur', 'Gazipur Sadar', 'Kaliakoir'],
            'Narayanganj' => ['Narayanganj Sadar', 'Fatullah', 'Siddhirganj', 'Rupganj'],
            'Savar' => ['Savar Bazar', 'Ashulia', 'Hemayetpur'],
            'Chattogram' => ['Agrabad', 'GEC Circle', 'Nasirabad', 'Panchlaish', 'Halishahar'],
            'Sylhet' => ['Zindabazar', 'Amberkhana', 'Subidbazar', 'Uposhohor'],
            'Rajshahi' => ['Shaheb Bazar', 'Boalia', 'Motihar'],
            'Khulna' => ['Sonadanga', 'Khalishpur', 'Khulna Sadar'],
        ];
    }
}
