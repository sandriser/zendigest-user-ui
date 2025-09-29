import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json({ 
        valid: false, 
        error: 'URL is required' 
      }, { status: 400 });
    }

    // Fetch the feed
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Digest-Bot/1.0)',
        'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml'
      },
      signal: AbortSignal.timeout(10000) // 10 second timeout
    });

    if (!response.ok) {
      return NextResponse.json({ 
        valid: false, 
        error: `HTTP ${response.status}: ${response.statusText}` 
      });
    }

    const contentType = response.headers.get('content-type') || '';
    const content = await response.text();

    // Check if it's XML-based
    if (!contentType.includes('xml') && !content.trim().startsWith('<?xml') && !content.includes('<rss') && !content.includes('<feed')) {
      return NextResponse.json({ 
        valid: false, 
        error: 'URL does not return XML content' 
      });
    }

    // Basic RSS/Atom structure validation
    const isRSS = content.includes('<rss') && content.includes('<channel>');
    const isAtom = content.includes('<feed') && (content.includes('xmlns="http://www.w3.org/2005/Atom"') || content.includes("xmlns='http://www.w3.org/2005/Atom'"));
    
    if (!isRSS && !isAtom) {
      return NextResponse.json({ 
        valid: false, 
        error: 'Content is not a valid RSS or Atom feed' 
      });
    }

    // Extract feed info for verification
    let feedTitle = 'Unknown Feed';
    if (isRSS) {
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) feedTitle = titleMatch[1];
    } else if (isAtom) {
      const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (titleMatch) feedTitle = titleMatch[1];
    }

    return NextResponse.json({ 
      valid: true, 
      feedTitle: feedTitle.trim(),
      feedType: isRSS ? 'RSS' : 'Atom'
    });

  } catch (error) {
    console.error('Feed validation error:', error);
    return NextResponse.json({ 
      valid: false, 
      error: 'Failed to fetch or parse feed' 
    }, { status: 500 });
  }
}
