import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { readFile } from 'fs/promises';
import { join } from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; fileId: string }> }
) {
  try {
    const { id, fileId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read projects
    try {
      const canReadProjects = await hasPermission('projects.read');
      if (!canReadProjects) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Get file record from database
    const { data: fileRecord, error } = await supabase
      .from('project_files')
      .select('file_name, file_path, file_type, file_size')
      .eq('id', fileId)
      .eq('project_id', id)
      .single();

    if (error || !fileRecord) {
      console.error('Error fetching file record:', error);
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Read file from filesystem
    const filePath = join(process.cwd(), 'public', fileRecord.file_path);
    const fileBuffer = await readFile(filePath);

    // Determine if file is previewable
    const fileType = fileRecord.file_type?.toLowerCase() || '';
    const isPreviewable = 
      fileType.startsWith('image/') || 
      fileType === 'application/pdf' || 
      fileType.startsWith('text/');

    // Set appropriate headers for preview
    const headers: Record<string, string> = {
      'Content-Type': fileRecord.file_type || 'application/octet-stream',
      'Content-Length': fileBuffer.length.toString(),
      'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    };

    // For previewable files, don't force download
    if (isPreviewable) {
      headers['Content-Disposition'] = `inline; filename="${fileRecord.file_name}"`;
    } else {
      headers['Content-Disposition'] = `attachment; filename="${fileRecord.file_name}"`;
    }

    // Add CORS headers for cross-origin requests
    headers['Access-Control-Allow-Origin'] = '*';
    headers['Access-Control-Allow-Methods'] = 'GET';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';

    return new NextResponse(fileBuffer as BodyInit, {
      headers,
    });

  } catch (error) {
    console.error('Error in file preview:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
