import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get('lat')
  const lng = searchParams.get('lng')
  const score = searchParams.get('score')
  const address = searchParams.get('address')

  // Generate HTML for PDF
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', sans-serif; color: #1a0b2e; line-height: 1.4; }
        .header { background: #1a0b2e; color: white; padding: 40px; }
        .header h1 { margin: 0; font-size: 32px; text-transform: uppercase; letter-spacing: 0.05em; }
        .header p { margin: 10px 0 0 0; opacity: 0.8; font-size: 14px; }
        .content { padding: 40px; }
        .score-box { border: 4px solid #1a0b2e; padding: 30px; text-align: center; margin: 30px 0; }
        .score-number { font-size: 72px; font-weight: bold; color: #1a0b2e; line-height: 1; }
        .score-label { text-transform: uppercase; letter-spacing: 0.2em; font-size: 12px; color: #6b4c8f; margin-top: 10px; }
        .section { margin: 30px 0; border-top: 1px solid #ddd; padding-top: 20px; }
        .section h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; color: #1a0b2e; margin-bottom: 15px; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0ebf8; font-size: 14px; }
        .detail-label { color: #6b4c8f; }
        .footer { background: #f0ebf8; padding: 20px 40px; margin-top: 60px; font-size: 11px; color: #6b4c8f; text-align: center; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Direins Intelligence</h1>
        <p>Location Analysis Report • Generated ${new Date().toLocaleDateString('en-MY')}</p>
      </div>
      
      <div class="content">
        <div class="score-box">
          <div class="score-number">${score}</div>
          <div class="score-label">Attractiveness Score</div>
        </div>
        
        <div class="section">
          <h2>Location Details</h2>
          <div class="detail-row">
            <span class="detail-label">Address</span>
            <span>${decodeURIComponent(address || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Coordinates</span>
            <span>${lat}, ${lng}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Analysis Date</span>
            <span>${new Date().toLocaleString()}</span>
          </div>
        </div>
        
        <div class="section">
          <h2>Methodology</h2>
          <p style="font-size: 13px; color: #4a306d; line-height: 1.6;">
            This score is calculated based on foot traffic analysis, demographic alignment, 
            competition density, and accessibility metrics derived from DOSM Malaysia and GSTF data.
          </p>
        </div>
      </div>
      
      <div class="footer">
        CONFIDENTIAL • Digital Retail Intelligence System • Direins Technologies Sdn Bhd
      </div>
    </body>
    </html>
  `

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
      'Content-Disposition': `attachment; filename="direins-location-report-${Date.now()}.html"`
    }
  })
}
