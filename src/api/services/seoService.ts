import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';
import * as fs from 'fs';
import * as path from 'path';

export async function renderLandingPageToHtml(landingPageId: string): Promise<string> {
  const pool = await getDbPool();
  
  const result = await pool.request()
    .input('id', sql.UniqueIdentifier, landingPageId)
    .query('SELECT * FROM landing_page WHERE id = @id');

  if (result.recordset.length === 0) {
    throw new Error('Landing page not found');
  }

  const page = result.recordset[0];
  const template = page.template ? JSON.parse(page.template) : {};

  // Simple HTML template rendering
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${page.title}</title>
    <link rel="preconnect" href="https://rsms.me">
    <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: 'Inter', sans-serif; }
    </style>
</head>
<body class="bg-gray-50">
    ${renderBlocks(template.blocks || [])}
    ${renderForm(page)}
</body>
</html>`;

  return html;
}

function renderBlocks(blocks: any[]): string {
  return blocks.map(block => {
    switch (block.type) {
      case 'hero':
        return `
          <section class="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h1 class="text-4xl md:text-6xl font-bold mb-4">${block.headline || 'Welcome'}</h1>
              <p class="text-xl md:text-2xl mb-8">${block.subheadline || ''}</p>
            </div>
          </section>
        `;
      case 'features':
        return `
          <section class="py-16 bg-white">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                ${(block.items || []).map((item: any) => `
                  <div class="text-center">
                    <h3 class="text-xl font-semibold mb-2">${item.title || ''}</h3>
                    <p class="text-gray-600">${item.text || ''}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        `;
      default:
        return '';
    }
  }).join('');
}

function renderForm(page: any): string {
  const minBudget = page.min_budget || 0;
  const enforceMin = page.enforce_min_budget || false;

  return `
    <section class="py-16 bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8">
          <h2 class="text-2xl font-bold mb-6 text-gray-900">Request Consultation</h2>
          <form id="leadForm" class="space-y-4">
            <input type="hidden" name="landing_page_id" value="${page.id}">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input type="text" name="name" required class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input type="tel" name="phone" required pattern="[0-9]{10,15}" class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" name="email" class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200" />
            </div>
            ${page.city ? `<input type="hidden" name="city" value="${page.city}">` : `
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">City</label>
              <input type="text" name="city" class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200" />
            </div>
            `}
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
              <select name="property_type" class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200">
                <option value="">Select...</option>
                <option value="1BHK">1BHK</option>
                <option value="2BHK">2BHK</option>
                <option value="3BHK">3BHK</option>
                <option value="4BHK+">4BHK+</option>
                <option value="Villa">Villa</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Budget (₹) *</label>
              <input type="number" name="budget" required ${enforceMin ? `min="${minBudget}"` : ''} class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200" />
              ${enforceMin && minBudget > 0 ? `<p class="text-xs text-gray-500 mt-1">Minimum budget: ₹${(minBudget / 100000).toFixed(1)}L</p>` : ''}
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Requirement</label>
              <textarea name="requirement" rows="3" class="w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-200"></textarea>
            </div>
            <button type="submit" class="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-300">
              Submit Request
            </button>
          </form>
        </div>
      </div>
    </section>
    <script>
      document.getElementById('leadForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData);
        data.budget = parseInt(data.budget);
        
        try {
          const res = await fetch('/api/leads/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const result = await res.json();
          if (result.success) {
            window.location.href = '/thank-you?lead_id=' + result.data.id;
          } else {
            alert('Error: ' + (result.error || 'Failed to submit'));
          }
        } catch (err) {
          alert('Network error. Please try again.');
        }
      });
    </script>
  `;
}

export async function savePublishedPage(slug: string, html: string, baseUrl: string): Promise<string> {
  const storagePath = process.env.STORAGE_LOCAL_PATH || './storage';
  const landingDir = path.join(storagePath, 'landing');
  
  if (!fs.existsSync(landingDir)) {
    fs.mkdirSync(landingDir, { recursive: true });
  }

  const filePath = path.join(landingDir, `${slug}.html`);
  fs.writeFileSync(filePath, html, 'utf8');

  const url = `${baseUrl}/landing/${slug}.html`;
  logger.info({ slug, filePath, url }, 'Landing page published');

  return url;
}

