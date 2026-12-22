(() => {
  if (window.__autoImputasiHelperLoaded) {
    return;
  }
  window.__autoImputasiHelperLoaded = true;

  const ORIGIN = 'https://kalkulator-imputasi.32apps.id';

  const DEFAULT_KATEGORI_OPTIONS = [
    { value: '', label: 'Semua' },
    { value: 'A', label: 'A – Pertanian, Kehutanan, dan Perikanan' },
    { value: 'B', label: 'B – Pertambangan dan Penggalian' },
    { value: 'C', label: 'C – Industri' },
    { value: 'D', label: 'D – Penyediaan Listrik, Gas, Uap/Air Panas, dan Udara Dingin' },
    { value: 'E', label: 'E – Penyediaan Air, Pengelolaan Air Limbah, dan Remediasi' },
    { value: 'F', label: 'F – Konstruksi' },
    { value: 'G', label: 'G – Perdagangan Besar dan Eceran' },
    { value: 'H', label: 'H – Transportasi dan Penyimpanan' },
    { value: 'I', label: 'I – Aktivitas Penyediaan Akomodasi dan Makan Minum' },
    { value: 'J', label: 'J – Penerbitan, Penyiaran, dan Distribusi Konten' },
    { value: 'K', label: 'K – Telekomunikasi, Pemrograman, dan Jasa Informasi' },
    { value: 'L', label: 'L – Aktivitas Keuangan dan Asuransi' },
    { value: 'M', label: 'M – Aktivitas Real Estat' },
    { value: 'N', label: 'N – Aktivitas Profesional, Ilmiah, dan Teknis' },
    { value: 'O', label: 'O – Aktivitas Administratif dan Penunjang Usaha' },
    { value: 'P', label: 'P – Administrasi Pemerintahan dan Jaminan Sosial' },
    { value: 'Q', label: 'Q – Pendidikan' },
    { value: 'R', label: 'R – Aktivitas Kesehatan Manusia dan Sosial' },
    { value: 'S', label: 'S – Kesenian, Olahraga, dan Rekreasi' },
    { value: 'T', label: 'T – Aktivitas Jasa Lainnya' },
    { value: 'U', label: 'U – Rumah Tangga sebagai Pemberi Kerja' }
  ];

  const DEFAULT_KAB_OPTIONS = [
    { value: '', label: 'Semua' },
    { value: '3273', label: '3273 – Kota Bandung' }
  ];

  const DEFAULT_SCHEMAS = {
    keuangan: [
      { name: 'kab', type: 'select', label: 'Kabupaten/Kota', options: DEFAULT_KAB_OPTIONS },
      { name: 'kategori', type: 'select', label: 'Kategori', options: DEFAULT_KATEGORI_OPTIONS },
      {
        name: 'kelompok',
        type: 'select',
        label: 'Kelompok',
        options: [
          { value: '', label: 'Semua' },
          { value: 'missing', label: 'Ada isian missing' },
          { value: 'nihil', label: 'Keuangan 0/kosong semua' }
        ]
      },
      {
        name: 'cek',
        type: 'select',
        label: 'Usulan',
        options: [
          { value: '', label: 'Semua' },
          { value: 'dalam rentang', label: 'dalam rentang' },
          { value: 'perlu konfirmasi', label: 'perlu konfirmasi' },
          { value: 'tanpa referensi', label: 'tanpa referensi' },
          { value: 'pengecualian', label: 'pengecualian' }
        ]
      },
      {
        name: 'upah',
        type: 'select',
        label: 'Kontrol upah',
        options: [
          { value: '', label: 'Semua' },
          { value: 'langgar', label: 'Upah ≥ NTB (tidak lolos)' },
          { value: 'lolos', label: 'Upah < NTB (lolos)' }
        ]
      },
      {
        name: 'nr',
        type: 'select',
        label: 'Alasan NR',
        options: [
          { value: '', label: 'Semua' },
          { value: 'ada', label: 'Ada alasan NR' },
          { value: '1', label: 'Tidak dapat ditemui' },
          { value: '2', label: 'Menolak' }
        ]
      },
      {
        name: 'status',
        type: 'select',
        label: 'Keputusan',
        options: [
          { value: '', label: 'Semua' },
          { value: 'belum', label: 'Belum diputuskan' },
          { value: 'DITERIMA', label: 'Diterima' },
          { value: 'DIUBAH', label: 'Diubah' },
          { value: 'DITOLAK', label: 'Ditolak' },
          { value: 'DIUSULKAN', label: 'Sudah diusulkan' }
        ]
      },
      { name: 'q', type: 'text', label: 'Cari nama / assignment', placeholder: 'mis. toko' }
    ],
    tk: [
      { name: 'kab', type: 'select', label: 'Kabupaten/Kota', options: DEFAULT_KAB_OPTIONS },
      { name: 'kec', type: 'select', label: 'Kecamatan', options: [{ value: '', label: 'Semua' }] },
      { name: 'kategori', type: 'select', label: 'Kategori', options: DEFAULT_KATEGORI_OPTIONS },
      {
        name: 'upah',
        type: 'select',
        label: 'Upah/gaji',
        options: [
          { value: '', label: 'Semua' },
          { value: 'ada', label: 'Lebih dari 0' },
          { value: 'nol', label: '0 atau kosong' }
        ]
      },
      {
        name: 'status',
        type: 'select',
        label: 'Status usulan',
        options: [
          { value: '', label: 'Semua' },
          { value: 'usulan', label: 'Ada usulan' },
          { value: 'perlu konfirmasi', label: 'Perlu konfirmasi' },
          { value: 'belum ada donor', label: 'Belum ada donor' }
        ]
      },
      {
        name: 'putus',
        type: 'select',
        label: 'Keputusan',
        options: [
          { value: '', label: 'Semua' },
          { value: 'belum', label: 'Belum diputuskan' },
          { value: 'DITERIMA', label: 'Diterima' },
          { value: 'DIUBAH', label: 'Diubah' },
          { value: 'DITOLAK', label: 'Ditolak' }
        ]
      },
      { name: 'q', type: 'text', label: 'Cari nama / assignment', placeholder: 'mis. toko' }
    ]
  };

  const DEFAULT_FILTER_BY_MODE = {
    keuangan: {
      kab: '3273',
      kategori: 'G',
      kelompok: '',
      cek: '',
      upah: 'lolos',
      nr: '',
      status: 'belum',
      q: '',
      hal: '1'
    },
    tk: {
      kab: '3273',
      kec: '',
      kategori: '',
      upah: '',
      status: 'usulan',
      putus: 'belum',
      q: '',
      hal: '1'
    }
  };

  function getRequiredTags(mode, tkAction) {
    if (mode === 'tk') {
      return tkAction === 'ubah'
        ? { putus: 'wajib: belum' }
        : { status: 'wajib: usulan', putus: 'wajib: belum' };
    }
    return { status: 'wajib: belum' };
  }

  const uiState = {
    activeTab: 'filter', // 'filter' | 'table' | 'logs'
    selectedMode: 'keuangan', // 'keuangan' | 'tk'
    visible: true,
    minimized: false,
    showLogin: false,
    loginReason: '',
    batchState: {
      running: false,
      pausedForLogin: false,
      pausedForCaptcha: false,
      total: 0,
      done: 0,
      successCount: 0,
      skippedCount: 0,
      errorCount: 0,
      currentItem: null,
      logs: []
    },
    processedItems: [],
    schemasByMode: {
      keuangan: DEFAULT_SCHEMAS.keuangan.map((f) => ({ ...f })),
      tk: DEFAULT_SCHEMAS.tk.map((f) => ({ ...f }))
    },
    filterByMode: {
      keuangan: { ...DEFAULT_FILTER_BY_MODE.keuangan },
      tk: { ...DEFAULT_FILTER_BY_MODE.tk }
    },
    autoOptions: {
      autoContinue: false,
      delayMs: 500,
      tkAction: 'ubah' // 'ubah' (Adjustment NLP + Simpan nilai saya) | 'terima' (Terima usulan)
    },
    maxPages: 1,
    tableSearch: '',
    expandedRowKey: null,
    pos: { left: null, top: null }
  };

  function detectPageMode() {
    if (location.pathname === '/tk' || location.pathname.startsWith('/tk/')) {
      return 'tk';
    }
    return 'keuangan';
  }

  function getActiveFilterConfig() {
    return uiState.filterByMode[uiState.selectedMode] || DEFAULT_FILTER_BY_MODE[uiState.selectedMode];
  }

  function setActiveFilterConfig(cfg) {
    uiState.filterByMode[uiState.selectedMode] = cfg;
  }

  function isLoginPage() {
    return (
      location.pathname === '/login' ||
      (!!document.querySelector('form input[name="username"]') &&
        !!document.querySelector('form input[name="password"]'))
    );
  }

  function getFilterForm() {
    return document.querySelector('form.flt, form.flt-wrap');
  }

  function isListPage() {
    return (
      !!getFilterForm() ||
      !!document.querySelector('table tbody a[href*="/usaha/"], table tbody a[href*="/tk/"]')
    );
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readSchemaFromCurrentPage() {
    const flt = getFilterForm();
    if (!flt) return null;
    const fields = [];
    const controls = flt.querySelectorAll('select[name], input[name]');
    for (const el of controls) {
      const name = el.getAttribute('name');
      if (!name || el.type === 'hidden') continue;
      const labelEl = el.closest('label');
      const labelText =
        labelEl?.childNodes?.[0]?.textContent?.trim() ||
        el.getAttribute('aria-label') ||
        name;
      if (el.tagName === 'SELECT') {
        const options = Array.from(el.options).map((o) => ({
          value: o.value,
          label: o.textContent.trim()
        }));
        fields.push({ name, type: 'select', label: labelText, options });
      } else {
        fields.push({
          name,
          type: 'text',
          label: labelText,
          placeholder: el.getAttribute('placeholder') || ''
        });
      }
    }
    return fields.length > 0 ? fields : null;
  }

  function readMaxPagesFromPage() {
    const halInput = document.querySelector('.pg input[name="hal"]');
    if (halInput && halInput.max) {
      const m = parseInt(halInput.max, 10);
      if (!Number.isNaN(m) && m > 0) return m;
    }
    const pgLinks = Array.from(document.querySelectorAll('.pg a'));
    let maxFound = 1;
    for (const a of pgLinks) {
      const num = parseInt(a.textContent.trim(), 10);
      if (!Number.isNaN(num) && num > maxFound) maxFound = num;
    }
    const curBold = document.querySelector('.pg b');
    if (curBold) {
      const curNum = parseInt(curBold.textContent.trim(), 10);
      if (!Number.isNaN(curNum) && curNum > maxFound) maxFound = curNum;
    }
    return maxFound;
  }

  function readFilterFromCurrentPage(mode, fallbackFilter) {
    const schema = uiState.schemasByMode[mode] || DEFAULT_SCHEMAS[mode];
    const urlParams = new URLSearchParams(location.search);
    const hasUrlFilter =
      urlParams.has('hal') || schema.some((field) => urlParams.has(field.name));

    const base = { ...(DEFAULT_FILTER_BY_MODE[mode] || {}), ...(fallbackFilter || {}) };
    if (isListPage() && detectPageMode() === mode) {
      const flt = getFilterForm();
      for (const field of schema) {
        const domVal = flt ? flt.querySelector(`[name="${field.name}"]`)?.value : undefined;
        if (hasUrlFilter) {
          base[field.name] = urlParams.get(field.name) ?? domVal ?? base[field.name] ?? '';
        } else if (domVal !== undefined) {
          base[field.name] = domVal;
        }
      }
      base.hal = urlParams.get('hal') ?? '1';
      uiState.maxPages = readMaxPagesFromPage();
    } else if (hasUrlFilter && detectPageMode() === mode) {
      for (const field of schema) {
        if (urlParams.has(field.name)) {
          base[field.name] = urlParams.get(field.name) ?? '';
        }
      }
      if (urlParams.has('hal')) {
        base.hal = urlParams.get('hal') ?? '1';
      }
    }
    return base;
  }

  function buildFilterUrl(f, mode) {
    const m = mode === 'tk' ? 'tk' : 'keuangan';
    const schema = uiState.schemasByMode[m] || DEFAULT_SCHEMAS[m];
    const params = new URLSearchParams();
    for (const field of schema) {
      params.set(field.name, f[field.name] ?? '');
    }
    const hal = String(f.hal ?? '1').trim();
    if (hal !== '') {
      params.set('hal', hal);
    }
    const basePath = m === 'tk' ? '/tk' : '/';
    return `${ORIGIN}${basePath}?${params.toString()}`;
  }

  function filterDiffersFromCurrentUrl(f, mode) {
    if (!isListPage()) return true;
    if (detectPageMode() !== mode) return true;
    const schema = uiState.schemasByMode[mode] || DEFAULT_SCHEMAS[mode];
    const cur = new URLSearchParams(location.search);
    for (const field of schema) {
      if ((cur.get(field.name) ?? '') !== (f[field.name] ?? '')) {
        return true;
      }
    }
    const curHal = cur.get('hal') || '1';
    const targetHal = String(f.hal || '1').trim() || '1';
    return curHal !== targetHal;
  }

  function scrapeListRows() {
    const pageMode = detectPageMode();
    const linkPattern = pageMode === 'tk' ? 'tbody a[href*="/tk/"]' : 'tbody a[href*="/usaha/"]';
    const table = Array.from(document.querySelectorAll('table')).find((t) =>
      t.querySelector(linkPattern)
    );
    if (!table) return { mode: pageMode, totalRows: 0, eligible: [] };

    const headers = Array.from(table.querySelectorAll('thead th')).map((th) =>
      th.textContent.trim().toLowerCase()
    );
    const idxOf = (matchers, fallback, exact = false) => {
      const i = headers.findIndex((h) =>
        matchers.some((m) => (exact ? h === m : h.includes(m)))
      );
      return i >= 0 ? i : fallback;
    };

    const colId = idxOf(['id'], 0);
    const colKab = idxOf(['wilayah', 'kab'], 1);
    const colKbli = idxOf(['kbli'], pageMode === 'tk' ? 3 : 3);
    const colKat = idxOf(['kat'], pageMode === 'tk' ? 3 : 3);
    const colUsulan =
      pageMode === 'tk'
        ? idxOf(['status'], 9, true)
        : idxOf(['usulan'], 4);
    const colRasio =
      pageMode === 'tk'
        ? idxOf(['usulan total', 'usulan'], 5)
        : idxOf(['rasio'], 4);
    const colUpah =
      pageMode === 'tk'
        ? idxOf(['upah/gaji', 'upah'], 8)
        : idxOf(['upah'], 5);
    const colKeputusan = idxOf(['keputusan'], pageMode === 'tk' ? 10 : 7);

    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const eligible = [];

    for (const tr of rows) {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 5) continue;

      const linkEl =
        pageMode === 'tk'
          ? tr.querySelector('a.row-link[href*="/tk/"]') ||
            tr.querySelector('a.id-txt[href*="/tk/"]') ||
            tr.querySelector('a[href*="/tk/"]')
          : tr.querySelector('a.row-link[href*="/usaha/"]') ||
            tr.querySelector('a.id-txt[href*="/usaha/"]') ||
            tr.querySelector('a[href*="/usaha/"]');
      if (!linkEl) continue;

      const href = linkEl.href;
      const idRegex = pageMode === 'tk' ? /\/tk\/([^/?#]+)/ : /\/usaha\/([^/?#]+)/;
      const idMatch = linkEl.getAttribute('href')?.match(idRegex);
      const id = idMatch ? idMatch[1] : tds[colId]?.textContent?.trim() || '';
      const kab = tds[colKab]?.textContent?.trim() || '';
      const name =
        tr.querySelector('a.row-link')?.textContent?.trim() ||
        linkEl.textContent.trim();

      const kbliCellText = tds[colKbli]?.textContent?.trim() || '';
      const kbli =
        colKbli === colKat
          ? (kbliCellText.match(/\d{4,5}/) || [kbliCellText])[0]
          : kbliCellText;
      const katCellText = tds[colKat]?.textContent?.trim() || '';
      const kat =
        colKbli === colKat
          ? (katCellText.match(/kat\s*([a-u])\b/i) || ['', ''])[1]
          : katCellText;

      const usulanTd = tds[colUsulan];
      const pillInUsulan = usulanTd?.querySelector('.pill')?.textContent?.trim();
      const usulanRawText = usulanTd?.textContent?.trim() || '';
      const cek =
        pillInUsulan ||
        (colUsulan === colRasio
          ? usulanRawText.split(/rasio\s*:/i)[0].trim()
          : usulanRawText);

      const rasioTdText = tds[colRasio]?.textContent?.trim() || '';
      const rasioExtracted =
        colUsulan === colRasio
          ? (rasioTdText.match(/rasio\s*:\s*([^\s]+)/i) || ['', rasioTdText])[1]
          : rasioTdText;
      const rasio = pageMode === 'tk' ? `${rasioExtracted} TK` : rasioExtracted;
      const upah = tds[colUpah]?.textContent?.trim() || '';
      const status = tds[colKeputusan]?.textContent?.trim() || '';

      tr.dataset.aiUsahaId = id;

      const tkAction = uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah';
      const cekLower = cek.toLowerCase();
      const isReadyStatus =
        pageMode === 'tk'
          ? tkAction === 'ubah' || cekLower === 'usulan' || cekLower === 'ada usulan'
          : true; // Keuangan: tidak wajib "dalam rentang" — dicek di halaman detail dari kolom Usulan donor & Nilai final
      const statusLower = status.toLowerCase();
      const isBelum = statusLower === 'belum' || statusLower === 'belum diputuskan';

      if (isReadyStatus && isBelum) {
        eligible.push({
          mode: pageMode,
          actionType: pageMode === 'tk' ? tkAction : 'terima',
          id,
          name,
          url: href,
          kab,
          kbli,
          kat,
          cek,
          rasio,
          upah,
          status
        });
      }
    }

    return { mode: pageMode, totalRows: rows.length, eligible };
  }

  function decorateHostPageRows() {
    if (!isListPage()) return;
    const pageMode = detectPageMode();
    const byId = new Map();
    for (const item of uiState.processedItems) {
      const recMode = item.mode || 'keuangan';
      if (recMode === pageMode && !byId.has(String(item.id))) {
        byId.set(String(item.id), item);
      }
    }

    const linkPattern = pageMode === 'tk' ? 'tbody a[href*="/tk/"]' : 'tbody a[href*="/usaha/"]';
    const listTable = Array.from(document.querySelectorAll('table')).find((t) =>
      t.querySelector(linkPattern)
    );
    const headers = listTable
      ? Array.from(listTable.querySelectorAll('thead th')).map((th) => th.textContent.trim().toLowerCase())
      : [];
    const keputusanIdx = headers.findIndex((h) => h.includes('keputusan'));

    const rows = document.querySelectorAll('table tbody tr[data-ai-usaha-id]');
    for (const tr of rows) {
      const id = tr.dataset.aiUsahaId;
      const rec = byId.get(String(id));
      let badge = tr.querySelector('.ai-row-badge');
      if (!rec) {
        if (badge) badge.remove();
        continue;
      }
      if (!badge) {
        const tds = tr.querySelectorAll('td');
        const targetTd =
          (keputusanIdx >= 0 ? tds[keputusanIdx] : null) ||
          tr.lastElementChild;
        if (!targetTd) continue;
        badge = document.createElement('div');
        badge.className = 'ai-row-badge';
        badge.style.cssText =
          'margin-top:3px;font-size:11px;font-weight:700;display:inline-block;padding:1px 7px;border-radius:999px;';
        targetTd.appendChild(badge);
      }
      if (rec.hasil === 'DITERIMA' || rec.hasil === 'DIUBAH') {
        badge.textContent = `✓ Auto: ${rec.hasil}`;
        badge.style.background = '#dff5e8';
        badge.style.color = '#1b6b45';
      } else if (rec.hasil === 'DILEWATI') {
        badge.textContent = '• Auto: DILEWATI';
        badge.style.background = '#fff3d6';
        badge.style.color = '#8a5a00';
      } else {
        badge.textContent = '✕ Auto: GAGAL';
        badge.style.background = '#ffe1e4';
        badge.style.color = '#a61b3a';
      }
    }
  }

  // Create Shadow DOM host
  const host = document.createElement('div');
  host.id = 'auto-imputasi-extension-host';
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483647;';
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host {
        all: initial;
        font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
        color: #1e293b;
      }
      * { box-sizing: border-box; }
      .launcher {
        position: fixed;
        right: 18px;
        bottom: 18px;
        background: #d81b60;
        color: #fff;
        border: 0;
        border-radius: 999px;
        padding: 10px 16px;
        font: 700 13px/1 "Segoe UI", system-ui, sans-serif;
        box-shadow: 0 10px 25px rgba(216, 27, 96, 0.35);
        cursor: pointer;
        display: none;
        align-items: center;
        gap: 8px;
        z-index: 2147483647;
      }
      .launcher:hover { background: #ad1457; }
      .panel {
        position: fixed;
        right: 18px;
        top: 18px;
        width: 490px;
        max-width: calc(100vw - 24px);
        max-height: calc(100vh - 36px);
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-top: 4px solid #d81b60;
        border-radius: 14px;
        box-shadow: 0 20px 50px rgba(15, 23, 42, 0.22);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        font-size: 13px;
        line-height: 1.45;
      }
      .panel.minimized .body-wrap { display: none; }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 14px;
        background: #fdf2f8;
        border-bottom: 1px solid #fbcfe8;
        cursor: move;
        user-select: none;
      }
      .title-wrap {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .title {
        font-weight: 800;
        font-size: 14px;
        color: #9d174d;
        white-space: nowrap;
      }
      .status-pill {
        font-size: 11px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        background: #e2e8f0;
        color: #334155;
        white-space: nowrap;
      }
      .status-pill.running { background: #fce7f3; color: #be185d; }
      .status-pill.ok { background: #dff5e8; color: #1b6b45; }
      .status-pill.warn { background: #fff3d6; color: #8a5a00; }
      .header-actions {
        display: flex;
        gap: 4px;
      }
      .icon-btn {
        background: #fff;
        color: #475569;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        width: 26px;
        height: 26px;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }
      .icon-btn:hover { background: #f1f5f9; color: #0f172a; }
      .body-wrap {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        flex: 1;
        min-height: 0;
      }
      .summary-bar {
        padding: 10px 14px;
        background: #f8fafc;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .stats-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        font-size: 12px;
      }
      .counts {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .cnt {
        background: #fff;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 2px 8px;
        font-weight: 600;
      }
      .cnt b { color: #0f172a; }
      .cnt.ok b { color: #1b6b45; }
      .cnt.warn b { color: #8a5a00; }
      .cnt.bad b { color: #a61b3a; }
      .progress-track {
        height: 7px;
        background: #e2e8f0;
        border-radius: 999px;
        overflow: hidden;
      }
      .progress-fill {
        height: 100%;
        background: #d81b60;
        width: 0%;
        transition: width 0.25s ease;
      }
      .current-stage {
        font-size: 12px;
        color: #475569;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .controls-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      button.btn {
        border: 0;
        border-radius: 9px;
        padding: 7px 12px;
        font: 700 12.5px/1.2 "Segoe UI", system-ui, sans-serif;
        cursor: pointer;
        transition: background 0.15s, transform 0.08s;
      }
      button.btn:disabled {
        background: #e2e8f0 !important;
        color: #94a3b8 !important;
        border-color: #e2e8f0 !important;
        cursor: not-allowed;
        transform: none !important;
      }
      .btn-primary { background: #d81b60; color: #fff; flex: 1; }
      .btn-primary:hover { background: #ad1457; }
      .btn-danger { background: #fff; color: #a61b3a; border: 1px solid #f3b6c0 !important; }
      .btn-danger:hover { background: #ffe1e4; }
      .btn-sec { background: #fff; color: #1e293b; border: 1px solid #cbd5e1 !important; }
      .btn-sec:hover { background: #f1f5f9; }
      .btn-sm { padding: 5px 9px; font-size: 11.5px; }

      .login-box {
        padding: 14px;
        background: #fffbeb;
        border-bottom: 1px solid #fde68a;
        display: none;
        flex-direction: column;
        gap: 8px;
      }
      .login-box.active { display: flex; }
      .login-title { font-weight: 800; color: #92400e; font-size: 13px; }
      .login-hint { font-size: 11.5px; color: #78350f; }
      .login-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .login-err { font-size: 12px; color: #a61b3a; font-weight: 600; display: none; }
      .login-err.show { display: block; }

      .tabs {
        display: flex;
        border-bottom: 1px solid #e2e8f0;
        background: #fff;
        padding: 0 10px;
        gap: 4px;
      }
      .tab-btn {
        background: transparent;
        border: 0;
        border-bottom: 2px solid transparent;
        padding: 9px 10px;
        font: 700 12.5px/1.2 "Segoe UI", system-ui, sans-serif;
        color: #64748b;
        cursor: pointer;
      }
      .tab-btn:hover { color: #0f172a; }
      .tab-btn.active {
        color: #d81b60;
        border-bottom-color: #d81b60;
      }
      .tab-content {
        padding: 12px 14px;
        overflow-y: auto;
        flex: 1;
        min-height: 220px;
        max-height: 460px;
      }
      .tab-pane { display: none; }
      .tab-pane.active { display: block; }

      .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 3px;
      }
      .field.full { grid-column: 1 / -1; }
      .field label {
        font-size: 11.5px;
        font-weight: 700;
        color: #475569;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .tag-lock {
        font-size: 10px;
        background: #dff5e8;
        color: #1b6b45;
        padding: 1px 6px;
        border-radius: 999px;
      }
      input[type="text"], input[type="password"], input[type="number"], select {
        width: 100%;
        padding: 6px 8px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        font: 500 12.5px/1.3 "Segoe UI", system-ui, sans-serif;
        background: #fff;
        color: #0f172a;
      }
      input:focus, select:focus {
        outline: 2px solid #fbcfe8;
        border-color: #d81b60;
      }
      .hal-row {
        display: flex;
        gap: 5px;
        align-items: center;
      }
      .hal-row input { width: 72px; text-align: center; }
      .hal-max { font-size: 11.5px; color: #64748b; white-space: nowrap; }
      .note-box {
        margin-top: 10px;
        padding: 8px 10px;
        background: #fdf2f8;
        border-left: 3px solid #d81b60;
        border-radius: 6px;
        font-size: 11.5px;
        color: #334155;
      }
      .mode-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        margin-bottom: 10px;
      }
      .mode-btn {
        background: #f8fafc;
        color: #475569;
        border: 1px solid #cbd5e1;
        border-radius: 9px;
        padding: 7px 8px;
        font: 700 12px/1.2 "Segoe UI", system-ui, sans-serif;
        cursor: pointer;
        text-align: center;
      }
      .mode-btn:hover { background: #f1f5f9; }
      .mode-btn.active {
        background: #fce7f3;
        color: #9d174d;
        border-color: #d81b60;
      }
      .b-mode {
        background: #e0f2fe;
        color: #0369a1;
        margin-right: 4px;
      }
      .b-mode-keu {
        background: #fce7f3;
        color: #9d174d;
        margin-right: 4px;
      }
      .opt-row {
        margin-top: 10px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid #e2e8f0;
      }
      .check-label {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        color: #334155;
        cursor: pointer;
      }
      .filter-actions {
        margin-top: 10px;
        display: flex;
        gap: 8px;
      }

      .table-toolbar {
        display: flex;
        gap: 6px;
        margin-bottom: 8px;
        align-items: center;
      }
      .table-toolbar input { flex: 1; }
      table.res-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 11.5px;
      }
      table.res-table th {
        background: #f1f5f9;
        color: #334155;
        text-align: left;
        padding: 6px 7px;
        border-bottom: 1px solid #cbd5e1;
        position: sticky;
        top: 0;
        z-index: 1;
      }
      table.res-table td {
        padding: 6px 7px;
        border-bottom: 1px solid #f1f5f9;
        vertical-align: top;
      }
      table.res-table tr.data-row { cursor: pointer; }
      table.res-table tr.data-row:hover td { background: #f8fafc; }
      .badge {
        display: inline-block;
        padding: 1px 7px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        white-space: nowrap;
      }
      .b-ok { background: #dff5e8; color: #1b6b45; }
      .b-warn { background: #fff3d6; color: #8a5a00; }
      .b-bad { background: #ffe1e4; color: #a61b3a; }
      .detail-drawer {
        background: #f8fafc;
        padding: 8px 10px;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        font-size: 11.5px;
      }
      .detail-drawer h4 { margin: 0 0 4px; color: #9d174d; font-size: 12px; }
      .detail-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
      .chip-mini {
        background: #fce7f3;
        color: #9d174d;
        border-radius: 999px;
        padding: 1px 7px;
        font-size: 10.5px;
        font-weight: 600;
      }
      .mini-comp {
        width: 100%;
        border-collapse: collapse;
        margin-top: 6px;
        font-size: 11px;
      }
      .mini-comp th, .mini-comp td {
        border: 1px solid #e2e8f0;
        padding: 3px 5px;
      }
      .mini-comp th { background: #f1f5f9; }
      .num { text-align: right; font-variant-numeric: tabular-nums; }
      .empty-msg {
        text-align: center;
        color: #64748b;
        padding: 24px 10px;
        font-size: 12px;
      }
      .log-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-family: ui-monospace, Consolas, monospace;
        font-size: 11px;
      }
      .log-item {
        padding: 4px 7px;
        border-radius: 6px;
        background: #f8fafc;
        border-left: 3px solid #94a3b8;
        word-break: break-word;
      }
      .log-item.success { background: #f0fdf4; border-left-color: #16a34a; color: #166534; }
      .log-item.warn { background: #fffbeb; border-left-color: #d97706; color: #92400e; }
      .log-item.error { background: #fef2f2; border-left-color: #dc2626; color: #991b1b; }
      a.ext-link { color: #ad1457; font-weight: 700; text-decoration: none; }
      a.ext-link:hover { text-decoration: underline; }
    </style>

    <button class="launcher" id="launcherBtn">⚡ Auto Imputasi <span id="launcherCount"></span></button>

    <div class="panel" id="panel">
      <div class="header" id="dragHeader">
        <div class="title-wrap">
          <span class="title">⚡ Auto Imputasi</span>
          <span class="status-pill" id="statusPill">Siap</span>
        </div>
        <div class="header-actions">
          <button class="icon-btn" id="loginToggleBtn" title="Popup Login">🔑</button>
          <button class="icon-btn" id="minBtn" title="Perkecil">_</button>
          <button class="icon-btn" id="hideBtn" title="Sembunyikan">×</button>
        </div>
      </div>

      <div class="body-wrap">
        <div class="login-box" id="loginBox">
          <div class="login-title">🔐 Login Diperlukan</div>
          <div class="login-hint" id="loginHint">
            Masukkan kredensial Anda. Secara default password = username (contoh: <b>dimastresnas</b>).
          </div>
          <div class="login-grid">
            <div class="field">
              <label>Username</label>
              <input type="text" id="loginUser" placeholder="dimastresnas" autocomplete="username" />
            </div>
            <div class="field">
              <label>Password</label>
              <input type="password" id="loginPass" placeholder="sama dengan username" autocomplete="current-password" />
            </div>
          </div>
          <label class="check-label">
            <input type="checkbox" id="syncPassCheck" checked />
            Password otomatis sama dengan Username (default)
          </label>
          <label class="check-label">
            <input type="checkbox" id="rememberSessionCheck" checked />
            Simpan sementara di memori sesi untuk auto-relogin jika sesi habis
          </label>
          <div class="login-err" id="loginErr"></div>
          <div class="controls-row">
            <button class="btn btn-primary" id="doLoginBtn">Masuk &amp; Lanjutkan</button>
            <button class="btn btn-sec" id="closeLoginBtn">Tutup</button>
          </div>
        </div>

        <div class="login-box" id="captchaBox">
          <div class="login-title">🛡️ CAPTCHA Terdeteksi (Isi Manual)</div>
          <div class="login-hint" id="captchaHint">
            Server menampilkan CAPTCHA. Silakan isi CAPTCHA langsung di tab usaha yang dibuka, kirim/simpan, lalu klik <b>Lanjutkan Setelah CAPTCHA</b>.
          </div>
          <div class="login-err" id="captchaErr"></div>
          <div class="controls-row">
            <button class="btn btn-sec" id="focusCaptchaBtn" type="button">Buka Tab CAPTCHA</button>
            <button class="btn btn-primary" id="resumeCaptchaBtn" type="button">▶ Lanjutkan Setelah CAPTCHA</button>
          </div>
        </div>

        <div class="summary-bar">
          <div class="stats-row">
            <span id="pageEligibleInfo">Memindai halaman...</span>
            <span id="progressText">0 / 0</span>
          </div>
          <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>
          <div class="counts">
            <span class="cnt ok">Berhasil: <b id="cntOk">0</b></span>
            <span class="cnt warn">Dilewati: <b id="cntSkip">0</b></span>
            <span class="cnt bad">Gagal: <b id="cntErr">0</b></span>
            <span class="cnt">Tersimpan: <b id="cntSaved">0</b></span>
          </div>
          <div class="current-stage" id="currentStage">Siap memproses usaha (usulan donor &amp; nilai final terisi, status: belum).</div>
          <div class="controls-row">
            <button class="btn btn-primary" id="startBtn">▶ Mulai Autoproses</button>
            <button class="btn btn-danger" id="stopBtn" disabled>⏹ Berhenti</button>
          </div>
        </div>

        <div class="tabs">
          <button class="tab-btn active" data-tab="filter">Filter &amp; Opsi</button>
          <button class="tab-btn" data-tab="table">Detail Usaha (<span id="tabTableCount">0</span>)</button>
          <button class="tab-btn" data-tab="logs">Log (<span id="tabLogCount">0</span>)</button>
        </div>

        <div class="tab-content">
          <div class="tab-pane active" id="pane-filter">
            <div class="mode-switch">
              <button class="mode-btn active" type="button" data-mode="keuangan">7 Komponen Keuangan</button>
              <button class="mode-btn" type="button" data-mode="tk">Tenaga Kerja</button>
            </div>
            <div class="mode-switch" id="tkActionSwitch" style="display:none;">
              <button class="mode-btn active" type="button" data-tk-action="ubah">Adjustment NLP (Simpan nilai saya)</button>
              <button class="mode-btn" type="button" data-tk-action="terima">Terima Usulan (Status = usulan)</button>
            </div>
            <div class="form-grid" id="dynamicFilterGrid"></div>

            <div class="filter-actions">
              <button class="btn btn-primary btn-sm" id="applyFilterBtn" style="flex:1">Terapkan Filter ke Halaman</button>
              <button class="btn btn-sec btn-sm" id="presetWajibBtn" title="Set filter wajib untuk autoproses lalu buka">Filter Wajib</button>
              <button class="btn btn-sec btn-sm" id="syncFromPageBtn">Ambil dari Halaman</button>
            </div>

            <div class="note-box" id="modeNoteBox">
              Mode <b>7 Komponen Keuangan</b>: tidak wajib <i>dalam rentang</i>. Selama kolom <b>Usulan donor</b> dan <b>Nilai final</b> sudah terisi semua (dan Keputusan = <b>belum</b>), otomatis klik <b>Terima usulan</b>.
            </div>

            <div class="opt-row">
              <label class="check-label">
                <input type="checkbox" id="optAutoContinue" />
                Otomatis muat ulang &amp; lanjut halaman berikutnya setelah 1 halaman selesai
              </label>
              <div class="hal-row">
                <span style="font-size:12px;color:#334155;">Jeda antar usaha (ms):</span>
                <input type="number" id="optDelayMs" min="0" max="10000" step="100" value="500" style="width:85px" />
              </div>
            </div>
          </div>

          <div class="tab-pane" id="pane-table">
            <div class="table-toolbar">
              <input type="text" id="tableSearchInput" placeholder="Cari ID, nama usaha, KBLI..." />
              <button class="btn btn-sec btn-sm" id="exportCsvBtn">Export CSV</button>
              <button class="btn btn-danger btn-sm" id="clearHistoryBtn">Hapus</button>
            </div>
            <div id="tableWrap"></div>
          </div>

          <div class="tab-pane" id="pane-logs">
            <div class="log-list" id="logList">
              <div class="empty-msg">Belum ada aktivitas.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const $ = (id) => shadow.getElementById(id);

  function populateSelect(selectEl, options, selectedValue) {
    selectEl.innerHTML = options
      .map(
        (o) =>
          `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`
      )
      .join('');
    const hasMatch = options.some((o) => o.value === selectedValue);
    if (hasMatch) {
      selectEl.value = selectedValue;
    } else if (selectedValue !== undefined && selectedValue !== '') {
      const opt = document.createElement('option');
      opt.value = selectedValue;
      opt.textContent = selectedValue;
      selectEl.appendChild(opt);
      selectEl.value = selectedValue;
    }
  }

  function renderFilters() {
    const mode = uiState.selectedMode;
    const tkAction = uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah';
    const schema = uiState.schemasByMode[mode] || DEFAULT_SCHEMAS[mode];
    const f = getActiveFilterConfig();
    const reqTags = getRequiredTags(mode, tkAction);

    shadow.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    const tkSwitch = $('tkActionSwitch');
    if (tkSwitch) {
      tkSwitch.style.display = mode === 'tk' ? 'grid' : 'none';
      tkSwitch.querySelectorAll('.mode-btn[data-tk-action]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tkAction === tkAction);
      });
    }

    const grid = $('dynamicFilterGrid');
    const fieldsHtml = schema
      .map((field) => {
        const tag = reqTags[field.name]
          ? `<span class="tag-lock">${escapeHtml(reqTags[field.name])}</span>`
          : '';
        if (field.type === 'select') {
          return `
            <div class="field">
              <label>${escapeHtml(field.label)} (${escapeHtml(field.name)}) ${tag}</label>
              <select data-filter-name="${escapeHtml(field.name)}"></select>
            </div>`;
        }
        return `
          <div class="field">
            <label>${escapeHtml(field.label)} (${escapeHtml(field.name)}) ${tag}</label>
            <input type="text" data-filter-name="${escapeHtml(field.name)}" placeholder="${escapeHtml(field.placeholder || '')}" value="${escapeHtml(f[field.name] ?? '')}" />
          </div>`;
      })
      .join('');

    const halFieldHtml = `
      <div class="field ${schema.length % 2 === 0 ? 'full' : ''}">
        <label>Halaman (hal)</label>
        <div class="hal-row">
          <button class="btn btn-sec btn-sm" id="halPrevBtn" type="button">‹</button>
          <input type="number" id="fHal" min="1" value="${escapeHtml(f.hal || '1')}" max="${escapeHtml(String(Math.max(1, uiState.maxPages)))}" />
          <button class="btn btn-sec btn-sm" id="halNextBtn" type="button">›</button>
          <span class="hal-max" id="halMaxLabel">/ ${escapeHtml(String(Math.max(1, uiState.maxPages)))}</span>
        </div>
      </div>`;

    grid.innerHTML = fieldsHtml + halFieldHtml;

    for (const field of schema) {
      if (field.type === 'select') {
        const sel = grid.querySelector(`select[data-filter-name="${field.name}"]`);
        if (sel) {
          populateSelect(sel, field.options || [], f[field.name] ?? '');
          sel.addEventListener('change', onDynamicFilterChanged);
        }
      } else {
        const inp = grid.querySelector(`input[data-filter-name="${field.name}"]`);
        if (inp) {
          inp.addEventListener('change', onDynamicFilterChanged);
        }
      }
    }

    $('fHal').addEventListener('change', onDynamicFilterChanged);
    $('halPrevBtn').addEventListener('click', async () => {
      const cur = Math.max(1, parseInt($('fHal').value || '1', 10) || 1);
      $('fHal').value = String(Math.max(1, cur - 1));
      await onDynamicFilterChanged();
    });
    $('halNextBtn').addEventListener('click', async () => {
      const cur = Math.max(1, parseInt($('fHal').value || '1', 10) || 1);
      const max = Math.max(1, uiState.maxPages);
      $('fHal').value = String(Math.min(max, cur + 1));
      await onDynamicFilterChanged();
    });

    if (mode === 'tk') {
      if (tkAction === 'ubah') {
        $('modeNoteBox').innerHTML =
          'Mode <b>TK Adjustment NLP</b>: membuka semua usaha dengan Keputusan = <b>belum</b>, menganalisis nama usaha via NLP (perempuan/ibu/bu/teteh/teh → <b>0/1/0/1</b>, selainnya → <b>1/0/0/1</b>), lalu klik <b>Simpan nilai saya</b> hingga muncul <b>Tersimpan: ...</b>.';
      } else {
        $('modeNoteBox').innerHTML =
          'Mode <b>TK Terima Usulan</b>: hanya membuka dan mengklik <b>Terima usulan</b> untuk usaha dengan Status = <b>usulan</b> dan Keputusan = <b>belum</b>.';
      }
    } else {
      $('modeNoteBox').innerHTML =
        'Mode <b>7 Komponen Keuangan</b>: tidak wajib <i>dalam rentang</i>. Selama kolom <b>Usulan donor</b> dan <b>Nilai final</b> sudah terisi semua (dan Keputusan = <b>belum</b>), otomatis klik <b>Terima usulan</b>.';
    }

    $('optAutoContinue').checked = !!uiState.autoOptions.autoContinue;
    $('optDelayMs').value = String(uiState.autoOptions.delayMs ?? 500);
  }

  async function onDynamicFilterChanged() {
    const cfg = readFiltersFromInputs();
    setActiveFilterConfig(cfg);
    await chrome.runtime.sendMessage({
      type: 'SAVE_FILTER_CONFIG',
      mode: uiState.selectedMode,
      filterConfig: cfg
    });
  }

  function readFiltersFromInputs() {
    const mode = uiState.selectedMode;
    const schema = uiState.schemasByMode[mode] || DEFAULT_SCHEMAS[mode];
    const grid = $('dynamicFilterGrid');
    const out = { ...(getActiveFilterConfig() || {}) };
    for (const field of schema) {
      const el = grid.querySelector(`[data-filter-name="${field.name}"]`);
      if (el) {
        out[field.name] = field.type === 'text' ? el.value.trim() : el.value;
      }
    }
    const halEl = $('fHal');
    out.hal = String(Math.max(1, parseInt((halEl ? halEl.value : out.hal) || '1', 10) || 1));
    return out;
  }

  function renderSummary() {
    const s = uiState.batchState;
    const pill = $('statusPill');
    if (s.pausedForCaptcha) {
      pill.textContent = 'CAPTCHA';
      pill.className = 'status-pill warn';
    } else if (s.pausedForLogin) {
      pill.textContent = 'Perlu Login';
      pill.className = 'status-pill warn';
    } else if (s.running) {
      pill.textContent = 'Berjalan';
      pill.className = 'status-pill running';
    } else if (s.total > 0 && s.done >= s.total) {
      pill.textContent = 'Selesai';
      pill.className = 'status-pill ok';
    } else {
      pill.textContent = 'Siap';
      pill.className = 'status-pill';
    }

    if (isLoginPage()) {
      $('pageEligibleInfo').textContent = 'Halaman Login terdeteksi';
    } else if (isListPage()) {
      const { mode, totalRows, eligible } = scrapeListRows();
      const activeCfg = uiState.filterByMode[mode] || {};
      const modeName = mode === 'tk' ? 'TK' : 'Keuangan';
      $('pageEligibleInfo').innerHTML = `[${modeName}] Hal ${escapeHtml(activeCfg.hal || '1')} · Siap proses: <b>${eligible.length}</b> / ${totalRows} usaha`;
    } else {
      $('pageEligibleInfo').textContent = 'Buka halaman daftar usaha untuk memindai';
    }

    const total = s.total || 0;
    const done = s.done || 0;
    const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
    $('progressText').textContent = `${done} / ${total} (${pct}%)`;
    $('progressFill').style.width = `${pct}%`;

    $('cntOk').textContent = String(s.successCount || 0);
    $('cntSkip').textContent = String(s.skippedCount || 0);
    $('cntErr').textContent = String(s.errorCount || 0);
    $('cntSaved').textContent = String(uiState.processedItems.length);
    $('tabTableCount').textContent = String(uiState.processedItems.length);
    $('tabLogCount').textContent = String((s.logs || []).length);
    $('launcherCount').textContent =
      s.running ? `(${done}/${total})` : uiState.processedItems.length ? `(${uiState.processedItems.length})` : '';

    if (s.currentItem) {
      $('currentStage').textContent = `[${s.currentItem.id}] ${s.currentItem.name} — ${s.currentItem.stage}`;
    } else if (s.running) {
      $('currentStage').textContent = 'Memproses antrean...';
    } else if (s.pausedForCaptcha) {
      $('currentStage').textContent = 'Menunggu pengisian CAPTCHA manual di tab usaha...';
    } else if (s.pausedForLogin) {
      $('currentStage').textContent = 'Menunggu login untuk melanjutkan antrean...';
    } else {
      const tkAction = uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah';
      $('currentStage').textContent =
        detectPageMode() === 'tk'
          ? tkAction === 'ubah'
            ? 'Siap Adjustment NLP TK (Keputusan: belum → Simpan nilai saya).'
            : 'Siap Terima Usulan TK (status: usulan, keputusan: belum).'
          : 'Siap memproses 7 Komponen Keuangan (usulan donor & nilai final terisi, status: belum).';
    }

    $('startBtn').disabled = s.running || isLoginPage();
    $('startBtn').textContent = s.pausedForCaptcha || s.pausedForLogin ? '▶ Lanjutkan' : '▶ Mulai Autoproses';
    $('stopBtn').disabled = !s.running && !s.pausedForLogin && !s.pausedForCaptcha;
  }

  function renderTable() {
    const q = uiState.tableSearch.trim().toLowerCase();
    const filtered = uiState.processedItems.filter((item) => {
      if (!q) return true;
      return (
        String(item.id).toLowerCase().includes(q) ||
        String(item.nama).toLowerCase().includes(q) ||
        String(item.kbli).toLowerCase().includes(q) ||
        String(item.hasil).toLowerCase().includes(q)
      );
    });

    const wrap = $('tableWrap');
    if (filtered.length === 0) {
      wrap.innerHTML = `<div class="empty-msg">${
        uiState.processedItems.length === 0
          ? 'Belum ada usaha yang diproses. Detail usaha yang selesai akan otomatis tersimpan di sini.'
          : 'Tidak ada data yang cocok dengan pencarian.'
      }</div>`;
      return;
    }

    const rowsHtml = filtered
      .map((item, idx) => {
        const key = `${item.id}_${item.waktu}`;
        const isExpanded = uiState.expandedRowKey === key;
        const isTk = item.mode === 'tk';
        const modeBadge = isTk
          ? '<span class="badge b-mode">TK</span>'
          : '<span class="badge b-mode-keu">Keuangan</span>';
        const badgeCls =
          item.hasil === 'DITERIMA' || item.hasil === 'DIUBAH'
            ? 'b-ok'
            : item.hasil === 'DILEWATI'
              ? 'b-warn'
              : 'b-bad';
        const missingCols = (item.komponen || []).filter((k) => k.isMissing);
        const summaryLine = isTk
          ? (item.tkSummary ||
              (item.komponen || []).map((c) => `${c.nama}: ${c.finalVal}`).join(', ') ||
              'Tenaga kerja')
          : missingCols.length > 0
            ? missingCols.map((m) => `${m.nama}: ${m.finalVal}`).join(', ')
            : 'Tidak ada missing / ringkas';
        const rasio = item.perbandingan?.rasioFinal || '-';
        const ntb = item.perbandingan?.ntbFinal || '-';
        const subMetric = isTk ? `Upah ${ntb}` : `NTB ${ntb}`;
        const timeStr = item.waktu
          ? new Date(item.waktu).toLocaleTimeString('id-ID', { hour12: false })
          : '';

        let detailHtml = '';
        if (isExpanded) {
          const compRows = (item.komponen || [])
            .map(
              (c) => `
              <tr>
                <td>${escapeHtml(c.nama)} ${c.isMissing ? '<span class="badge b-warn">missing</span>' : ''}</td>
                <td class="num">${escapeHtml(c.asli)}</td>
                <td class="num">${escapeHtml(c.usulan)}</td>
                <td class="num"><b>${escapeHtml(c.finalVal)}</b></td>
              </tr>`
            )
            .join('');
          const metricsHtml = isTk
            ? `<div style="margin-top:4px;"><b>Ringkasan TK:</b> ${escapeHtml(item.tkSummary || rasio)} · <b>Status:</b> ${escapeHtml(item.perbandingan?.statusRentang || 'usulan')}</div>`
            : `<div style="margin-top:4px;">
                <b>Output:</b> ${escapeHtml(item.perbandingan?.outputFinal || '-')} ·
                <b>NTB:</b> ${escapeHtml(ntb)} ·
                <b>Rasio:</b> ${escapeHtml(rasio)} (${escapeHtml(item.perbandingan?.statusRentang || '-')}) ·
                <b>Kontrol Upah:</b> ${escapeHtml(item.perbandingan?.kontrolFinal || '-')}
              </div>`;
          detailHtml = `
            <tr>
              <td colspan="5" style="padding:4px 6px 10px;">
                <div class="detail-drawer">
                  <h4>${modeBadge}${escapeHtml(item.nama)} (ID ${escapeHtml(item.id)})</h4>
                  <div class="detail-meta">
                    ${item.kbli ? `<span class="chip-mini">KBLI ${escapeHtml(item.kbli)}</span>` : ''}
                    ${item.kategori ? `<span class="chip-mini">${escapeHtml(item.kategori)}</span>` : ''}
                    ${item.tenagaKerja ? `<span class="chip-mini">TK ${escapeHtml(item.tenagaKerja)}</span>` : ''}
                    ${item.skalaOmzet ? `<span class="chip-mini">${escapeHtml(item.skalaOmzet)}</span>` : ''}
                  </div>
                  ${item.kegiatanUtama ? `<div><b>Kegiatan:</b> ${escapeHtml(item.kegiatanUtama)}</div>` : ''}
                  ${item.produkLayanan ? `<div><b>Produk:</b> ${escapeHtml(item.produkLayanan)}</div>` : ''}
                  ${item.usulanText ? `<div><b>Usulan:</b> ${escapeHtml(item.usulanText)}</div>` : ''}
                  ${metricsHtml}
                  ${
                    compRows
                      ? `<table class="mini-comp">
                          <thead><tr><th>Komponen</th><th class="num">Asli</th><th class="num">Usulan</th><th class="num">Final</th></tr></thead>
                          <tbody>${compRows}</tbody>
                        </table>`
                      : ''
                  }
                  ${item.pesan ? `<div style="margin-top:5px;color:#475569;"><b>Keterangan:</b> ${escapeHtml(item.pesan)}</div>` : ''}
                </div>
              </td>
            </tr>`;
        }

        return `
          <tr class="data-row" data-row-key="${escapeHtml(key)}">
            <td>${idx + 1}</td>
            <td>
              <a class="ext-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">${escapeHtml(item.id)}</a>
              <div style="font-size:10px;color:#64748b;">${escapeHtml(timeStr)}</div>
            </td>
            <td>
              <div style="font-weight:700;color:#0f172a;">${modeBadge}${escapeHtml(item.nama)}</div>
              <div style="font-size:10.5px;color:#64748b;">KBLI ${escapeHtml(item.kbli || '-')} · ${escapeHtml(summaryLine)}</div>
            </td>
            <td class="num">
              <div><b>${escapeHtml(rasio)}</b></div>
              <div style="font-size:10.5px;color:#64748b;">${escapeHtml(subMetric)}</div>
            </td>
            <td><span class="badge ${badgeCls}">${escapeHtml(item.hasil)}</span></td>
          </tr>
          ${detailHtml}
        `;
      })
      .join('');

    wrap.innerHTML = `
      <table class="res-table">
        <thead>
          <tr>
            <th>#</th>
            <th>ID</th>
            <th>Detail Usaha</th>
            <th class="num">Rasio/NTB</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    `;

    wrap.querySelectorAll('tr.data-row').forEach((tr) => {
      tr.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const k = tr.dataset.rowKey;
        uiState.expandedRowKey = uiState.expandedRowKey === k ? null : k;
        renderTable();
      });
    });
  }

  function renderLogs() {
    const logs = uiState.batchState.logs || [];
    const list = $('logList');
    if (logs.length === 0) {
      list.innerHTML = '<div class="empty-msg">Belum ada aktivitas.</div>';
      return;
    }
    list.innerHTML = logs
      .map(
        (l) =>
          `<div class="log-item ${escapeHtml(l.level)}">[${escapeHtml(l.time)}] ${escapeHtml(l.text)}</div>`
      )
      .join('');
  }

  function renderVisibility() {
    const panel = $('panel');
    const launcher = $('launcherBtn');
    if (uiState.visible) {
      panel.style.display = 'flex';
      launcher.style.display = 'none';
    } else {
      panel.style.display = 'none';
      launcher.style.display = 'inline-flex';
    }
    panel.classList.toggle('minimized', !!uiState.minimized);
  }

  function renderLoginBox() {
    const active = uiState.showLogin || isLoginPage() || uiState.batchState.pausedForLogin;
    $('loginBox').classList.toggle('active', active);
    if (uiState.loginReason) {
      $('loginHint').innerHTML = `${escapeHtml(uiState.loginReason)} Secara default password = username (contoh: <b>dimastresnas</b>).`;
    } else {
      $('loginHint').innerHTML = `Masukkan kredensial Anda. Secara default password = username (contoh: <b>dimastresnas</b>).`;
    }

    const captchaActive = !!uiState.batchState.pausedForCaptcha;
    $('captchaBox').classList.toggle('active', captchaActive);
    if (captchaActive && uiState.batchState.captchaItem) {
      const ci = uiState.batchState.captchaItem;
      $('captchaHint').innerHTML = `Server menampilkan CAPTCHA pada <b>[${escapeHtml(ci.id)}] ${escapeHtml(ci.name)}</b>. Isi CAPTCHA secara manual di tab tersebut dan kirim, lalu klik <b>Lanjutkan Setelah CAPTCHA</b>.`;
    }
  }

  function renderAll() {
    renderVisibility();
    renderLoginBox();
    renderSummary();
    renderTable();
    renderLogs();
    decorateHostPageRows();
  }

  function switchTab(tabName) {
    uiState.activeTab = tabName;
    shadow.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tabName);
    });
    ['filter', 'table', 'logs'].forEach((t) => {
      $(`pane-${t}`).classList.toggle('active', t === tabName);
    });
  }

  // Drag support for floating popup
  function setupDrag() {
    const header = $('dragHeader');
    const panel = $('panel');
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    header.addEventListener('mousedown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      const rect = panel.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      startX = e.clientX;
      startY = e.clientY;
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.left = `${origLeft}px`;
      panel.style.top = `${origTop}px`;
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const maxLeft = Math.max(0, window.innerWidth - 120);
      const maxTop = Math.max(0, window.innerHeight - 60);
      const nextLeft = Math.min(maxLeft, Math.max(0, origLeft + dx));
      const nextTop = Math.min(maxTop, Math.max(0, origTop + dy));
      panel.style.left = `${nextLeft}px`;
      panel.style.top = `${nextTop}px`;
    });

    window.addEventListener('mouseup', () => {
      dragging = false;
    });
  }

  async function saveCurrentOptions() {
    const autoOptions = {
      autoContinue: $('optAutoContinue').checked,
      delayMs: Math.max(0, parseInt($('optDelayMs').value || '500', 10) || 0),
      tkAction: uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah'
    };
    uiState.autoOptions = autoOptions;
    await chrome.runtime.sendMessage({ type: 'SAVE_AUTO_OPTIONS', autoOptions });
  }

  async function startBatchProcessing(keepLogs = false) {
    if (isLoginPage()) {
      uiState.showLogin = true;
      renderLoginBox();
      return;
    }

    const chosenMode = uiState.selectedMode;
    const chosenFilters = readFiltersFromInputs();
    setActiveFilterConfig(chosenFilters);
    await chrome.runtime.sendMessage({
      type: 'SAVE_FILTER_CONFIG',
      mode: chosenMode,
      filterConfig: chosenFilters
    });
    await saveCurrentOptions();

    if (uiState.batchState.pausedForCaptcha) {
      const res = await chrome.runtime.sendMessage({ type: 'RESUME_AFTER_CAPTCHA' });
      if (!res?.ok && res?.error) {
        $('captchaErr').textContent = res.error;
        $('captchaErr').classList.add('show');
      } else {
        $('captchaErr').classList.remove('show');
      }
      return;
    }

    if (uiState.batchState.pausedForLogin) {
      await chrome.runtime.sendMessage({ type: 'RESUME_AFTER_LOGIN' });
      return;
    }

    if (!isListPage() || filterDiffersFromCurrentUrl(chosenFilters, chosenMode)) {
      await chrome.runtime.sendMessage({
        type: 'NAVIGATE_LIST',
        mode: chosenMode,
        filterConfig: chosenFilters,
        autoStartAfterNav: true
      });
      return;
    }

    const { eligible } = scrapeListRows();
    if (eligible.length === 0) {
      if (chosenMode === 'tk') {
        const tkAction = uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah';
        if (tkAction === 'ubah') {
          if (chosenFilters.putus !== 'belum') {
            $('currentStage').textContent =
              `Halaman memakai filter Keputusan="${chosenFilters.putus || 'Semua'}". Klik tombol "Filter Wajib" lalu mulai ulang.`;
          } else {
            $('currentStage').textContent =
              'Tidak ada usaha Tenaga Kerja dengan keputusan "belum" pada halaman ini.';
          }
        } else if (chosenFilters.status !== 'usulan' || chosenFilters.putus !== 'belum') {
          $('currentStage').textContent =
            `Halaman memakai filter Status="${chosenFilters.status || 'Semua'}" / Keputusan="${chosenFilters.putus || 'Semua'}". Klik tombol "Filter Wajib" lalu mulai ulang.`;
        } else {
          $('currentStage').textContent =
            'Tidak ada usaha Tenaga Kerja dengan status "usulan" dan keputusan "belum" pada halaman ini.';
        }
      } else if (chosenFilters.status !== 'belum') {
        $('currentStage').textContent =
          `Halaman memakai filter Status="${chosenFilters.status || 'Semua'}". Klik tombol "Filter Wajib" lalu mulai ulang.`;
      } else {
        $('currentStage').textContent =
          'Tidak ada usaha dengan status "belum" pada halaman ini.';
      }
      return;
    }

    const resp = await chrome.runtime.sendMessage({
      type: 'START_BATCH',
      listUrl: location.href,
      items: eligible,
      autoOptions: uiState.autoOptions,
      keepLogs
    });

    if (!resp?.ok && resp?.error) {
      $('currentStage').textContent = resp.error;
    }
  }

  async function handleLoginSubmit() {
    const username = $('loginUser').value.trim();
    const rawPass = $('loginPass').value;
    const password = rawPass !== '' ? rawPass : username;
    const errEl = $('loginErr');

    if (!username) {
      errEl.textContent = 'Username wajib diisi (contoh: dimastresnas).';
      errEl.classList.add('show');
      return;
    }

    errEl.classList.remove('show');
    $('doLoginBtn').disabled = true;
    $('doLoginBtn').textContent = 'Memproses login...';

    try {
      const body = new URLSearchParams();
      body.set('username', username);
      body.set('password', password);

      const res = await fetch('/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      });

      const html = await res.text();
      const stillOnLogin =
        res.url.includes('/login') ||
        (html.includes("name='username'") && html.includes("name='password'"));

      if (stillOnLogin) {
        errEl.textContent = 'Login gagal. Periksa username atau password Anda.';
        errEl.classList.add('show');
        return;
      }

      await chrome.runtime.sendMessage({
        type: 'SET_SESSION_CREDS',
        remember: $('rememberSessionCheck').checked,
        username,
        password
      });

      uiState.showLogin = false;
      uiState.loginReason = '';

      if (uiState.batchState.pausedForLogin) {
        await chrome.runtime.sendMessage({ type: 'RESUME_AFTER_LOGIN' });
        renderAll();
      } else if (isLoginPage()) {
        location.href = buildFilterUrl(getActiveFilterConfig(), uiState.selectedMode);
      } else {
        location.reload();
      }
    } catch (err) {
      errEl.textContent = `Gagal menghubungi server login: ${err?.message || err}`;
      errEl.classList.add('show');
    } finally {
      $('doLoginBtn').disabled = false;
      $('doLoginBtn').textContent = 'Masuk & Lanjutkan';
    }
  }

  function exportCsv() {
    if (uiState.processedItems.length === 0) return;
    const headers = [
      'Mode',
      'ID',
      'Nama Usaha',
      'Kab/Kota',
      'KBLI',
      'Kategori',
      'Tahun Operasi',
      'Tenaga Kerja',
      'Skala Omzet',
      'Kegiatan Utama',
      'Produk/Layanan',
      'Output Final',
      'NTB / Upah',
      'Rasio / Total TK',
      'Status',
      'Kontrol',
      'Ringkasan TK',
      'Hasil',
      'Pesan',
      'Waktu',
      'URL'
    ];
    const escCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = uiState.processedItems.map((it) =>
      [
        it.mode === 'tk' ? 'Tenaga Kerja' : '7 Komponen Keuangan',
        it.id,
        it.nama,
        it.kab,
        it.kbli,
        it.kategori,
        it.tahunOperasi,
        it.tenagaKerja,
        it.skalaOmzet,
        it.kegiatanUtama,
        it.produkLayanan,
        it.perbandingan?.outputFinal || '',
        it.perbandingan?.ntbFinal || '',
        it.perbandingan?.rasioFinal || '',
        it.perbandingan?.statusRentang || '',
        it.perbandingan?.kontrolFinal || '',
        it.tkSummary || '',
        it.hasil,
        it.pesan,
        it.waktu,
        it.url
      ]
        .map(escCsv)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(escCsv).join(','), ...rows].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detail-usaha-imputasi-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function wireEvents() {
    setupDrag();

    shadow.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('minBtn').addEventListener('click', async () => {
      uiState.minimized = !uiState.minimized;
      renderVisibility();
      await chrome.runtime.sendMessage({
        type: 'SAVE_POPUP_STATE',
        popupState: { visible: uiState.visible, minimized: uiState.minimized }
      });
    });

    $('hideBtn').addEventListener('click', async () => {
      uiState.visible = false;
      renderVisibility();
      await chrome.runtime.sendMessage({
        type: 'SAVE_POPUP_STATE',
        popupState: { visible: uiState.visible, minimized: uiState.minimized }
      });
    });

    $('launcherBtn').addEventListener('click', async () => {
      uiState.visible = true;
      uiState.minimized = false;
      renderVisibility();
      await chrome.runtime.sendMessage({
        type: 'SAVE_POPUP_STATE',
        popupState: { visible: uiState.visible, minimized: uiState.minimized }
      });
    });

    $('loginToggleBtn').addEventListener('click', () => {
      uiState.showLogin = !uiState.showLogin;
      renderLoginBox();
    });

    $('closeLoginBtn').addEventListener('click', () => {
      uiState.showLogin = false;
      renderLoginBox();
    });

    $('loginUser').addEventListener('input', () => {
      if ($('syncPassCheck').checked) {
        $('loginPass').value = $('loginUser').value;
      }
    });

    $('loginPass').addEventListener('input', () => {
      if ($('loginPass').value !== $('loginUser').value) {
        $('syncPassCheck').checked = false;
      }
    });

    $('syncPassCheck').addEventListener('change', () => {
      if ($('syncPassCheck').checked) {
        $('loginPass').value = $('loginUser').value;
      }
    });

    $('loginPass').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLoginSubmit();
    });
    $('loginUser').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleLoginSubmit();
    });

    $('doLoginBtn').addEventListener('click', handleLoginSubmit);

    $('focusCaptchaBtn').addEventListener('click', async () => {
      await chrome.runtime.sendMessage({ type: 'FOCUS_CAPTCHA_TAB' });
    });

    $('resumeCaptchaBtn').addEventListener('click', async () => {
      $('captchaErr').classList.remove('show');
      const res = await chrome.runtime.sendMessage({ type: 'RESUME_AFTER_CAPTCHA' });
      if (!res?.ok && res?.error) {
        $('captchaErr').textContent = res.error;
        $('captchaErr').classList.add('show');
      }
    });

    shadow.querySelectorAll('.mode-btn[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.selectedMode = btn.dataset.mode === 'tk' ? 'tk' : 'keuangan';
        renderFilters();
      });
    });

    shadow.querySelectorAll('.mode-btn[data-tk-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        uiState.autoOptions.tkAction = btn.dataset.tkAction === 'terima' ? 'terima' : 'ubah';
        await saveCurrentOptions();
        renderFilters();
        renderSummary();
      });
    });

    $('applyFilterBtn').addEventListener('click', async () => {
      const mode = uiState.selectedMode;
      const f = readFiltersFromInputs();
      setActiveFilterConfig(f);
      await chrome.runtime.sendMessage({ type: 'SAVE_FILTER_CONFIG', mode, filterConfig: f });
      await chrome.runtime.sendMessage({ type: 'NAVIGATE_LIST', mode, filterConfig: f });
    });

    $('presetWajibBtn').addEventListener('click', async () => {
      const mode = uiState.selectedMode;
      const tkAction = uiState.autoOptions.tkAction === 'terima' ? 'terima' : 'ubah';
      const f = readFiltersFromInputs();
      if (mode === 'tk') {
        f.status = tkAction === 'ubah' ? '' : 'usulan';
        f.putus = 'belum';
      } else {
        f.cek = '';
        f.status = 'belum';
      }
      f.hal = '1';
      setActiveFilterConfig(f);
      renderFilters();
      await chrome.runtime.sendMessage({ type: 'SAVE_FILTER_CONFIG', mode, filterConfig: f });
      await chrome.runtime.sendMessage({ type: 'NAVIGATE_LIST', mode, filterConfig: f });
    });

    $('syncFromPageBtn').addEventListener('click', async () => {
      if (isListPage()) {
        const pageMode = detectPageMode();
        uiState.selectedMode = pageMode;
        const liveSchema = readSchemaFromCurrentPage();
        if (liveSchema) {
          uiState.schemasByMode[pageMode] = liveSchema;
          await chrome.runtime.sendMessage({
            type: 'SAVE_SCHEMA',
            mode: pageMode,
            schema: liveSchema
          });
        }
        const cfg = readFilterFromCurrentPage(pageMode, getActiveFilterConfig());
        setActiveFilterConfig(cfg);
        renderFilters();
        await chrome.runtime.sendMessage({
          type: 'SAVE_FILTER_CONFIG',
          mode: pageMode,
          filterConfig: cfg
        });
      }
    });

    $('optAutoContinue').addEventListener('change', saveCurrentOptions);
    $('optDelayMs').addEventListener('change', saveCurrentOptions);

    $('startBtn').addEventListener('click', () => startBatchProcessing(false));
    $('stopBtn').addEventListener('click', async () => {
      await chrome.runtime.sendMessage({ type: 'STOP_BATCH' });
    });

    $('tableSearchInput').addEventListener('input', (e) => {
      uiState.tableSearch = e.target.value;
      renderTable();
    });

    $('exportCsvBtn').addEventListener('click', exportCsv);

    $('clearHistoryBtn').addEventListener('click', async () => {
      if (uiState.processedItems.length === 0) return;
      if (confirm('Hapus semua riwayat detail usaha dari tabel popup?')) {
        await chrome.runtime.sendMessage({ type: 'CLEAR_HISTORY' });
      }
    });
  }

  chrome.runtime.onMessage.addListener((msg) => {
    if (!msg?.type) return;
    switch (msg.type) {
      case 'TOGGLE_POPUP':
        uiState.visible = !uiState.visible;
        if (uiState.visible) uiState.minimized = false;
        renderVisibility();
        chrome.runtime.sendMessage({
          type: 'SAVE_POPUP_STATE',
          popupState: { visible: uiState.visible, minimized: uiState.minimized }
        });
        break;
      case 'SHOW_POPUP':
        uiState.visible = true;
        uiState.minimized = false;
        renderVisibility();
        break;
      case 'BATCH_STATE':
        uiState.batchState = msg.state;
        renderSummary();
        renderLoginBox();
        renderLogs();
        break;
      case 'PROCESSED_UPDATED':
        uiState.processedItems = msg.items || [];
        renderSummary();
        renderTable();
        decorateHostPageRows();
        break;
      case 'REQUIRE_LOGIN':
        uiState.showLogin = true;
        uiState.loginReason = msg.reason || '';
        uiState.visible = true;
        uiState.minimized = false;
        renderAll();
        break;
      case 'REQUIRE_CAPTCHA':
        uiState.visible = true;
        uiState.minimized = false;
        $('captchaErr').classList.remove('show');
        renderAll();
        break;
      case 'AUTO_CONTINUE_NEXT': {
        // Reload current list URL (or hal=1 if current hal has no rows left after reload)
        if (!isListPage()) return;
        location.reload();
        break;
      }
    }
  });

  async function init() {
    wireEvents();
    const pageMode = detectPageMode();
    const res = await chrome.runtime.sendMessage({ type: 'GET_INIT_DATA' });
    if (res?.ok) {
      uiState.batchState = res.state || uiState.batchState;
      uiState.processedItems = res.processedItems || [];
      uiState.autoOptions = { ...uiState.autoOptions, ...(res.autoOptions || {}) };
      uiState.visible = res.popupState?.visible !== false;
      uiState.minimized = !!res.popupState?.minimized;
      if (res.schemasByMode) {
        if (Array.isArray(res.schemasByMode.keuangan)) {
          uiState.schemasByMode.keuangan = res.schemasByMode.keuangan;
        }
        if (Array.isArray(res.schemasByMode.tk)) {
          uiState.schemasByMode.tk = res.schemasByMode.tk;
        }
      }
      if (res.filterByMode) {
        uiState.filterByMode.keuangan = {
          ...DEFAULT_FILTER_BY_MODE.keuangan,
          ...(res.filterByMode.keuangan || {})
        };
        uiState.filterByMode.tk = {
          ...DEFAULT_FILTER_BY_MODE.tk,
          ...(res.filterByMode.tk || {})
        };
      }
      uiState.selectedMode = isListPage() || location.pathname.startsWith('/tk') || location.pathname.startsWith('/usaha')
        ? pageMode
        : res.activeMode === 'tk'
          ? 'tk'
          : 'keuangan';
    } else {
      uiState.selectedMode = pageMode;
    }

    if (isListPage()) {
      const liveSchema = readSchemaFromCurrentPage();
      if (liveSchema) {
        uiState.schemasByMode[pageMode] = liveSchema;
        await chrome.runtime.sendMessage({
          type: 'SAVE_SCHEMA',
          mode: pageMode,
          schema: liveSchema
        });
      }
      uiState.filterByMode[pageMode] = readFilterFromCurrentPage(
        pageMode,
        uiState.filterByMode[pageMode]
      );
    }

    renderFilters();
    renderAll();

    // Auto-continue next batch after reload if flagged
    if (res?.shouldAutoStartNext && isListPage() && !isLoginPage()) {
      const { eligible } = scrapeListRows();
      if (eligible.length > 0) {
        setTimeout(() => startBatchProcessing(true), 600);
      } else {
        const curCfg = getActiveFilterConfig();
        const curHal = parseInt(curCfg.hal || '1', 10) || 1;
        if (curHal > 1) {
          curCfg.hal = '1';
          setActiveFilterConfig(curCfg);
          await chrome.runtime.sendMessage({
            type: 'SAVE_FILTER_CONFIG',
            mode: uiState.selectedMode,
            filterConfig: curCfg
          });
          await chrome.runtime.sendMessage({
            type: 'NAVIGATE_LIST',
            mode: uiState.selectedMode,
            filterConfig: curCfg,
            autoStartAfterNav: true
          });
        }
      }
    }
  }

  if (document.hidden) {
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!document.hidden) {
          init();
        }
      },
      { once: true }
    );
  } else {
    init();
  }
})();
