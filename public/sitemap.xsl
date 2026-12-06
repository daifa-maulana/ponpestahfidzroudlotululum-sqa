<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet
  version="2.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="id">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <meta name="robots" content="noindex, follow"/>
        <title>Sitemap — Ponpes Tahfidz Roudlotul Ulum</title>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&amp;display=swap" rel="stylesheet"/>
        <style>
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          :root {
            --bg: #0a0f1e;
            --surface: #111827;
            --surface-2: #1a2236;
            --border: rgba(99, 145, 255, 0.12);
            --accent: #4f80ff;
            --accent-light: #7ca3ff;
            --green: #34d399;
            --yellow: #fbbf24;
            --red: #f87171;
            --text: #e2e8f0;
            --text-muted: #6b7280;
            --radius: 12px;
          }

          body {
            font-family: 'Inter', system-ui, sans-serif;
            background: var(--bg);
            color: var(--text);
            min-height: 100vh;
            padding: 0 0 60px;
          }

          /* ── Header ── */
          header {
            background: linear-gradient(135deg, #0d1b3e 0%, #1a2a5e 50%, #0d1b3e 100%);
            border-bottom: 1px solid var(--border);
            padding: 40px 24px 36px;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          header::before {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(ellipse at 50% 0%, rgba(79,128,255,.18) 0%, transparent 70%);
            pointer-events: none;
          }
          .header-logo {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            margin-bottom: 12px;
          }
          .header-icon {
            width: 52px;
            height: 52px;
            border-radius: 14px;
            background: linear-gradient(135deg, #4f80ff, #7c3aed);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 26px;
            box-shadow: 0 8px 24px rgba(79,128,255,.35);
          }
          h1 {
            font-size: clamp(1.4rem, 3vw, 2rem);
            font-weight: 700;
            color: #fff;
            letter-spacing: -0.02em;
          }
          h1 span {
            background: linear-gradient(90deg, #4f80ff, #a78bfa);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }
          .header-sub {
            font-size: 0.875rem;
            color: var(--text-muted);
            margin-top: 6px;
          }

          /* ── Stats Bar ── */
          .stats-bar {
            display: flex;
            justify-content: center;
            gap: 32px;
            margin-top: 24px;
            flex-wrap: wrap;
          }
          .stat {
            text-align: center;
          }
          .stat-value {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--accent-light);
          }
          .stat-label {
            font-size: 0.75rem;
            color: var(--text-muted);
            text-transform: uppercase;
            letter-spacing: .06em;
            margin-top: 2px;
          }

          /* ── Main ── */
          main {
            max-width: 1000px;
            margin: 40px auto 0;
            padding: 0 24px;
          }

          /* ── Section header ── */
          .section-title {
            font-size: 0.7rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: .1em;
            color: var(--accent);
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .section-title::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
          }

          /* ── Table ── */
          .table-wrap {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: var(--radius);
            overflow: hidden;
            margin-bottom: 40px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.875rem;
          }
          thead {
            background: var(--surface-2);
          }
          th {
            padding: 14px 20px;
            text-align: left;
            font-size: 0.7rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: .07em;
            color: var(--text-muted);
            border-bottom: 1px solid var(--border);
          }
          td {
            padding: 14px 20px;
            border-bottom: 1px solid var(--border);
            vertical-align: middle;
          }
          tr:last-child td { border-bottom: none; }
          tr:hover td { background: rgba(79,128,255,.04); }

          /* ── URL cell ── */
          .url-link {
            color: var(--accent-light);
            text-decoration: none;
            font-weight: 500;
            font-size: 0.8rem;
            word-break: break-all;
            transition: color .15s;
          }
          .url-link:hover { color: #fff; text-decoration: underline; }

          /* ── Badges ── */
          .badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 10px;
            border-radius: 999px;
            font-size: 0.7rem;
            font-weight: 600;
            white-space: nowrap;
          }
          .badge-green  { background: rgba(52,211,153,.12); color: var(--green); }
          .badge-yellow { background: rgba(251,191,36,.12);  color: var(--yellow); }
          .badge-red    { background: rgba(248,113,113,.12); color: var(--red); }
          .badge-blue   { background: rgba(79,128,255,.12);  color: var(--accent-light); }

          /* ── Priority pill ── */
          .priority {
            display: inline-block;
            min-width: 44px;
            text-align: center;
            padding: 4px 10px;
            border-radius: 8px;
            font-weight: 700;
            font-size: 0.78rem;
          }
          .p-high   { background: rgba(52,211,153,.15); color: var(--green); }
          .p-medium { background: rgba(251,191,36,.15);  color: var(--yellow); }
          .p-low    { background: rgba(107,114,128,.15); color: var(--text-muted); }

          /* ── Footer ── */
          footer {
            text-align: center;
            margin-top: 48px;
            font-size: 0.75rem;
            color: var(--text-muted);
          }
          footer a { color: var(--accent-light); text-decoration: none; }
          footer a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <header>
          <div class="header-logo">
            <div class="header-icon">🕌</div>
            <h1>Sitemap — <span>Ponpes Tahfidz Roudlotul Ulum</span></h1>
          </div>
          <p class="header-sub">ponpestahfidzroudlotululum.ponpes.id · Indeks URL yang dikelola untuk mesin pencari</p>
          <div class="stats-bar">
            <div class="stat">
              <div class="stat-value"><xsl:value-of select="count(sitemap:urlset/sitemap:url)"/></div>
              <div class="stat-label">Total URL</div>
            </div>
            <div class="stat">
              <div class="stat-value">
                <xsl:value-of select="count(sitemap:urlset/sitemap:url[sitemap:priority &gt;= 0.8])"/>
              </div>
              <div class="stat-label">Prioritas Tinggi</div>
            </div>
            <div class="stat">
              <div class="stat-value">XML</div>
              <div class="stat-label">Format</div>
            </div>
          </div>
        </header>

        <main>
          <p class="section-title">📄 Daftar URL Terindeks</p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>URL Halaman</th>
                  <th>Terakhir Diperbarui</th>
                  <th>Frekuensi</th>
                  <th>Prioritas</th>
                </tr>
              </thead>
              <tbody>
                <xsl:for-each select="sitemap:urlset/sitemap:url">
                  <xsl:sort select="sitemap:priority" order="descending" data-type="number"/>
                  <tr>
                    <!-- No -->
                    <td style="color:#6b7280;font-size:.75rem;font-weight:600;">
                      <xsl:value-of select="position()"/>
                    </td>

                    <!-- URL -->
                    <td>
                      <a class="url-link" href="{sitemap:loc}" target="_blank" rel="noopener">
                        <xsl:value-of select="sitemap:loc"/>
                      </a>
                    </td>

                    <!-- Lastmod -->
                    <td style="color:#94a3b8;font-size:.78rem;">
                      <xsl:choose>
                        <xsl:when test="sitemap:lastmod">
                          <xsl:value-of select="sitemap:lastmod"/>
                        </xsl:when>
                        <xsl:otherwise>—</xsl:otherwise>
                      </xsl:choose>
                    </td>

                    <!-- Changefreq badge -->
                    <td>
                      <xsl:choose>
                        <xsl:when test="sitemap:changefreq = 'always'">
                          <span class="badge badge-green">⚡ always</span>
                        </xsl:when>
                        <xsl:when test="sitemap:changefreq = 'hourly'">
                          <span class="badge badge-green">⏱ hourly</span>
                        </xsl:when>
                        <xsl:when test="sitemap:changefreq = 'daily'">
                          <span class="badge badge-green">📅 daily</span>
                        </xsl:when>
                        <xsl:when test="sitemap:changefreq = 'weekly'">
                          <span class="badge badge-blue">🔄 weekly</span>
                        </xsl:when>
                        <xsl:when test="sitemap:changefreq = 'monthly'">
                          <span class="badge badge-yellow">📆 monthly</span>
                        </xsl:when>
                        <xsl:when test="sitemap:changefreq = 'yearly'">
                          <span class="badge badge-red">📌 yearly</span>
                        </xsl:when>
                        <xsl:otherwise>
                          <span class="badge badge-red">📌 <xsl:value-of select="sitemap:changefreq"/></span>
                        </xsl:otherwise>
                      </xsl:choose>
                    </td>

                    <!-- Priority pill -->
                    <td>
                      <xsl:choose>
                        <xsl:when test="sitemap:priority &gt;= 0.8">
                          <span class="priority p-high"><xsl:value-of select="sitemap:priority"/></span>
                        </xsl:when>
                        <xsl:when test="sitemap:priority &gt;= 0.5">
                          <span class="priority p-medium"><xsl:value-of select="sitemap:priority"/></span>
                        </xsl:when>
                        <xsl:otherwise>
                          <span class="priority p-low"><xsl:value-of select="sitemap:priority"/></span>
                        </xsl:otherwise>
                      </xsl:choose>
                    </td>
                  </tr>
                </xsl:for-each>
              </tbody>
            </table>
          </div>

          <footer>
            <p>
              Sitemap ini dihasilkan secara manual untuk
              <a href="https://ponpestahfidzroudlotululum.ponpes.id/" target="_blank" rel="noopener">
                Ponpes Tahfidz Roudlotul Ulum
              </a>
              · Divalidasi menggunakan
              <a href="https://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd" target="_blank" rel="noopener">
                Sitemaps Protocol v0.9
              </a>
            </p>
          </footer>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
