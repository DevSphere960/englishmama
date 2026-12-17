"""Adds FilePond to your two admin pages and routes. Run once from the project folder."""
import re
import shutil
from pathlib import Path

STORIES = Path('resources/js/pages/admin/Stories.vue')
SHEETS = Path('resources/js/pages/admin/Worksheets.vue')
ROUTES = Path('routes/web.php')


def sub(text, pattern, new, label):
    text, count = re.subn(pattern, lambda m: new(m), text, count=1)
    if count != 1:
        raise SystemExit(f'Could not find: {label}. Nothing was changed.')
    return text


def uploader(folder, accept, field):
    return (f'<FileUploader :key="session" folder="{folder}" accept="{accept}" '
            f'@uploaded="(url) => (form.{field} = url)" @busy="(n) => (busy += n)" />')


def common(text):
    text = sub(text, r"import AdmModal from '@/components/admin/AdmModal.vue';",
               lambda m: m[0] + "\nimport FileUploader from '@/components/admin/FileUploader.vue';", 'import')
    text = sub(text, r"const open = ref\(false\);",
               lambda m: m[0] + "\nconst busy = ref(0);\nconst session = ref(0);", 'open')
    text = sub(text, r"form\.clearErrors\(\);",
               lambda m: "session.value++;\n    " + m[0], 'edit()')
    text = sub(text, r':disabled="form\.processing"',
               lambda m: ':disabled="form.processing || busy > 0"', 'save button')
    return text


def file_input(text, input_id, new):
    return sub(text, r'<input\s+id="%s"[\s\S]*?/>' % input_id, lambda m: new, input_id)


stories = common(STORIES.read_text())
stories = file_input(stories, 'st-media-file', uploader(
    'stories/media', '.mp4,.webm,.mov,.m4v,.pdf', 'media_url'))
stories = stories.replace('Up to 500MB MP4', 'Up to 2GB MP4')

sheets = common(SHEETS.read_text())
sheets = file_input(sheets, 'mt-pdf-file', uploader(
    'materials/files', '.pdf,.zip,.mp3,.mp4,.webm,.mov', 'file_url'))
sheets = file_input(sheets, 'mt-trial-file', uploader(
    'materials/trials', '.mp4,.webm,.mov,.m4v', 'trial_video_url'))
sheets = sheets.replace('(up to 500MB)', '(up to 2GB)')

new_routes = r"""
    // Chunked file uploads (FilePond)
    Route::post('/admin/uploads/chunk', [\App\Http\Controllers\ChunkUploadController::class, 'chunk'])->name('admin.uploads.chunk');
    Route::post('/admin/uploads/finish', [\App\Http\Controllers\ChunkUploadController::class, 'finish'])->name('admin.uploads.finish');
    Route::delete('/admin/uploads/{uploadId}', [\App\Http\Controllers\ChunkUploadController::class, 'revert'])->name('admin.uploads.revert');"""
routes = sub(ROUTES.read_text(), r"[^\n]*name\('admin\.settings\.update'\);",
             lambda m: m[0] + "\n" + new_routes, 'settings route')

for path, text in ((STORIES, stories), (SHEETS, sheets), (ROUTES, routes)):
    if 'FileUploader' in path.read_text() or 'ChunkUploadController' in path.read_text():
        print(f'Already updated: {path}')
        continue
    shutil.copy(path, f'{path}.bak')
    path.write_text(text)
    print(f'Updated: {path}')
