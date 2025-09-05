<?php

namespace App\Http\Controllers;

use App\Models\JbrRtc;
use Illuminate\Http\Request;

class JbrRtcController extends Controller
{
    public function index(Request $request)
    {
        if ($request->has('jbr_info_id')) {
            return response()->json(JbrRtc::where('jbr_info_id', $request->jbr_info_id)->get());
        }
        return response()->json(JbrRtc::all());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'jbr_info_id' => 'required|integer|exists:jbr_info,id',
            'remanded' => 'required|array|min:1',
            'remanded.*.letter' => 'required|string|max:1',
            'remanded.*.sc' => 'nullable|string|max:150',
            'remanded.*.br' => 'nullable|string|max:150',
        ]);

        $created = [];
        foreach ($validated['remanded'] as $rtc) {
            $created[] = JbrRtc::create([
                'jbr_info_id' => $validated['jbr_info_id'],
                'letter' => $rtc['letter'],
                'sc' => $rtc['sc'] ?? null,
                'br' => $rtc['br'] ?? null,
            ]);
        }

        return response()->json($created, 201);
    }

    public function show($id)
    {
        $rtc = JbrRtc::findOrFail($id);
        return response()->json($rtc);
    }

    public function update(Request $request, $id)
    {
        // Check if this is a bulk update (for edit mode)
        if ($request->has('remanded') && is_array($request->remanded)) {
            $validated = $request->validate([
                'jbr_info_id' => 'required|integer|exists:jbr_info,id',
                'remanded' => 'required|array|min:1',
                'remanded.*.letter' => 'required|string|max:1',
                'remanded.*.sc' => 'nullable|string|max:150',
                'remanded.*.br' => 'nullable|string|max:150',
            ]);

            // Delete existing RTC records for this jbr_info_id
            JbrRtc::where('jbr_info_id', $id)->delete();

            // Create new RTC records
            $created = [];
            foreach ($validated['remanded'] as $rtc) {
                $created[] = JbrRtc::create([
                    'jbr_info_id' => $id,
                    'letter' => $rtc['letter'],
                    'sc' => $rtc['sc'] ?? null,
                    'br' => $rtc['br'] ?? null,
                ]);
            }
            return response()->json($created);
        }

        // Single record update
        $validated = $request->validate([
            'letter' => 'required|string|max:1',
            'sc' => 'nullable|string|max:150',
            'br' => 'nullable|string|max:150',
        ]);

        $rtc = JbrRtc::findOrFail($id);
        $rtc->update($validated);
        return response()->json($rtc);
    }

    public function destroy($id)
    {
        $rtc = JbrRtc::findOrFail($id);
        $rtc->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
