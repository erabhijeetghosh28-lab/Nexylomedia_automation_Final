import { createWorker } from '../lib/queue';
import { renderLandingPageToHtml, savePublishedPage } from '../api/services/seoService';
import { getDbPool, sql } from '../lib/db.mssql';
import { logger } from '../lib/logger';

interface PublishJobData {
  landingPageId: string;
}

export function startSeoPagePublishWorker() {
  const worker = createWorker<PublishJobData>('seo-page-publish', async (job) => {
    const { landingPageId } = job.data;
    logger.info({ landingPageId, jobId: job.id }, 'Publishing landing page');

    try {
      const pool = await getDbPool();
      
      // Get landing page
      const pageResult = await pool.request()
        .input('id', sql.UniqueIdentifier, landingPageId)
        .query('SELECT * FROM landing_page WHERE id = @id');

      if (pageResult.recordset.length === 0) {
        throw new Error(`Landing page ${landingPageId} not found`);
      }

      const page = pageResult.recordset[0];

      // Render to HTML
      const html = await renderLandingPageToHtml(landingPageId);

      // Save to storage
      const baseUrl = process.env.LANDING_BASE_URL || process.env.APP_BASE_URL || 'http://localhost:4000';
      const url = await savePublishedPage(page.seo_slug, html, baseUrl);

      // Update landing page record
      await pool.request()
        .input('id', sql.UniqueIdentifier, landingPageId)
        .input('url', sql.NVarChar, url)
        .query(`
          UPDATE landing_page
          SET published = 1, url = @url, updated_at = SYSUTCDATETIME()
          WHERE id = @id
        `);

      logger.info({ landingPageId, url }, 'Landing page published successfully');
      return { url, published: true };
    } catch (err) {
      logger.error({ err, landingPageId }, 'Failed to publish landing page');
      throw err;
    }
  });

  logger.info('SEO Page Publish Worker started');
  return worker;
}

