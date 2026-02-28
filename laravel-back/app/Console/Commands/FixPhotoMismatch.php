<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class FixPhotoMismatch extends Command
{
    protected $signature = 'photos:fix-mismatch';
    protected $description = 'Find and fix mismatched photo_of_pdl paths in the database vs actual files on disk';

    public function handle()
    {
        $this->info('Scanning for photo mismatches...');
        $this->newLine();

        // Get all records with photo_of_pdl set
        $records = DB::table('hr_info')
            ->whereNotNull('photo_of_pdl')
            ->where('photo_of_pdl', '!=', '')
            ->get(['id', 'last_name', 'first_name', 'photo_of_pdl']);

        // Get all actual files in pdl_photos/
        $actualFiles = Storage::disk('public')->files('pdl_photos');
        $this->info("Found {$records->count()} records with photos and " . count($actualFiles) . " files on disk.");
        $this->newLine();

        $mismatches = [];
        $okCount = 0;

        foreach ($records as $record) {
            $dbPath = $record->photo_of_pdl;

            if (Storage::disk('public')->exists($dbPath)) {
                $okCount++;
            } else {
                $mismatches[] = $record;
                $this->warn("MISMATCH: ID={$record->id} ({$record->last_name}, {$record->first_name})");
                $this->line("  DB path: {$dbPath}");
                $this->line("  File NOT found on disk.");
            }
        }

        // Find orphan files (files not referenced by any DB record)
        $dbPaths = $records->pluck('photo_of_pdl')->toArray();
        $orphans = array_filter($actualFiles, function ($file) use ($dbPaths) {
            return !in_array($file, $dbPaths);
        });

        $this->newLine();
        $this->info("Summary: {$okCount} OK, " . count($mismatches) . " mismatches, " . count($orphans) . " orphan files.");

        if (count($orphans) > 0) {
            $this->newLine();
            $this->info('Orphan files (on disk but not referenced in DB):');
            foreach ($orphans as $orphan) {
                $this->line("  {$orphan}");
            }
        }

        if (count($mismatches) === 0) {
            $this->newLine();
            $this->info('No mismatches found. All photo paths are correct!');
            return 0;
        }

        // Attempt auto-fix: if a record has a missing file but there's exactly one orphan,
        // and there's only one mismatch, try to match them
        if (count($mismatches) === 1 && count($orphans) === 1) {
            $record = $mismatches[0];
            $orphanFile = array_values($orphans)[0];

            $this->newLine();
            $this->warn("Auto-fix suggestion:");
            $this->line("  Update record ID={$record->id}: {$record->photo_of_pdl} → {$orphanFile}");

            if ($this->confirm('Apply this fix?', true)) {
                DB::table('hr_info')
                    ->where('id', $record->id)
                    ->update(['photo_of_pdl' => $orphanFile]);
                $this->info("Fixed! Record ID={$record->id} now points to {$orphanFile}");
            }
        } else if (count($mismatches) > 0 && count($orphans) > 0) {
            $this->newLine();
            $this->warn('Multiple mismatches/orphans detected. Please review manually:');
            $this->line('You can fix individual records with:');
            $this->line('  UPDATE hr_info SET photo_of_pdl = \'pdl_photos/ACTUAL_FILENAME.png\' WHERE id = RECORD_ID;');
        }

        return 0;
    }
}
