<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MediaController extends Controller
{
    private function authorizeMedia(Request $request): void
    {
        $user = $request->user();
        if (! $user || (! $user->hasPermission('products.manage') && ! $user->hasPermission('content.manage'))) {
            abort(403, 'You do not have permission to manage the media library.');
        }
    }

    public function index(Request $request): Response
    {
        $this->authorizeMedia($request);

        $query = Media::query()->latest('id');

        if ($search = trim((string) $request->query('q', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('filename', 'like', "%{$search}%")
                    ->orWhere('alt_text', 'like', "%{$search}%")
                    ->orWhere('path', 'like', "%{$search}%");
            });
        }

        $type = (string) $request->query('type', '');
        if ($type === 'image') {
            $query->where('mime_type', 'like', 'image/%')->where('mime_type', 'not like', '%svg%');
        } elseif ($type === 'svg') {
            $query->where('mime_type', 'like', '%svg%');
        }

        $view = $request->query('view') === 'list' ? 'list' : 'grid';

        $items = $query->paginate(40)->withQueryString()->through(fn (Media $m) => [
            'id' => $m->id,
            'url' => $m->url,
            'path' => $m->path,
            'filename' => $m->filename,
            'mime_type' => $m->mime_type,
            'size_bytes' => $m->size_bytes,
            'size_label' => $this->humanSize((int) $m->size_bytes),
            'width' => $m->width,
            'height' => $m->height,
            'alt_text' => $m->alt_text ?? '',
            'caption' => $m->caption ?? '',
            'created_at' => $m->created_at?->timezone('Asia/Dhaka')->format('d M Y, h:i A'),
        ]);

        return Inertia::render('Admin/Media/Index', [
            'media' => $items,
            'filters' => [
                'q' => (string) $request->query('q', ''),
                'type' => $type,
                'view' => $view,
            ],
            'counts' => [
                'all' => Media::query()->count(),
                'images' => Media::query()->where('mime_type', 'like', 'image/%')->where('mime_type', 'not like', '%svg%')->count(),
                'svg' => Media::query()->where('mime_type', 'like', '%svg%')->count(),
            ],
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizeMedia($request);

        return Inertia::render('Admin/Media/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorizeMedia($request);

        $request->validate([
            'files' => ['required', 'array', 'min:1', 'max:20'],
            'files.*' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif,svg', 'max:10240'],
        ]);

        $subDir = 'images/uploads/'.now('Asia/Dhaka')->format('Y/m');
        $absDir = public_path($subDir);
        if (! File::isDirectory($absDir)) {
            File::makeDirectory($absDir, 0755, true);
        }

        $uploaded = 0;
        foreach ($request->file('files', []) as $file) {
            $origName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
            $ext = strtolower($file->getClientOriginalExtension() ?: 'jpg');
            $safeName = Str::slug($origName) ?: 'media';
            $filename = $safeName.'-'.Str::lower(Str::random(5)).'.'.$ext;
            $mime = $file->getMimeType() ?: 'image/'.$ext;
            $sizeBytes = $file->getSize() ?: 0;

            $file->move($absDir, $filename);
            $fullPath = $absDir.DIRECTORY_SEPARATOR.$filename;
            $info = @getimagesize($fullPath);

            Media::query()->create([
                'disk' => 'public',
                'path' => '/'.$subDir.'/'.$filename,
                'filename' => $filename,
                'mime_type' => $mime,
                'size_bytes' => $sizeBytes,
                'width' => $info[0] ?? null,
                'height' => $info[1] ?? null,
                'alt_text' => Str::headline($origName),
                'caption' => null,
                'uploaded_by' => $request->user()?->id,
            ]);
            $uploaded++;
        }

        return redirect()->route('admin.media.index')->with('success', "{$uploaded} media file(s) uploaded to Library.");
    }

    public function update(Request $request, Media $media): RedirectResponse
    {
        $this->authorizeMedia($request);

        $data = $request->validate([
            'alt_text' => ['nullable', 'string', 'max:255'],
            'caption' => ['nullable', 'string', 'max:500'],
        ]);

        $media->update([
            'alt_text' => $data['alt_text'] ?? null,
            'caption' => $data['caption'] ?? null,
        ]);

        return back()->with('success', 'Media details updated.');
    }

    public function destroy(Request $request, Media $media): RedirectResponse
    {
        $this->authorizeMedia($request);

        if (str_starts_with($media->path, '/images/uploads/')) {
            $abs = public_path(ltrim($media->path, '/'));
            if (is_file($abs)) {
                @unlink($abs);
            }
        }

        $media->delete();

        return back()->with('success', 'Media item deleted from Library.');
    }

    private function humanSize(int $bytes): string
    {
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 1).' MB';
        }
        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 0).' KB';
        }

        return $bytes.' B';
    }
}
