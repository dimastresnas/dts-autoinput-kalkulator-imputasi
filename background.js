const ORIGIN = 'https://kalkulator-imputasi.32apps.id';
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

const STORAGE_KEYS = {
  PROCESSED: 'processedItems',
  FILTER_BY_MODE: 'filterByMode',
  SCHEMAS_BY_MODE: 'schemasByMode',
  ACTIVE_MODE: 'activeMode',
  OPTIONS: 'autoOptions',
  POPUP: 'popupState',
  RUNNER_STATE: 'runnerState'
};

const runner = {
  running: false,
  stopRequested: false,
  pausedForLogin: false,
  pausedForCaptcha: false,
  captchaTabId: null,
  captchaItem: null,
  captchaDetails: null,
  listTabId: null,
  listUrl: '',
  activeBgTabId: null,
  total: 0,
  done: 0,
  successCount: 0,
  skippedCount: 0,
  errorCount: 0,
  currentItem: null,
  queue: [],
  logs: [],
  autoContinue: false,
  pendingAutoStartTabId: null,
  delayMs: 500,
  savedCreds: null // memory-only optional auto-relogin for current SW lifetime
};

function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString('id-ID', { hour12: false });
}

function addLog(text, level = 'info') {
  runner.logs.unshift({ time: nowTime(), level, text });
  if (runner.logs.length > 120) {
    runner.logs.length = 120;
  }
}

function buildFilterUrl(filter, mode = 'keuangan') {
  const m = mode === 'tk' ? 'tk' : 'keuangan';
  const defaults = DEFAULT_FILTER_BY_MODE[m];
  const f = { ...defaults, ...(filter || {}) };
  const params = new URLSearchParams();
  Object.keys(f).forEach((key) => {
    if (key === 'hal' || key === 'mode') return;
    params.set(key, f[key] ?? '');
  });
  if (f.hal && String(f.hal).trim() !== '') {
    params.set('hal', String(f.hal).trim());
  }
  const basePath = m === 'tk' ? '/tk' : '/';
  return `${ORIGIN}${basePath}?${params.toString()}`;
}

function getPublicState() {
  return {
    running: runner.running,
    stopRequested: runner.stopRequested,
    pausedForLogin: runner.pausedForLogin,
    pausedForCaptcha: runner.pausedForCaptcha,
    captchaTabId: runner.captchaTabId,
    captchaItem: runner.captchaItem,
    listTabId: runner.listTabId,
    listUrl: runner.listUrl,
    total: runner.total,
    done: runner.done,
    successCount: runner.successCount,
    skippedCount: runner.skippedCount,
    errorCount: runner.errorCount,
    currentItem: runner.currentItem,
    remainingCount: runner.queue.length,
    logs: runner.logs.slice(0, 60)
  };
}

async function broadcastToOriginTabs(message) {
  try {
    const tabs = await chrome.tabs.query({ url: `${ORIGIN}/*` });
    await Promise.all(
      tabs.map((t) =>
        chrome.tabs.sendMessage(t.id, message).catch(() => {})
      )
    );
  } catch {
    // ignore
  }
}

let hydrationPromise = null;

function serializeRunnerState() {
  return {
    pausedForLogin: runner.pausedForLogin,
    pausedForCaptcha: runner.pausedForCaptcha,
    captchaTabId: runner.captchaTabId,
    captchaItem: runner.captchaItem,
    captchaDetails: runner.captchaDetails,
    listTabId: runner.listTabId,
    listUrl: runner.listUrl,
    total: runner.total,
    done: runner.done,
    successCount: runner.successCount,
    skippedCount: runner.skippedCount,
    errorCount: runner.errorCount,
    currentItem: runner.currentItem,
    queue: runner.queue,
    logs: runner.logs.slice(0, 80),
    autoContinue: runner.autoContinue,
    pendingAutoStartTabId: runner.pendingAutoStartTabId,
    delayMs: runner.delayMs
  };
}

async function persistRunnerState() {
  try {
    await chrome.storage.local.set({
      [STORAGE_KEYS.RUNNER_STATE]: serializeRunnerState()
    });
  } catch {
    // ignore storage quota or transient errors
  }
}

async function ensureRunnerHydrated() {
  if (!hydrationPromise) {
    hydrationPromise = (async () => {
      try {
        const data = await chrome.storage.local.get(STORAGE_KEYS.RUNNER_STATE);
        const saved = data[STORAGE_KEYS.RUNNER_STATE];
        if (!saved || typeof saved !== 'object' || runner.running) {
          return;
        }
        runner.pausedForLogin = !!saved.pausedForLogin;
        runner.pausedForCaptcha = !!saved.pausedForCaptcha;
        runner.captchaTabId = typeof saved.captchaTabId === 'number' ? saved.captchaTabId : null;
        runner.captchaItem = saved.captchaItem || null;
        runner.captchaDetails = saved.captchaDetails || null;
        runner.listTabId = typeof saved.listTabId === 'number' ? saved.listTabId : null;
        runner.listUrl = saved.listUrl || '';
        runner.total = Number(saved.total || 0);
        runner.done = Number(saved.done || 0);
        runner.successCount = Number(saved.successCount || 0);
        runner.skippedCount = Number(saved.skippedCount || 0);
        runner.errorCount = Number(saved.errorCount || 0);
        runner.currentItem = saved.currentItem || null;
        runner.queue = Array.isArray(saved.queue) ? saved.queue : [];
        runner.logs = Array.isArray(saved.logs) ? saved.logs : [];
        runner.autoContinue = !!saved.autoContinue;
        runner.pendingAutoStartTabId =
          typeof saved.pendingAutoStartTabId === 'number' ? saved.pendingAutoStartTabId : null;
        runner.delayMs = Math.max(0, Number(saved.delayMs ?? 500));
      } catch {
        // ignore
      }
    })();
  }
  await hydrationPromise;
}

async function broadcastState() {
  await persistRunnerState();
  await broadcastToOriginTabs({ type: 'BATCH_STATE', state: getPublicState() });
}

async function getProcessedItems() {
  const data = await chrome.storage.local.get(STORAGE_KEYS.PROCESSED);
  return Array.isArray(data[STORAGE_KEYS.PROCESSED]) ? data[STORAGE_KEYS.PROCESSED] : [];
}

async function appendProcessedItem(entry) {
  const items = await getProcessedItems();
  // Replace existing entry with same ID + timestamp or prepend newest
  const updated = [entry, ...items].slice(0, 3000);
  await chrome.storage.local.set({ [STORAGE_KEYS.PROCESSED]: updated });
  await broadcastToOriginTabs({ type: 'PROCESSED_UPDATED', items: updated, latest: entry });
  return updated;
}

async function injectIntoTab(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
  } catch {
    // ignore restricted pages
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get([
    STORAGE_KEYS.FILTER_BY_MODE,
    STORAGE_KEYS.OPTIONS
  ]);
  if (!existing[STORAGE_KEYS.FILTER_BY_MODE]) {
    await chrome.storage.local.set({ [STORAGE_KEYS.FILTER_BY_MODE]: DEFAULT_FILTER_BY_MODE });
  }
  if (!existing[STORAGE_KEYS.OPTIONS]) {
    await chrome.storage.local.set({
      [STORAGE_KEYS.OPTIONS]: { autoContinue: false, delayMs: 500 }
    });
  }
  const tabs = await chrome.tabs.query({ url: `${ORIGIN}/*` });
  for (const tab of tabs) {
    await injectIntoTab(tab.id);
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (tab && tab.url && tab.url.startsWith(ORIGIN)) {
    await injectIntoTab(tab.id);
    chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_POPUP' }).catch(() => {});
    return;
  }
  const stored = await chrome.storage.local.get([
    STORAGE_KEYS.FILTER_BY_MODE,
    STORAGE_KEYS.ACTIVE_MODE
  ]);
  const mode = stored[STORAGE_KEYS.ACTIVE_MODE] === 'tk' ? 'tk' : 'keuangan';
  const filters = stored[STORAGE_KEYS.FILTER_BY_MODE] || DEFAULT_FILTER_BY_MODE;
  const url = buildFilterUrl(filters[mode] || DEFAULT_FILTER_BY_MODE[mode], mode);
  const existingTabs = await chrome.tabs.query({ url: `${ORIGIN}/*` });
  if (existingTabs.length > 0) {
    const target = existingTabs[0];
    await chrome.tabs.update(target.id, { active: true });
    await injectIntoTab(target.id);
    chrome.tabs.sendMessage(target.id, { type: 'SHOW_POPUP' }).catch(() => {});
  } else {
    await chrome.tabs.create({ url, active: true });
  }
});

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForTabComplete(tabId, actionFn, timeoutMs = 30000, requireLoadingTransition = false) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let sawLoading = !requireLoadingTransition;
    let timer = null;

    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      if (timer) clearTimeout(timer);
    };

    const finish = (err, tab) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (err) reject(err);
      else resolve(tab);
    };

    const onRemoved = (removedId) => {
      if (removedId === tabId) {
        finish(new Error('Tab background ditutup sebelum selesai.'));
      }
    };

    const onUpdated = (updatedId, changeInfo, tab) => {
      if (updatedId !== tabId) return;
      if (changeInfo.status === 'loading') {
        sawLoading = true;
      }
      if (
        changeInfo.status === 'complete' &&
        sawLoading &&
        tab?.url &&
        !tab.url.startsWith('about:')
      ) {
        finish(null, tab);
      }
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);

    timer = setTimeout(async () => {
      try {
        const current = await chrome.tabs.get(tabId);
        if (
          current &&
          current.status === 'complete' &&
          current.url &&
          !current.url.startsWith('about:')
        ) {
          finish(null, current);
          return;
        }
      } catch {
        // ignore
      }
      finish(new Error('Timeout menunggu halaman selesai dimuat.'));
    }, timeoutMs);

    Promise.resolve()
      .then(() => actionFn())
      .then(async () => {
        if (!requireLoadingTransition && !settled) {
          try {
            const current = await chrome.tabs.get(tabId);
            if (
              current &&
              current.status === 'complete' &&
              current.url &&
              !current.url.startsWith('about:')
            ) {
              finish(null, current);
            }
          } catch {
            // ignore
          }
        }
      })
      .catch((err) => finish(err));
  });
}

function clickSubmitAndWaitNavigation(tabId, clickActionFn, navTimeoutMs = 35000) {
  return new Promise((resolve, reject) => {
    let settled = false;
    let sawLoading = false;
    let startTimer = null;
    let navTimer = null;

    const cleanup = () => {
      chrome.tabs.onUpdated.removeListener(onUpdated);
      chrome.tabs.onRemoved.removeListener(onRemoved);
      if (startTimer) clearTimeout(startTimer);
      if (navTimer) clearTimeout(navTimer);
    };

    const finish = (err, res) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (err) reject(err);
      else resolve(res);
    };

    const onRemoved = (removedId) => {
      if (removedId === tabId) {
        finish(new Error('Tab background ditutup sebelum submit selesai.'));
      }
    };

    const onUpdated = (updatedId, changeInfo, tab) => {
      if (updatedId !== tabId) return;
      if (changeInfo.status === 'loading') {
        sawLoading = true;
        if (startTimer) {
          clearTimeout(startTimer);
          startTimer = null;
        }
      }
      if (changeInfo.status === 'complete' && sawLoading) {
        finish(null, { navigated: true, tab });
      }
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
    chrome.tabs.onRemoved.addListener(onRemoved);

    navTimer = setTimeout(() => {
      finish(new Error('Timeout menunggu server merespons setelah klik Terima usulan.'));
    }, navTimeoutMs);

    Promise.resolve()
      .then(() => clickActionFn())
      .then(() => {
        // Give the browser up to 5s to start navigation after form submit click.
        // If no navigation starts (e.g. blocked by required CAPTCHA input or validation), return early to inspect DOM.
        startTimer = setTimeout(() => {
          if (!sawLoading && !settled) {
            finish(null, { navigated: false });
          }
        }, 5000);
      })
      .catch((err) => finish(err));
  });
}

async function safeRemoveTab(tabId) {
  if (!tabId) return;
  try {
    await chrome.tabs.remove(tabId);
  } catch {
    // already closed
  }
}

// Injected into background detail tab to verify, wait for countdown, and extract details
function pageInspectAndWaitForButton(actionType = 'terima') {
  return new Promise((resolve) => {
    const isAdjust = actionType === 'ubah';

    const detectCaptcha = () => {
      if (
        document.querySelector(
          'iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha, .cf-turnstile, #cf-challenge-running'
        )
      ) {
        return true;
      }
      if (
        document.querySelector(
          'input[name*="captcha" i], input[id*="captcha" i], input[placeholder*="captcha" i], img[src*="captcha" i], img[id*="captcha" i], img[alt*="captcha" i], input[name*="verif" i], input[name*="kode" i], img[src*="verif" i]'
        )
      ) {
        return true;
      }
      const simpanForm = document.querySelector('form[action^="/simpan/"], form[action^="/tk/simpan/"]');
      if (simpanForm && simpanForm.querySelector('img')) {
        return true;
      }
      const txt = (document.body?.innerText || '').toLowerCase();
      const hasFormInputOrImg = !!document.querySelector('form img, form input[type="text"], form input:not([type])');
      if (
        (/verifikasi\s*:/.test(txt) && hasFormInputOrImg) ||
        /ketik\s+\d+\s+angka/.test(txt) ||
        /angka\s+pada\s+gambar/.test(txt) ||
        /kode\s+(keamanan|verifikasi)/.test(txt) ||
        (txt.includes('captcha') && !!document.querySelector('form input, form img')) ||
        txt.includes('verify you are human') ||
        txt.includes('checking your browser')
      ) {
        return true;
      }
      return false;
    };

    // NLP Indonesian/Sundanese/Javanese name & title gender analyzer for business names
    const classifyBusinessName = (rawName) => {
      const normalized = String(rawName || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (!normalized) {
        return {
          gender: 'laki',
          reason: 'Nama usaha kosong (default laki-laki)',
          values: { tk_laki: '1', tk_pr: '0', tk_dibayar: '0', tk_tdk_dibayar: '1' }
        };
      }

      // Check beverage "teh" contexts so "ES TEH" / "TEH POCI" is NOT treated as Sundanese "Teteh"
      const teaCleaned = normalized
        .replace(/\b(es|minum|minuman|kedai|depot|daun|serbuk|kopi|jual)\s+teh\b/g, ' ')
        .replace(/\bteh\s+(poci|manis|tarik|solo|tawar|botol|pucuk|gelas|hijau|hangat|panas|dingin|sari|celup|tubruk|kotak|jumbo|enak|segar)\b/g, ' ');

      const femaleHonorificRegex = /\b(ibu|bu|teteh|teh|neng|neneng|eneng|mbak|mba|mbok|nyai|nyi|nyonya|ny|hj|hajjah|umi|ummi|mamah|mama|oma|tante|bunda|ceu|ceuceu|ema|emak|bibi|bi|nona|nn|binti|sista)\b/;
      const femaleHonorificMatch = teaCleaned.match(femaleHonorificRegex);
      if (femaleHonorificMatch) {
        return {
          gender: 'perempuan',
          reason: `Sapaan perempuan ("${femaleHonorificMatch[1]}")`,
          values: { tk_laki: '0', tk_pr: '1', tk_dibayar: '0', tk_tdk_dibayar: '1' }
        };
      }

      const maleTitleClean = normalized.replace(/\bbaju\s+koko\b/g, ' ');
      const maleHonorificRegex = /\b(pak|bapak|bpk|kang|akang|mas|bang|abang|mang|mamang|pa|haji|abi|papa|papah|om|uwa|koko|bin|aki|bah|abah)\b/;
      const maleHonorificMatch = maleTitleClean.match(maleHonorificRegex);

      const NOISE_WORDS = new Set([
        'unit', 'penunjang', 'jongko', 'pd', 'pt', 'cv', 'ud', 'tb', 'rm', 'km',
        'toko', 'warung', 'kios', 'lapak', 'gudang', 'depot', 'kedai', 'bengkel',
        'laundry', 'loundry', 'salon', 'counter', 'konter', 'olshop', 'shop', 'store',
        'cell', 'jaya', 'makmur', 'berkah', 'barokah', 'sejahtera', 'mandiri', 'abadi',
        'sentosa', 'sinar', 'cahaya', 'karya', 'usaha', 'niaga', 'mitra', 'nusantara',
        'indonesia', 'bandung', 'mandala', 'sarana', 'buana', 'persada', 'pratama',
        'perdana', 'citra', 'indah', 'surya', 'bintang', 'matahari', 'remaja', 'mawar',
        'harapan', 'murni', 'utama', 'prima', 'mulia', 'putra', 'anugerah', 'rejeki',
        'rezeki', 'dagang', 'perdagangan', 'jualan', 'jual', 'sayur', 'sayuran', 'buah',
        'daging', 'sapi', 'ayam', 'ikan', 'beras', 'sembako', 'pakaian', 'baju', 'celana',
        'kemeja', 'tas', 'sepatu', 'sandal', 'batik', 'koko', 'makanan', 'minuman',
        'jajanan', 'gorengan', 'bakso', 'mie', 'soto', 'sate', 'nasi', 'kopi', 'teh',
        'es', 'roti', 'kue', 'agrem', 'fotocopy', 'percetakan', 'bangunan', 'material',
        'elektronik', 'pulsa', 'motor', 'mobil', 'variasi', 'aksesoris', 'kosmetik',
        'parfum', 'sehat', 'kelontong', 'serba', 'ada', 'murah', 'laris', 'berdua',
        'bersama', 'keluarga', 'saudara', 'dua', 'tiga', 'satu', 'sari'
      ]);

      const FEMALE_NAMES = new Set([
        'siti', 'sri', 'ani', 'anna', 'ana', 'anie', 'ai', 'iis', 'euis', 'imas', 'cicih',
        'cucu', 'dedeh', 'enin', 'entik', 'entin', 'esih', 'eti', 'etih', 'ida', 'iik',
        'iin', 'ika', 'ike', 'ikah', 'inah', 'ine', 'intan', 'ira', 'irma', 'irna', 'ita',
        'iti', 'iyam', 'iyoh', 'kokom', 'komariah', 'komala', 'lala', 'laila', 'layla',
        'lani', 'lena', 'leni', 'lia', 'lilis', 'lina', 'linda', 'lisa', 'listi', 'lola',
        'lucy', 'lusi', 'lusiana', 'maesaroh', 'maemunah', 'maya', 'mela', 'meli', 'melia',
        'melinda', 'mery', 'meri', 'mia', 'mimin', 'mira', 'mirna', 'mona', 'monica',
        'mutia', 'mutiara', 'nana', 'nani', 'nanik', 'narti', 'natalia', 'nela', 'neli',
        'nenden', 'neni', 'neti', 'nia', 'nika', 'nila', 'nina', 'nining', 'nisa',
        'nisrina', 'nita', 'noni', 'nova', 'novi', 'novia', 'novita', 'nur', 'nuraini',
        'nurhayati', 'nurjanah', 'nurlaila', 'nurul', 'nuryati', 'oktaviani', 'oneng',
        'oon', 'opah', 'pipih', 'pipit', 'popon', 'poppy', 'puji', 'puput', 'puspa',
        'putri', 'rahayu', 'rahma', 'rahmawati', 'rani', 'ratih', 'ratna', 'ratnawati',
        'reni', 'renny', 'resti', 'retno', 'ria', 'riana', 'rianti', 'rika', 'rini',
        'riri', 'ririn', 'risma', 'risti', 'rita', 'rizka', 'rizkiya', 'rohaeti',
        'rohayah', 'rohmah', 'rohani', 'rosa', 'rosita', 'rosmala', 'rosmawati',
        'rostika', 'rumi', 'rusmiati', 'salma', 'salsa', 'salsabila', 'santi', 'sarah',
        'sartika', 'selvi', 'sely', 'septi', 'sinta', 'sintia', 'sisil', 'siska', 'sofi',
        'sofia', 'sonia', 'suci', 'suhartini', 'sulastri', 'sumarni', 'sumiati',
        'sunarti', 'susi', 'susanti', 'susilawati', 'sutini', 'syifa', 'tania', 'tanti',
        'tari', 'tati', 'tatik', 'tia', 'tiara', 'tika', 'tina', 'tini', 'titik', 'titin',
        'titing', 'tiwi', 'tuti', 'tutik', 'ulfa', 'ulfah', 'uswatun', 'utami', 'vera',
        'veronica', 'via', 'vina', 'vivi', 'wati', 'widi', 'widia', 'widya', 'wina',
        'winda', 'windi', 'wiwi', 'wiwin', 'wulan', 'yani', 'yanti', 'yati', 'yayah',
        'yeni', 'yenny', 'yessi', 'yeti', 'yeyet', 'yohana', 'yola', 'yosi', 'yulia',
        'yuliana', 'yuliani', 'yulianti', 'yuliwati', 'yuni', 'yunita', 'yuyun', 'zahra',
        'zakia', 'zulaikha', 'aisyah', 'fatimah', 'khadijah', 'aminah', 'halimah',
        'maryam', 'nadia', 'dewi', 'ayu', 'kartika', 'puspita', 'anggraini', 'marlina',
        'mulyani', 'wahyuni', 'handayani', 'tumingan', 'sartini', 'karsini', 'lasmi',
        'partini', 'wartini', 'sukmawati', 'ernawati', 'herawati', 'idaroyani', 'entat',
        'enung', 'epon', 'eti', 'nunung', 'nurnivianti', 'nurhasanah', 'yuliwati'
      ]);

      const MALE_NAMES = new Set([
        'asep', 'ujang', 'cecep', 'deden', 'dadan', 'dadang', 'udin', 'usman', 'umar',
        'ali', 'ahmad', 'muhammad', 'mamat', 'memet', 'wawan', 'iwan', 'roni', 'rudi',
        'agus', 'budi', 'andi', 'anton', 'ardi', 'arif', 'bambang', 'bayu', 'beni',
        'cahyo', 'dani', 'darman', 'darmawan', 'deni', 'dodi', 'donny', 'doni', 'edi',
        'eko', 'eri', 'erik', 'fajar', 'farhan', 'feri', 'firdaus', 'firman', 'galih',
        'gunawan', 'hadi', 'hafiz', 'hakim', 'hamdan', 'hamzah', 'hanafi', 'handoko',
        'hari', 'haris', 'haryanto', 'hasan', 'hendra', 'hendri', 'hendrik', 'heri',
        'herman', 'hidayat', 'hilman', 'ibrahim', 'idris', 'ihsan', 'ikhsan', 'ilham',
        'imam', 'imron', 'indra', 'irfan', 'irwan', 'iskandar', 'ismail', 'ivan', 'jaja',
        'jajang', 'jaka', 'jamal', 'joko', 'johan', 'joni', 'kamal', 'kardi', 'karim',
        'kurnia', 'kurniawan', 'lukman', 'lutfi', 'mahmud', 'malik', 'mansur', 'marzuki',
        'maulana', 'miftah', 'misbah', 'muhsin', 'mulyadi', 'mulyana', 'munir', 'musa',
        'mustofa', 'nanang', 'nasir', 'nazar', 'nugraha', 'nugroho', 'nurdin', 'nurhadi',
        'nurohman', 'opik', 'pandu', 'panji', 'parman', 'prayogo', 'purnomo', 'purwanto',
        'rachman', 'rafi', 'rahmat', 'rahman', 'ramadhan', 'ramdan', 'randi', 'rendi',
        'reza', 'rianto', 'ricky', 'ridwan', 'rifai', 'rifki', 'rio', 'risman', 'rizal',
        'rizki', 'robi', 'rohim', 'rohman', 'romi', 'rosid', 'rozi', 'ruben', 'rudy',
        'rusdi', 'ruslan', 'rustam', 'saepudin', 'saepul', 'saiful', 'samsul', 'sandi',
        'sanusi', 'saputra', 'sarif', 'sarip', 'satria', 'setiawan', 'sholeh', 'sigit',
        'slamet', 'sofyan', 'soleh', 'subagyo', 'subhan', 'sucipto', 'sudirman',
        'sugeng', 'sugianto', 'sugiharto', 'suhendar', 'suherman', 'sukardi', 'sulaiman',
        'sumarno', 'sunardi', 'sunaryo', 'suparman', 'supriadi', 'supriatna',
        'supriyadi', 'supriyanto', 'surachman', 'suryadi', 'suryana', 'susanto',
        'sutisna', 'sutrisno', 'suwandi', 'suwarno', 'syahrul', 'syaiful', 'syamsudin',
        'syarif', 'tarman', 'tatang', 'taufik', 'teguh', 'teten', 'toha', 'tomi', 'tomy',
        'toni', 'tono', 'triyono', 'usep', 'wahyu', 'wahyudi', 'waluyo', 'wibowo',
        'widodo', 'wijaya', 'winarno', 'wirawan', 'wisnu', 'yadi', 'yahya', 'yanuar',
        'yanto', 'yatno', 'yayan', 'yogi', 'yohanes', 'yono', 'yosep', 'yudi', 'yudha',
        'yusuf', 'zainal', 'zaini', 'zaki', 'zakaria', 'zul', 'zulfikar', 'entis',
        'adang', 'ateng', 'engkus', 'eman', 'endang', 'oded', 'oma', 'oo', 'sujana'
      ]);

      const FEMALE_SUFFIXES = [
        'wati', 'yanti', 'yati', 'ningsih', 'nengsih', 'hasanah', 'hayati', 'jannah',
        'janah', 'fitriani', 'fitriyani', 'anggraini', 'handayani', 'indriani',
        'oktaviani', 'febrianti', 'marlina', 'sulastri', 'mulyani', 'wahyuni',
        'komariah', 'yuliana', 'yuliani', 'yulianti', 'yuliwati', 'rosmawati',
        'rusmiati', 'sumiati', 'sunarti', 'suhartini', 'susilawati'
      ];

      const MALE_SUFFIXES = [
        'udin', 'uddin', 'yadi', 'priadi', 'supriyanto', 'haryanto', 'susanto',
        'sutrisno', 'suhendar', 'suherman', 'gunawan', 'kurniawan', 'darmawan',
        'setiawan', 'hermawan', 'hendrawan', 'purwanto', 'nugroho', 'nugraha',
        'saputra', 'wibowo', 'widodo', 'santoso', 'hidayat', 'firdaus', 'maulana',
        'zulfikar'
      ];

      const tokens = normalized
        .split(' ')
        .filter((t) => t.length >= 2 && !/^\d+$/.test(t) && !NOISE_WORDS.has(t));

      const matchedFemale = [];
      const matchedMale = [];

      for (const t of tokens) {
        if (FEMALE_NAMES.has(t) || FEMALE_SUFFIXES.some((sfx) => t.length > sfx.length + 1 && t.endsWith(sfx))) {
          matchedFemale.push(t);
        } else if (MALE_NAMES.has(t) || MALE_SUFFIXES.some((sfx) => t.length > sfx.length + 1 && t.endsWith(sfx))) {
          matchedMale.push(t);
        }
      }

      if (maleHonorificMatch && matchedFemale.length === 0) {
        return {
          gender: 'laki',
          reason: `Sapaan laki-laki ("${maleHonorificMatch[1]}")${matchedMale.length ? ` + nama (${matchedMale.join(', ')})` : ''}`,
          values: { tk_laki: '1', tk_pr: '0', tk_dibayar: '0', tk_tdk_dibayar: '1' }
        };
      }

      if (matchedFemale.length > 0 && matchedFemale.length >= matchedMale.length) {
        return {
          gender: 'perempuan',
          reason: `Nama perempuan (${matchedFemale.join(', ')})`,
          values: { tk_laki: '0', tk_pr: '1', tk_dibayar: '0', tk_tdk_dibayar: '1' }
        };
      }

      if (matchedMale.length > 0) {
        return {
          gender: 'laki',
          reason: `Nama laki-laki (${matchedMale.join(', ')})`,
          values: { tk_laki: '1', tk_pr: '0', tk_dibayar: '0', tk_tdk_dibayar: '1' }
        };
      }

      return {
        gender: 'laki',
        reason: 'Tidak terdeteksi nama perempuan (default laki-laki)',
        values: { tk_laki: '1', tk_pr: '0', tk_dibayar: '0', tk_tdk_dibayar: '1' }
      };
    };

    const isLogin =
      location.pathname === '/login' ||
      (!!document.querySelector('form input[name="username"]') &&
        !!document.querySelector('form input[name="password"]'));
    if (isLogin) {
      resolve({ needsLogin: true });
      return;
    }

    if (detectCaptcha()) {
      resolve({ needsCaptcha: true });
      return;
    }

    const form = document.querySelector('form[action^="/simpan/"], form[action^="/tk/simpan/"]');
    const isTk = !!form && (form.getAttribute('action') || '').startsWith('/tk/simpan/');
    const targetBtn = form
      ? form.querySelector(
          isAdjust ? 'button[name="aksi"][value="ubah"]' : 'button[name="aksi"][value="terima"]'
        )
      : null;
    const h2 = document.querySelector('h2')?.textContent?.trim() || '';

    if (!form || !targetBtn) {
      const flash = document.querySelector('.flash')?.textContent?.trim() || '';
      resolve({
        skip: true,
        reason:
          flash ||
          `Tombol "${isAdjust ? 'Simpan nilai saya' : 'Terima usulan'}" tidak ditemukan (usaha mungkin sudah diputuskan).`
      });
      return;
    }

    const waitUntilReady = () => {
      const startedAt = Date.now();
      const maxWaitMs = 25000;
      let readySettled = false;

      const checkReady = () => {
        const tungguEl = document.getElementById('tunggu');
        const waitText = tungguEl ? tungguEl.textContent.trim() : '';
        const isDisabled = !!targetBtn.disabled;

        // Wait at least 600ms initially so load listener timer has time to attach
        const elapsed = Date.now() - startedAt;
        if (!isDisabled && waitText === '' && elapsed >= 600) {
          return true;
        }
        return false;
      };

      const collectAndResolve = () => {
        if (readySettled) return;
        readySettled = true;

        if (detectCaptcha()) {
          resolve({ needsCaptcha: true });
          return;
        }

        if (isTk) {
          const hiddenStatus = form.querySelector('input[name="status"]')?.value?.trim()?.toLowerCase() || '';
          const jmlText = document.getElementById('jml')?.textContent?.trim() || '';

          if (!isAdjust) {
            if (hiddenStatus && hiddenStatus !== 'usulan' && hiddenStatus !== 'ada usulan') {
              resolve({
                skip: true,
                reason: `Status usulan TK bukan "usulan" (terdeteksi: "${hiddenStatus}").`
              });
              return;
            }
            if (jmlText && /belum sama/i.test(jmlText)) {
              resolve({
                skip: true,
                reason: `Total TK belum cocok (${jmlText}).`
              });
              return;
            }
          }

          const idMatch = location.pathname.match(/\/tk\/([^/?#]+)/);
          const actionAttr = form.getAttribute('action') || '';
          const id = idMatch ? idMatch[1] : actionAttr.replace('/tk/simpan/', '');

          const chips = Array.from(document.querySelectorAll('.chips .chip')).map((el) =>
            el.textContent.trim()
          );
          const kbliChip = chips.find((c) => /^KBLI\s+/i.test(c)) || '';
          const katChip = chips.find((c) => /^Kategori\s+/i.test(c)) || '';
          const skalaChip = chips.find((c) => /^Skala omzet/i.test(c)) || '';
          const upahChip = chips.find((c) => /^Upah\/gaji/i.test(c)) || '';

          const callouts = Array.from(document.querySelectorAll('.callout')).map((c) =>
            c.innerText.replace(/\s+/g, ' ').trim()
          );

          const nlp = isAdjust ? classifyBusinessName(h2) : null;

          const TK_KEYS = new Set(['tk_laki', 'tk_pr', 'tk_dibayar', 'tk_tdk_dibayar']);
          const komponen = Array.from(form.querySelectorAll('table tbody tr'))
            .filter((tr) => {
              const inp = tr.querySelector('input[data-k]');
              return inp && TK_KEYS.has(inp.dataset.k);
            })
            .map((tr) => {
              const tds = tr.querySelectorAll('td');
              const label = tds[0]?.textContent?.trim() || '';
              const asli = tds[1]?.textContent?.trim() || '';
              const usulan = tds[2]?.textContent?.trim() || '';
              const inp = tds[3]?.querySelector('input');
              const k = inp?.dataset?.k || '';
              const finalVal = isAdjust && nlp && nlp.values[k] !== undefined
                ? nlp.values[k]
                : inp?.value?.trim() || '';
              return { nama: label, isMissing: false, asli, usulan, finalVal };
            });

          const totalMatch = jmlText.match(/total\s+jenis\s+kelamin\s+(\d+)/i);
          const totalTk = isAdjust ? '1' : totalMatch ? totalMatch[1] : '-';

          setTimeout(() => {
            resolve({
              ready: true,
              adjustValues: nlp ? nlp.values : null,
              nlpReason: nlp ? nlp.reason : '',
              nlpGender: nlp ? nlp.gender : '',
              details: {
                mode: 'tk',
                id,
                nama: h2,
                url: location.href,
                kbli: kbliChip.replace(/^KBLI\s*/i, ''),
                kategori: katChip,
                skalaOmzet: skalaChip,
                tenagaKerja: totalTk,
                kegiatanUtama: callouts[0] || '',
                usulanText: nlp ? `NLP (${nlp.gender}): ${nlp.reason}` : callouts[1] || '',
                tkSummary: nlp
                  ? `L:${nlp.values.tk_laki} P:${nlp.values.tk_pr} D:${nlp.values.tk_dibayar} TD:${nlp.values.tk_tdk_dibayar} · ${nlp.gender}`
                  : jmlText || `${totalTk} TK`,
                komponen,
                perbandingan: {
                  rasioFinal: `${totalTk} TK`,
                  ntbFinal: upahChip.replace(/^Upah\/gaji setahun\s*/i, '') || '-',
                  statusRentang: nlp ? `NLP: ${nlp.gender}` : hiddenStatus || 'usulan',
                  kontrolFinal: nlp ? nlp.reason : /cocok/i.test(jmlText) ? 'cocok' : jmlText || '-'
                }
              }
            });
          }, 500);
          return;
        }

        // Mode: keuangan — tidak wajib "dalam rentang"; pastikan kolom Usulan donor & Nilai final terisi
        const stEl = document.getElementById('st');
        const stText = stEl ? stEl.textContent.trim() : '';

        const idMatch = location.pathname.match(/\/usaha\/([^/?#]+)/);
        const actionAttr = form.getAttribute('action') || '';
        const id = idMatch ? idMatch[1] : actionAttr.replace('/simpan/', '');

        const chips = Array.from(document.querySelectorAll('.chips .chip')).map((el) =>
          el.textContent.trim()
        );
        const kbliChip = chips.find((c) => /^KBLI\s+/i.test(c)) || '';
        const katChip = chips.find((c) => /^Kategori\s+/i.test(c)) || '';
        const tkChip = chips.find((c) => /^Tenaga kerja\s+/i.test(c)) || '';
        const kelasTkChip = chips.find((c) => /^Kelas TK/i.test(c)) || '';
        const skalaChip = chips.find((c) => /^Skala omzet/i.test(c)) || '';
        const tahunChip = chips.find((c) => /^Tahun operasi/i.test(c)) || '';
        const sumberChip = chips.find((c) => /^Sumber\s+/i.test(c)) || '';

        const calloutTexts = Array.from(document.querySelectorAll('.callout .jl li')).map((li) =>
          li.textContent.trim()
        );
        const kegiatanUtama =
          calloutTexts.find((t) => /^Kegiatan utama:/i.test(t))?.replace(/^Kegiatan utama:\s*/i, '') || '';
        const produkLayanan =
          calloutTexts.find((t) => /^Produk\/layanan:/i.test(t))?.replace(/^Produk\/layanan:\s*/i, '') || '';
        const yangDitemukan =
          calloutTexts.find((t) => /^Yang ditemukan:/i.test(t))?.replace(/^Yang ditemukan:\s*/i, '') || '';
        const usulanText =
          calloutTexts.find((t) => /^Usulan:/i.test(t))?.replace(/^Usulan:\s*/i, '') || '';

        const KEU_KEYS = new Set([
          'gaji',
          'biaya_produksi',
          'biaya_pembelian',
          'operasional',
          'non_operasional',
          'nilai_pendapatan',
          'pendapatan_lain'
        ]);
        const komponen = Array.from(form.querySelectorAll('table tbody tr'))
          .filter((tr) => {
            const inp = tr.querySelector('input[data-k]');
            return inp && KEU_KEYS.has(inp.dataset.k);
          })
          .map((tr) => {
            const tds = tr.querySelectorAll('td');
            const td0 = tds[0];
            const isMissing = !!td0?.querySelector('.pill.warn');
            let label = '';
            if (td0) {
              label = td0.childNodes[0]?.textContent?.trim() || td0.textContent.trim();
            }
            const asli = tds[1]?.textContent?.trim() || '';
            const usulan = tds[2]?.textContent?.trim() || '';
            const finalVal = tds[3]?.querySelector('input')?.value?.trim() || '';
            return { nama: label, isMissing, asli, usulan, finalVal };
          });

        const hasNumericVal = (s) => {
          const t = String(s ?? '').trim();
          if (!t || /^[-–—]+$/.test(t) || /^(missing|null|none|n\/a|kosong)$/i.test(t)) {
            return false;
          }
          return /\d/.test(t);
        };

        const missingUsulan = komponen.filter((r) => !hasNumericVal(r.usulan));
        const missingFinal = komponen.filter((r) => !hasNumericVal(r.finalVal));
        if (komponen.length === 0 || missingUsulan.length > 0 || missingFinal.length > 0) {
          const reasons = [];
          if (komponen.length === 0) reasons.push('tabel komponen tidak ditemukan');
          if (missingUsulan.length > 0) {
            reasons.push(`usulan donor kosong (${missingUsulan.map((r) => r.nama).join(', ')})`);
          }
          if (missingFinal.length > 0) {
            reasons.push(`nilai final kosong (${missingFinal.map((r) => r.nama).join(', ')})`);
          }
          resolve({
            skip: true,
            reason: `Tidak dapat Terima usulan: ${reasons.join('; ')}.`
          });
          return;
        }

        const rentangKategoriEl = Array.from(document.querySelectorAll('aside.side .row')).find((r) =>
          /Rentang kategori/i.test(r.textContent)
        );

        const perbandingan = {
          outputUsulan: document.getElementById('ou')?.textContent?.trim() || '-',
          outputFinal: document.getElementById('of')?.textContent?.trim() || '-',
          ntbUsulan: document.getElementById('nu')?.textContent?.trim() || '-',
          ntbFinal: document.getElementById('nf')?.textContent?.trim() || '-',
          rasioUsulan: document.getElementById('ru')?.textContent?.trim() || '-',
          rasioFinal: document.getElementById('r')?.textContent?.trim() || '-',
          statusRentang: stText || '-',
          kontrolUsulan: document.getElementById('ku')?.textContent?.trim() || '-',
          kontrolFinal: document.getElementById('kf')?.textContent?.trim() || '-',
          rentangKategori: rentangKategoriEl?.querySelector('b')?.textContent?.trim() || '-'
        };

        // Extra 500ms safety margin after countdown completes before clicking submit
        setTimeout(() => {
          resolve({
            ready: true,
            details: {
              mode: 'keuangan',
              id,
              nama: h2,
              url: location.href,
              kbli: kbliChip.replace(/^KBLI\s*/i, ''),
              kategori: katChip,
              tahunOperasi: tahunChip.replace(/^Tahun operasi\s*/i, ''),
              tenagaKerja: tkChip.replace(/^Tenaga kerja\s*/i, ''),
              kelasTk: kelasTkChip,
              skalaOmzet: skalaChip,
              sumber: sumberChip.replace(/^Sumber\s*/i, ''),
              kegiatanUtama,
              produkLayanan,
              yangDitemukan,
              usulanText,
              komponen,
              perbandingan
            }
          });
        }, 500);
      };

      if (checkReady()) {
        collectAndResolve();
        return;
      }

      const interval = setInterval(() => {
        if (checkReady()) {
          clearInterval(interval);
          observer.disconnect();
          collectAndResolve();
        } else if (Date.now() - startedAt > maxWaitMs) {
          clearInterval(interval);
          observer.disconnect();
          resolve({
            error: 'Timeout menunggu tombol "Terima usulan" menjadi aktif.'
          });
        }
      }, 250);

      const observer = new MutationObserver(() => {
        if (checkReady()) {
          clearInterval(interval);
          observer.disconnect();
          collectAndResolve();
        }
      });

      observer.observe(form, {
        attributes: true,
        childList: true,
        subtree: true,
        characterData: true
      });
    };

    waitUntilReady();
  });
}

function pageClickSubmitAction(actionType = 'terima', adjustValues = null) {
  const isAdjust = actionType === 'ubah';
  const form = document.querySelector('form[action^="/simpan/"], form[action^="/tk/simpan/"]');
  if (!form) {
    return { ok: false, error: 'Form simpan tidak ditemukan saat klik.' };
  }

  if (isAdjust && adjustValues) {
    const keys = ['tk_laki', 'tk_pr', 'tk_dibayar', 'tk_tdk_dibayar'];
    for (const k of keys) {
      const inp = form.querySelector(`input[data-k="${k}"]`);
      if (!inp) {
        return { ok: false, error: `Kolom input "${k}" tidak ditemukan.` };
      }
      inp.value = String(adjustValues[k] ?? '0');
      inp.dispatchEvent(new Event('input', { bubbles: true }));
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const jmlEl = document.getElementById('jml');
    if (jmlEl && /belum sama/i.test(jmlEl.textContent || '')) {
      return { ok: false, error: `Total TK tidak cocok: ${jmlEl.textContent.trim()}` };
    }
  }

  const btn = form.querySelector(
    isAdjust ? 'button[name="aksi"][value="ubah"]' : 'button[name="aksi"][value="terima"]'
  );
  if (!btn) {
    return {
      ok: false,
      error: `Tombol "${isAdjust ? 'Simpan nilai saya' : 'Terima usulan'}" tidak ditemukan saat klik.`
    };
  }
  if (btn.disabled) {
    return {
      ok: false,
      error: `Tombol "${isAdjust ? 'Simpan nilai saya' : 'Terima usulan'}" masih nonaktif.`
    };
  }
  const origConfirm = window.confirm;
  const origAlert = window.alert;
  let capturedAlert = null;
  let autoConfirmedMsg = null;

  window.confirm = (msg) => {
    autoConfirmedMsg = String(msg || 'Konfirmasi otomatis');
    return true;
  };
  window.alert = (msg) => {
    capturedAlert = String(msg || 'Alert dari halaman');
  };

  try {
    btn.click();
  } finally {
    window.confirm = origConfirm;
    window.alert = origAlert;
  }

  if (capturedAlert) {
    return { ok: false, error: capturedAlert };
  }
  return { ok: true, autoConfirmedMsg };
}

async function pageVerifyAfterSubmit(expectedId, mode = 'keuangan', actionType = 'terima') {
  const detectCaptcha = () => {
    if (
      document.querySelector(
        'iframe[src*="recaptcha"], iframe[src*="hcaptcha"], iframe[src*="turnstile"], .g-recaptcha, .h-captcha, .cf-turnstile, #cf-challenge-running'
      )
    ) {
      return true;
    }
    if (
      document.querySelector(
        'input[name*="captcha" i], input[id*="captcha" i], input[placeholder*="captcha" i], img[src*="captcha" i], img[id*="captcha" i], img[alt*="captcha" i], input[name*="verif" i], input[name*="kode" i], img[src*="verif" i]'
      )
    ) {
      return true;
    }
    const simpanForm = document.querySelector('form[action^="/simpan/"], form[action^="/tk/simpan/"]');
    if (simpanForm && simpanForm.querySelector('img')) {
      return true;
    }
    const txt = (document.body?.innerText || '').toLowerCase();
    const hasFormInputOrImg = !!document.querySelector('form img, form input[type="text"], form input:not([type])');
    if (
      (/verifikasi\s*:/.test(txt) && hasFormInputOrImg) ||
      /ketik\s+\d+\s+angka/.test(txt) ||
      /angka\s+pada\s+gambar/.test(txt) ||
      /kode\s+(keamanan|verifikasi)/.test(txt) ||
      (txt.includes('captcha') && !!document.querySelector('form input, form img')) ||
      txt.includes('verify you are human') ||
      txt.includes('checking your browser')
    ) {
      return true;
    }
    return false;
  };

  const isLogin =
    location.pathname === '/login' ||
    (!!document.querySelector('form input[name="username"]') &&
      !!document.querySelector('form input[name="password"]'));
  if (isLogin) {
    return { needsLogin: true };
  }

  const flashErr = document.querySelector('.flash.error');
  if (flashErr) {
    const errText = flashErr.textContent.trim();
    if (/captcha|verifikasi|angka|gambar|kode\s+salah/i.test(errText)) {
      return { needsCaptcha: true, error: errText };
    }
    return { ok: false, error: errText };
  }

  const flashSuccess = document.querySelector('.flash.success');
  if (flashSuccess) {
    const flashText = flashSuccess.textContent.trim();
    if (actionType !== 'ubah' || /tersimpan/i.test(flashText)) {
      return {
        ok: true,
        flash: flashText,
        finalUrl: location.href,
        nextHasCaptcha: detectCaptcha()
      };
    }
  }

  if (detectCaptcha()) {
    return { needsCaptcha: true };
  }

  if (!document.querySelector('header.hero')) {
    return {
      ok: false,
      error: 'Halaman respons server tidak valid (kemungkinan error server / gangguan koneksi).'
    };
  }

  const flashOther = document.querySelector('.flash.warn, .flash');
  const flashText = flashOther ? flashOther.textContent.trim() : '';

  if (actionType === 'ubah') {
    return {
      ok: false,
      error: flashText || 'Alert "Tersimpan: ..." belum muncul setelah klik Simpan nilai saya.'
    };
  }

  // Double-check directly on the server whether this business still has the Terima button
  if (expectedId) {
    try {
      const checkBase = mode === 'tk' ? '/tk/' : '/usaha/';
      const checkRes = await fetch(`${checkBase}${encodeURIComponent(expectedId)}`, {
        credentials: 'include'
      });
      if (checkRes.url.includes('/login')) {
        return { needsLogin: true };
      }
      const checkHtml = await checkRes.text();
      if (
        (/captcha/i.test(checkHtml) &&
          (/<input[^>]*captcha/i.test(checkHtml) || /<img[^>]*captcha/i.test(checkHtml))) ||
        /ketik\s+\d+\s+angka|angka\s+pada\s+gambar|verifikasi\s*:/i.test(checkHtml)
      ) {
        return { needsCaptcha: true };
      }
      const stillHasBtnOnServer =
        checkHtml.includes("value='terima'") || checkHtml.includes('value="terima"');
      if (stillHasBtnOnServer) {
        return {
          ok: false,
          error:
            flashText ||
            'Data belum tersimpan di server (tombol Terima usulan masih aktif saat dicek ulang).'
        };
      }
      return {
        ok: true,
        flash: flashText || 'Terverifikasi tersimpan di server.',
        finalUrl: location.href
      };
    } catch {
      // fallback to DOM check if fetch fails
    }
  }

  const stillHasTerimaBtn = !!document.querySelector(
    'form[action^="/simpan/"] button[name="aksi"][value="terima"], form[action^="/tk/simpan/"] button[name="aksi"][value="terima"]'
  );
  if (stillHasTerimaBtn) {
    return {
      ok: false,
      error: flashText || 'Halaman tidak berpindah dan tombol Terima usulan masih aktif.'
    };
  }

  return {
    ok: false,
    error: flashText || 'Tidak ditemukan konfirmasi sukses penyimpanan dari server.'
  };
}

async function performAutoRelogin(creds) {
  if (!creds || !creds.username) return false;
  let tab = null;
  try {
    tab = await chrome.tabs.create({ url: `${ORIGIN}/login`, active: false });
    await waitForTabComplete(tab.id, () => Promise.resolve(), 20000, false);
    const submitRes = await waitForTabComplete(
      tab.id,
      async () => {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          args: [creds.username, creds.password || creds.username],
          func: (u, p) => {
            const uEl = document.querySelector('input[name="username"]');
            const pEl = document.querySelector('input[name="password"]');
            const btn = document.querySelector('form button');
            if (uEl && pEl && btn) {
              uEl.value = u;
              pEl.value = p;
              btn.click();
            }
          }
        });
      },
      20000,
      true
    );
    const stillLogin = submitRes?.url?.includes('/login');
    return !stillLogin;
  } catch {
    return false;
  } finally {
    if (tab) await safeRemoveTab(tab.id);
  }
}

async function processSingleBusiness(item) {
  let bgTabId = null;
  let keepTabOpenForUser = false;
  try {
    runner.currentItem = { id: item.id, name: item.name, stage: 'Membuka tab background...' };
    addLog(`[${item.id}] Membuka ${item.name} di background...`);
    await broadcastState();

    const created = await chrome.tabs.create({ url: item.url, active: false });
    bgTabId = created.id;
    runner.activeBgTabId = bgTabId;

    const bgTab = await waitForTabComplete(
      bgTabId,
      () => Promise.resolve(),
      35000,
      false
    );

    if (runner.stopRequested) {
      return { stopped: true };
    }

    if (bgTab.url && bgTab.url.includes('/login')) {
      return { needsLogin: true };
    }

    const actionType = item.actionType === 'ubah' ? 'ubah' : 'terima';
    const actionLabel = actionType === 'ubah' ? 'Simpan nilai saya' : 'Terima usulan';

    runner.currentItem = {
      id: item.id,
      name: item.name,
      stage: `Menunggu link terbuka sempurna & tombol "${actionLabel}" aktif...`
    };
    addLog(`[${item.id}] Menunggu tombol "${actionLabel}" aktif...`);
    await broadcastState();

    const inspectExec = await chrome.scripting.executeScript({
      target: { tabId: bgTab.id },
      args: [actionType],
      func: pageInspectAndWaitForButton
    });
    const inspectResult = inspectExec?.[0]?.result;

    if (runner.stopRequested) {
      return { stopped: true };
    }

    if (!inspectResult) {
      return { status: 'GAGAL', error: 'Gagal membaca DOM halaman usaha.' };
    }
    if (inspectResult.needsLogin) {
      return { needsLogin: true };
    }
    if (inspectResult.needsCaptcha) {
      keepTabOpenForUser = true;
      await chrome.tabs.update(bgTab.id, { active: true }).catch(() => {});
      return { needsCaptcha: true, captchaTabId: bgTab.id };
    }
    if (inspectResult.skip) {
      return { status: 'DILEWATI', reason: inspectResult.reason };
    }
    if (inspectResult.error) {
      return { status: 'GAGAL', error: inspectResult.error };
    }

    const details = inspectResult.details;
    const adjustValues = inspectResult.adjustValues || null;
    if (actionType === 'ubah' && inspectResult.nlpReason) {
      addLog(`[${item.id}] NLP (${inspectResult.nlpGender}): ${inspectResult.nlpReason} -> L:${adjustValues.tk_laki} P:${adjustValues.tk_pr} D:${adjustValues.tk_dibayar} TD:${adjustValues.tk_tdk_dibayar}`);
    }

    runner.currentItem = {
      id: item.id,
      name: item.name,
      stage: actionType === 'ubah'
        ? `Mengisi TK (${adjustValues?.tk_laki}/${adjustValues?.tk_pr}/0/1) & klik "Simpan nilai saya"...`
        : 'Mengklik "Terima usulan" & menunggu simpan ke server...'
    };
    addLog(`[${item.id}] Klik "${actionLabel}"...`);
    await broadcastState();

    let clickError = null;
    const navRes = await clickSubmitAndWaitNavigation(
      bgTab.id,
      async () => {
        const clickExec = await chrome.scripting.executeScript({
          target: { tabId: bgTab.id },
          world: 'MAIN',
          args: [actionType, adjustValues],
          func: pageClickSubmitAction
        });
        const cr = clickExec?.[0]?.result;
        if (!cr || !cr.ok) {
          clickError = cr?.error || 'Gagal mengklik tombol.';
          throw new Error(clickError);
        }
        if (cr.autoConfirmedMsg) {
          addLog(`[${item.id}] Konfirmasi otomatis disetujui: "${cr.autoConfirmedMsg}"`, 'info');
        }
      },
      35000
    );

    if (clickError) {
      return { status: 'GAGAL', error: clickError, details };
    }

    // Give the post-submit page a moment to settle before verifying & closing
    await sleep(400);

    const verifyExec = await chrome.scripting.executeScript({
      target: { tabId: bgTab.id },
      args: [item.id, item.mode || 'keuangan', actionType],
      func: pageVerifyAfterSubmit
    });
    const verifyResult = verifyExec?.[0]?.result;

    if (!verifyResult) {
      return { status: 'GAGAL', error: 'Gagal memverifikasi hasil submit.', details };
    }
    if (verifyResult.needsLogin) {
      return { needsLogin: true };
    }
    if (verifyResult.needsCaptcha || !navRes?.navigated) {
      // Check if non-navigation was caused by CAPTCHA or validation on the page
      if (verifyResult.needsCaptcha) {
        keepTabOpenForUser = true;
        await chrome.tabs.update(bgTab.id, { active: true }).catch(() => {});
        return { needsCaptcha: true, captchaTabId: bgTab.id, details };
      }
      if (!navRes?.navigated) {
        return {
          status: 'GAGAL',
          error: verifyResult.error || `Klik ${actionLabel} tidak memicu pengiriman ke server.`,
          details
        };
      }
    }
    if (!verifyResult.ok) {
      return { status: 'GAGAL', error: verifyResult.error, details };
    }

    return {
      status: actionType === 'ubah' ? 'DIUBAH' : 'DITERIMA',
      flash: verifyResult.flash,
      details
    };
  } catch (err) {
    return { status: 'GAGAL', error: err?.message || String(err) };
  } finally {
    if (bgTabId && !keepTabOpenForUser) {
      await safeRemoveTab(bgTabId);
    }
    runner.activeBgTabId = null;
  }
}

async function recordBusinessOutcome(item, result) {
  const mode = result.details?.mode || item.mode || 'keuangan';
  const record = {
    mode,
    id: item.id,
    nama: result.details?.nama || item.name,
    url: item.url,
    kab: item.kab || '',
    kbli: result.details?.kbli || item.kbli || '',
    kategori: result.details?.kategori || item.kat || '',
    tahunOperasi: result.details?.tahunOperasi || '',
    tenagaKerja: result.details?.tenagaKerja || '',
    kelasTk: result.details?.kelasTk || '',
    skalaOmzet: result.details?.skalaOmzet || '',
    kegiatanUtama: result.details?.kegiatanUtama || '',
    produkLayanan: result.details?.produkLayanan || '',
    yangDitemukan: result.details?.yangDitemukan || '',
    usulanText: result.details?.usulanText || '',
    tkSummary: result.details?.tkSummary || '',
    komponen: result.details?.komponen || [],
    perbandingan: result.details?.perbandingan || {
      rasioFinal: item.rasio || '-',
      statusRentang: item.cek || '-',
      kontrolFinal: item.upah || '-'
    },
    hasil: result.status,
    pesan: result.flash || result.reason || result.error || '',
    waktu: new Date().toISOString()
  };

  if (result.status === 'DITERIMA' || result.status === 'DIUBAH') {
    runner.successCount += 1;
    addLog(`[${item.id}] ${record.nama} -> ${result.status} (${record.pesan})`, 'success');
  } else if (result.status === 'DILEWATI') {
    runner.skippedCount += 1;
    addLog(`[${item.id}] ${record.nama} -> DILEWATI: ${record.pesan}`, 'warn');
  } else {
    runner.errorCount += 1;
    addLog(`[${item.id}] ${record.nama} -> GAGAL: ${record.pesan}`, 'error');
  }

  await appendProcessedItem(record);
}

async function runQueueLoop() {
  runner.running = true;
  runner.pausedForLogin = false;
  runner.pausedForCaptcha = false;
  await broadcastState();

  while (runner.queue.length > 0 && !runner.stopRequested) {
    const item = runner.queue[0];

    // Enforce strict filter check on queued item metadata too
    const itemMode = item.mode === 'tk' ? 'tk' : 'keuangan';
    const isAdjust = item.actionType === 'ubah';
    const cekLower = (item.cek || '').trim().toLowerCase();
    const cekOk =
      itemMode === 'tk'
        ? isAdjust || cekLower === 'usulan' || cekLower === 'ada usulan'
        : true; // Keuangan: tidak wajib "dalam rentang" — dicek dari kolom usulan donor & nilai final di halaman detail
    const statusLower = (item.status || '').trim().toLowerCase();
    const statusOk = statusLower === 'belum' || statusLower === 'belum diputuskan';
    if (!cekOk || !statusOk) {
      runner.queue.shift();
      runner.done += 1;
      runner.skippedCount += 1;
      addLog(
        `[${item.id}] Dilewati (cek="${item.cek}", status="${item.status}").`,
        'warn'
      );
      await broadcastState();
      continue;
    }

    let result = await processSingleBusiness(item);

    if (result.needsLogin && runner.savedCreds) {
      addLog('Sesi habis, mencoba login ulang otomatis...', 'warn');
      await broadcastState();
      const relogged = await performAutoRelogin(runner.savedCreds);
      if (relogged) {
        addLog('Login ulang berhasil, melanjutkan proses...', 'success');
        result = await processSingleBusiness(item);
      }
    }

    if (result.needsLogin) {
      runner.running = false;
      runner.pausedForLogin = true;
      runner.currentItem = { id: item.id, name: item.name, stage: 'Menunggu login...' };
      addLog('Sesi memerlukan login! Silakan login melalui popup.', 'warn');
      await broadcastState();
      await broadcastToOriginTabs({ type: 'REQUIRE_LOGIN', reason: 'Sesi habis atau belum login.' });
      return;
    }

    if (result.needsCaptcha) {
      runner.running = false;
      runner.pausedForCaptcha = true;
      runner.captchaTabId = result.captchaTabId;
      runner.captchaItem = item;
      runner.captchaDetails = result.details || null;
      runner.currentItem = {
        id: item.id,
        name: item.name,
        stage: 'CAPTCHA terdeteksi — silakan selesaikan di tab yang dibuka.'
      };
      addLog(
        `[${item.id}] CAPTCHA terdeteksi! Silakan isi & kirim langsung di tab tersebut, lalu klik "Lanjutkan" di popup.`,
        'warn'
      );
      await broadcastState();
      await broadcastToOriginTabs({
        type: 'REQUIRE_CAPTCHA',
        itemId: item.id,
        itemName: item.name
      });
      return;
    }

    if (result.stopped || runner.stopRequested) {
      break;
    }

    // Item finished (success / skipped / error), dequeue it
    runner.queue.shift();
    runner.done += 1;
    await recordBusinessOutcome(item, result);
    await broadcastState();

    if (runner.queue.length > 0 && !runner.stopRequested && runner.delayMs > 0) {
      await sleep(runner.delayMs);
    }
  }

  const wasStopped = runner.stopRequested;
  runner.running = false;
  runner.stopRequested = false;
  runner.currentItem = null;

  if (wasStopped) {
    runner.queue = [];
    addLog('Autoproses dihentikan oleh pengguna.', 'warn');
    await broadcastState();
    return;
  }

  addLog(
    `Halaman selesai! Berhasil: ${runner.successCount}, Dilewati: ${runner.skippedCount}, Gagal: ${runner.errorCount}.`,
    'success'
  );
  await broadcastState();

  if (runner.autoContinue && runner.listTabId) {
    addLog('Memuat ulang daftar untuk halaman/antrean berikutnya...', 'info');
    runner.pendingAutoStartTabId = runner.listTabId;
    await broadcastState();
    try {
      await chrome.tabs.sendMessage(runner.listTabId, { type: 'AUTO_CONTINUE_NEXT' });
    } catch {
      runner.pendingAutoStartTabId = null;
    }
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    await ensureRunnerHydrated();
    switch (msg?.type) {
      case 'GET_INIT_DATA': {
        const stored = await chrome.storage.local.get([
          STORAGE_KEYS.PROCESSED,
          STORAGE_KEYS.FILTER_BY_MODE,
          STORAGE_KEYS.SCHEMAS_BY_MODE,
          STORAGE_KEYS.ACTIVE_MODE,
          STORAGE_KEYS.OPTIONS,
          STORAGE_KEYS.POPUP
        ]);
        const shouldAutoStartNext =
          runner.pendingAutoStartTabId !== null &&
          sender?.tab?.id === runner.pendingAutoStartTabId;
        if (shouldAutoStartNext) {
          runner.pendingAutoStartTabId = null;
        }
        sendResponse({
          ok: true,
          state: getPublicState(),
          shouldAutoStartNext,
          processedItems: Array.isArray(stored[STORAGE_KEYS.PROCESSED])
            ? stored[STORAGE_KEYS.PROCESSED]
            : [],
          filterByMode: stored[STORAGE_KEYS.FILTER_BY_MODE] || DEFAULT_FILTER_BY_MODE,
          schemasByMode: stored[STORAGE_KEYS.SCHEMAS_BY_MODE] || null,
          activeMode: stored[STORAGE_KEYS.ACTIVE_MODE] || 'keuangan',
          autoOptions: stored[STORAGE_KEYS.OPTIONS] || { autoContinue: false, delayMs: 500 },
          popupState: stored[STORAGE_KEYS.POPUP] || { visible: true, minimized: false }
        });
        break;
      }

      case 'SAVE_FILTER_CONFIG': {
        const mode = msg.mode === 'tk' ? 'tk' : 'keuangan';
        const stored = await chrome.storage.local.get(STORAGE_KEYS.FILTER_BY_MODE);
        const byMode = stored[STORAGE_KEYS.FILTER_BY_MODE] || { ...DEFAULT_FILTER_BY_MODE };
        byMode[mode] = msg.filterConfig;
        await chrome.storage.local.set({
          [STORAGE_KEYS.FILTER_BY_MODE]: byMode,
          [STORAGE_KEYS.ACTIVE_MODE]: mode
        });
        sendResponse({ ok: true });
        break;
      }

      case 'SAVE_SCHEMA': {
        const mode = msg.mode === 'tk' ? 'tk' : 'keuangan';
        const stored = await chrome.storage.local.get(STORAGE_KEYS.SCHEMAS_BY_MODE);
        const byMode = stored[STORAGE_KEYS.SCHEMAS_BY_MODE] || {};
        byMode[mode] = msg.schema;
        await chrome.storage.local.set({ [STORAGE_KEYS.SCHEMAS_BY_MODE]: byMode });
        sendResponse({ ok: true });
        break;
      }

      case 'SAVE_AUTO_OPTIONS': {
        await chrome.storage.local.set({ [STORAGE_KEYS.OPTIONS]: msg.autoOptions });
        runner.autoContinue = !!msg.autoOptions?.autoContinue;
        runner.delayMs = Math.max(0, Number(msg.autoOptions?.delayMs ?? 500));
        sendResponse({ ok: true });
        break;
      }

      case 'SAVE_POPUP_STATE': {
        await chrome.storage.local.set({ [STORAGE_KEYS.POPUP]: msg.popupState });
        sendResponse({ ok: true });
        break;
      }

      case 'SET_SESSION_CREDS': {
        runner.savedCreds = msg.remember && msg.username
          ? { username: msg.username, password: msg.password || msg.username }
          : null;
        sendResponse({ ok: true });
        break;
      }

      case 'START_BATCH': {
        if (runner.running) {
          sendResponse({ ok: false, error: 'Autoproses sedang berjalan.' });
          return;
        }
        const items = Array.isArray(msg.items) ? msg.items : [];
        if (items.length === 0) {
          sendResponse({
            ok: false,
            error: 'Tidak ada usaha dengan status "belum" yang memenuhi syarat pada halaman ini.'
          });
          return;
        }

        runner.stopRequested = false;
        runner.pausedForLogin = false;
        runner.pausedForCaptcha = false;
        runner.captchaTabId = null;
        runner.captchaItem = null;
        runner.captchaDetails = null;
        runner.listTabId = sender?.tab?.id || null;
        runner.listUrl = msg.listUrl || '';
        runner.queue = items.slice();
        runner.total = items.length;
        runner.done = 0;
        runner.successCount = 0;
        runner.skippedCount = 0;
        runner.errorCount = 0;
        runner.autoContinue = !!msg.autoOptions?.autoContinue;
        runner.delayMs = Math.max(0, Number(msg.autoOptions?.delayMs ?? 500));
        if (!msg.keepLogs) {
          runner.logs = [];
        }
        const modeLabel =
          items[0]?.mode === 'tk'
            ? items[0]?.actionType === 'ubah'
              ? 'Tenaga Kerja - Adjustment NLP & Simpan Nilai Saya'
              : 'Tenaga Kerja - Terima Usulan (usulan & belum)'
            : '7 Komponen Keuangan (usulan donor & nilai final terisi)';
        addLog(`Memulai autoproses ${items.length} usaha [${modeLabel}]...`);
        sendResponse({ ok: true });
        runQueueLoop();
        break;
      }

      case 'RESUME_AFTER_LOGIN': {
        if (runner.running) {
          sendResponse({ ok: false, error: 'Sudah berjalan.' });
          return;
        }
        if (runner.queue.length === 0) {
          runner.pausedForLogin = false;
          await broadcastState();
          sendResponse({ ok: true, empty: true });
          return;
        }
        runner.stopRequested = false;
        runner.pausedForLogin = false;
        addLog(`Melanjutkan ${runner.queue.length} usaha tersisa setelah login...`, 'info');
        sendResponse({ ok: true });
        runQueueLoop();
        break;
      }

      case 'FOCUS_CAPTCHA_TAB': {
        if (runner.captchaTabId) {
          await chrome.tabs.update(runner.captchaTabId, { active: true }).catch(() => {});
        }
        sendResponse({ ok: true });
        break;
      }

      case 'RESUME_AFTER_CAPTCHA': {
        const res = await tryResumeAfterCaptcha(false);
        sendResponse(res);
        break;
      }

      case 'STOP_BATCH': {
        runner.pendingAutoStartTabId = null;
        if (!runner.running && !runner.pausedForLogin && !runner.pausedForCaptcha) {
          sendResponse({ ok: true });
          return;
        }
        runner.stopRequested = true;
        runner.pausedForLogin = false;
        runner.pausedForCaptcha = false;
        runner.captchaTabId = null;
        runner.captchaItem = null;
        runner.captchaDetails = null;
        if (runner.activeBgTabId) {
          await safeRemoveTab(runner.activeBgTabId);
          runner.activeBgTabId = null;
        }
        if (!runner.running) {
          runner.queue = [];
          runner.currentItem = null;
          addLog('Antrean dibatalkan.', 'warn');
          await broadcastState();
        }
        sendResponse({ ok: true });
        break;
      }

      case 'CLEAR_HISTORY': {
        await chrome.storage.local.set({ [STORAGE_KEYS.PROCESSED]: [] });
        await broadcastToOriginTabs({ type: 'PROCESSED_UPDATED', items: [] });
        sendResponse({ ok: true });
        break;
      }

      case 'NAVIGATE_LIST': {
        const mode = msg.mode === 'tk' ? 'tk' : 'keuangan';
        const targetUrl = buildFilterUrl(msg.filterConfig, mode);
        const tabId = sender?.tab?.id;
        if (tabId) {
          if (msg.autoStartAfterNav) {
            runner.pendingAutoStartTabId = tabId;
          }
          await chrome.tabs.update(tabId, { url: targetUrl });
        }
        sendResponse({ ok: true, url: targetUrl });
        break;
      }

      default:
        sendResponse({ ok: false, error: 'Unknown message type' });
    }
  })();

  return true;
});

let resumingCaptchaLock = false;

async function tryResumeAfterCaptcha(fromAutoTrigger = false) {
  await ensureRunnerHydrated();
  if (resumingCaptchaLock) {
    return { ok: false, error: 'Sedang memeriksa status CAPTCHA...' };
  }
  if (runner.running) {
    return { ok: false, error: 'Sudah berjalan.' };
  }
  if (!runner.pausedForCaptcha) {
    return { ok: true, empty: true };
  }

  resumingCaptchaLock = true;
  try {
    const captchaTabId = runner.captchaTabId;
    const captchaItem = runner.captchaItem || runner.queue[0];

    if (captchaTabId && captchaItem) {
      try {
        const tabInfo = await chrome.tabs.get(captchaTabId).catch(() => null);
        if (tabInfo) {
          const checkExec = await chrome.scripting.executeScript({
            target: { tabId: captchaTabId },
            args: [captchaItem.id, captchaItem.mode || 'keuangan', captchaItem.actionType || 'terima'],
            func: pageVerifyAfterSubmit
          });
          const checkRes = checkExec?.[0]?.result;

          if (checkRes?.needsCaptcha) {
            if (!fromAutoTrigger) {
              await chrome.tabs.update(captchaTabId, { active: true }).catch(() => {});
            }
            if (checkRes.error) {
              addLog(`[${captchaItem.id}] CAPTCHA belum valid: ${checkRes.error}`, 'warn');
              await broadcastState();
            }
            return {
              ok: false,
              error: checkRes.error || 'CAPTCHA masih terlihat di tab tersebut. Selesaikan dan kirim terlebih dahulu.'
            };
          }

          if (checkRes?.ok) {
            await safeRemoveTab(captchaTabId);
            if (runner.queue[0]?.id === captchaItem.id) {
              runner.queue.shift();
              runner.done += 1;
            }
            await recordBusinessOutcome(captchaItem, {
              status: captchaItem.actionType === 'ubah' ? 'DIUBAH' : 'DITERIMA',
              flash: checkRes.flash || 'Diselesaikan manual setelah CAPTCHA.',
              details: runner.captchaDetails
            });
          } else if (fromAutoTrigger) {
            // Do not auto-close if not confirmed saved yet
            return { ok: false, error: checkRes?.error || 'Belum terkonfirmasi tersimpan.' };
          } else {
            await safeRemoveTab(captchaTabId);
          }
        }
      } catch {
        if (fromAutoTrigger) {
          return { ok: false, error: 'Gagal memeriksa tab CAPTCHA.' };
        }
        await safeRemoveTab(captchaTabId);
      }
    }

    runner.pausedForCaptcha = false;
    runner.captchaTabId = null;
    runner.captchaItem = null;
    runner.captchaDetails = null;

    if (runner.listTabId) {
      await chrome.tabs.update(runner.listTabId, { active: true }).catch(() => {});
    }

    if (runner.queue.length === 0) {
      runner.currentItem = null;
      await broadcastState();
      return { ok: true, empty: true };
    }

    runner.stopRequested = false;
    addLog(`Melanjutkan ${runner.queue.length} usaha tersisa setelah CAPTCHA...`, 'info');
    runQueueLoop();
    return { ok: true };
  } finally {
    resumingCaptchaLock = false;
  }
}

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status !== 'complete') return;
  ensureRunnerHydrated().then(() => {
    if (runner.pausedForCaptcha && runner.captchaTabId === tabId) {
      setTimeout(() => {
        if (runner.pausedForCaptcha && runner.captchaTabId === tabId) {
          tryResumeAfterCaptcha(true);
        }
      }, 450);
    }
  });
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (resumingCaptchaLock) return;
  ensureRunnerHydrated().then(() => {
    if (!resumingCaptchaLock && runner.pausedForCaptcha && runner.captchaTabId === tabId) {
      runner.captchaTabId = null;
      addLog('Tab CAPTCHA ditutup. Klik "Lanjutkan Setelah CAPTCHA" untuk melanjutkan antrean.', 'warn');
      broadcastState();
    }
  });
});
