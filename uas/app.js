// app.js - Controller Utama Logika Aplikasi (Global Scope)

// State Aplikasi (Membaca data dari variabel global di books.js)
let books = [...initialBooks];
let reservations = [...initialReservations];
let history = [...initialHistory];
let isVisualizing = false;
let visualizerSpeed = 800; // ms
let treeSpeed = 1000; // ms

// DOM Elements
const sidebarItems = document.querySelectorAll('.sidebar .nav-item');
const contentPanes = document.querySelectorAll('.content-pane');
const pageTitle = document.getElementById('page-title');

// Stats Counters
const statTotalBooks = document.getElementById('stat-total-books');
const statBorrowedBooks = document.getElementById('stat-borrowed-books');
const statCategories = document.getElementById('stat-categories');
const statReservations = document.getElementById('stat-reservations');

// Dashboard Elements
const dashboardTableBody = document.getElementById('dashboard-books-tbody');
const dashboardSearchInput = document.getElementById('dashboard-search-input');
const dashboardSearchKey = document.getElementById('dashboard-search-key');
const dashboardSortKey = document.getElementById('dashboard-sort-key');
const btnDashboardSort = document.getElementById('btn-dashboard-sort');
const btnOpenAddModal = document.getElementById('btn-open-add-modal');

// Modal Add Book
const addBookModal = document.getElementById('add-book-modal');
const btnCloseAddModal = document.getElementById('btn-close-add-modal');
const btnCancelAddModal = document.getElementById('btn-cancel-add-modal');
const addBookForm = document.getElementById('add-book-form');

// Visualizer Elements
const visualizerAlgoSelect = document.getElementById('visualizer-algo-select');
const visualizerSortFieldGroup = document.getElementById('visualizer-sort-field-group');
const visualizerKeySelect = document.getElementById('visualizer-key-select');
const visualizerSearchInputGroup = document.getElementById('visualizer-search-input-group');
const visualizerSearchQuery = document.getElementById('visualizer-search-query');
const visualizerSpeedInput = document.getElementById('visualizer-speed');
const speedLabel = document.getElementById('speed-label');
const btnStartVisualizer = document.getElementById('btn-start-visualizer');
const btnResetVisualizer = document.getElementById('btn-reset-visualizer');
const visualizerStageArea = document.getElementById('visualizer-stage-area');
const visualizerLogText = document.getElementById('visualizer-log-text');

// Queue & Stack Elements
const queueStudentName = document.getElementById('queue-student-name');
const queueBookSelect = document.getElementById('queue-book-select');
const btnEnqueue = document.getElementById('btn-enqueue');
const btnDequeue = document.getElementById('btn-dequeue');
const queueVisualContainer = document.getElementById('queue-visual-container');

const btnStackUndo = document.getElementById('btn-stack-undo');
const stackVisualContainer = document.getElementById('stack-visual-container');

// Tree Elements
const treeSpeedInput = document.getElementById('tree-speed');
const treeSpeedLabel = document.getElementById('tree-speed-label');
const btnStartDfs = document.getElementById('btn-start-dfs');
const treeVisualPanelArea = document.getElementById('tree-visual-panel-area');
const treeTraversalLog = document.getElementById('tree-traversal-log');

/* ==========================================================================
   1. NAVIGATION HANDLER (TAB SWITCHING)
   ========================================================================== */
sidebarItems.forEach(item => {
  item.addEventListener('click', () => {
    if (isVisualizing) {
      alert('Tunggu hingga simulasi algoritma selesai atau reset visualisasi terlebih dahulu!');
      return;
    }
    
    // Remove active class from all items
    sidebarItems.forEach(i => i.classList.remove('active'));
    // Add active to clicked item
    item.classList.add('active');
    
    // Pane switching
    const targetPaneId = item.getAttribute('data-pane');
    contentPanes.forEach(pane => {
      if (pane.id === targetPaneId) {
        pane.classList.add('active');
      } else {
        pane.classList.remove('active');
      }
    });

    // Update Header Title
    const titleText = item.querySelector('button').textContent.trim();
    pageTitle.textContent = titleText;
    
    // Initial triggers for specific tabs
    if (targetPaneId === 'visualizer-pane') {
      initVisualizerStage();
    } else if (targetPaneId === 'queue-stack-pane') {
      renderQueue();
      renderStack();
      populateQueueBookDropdown();
    } else if (targetPaneId === 'category-tree-pane') {
      renderCategoryTreeDOM();
    }
  });
});

/* ==========================================================================
   2. DASHBOARD LOGIC (CRUD, SEARCH, SORT)
   ========================================================================== */
function updateStatistics() {
  statTotalBooks.textContent = books.length;
  statBorrowedBooks.textContent = books.filter(b => !b.available).length;
  
  // Count leaf categories in tree (recursively)
  let catCount = 0;
  function countNodes(node) {
    catCount++;
    if (node.children) {
      node.children.forEach(countNodes);
    }
  }
  countNodes(categoryTree);
  statCategories.textContent = catCount - 1; // exclude root "Perpustakaan"
  
  statReservations.textContent = reservations.length;
}

function renderDashboardTable(dataToRender = books) {
  dashboardTableBody.innerHTML = '';
  
  if (dataToRender.length === 0) {
    dashboardTableBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">
          Tidak ada buku yang ditemukan.
        </td>
      </tr>
    `;
    return;
  }

  dataToRender.forEach(book => {
    const tr = document.createElement('tr');
    
    const statusBadge = book.available 
      ? '<span class="badge badge-success">Tersedia</span>'
      : '<span class="badge badge-danger">Dipinjam</span>';
      
    const actionBtn = book.available
      ? `<button class="btn btn-accent btn-sm-action" data-action="borrow" data-id="${book.id}">Pinjam</button>`
      : `<button class="btn btn-secondary btn-sm-action" data-action="return" data-id="${book.id}">Kembalikan</button>`;

    tr.innerHTML = `
      <td style="font-weight: 800; color: var(--accent-cyan);">#${book.id}</td>
      <td style="font-weight: 600;">${book.title}</td>
      <td>${book.author}</td>
      <td>${book.year}</td>
      <td>${book.category}</td>
      <td style="font-family: monospace; font-size: 0.8rem;">${book.isbn}</td>
      <td>${statusBadge}</td>
      <td style="text-align: right;">${actionBtn}</td>
    `;
    dashboardTableBody.appendChild(tr);
  });
  
  // Attach Action Button listeners
  document.querySelectorAll('.btn-sm-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.target.getAttribute('data-action');
      const bookId = parseInt(e.target.getAttribute('data-id'));
      handleBorrowReturn(bookId, action);
    });
  });
}

function handleBorrowReturn(bookId, action) {
  const bookIndex = books.findIndex(b => b.id === bookId);
  if (bookIndex === -1) return;

  const book = books[bookIndex];
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  if (action === 'borrow') {
    books[bookIndex].available = false;
    // Push action onto STACK (LIFO)
    history.push({
      id: 'H_' + Date.now(),
      type: 'Peminjaman',
      bookId: book.id,
      description: `Seseorang meminjam '${book.title}'`,
      timestamp: time
    });
  } else {
    books[bookIndex].available = true;
    // Push action onto STACK (LIFO)
    history.push({
      id: 'H_' + Date.now(),
      type: 'Pengembalian',
      bookId: book.id,
      description: `Seseorang mengembalikan '${book.title}'`,
      timestamp: time
    });
  }

  updateStatistics();
  renderDashboardTable();
  renderStack();
}

// Instant Linear Search on Dashboard
dashboardSearchInput.addEventListener('input', () => {
  const query = dashboardSearchInput.value.toLowerCase().trim();
  const searchKey = dashboardSearchKey.value;
  
  if (query === '') {
    renderDashboardTable();
    return;
  }

  // Linear search through the books array
  const filtered = books.filter(book => {
    if (searchKey === 'all') {
      return book.title.toLowerCase().includes(query) ||
             book.author.toLowerCase().includes(query) ||
             book.category.toLowerCase().includes(query) ||
             String(book.id).includes(query);
    } else {
      return String(book[searchKey]).toLowerCase().includes(query);
    }
  });

  renderDashboardTable(filtered);
});

// Dashboard Sorting
btnDashboardSort.addEventListener('click', () => {
  const key = dashboardSortKey.value;
  
  // Perform sort based on key
  books.sort((a, b) => {
    if (key === 'id' || key === 'year') {
      return a[key] - b[key];
    } else {
      return String(a[key]).localeCompare(String(b[key]));
    }
  });

  renderDashboardTable();
  
  // Log sorting action to history
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  history.push({
    id: 'H_' + Date.now(),
    type: 'Peminjaman', // treat generally or just simple log
    bookId: 0,
    description: `Mengurutkan daftar buku berdasarkan '${key}'`,
    timestamp: time
  });
  renderStack();
});

// Modal Actions
btnOpenAddModal.addEventListener('click', () => {
  addBookModal.classList.add('active');
});

const closeModal = () => {
  addBookModal.classList.remove('active');
  addBookForm.reset();
};
btnCloseAddModal.addEventListener('click', closeModal);
btnCancelAddModal.addEventListener('click', closeModal);

addBookForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const id = parseInt(document.getElementById('add-book-id').value);
  const title = document.getElementById('add-book-title').value;
  const author = document.getElementById('add-book-author').value;
  const year = parseInt(document.getElementById('add-book-year').value);
  const category = document.getElementById('add-book-category').value;
  const isbn = document.getElementById('add-book-isbn').value;

  // Cek ID Unik
  if (books.some(b => b.id === id)) {
    alert(`Error: ID Buku #${id} sudah terdaftar! Gunakan ID lain.`);
    return;
  }

  const newBook = { id, title, author, year, category, isbn, available: true };
  books.push(newBook);
  
  updateStatistics();
  renderDashboardTable();
  closeModal();

  // Log to stack
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  history.push({
    id: 'H_' + Date.now(),
    type: 'Peminjaman',
    bookId: id,
    description: `Menambahkan buku baru '${title}'`,
    timestamp: time
  });
  renderStack();
});

/* ==========================================================================
   3. VISUALIZER LOGIC (ANIMATED SORT & SEARCH)
   ========================================================================== */
let visualizerData = [];

function initVisualizerStage() {
  visualizerData = [...books]; // clone current books state
  renderVisualizerStage(visualizerData);
  visualizerLogText.textContent = 'Pilih algoritma dan tekan "Mulai" untuk melihat bagaimana komputer mengeksekusi instruksi baris demi baris secara visual.';
}

visualizerAlgoSelect.addEventListener('change', () => {
  const algo = visualizerAlgoSelect.value;
  if (algo === 'binary') {
    visualizerSearchInputGroup.style.display = 'flex';
    visualizerSortFieldGroup.style.display = 'none';
  } else {
    visualizerSearchInputGroup.style.display = 'none';
    visualizerSortFieldGroup.style.display = 'flex';
  }
});

visualizerSpeedInput.addEventListener('input', () => {
  visualizerSpeed = parseInt(visualizerSpeedInput.value);
  speedLabel.textContent = `${visualizerSpeed}ms`;
});

function renderVisualizerStage(arr, options = {}) {
  visualizerStageArea.innerHTML = '';
  
  // Highlight options
  const comparing = options.comparing || [];
  const swapping = options.swapping || [];
  const pivot = options.pivot !== undefined ? options.pivot : -1;
  const sorted = options.sorted || [];
  const found = options.found !== undefined ? options.found : -1;
  const low = options.low !== undefined ? options.low : -1;
  const mid = options.mid !== undefined ? options.mid : -1;
  const high = options.high !== undefined ? options.high : -1;
  const activeRange = options.activeRange || null;

  // Let's determine the key we are working on (for height calculations)
  const sortKey = visualizerAlgoSelect.value === 'binary' ? 'id' : visualizerKeySelect.value;
  
  // Find min/max values to scale height dynamically
  let minVal = Infinity;
  let maxVal = -Infinity;
  
  arr.forEach(item => {
    let val = item[sortKey];
    if (typeof val === 'number') {
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
  });

  if (minVal === Infinity) { minVal = 0; maxVal = 10; }
  const range = maxVal - minVal || 1;

  arr.forEach((item, idx) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'visualizer-element';
    
    // Determine state styling classes
    if (comparing.includes(idx)) {
      wrapper.classList.add('state-comparing');
    } else if (swapping.includes(idx)) {
      wrapper.classList.add('state-swapping');
    } else if (idx === pivot) {
      wrapper.classList.add('state-pivot');
    } else if (sorted.includes(idx)) {
      wrapper.classList.add('state-sorted');
    } else if (idx === found) {
      wrapper.classList.add('state-found');
    }
    
    // Inactive logic during binary search or range limiting
    if (activeRange && (idx < activeRange[0] || idx > activeRange[1])) {
      wrapper.classList.add('state-inactive');
    }

    // Dynamic height calculation
    let heightPercent = 45; // default height if key is string (Title)
    let displayVal = item[sortKey];
    
    if (typeof displayVal === 'number') {
      heightPercent = 30 + ((displayVal - minVal) / range) * 60;
    }

    // Render pointer markers (low, mid, high) for search
    let markerHtml = '';
    if (idx === low) {
      markerHtml += '<div class="pointer-marker low" style="top: -25px;">Low</div>';
    }
    if (idx === mid) {
      markerHtml += `<div class="pointer-marker mid" style="top: -48px; left: 50%; transform: translateX(-50%);">Mid</div>`;
    }
    if (idx === high) {
      markerHtml += '<div class="pointer-marker high" style="top: -25px; right: 0;">High</div>';
    }

    wrapper.innerHTML = `
      ${markerHtml}
      <div class="element-bar" style="height: ${heightPercent}%;">
        <span class="element-id">#${item.id}</span>
        <span class="element-name" title="${item.title}">${item.title}</span>
        <span class="element-year">${item.year}</span>
      </div>
      <div class="element-index">idx: ${idx}</div>
    `;
    
    visualizerStageArea.appendChild(wrapper);
  });

  // Display logs if custom message passed
  if (options.message) {
    visualizerLogText.textContent = options.message;
  }
}

// Callback rendering function during visualizer execution
async function visualizerCallback(currentArray, status) {
  // Update state logs based on algorithm state
  let logMsg = "";
  const algo = visualizerAlgoSelect.value;
  const key = algo === 'binary' ? 'id' : visualizerKeySelect.value;
  
  if (status.comparing && status.comparing.length > 0) {
    const idxs = status.comparing;
    if (idxs.length === 2) {
      logMsg = `[Mengecek] Membandingkan Indeks ${idxs[0]} (${currentArray[idxs[0]][key]}) dengan Indeks ${idxs[1]} (${currentArray[idxs[1]][key]}).`;
    } else {
      logMsg = `[Mengecek] Membandingkan Indeks ${idxs[0]} (${currentArray[idxs[0]][key]}) dengan pivot.`;
    }
  } else if (status.swapping && status.swapping.length > 0) {
    const idxs = status.swapping;
    logMsg = `[Menukar] Menukar posisi Indeks ${idxs[0]} (${currentArray[idxs[0]][key]}) dengan Indeks ${idxs[1]} (${currentArray[idxs[1]][key]}).`;
  } else if (status.pivot !== undefined && status.pivot !== -1) {
    logMsg = `[Pivot Terpilih] Memilih Indeks ${status.pivot} (${currentArray[status.pivot][key]}) sebagai Elemen Pivot.`;
  } else if (status.low !== undefined) {
    logMsg = `[Binary Search] Memeriksa rentang: Low=Idx ${status.low}, Mid=Idx ${status.mid}, High=Idx ${status.high}. Nilai tengah = ${currentArray[status.mid][key]}.`;
  } else if (status.found !== undefined) {
    logMsg = `[DITEMUKAN] Data ditemukan di Indeks ${status.found} (${currentArray[status.found][key]})! Selesai.`;
  } else if (status.notFound) {
    logMsg = `[TIDAK DITEMUKAN] Data target tidak ada di dalam koleksi buku perpustakaan!`;
  } else if (status.sorted) {
    logMsg = `[SELESAI] Algoritma selesai berjalan. Semua data berhasil diproses dengan benar!`;
  } else if (status.message) {
    logMsg = status.message;
  }
  
  renderVisualizerStage(currentArray, { ...status, message: logMsg });
}

// Start Visualizer (Mengakses fungsi sorting/searching global dari algorithms.js)
btnStartVisualizer.addEventListener('click', async () => {
  if (isVisualizing) return;
  
  const algo = visualizerAlgoSelect.value;
  const key = algo === 'binary' ? 'id' : visualizerKeySelect.value; // Binary search focuses on numerical ID for best presentation
  
  isVisualizing = true;
  toggleControlStates(true);

  if (algo === 'bubble') {
    visualizerLogText.textContent = "Memulai Bubble Sort...";
    visualizerData = await bubbleSort(visualizerData, key, visualizerCallback, visualizerSpeed);
  } else if (algo === 'selection') {
    visualizerLogText.textContent = "Memulai Selection Sort...";
    visualizerData = await selectionSort(visualizerData, key, visualizerCallback, visualizerSpeed);
  } else if (algo === 'quick') {
    visualizerLogText.textContent = "Memulai Quick Sort...";
    visualizerData = await quickSort(visualizerData, key, visualizerCallback, visualizerSpeed);
  } else if (algo === 'binary') {
    const target = visualizerSearchQuery.value.trim();
    if (target === '') {
      alert('Masukkan kata kunci / ID Buku yang ingin dicari!');
      isVisualizing = false;
      toggleControlStates(false);
      return;
    }
    
    visualizerLogText.textContent = "Mengurutkan array terlebih dahulu secara cepat agar Binary Search dapat berjalan...";
    // Sort array by key (ID) first instantly
    visualizerData.sort((a, b) => a[key] - b[key]);
    renderVisualizerStage(visualizerData);
    await new Promise(r => setTimeout(r, 1200));

    visualizerLogText.textContent = `Memulai Binary Search untuk ID: ${target}...`;
    await binarySearch(visualizerData, key, target, visualizerCallback, visualizerSpeed);
  }

  isVisualizing = false;
  toggleControlStates(false);
});

// Reset Visualizer
btnResetVisualizer.addEventListener('click', () => {
  if (isVisualizing) return;
  initVisualizerStage();
});

function toggleControlStates(disabled) {
  visualizerAlgoSelect.disabled = disabled;
  visualizerKeySelect.disabled = disabled;
  visualizerSearchQuery.disabled = disabled;
  btnStartVisualizer.disabled = disabled;
  btnResetVisualizer.disabled = disabled;
}

/* ==========================================================================
   4. QUEUE & STACK LOGIC
   ========================================================================== */
function populateQueueBookDropdown() {
  queueBookSelect.innerHTML = '<option value="" disabled selected>Pilih Buku...</option>';
  books.forEach(book => {
    const disabledText = book.available ? "" : " (Dipinjam)";
    const option = document.createElement('option');
    option.value = book.title;
    option.textContent = `${book.title}${disabledText}`;
    if (!book.available) option.disabled = true;
    queueBookSelect.appendChild(option);
  });
}

// Queue (Reservations) Rendering
function renderQueue() {
  queueVisualContainer.innerHTML = '';
  
  if (reservations.length === 0) {
    queueVisualContainer.innerHTML = `
      <div style="width: 100%; text-align: center; color: var(--text-muted); font-size: 0.9rem; padding: 20px;">
        Belum ada antrean reservasi buku.
      </div>
    `;
    return;
  }

  reservations.forEach((res, index) => {
    const div = document.createElement('div');
    div.className = 'queue-element';
    
    // Label for first element
    const prefix = index === 0 ? "Depan (Front)" : `Antrean #${index + 1}`;
    
    div.innerHTML = `
      <div class="queue-header">${prefix}</div>
      <div class="queue-name" title="${res.studentName}">${res.studentName}</div>
      <div class="queue-book" title="${res.bookTitle}">${res.bookTitle}</div>
    `;
    queueVisualContainer.appendChild(div);
  });
}

// Enqueue action
btnEnqueue.addEventListener('click', () => {
  const name = queueStudentName.value.trim();
  const bookTitle = queueBookSelect.value;

  if (!name || !bookTitle) {
    alert('Harap lengkapi nama peminjam dan pilih buku!');
    return;
  }

  const newRes = {
    id: 'R_' + Date.now(),
    studentName: name,
    bookTitle: bookTitle,
    date: new Date().toISOString().split('T')[0]
  };

  // Enqueue (FIFO) - Push to queue
  reservations.push(newRes);
  
  // Log to stack
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  history.push({
    id: 'H_' + Date.now(),
    type: 'Reservasi',
    reservation: newRes,
    description: `${name} mengantre reservasi untuk '${bookTitle}'`,
    timestamp: time
  });

  queueStudentName.value = '';
  queueBookSelect.selectedIndex = 0;
  
  renderQueue();
  renderStack();
  updateStatistics();
  populateQueueBookDropdown();
});

// Dequeue action
btnDequeue.addEventListener('click', () => {
  if (reservations.length === 0) {
    alert('Antrean reservasi sedang kosong!');
    return;
  }

  // Dequeue (FIFO) - Shift from queue
  const processedRes = reservations.shift();
  
  // Update Book Availability in Database
  const bookIdx = books.findIndex(b => b.title === processedRes.bookTitle);
  let statusUpdated = false;
  
  if (bookIdx !== -1 && books[bookIdx].available) {
    books[bookIdx].available = false;
    statusUpdated = true;
  }

  // Log to stack (LIFO)
  const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  history.push({
    id: 'H_' + Date.now(),
    type: 'Proses Reservasi',
    reservation: processedRes,
    bookId: bookIdx !== -1 ? books[bookIdx].id : null,
    description: `Memproses antrean: ${processedRes.studentName} meminjam '${processedRes.bookTitle}'`,
    timestamp: time
  });

  renderQueue();
  renderStack();
  updateStatistics();
  populateQueueBookDropdown();
  renderDashboardTable();
});

// Stack Rendering
function renderStack() {
  stackVisualContainer.innerHTML = '';

  if (history.length === 0) {
    stackVisualContainer.innerHTML = `
      <div style="width: 100%; text-align: center; color: var(--text-muted); font-size: 0.9rem; padding: 20px;">
        Belum ada riwayat transaksi.
      </div>
    `;
    return;
  }

  // Render top-down (History is LIFO visually)
  // Display maximum 6 logs to avoid page stretching
  const displayStack = [...history].reverse().slice(0, 6);

  displayStack.forEach((log) => {
    const div = document.createElement('div');
    div.className = 'stack-element';
    
    const typeClass = log.type === 'Peminjaman' || log.type === 'Proses Reservasi' || log.type === 'Reservasi' ? 'type-peminjaman' : 'type-pengembalian';
    const typeLabel = log.type || 'Aksi';

    div.innerHTML = `
      <span class="stack-type ${typeClass}">${typeLabel}</span>
      <span class="stack-desc" title="${log.description}">${log.description}</span>
      <span class="stack-time">${log.timestamp}</span>
    `;
    stackVisualContainer.appendChild(div);
  });
}

// Stack Undo (LIFO Pop & Revert Database)
btnStackUndo.addEventListener('click', () => {
  if (history.length === 0) {
    alert('Tumpukan riwayat kosong! Tidak ada aksi yang bisa dibatalkan.');
    return;
  }

  // Pop from Stack (LIFO)
  const lastAction = history.pop();
  
  if (lastAction) {
    // Revert state based on transaction type
    if (lastAction.type === 'Peminjaman') {
      const bookIdx = books.findIndex(b => b.id === lastAction.bookId);
      if (bookIdx !== -1) books[bookIdx].available = true;
    } else if (lastAction.type === 'Pengembalian') {
      const bookIdx = books.findIndex(b => b.id === lastAction.bookId);
      if (bookIdx !== -1) books[bookIdx].available = false;
    } else if (lastAction.type === 'Reservasi') {
      // Undo enqueue: remove the last element in reservations
      reservations.pop();
    } else if (lastAction.type === 'Proses Reservasi') {
      // Undo dequeue: put the reservation back at the Front (unshift) of the queue
      reservations.unshift(lastAction.reservation);
      // Put the book availability back to true (available)
      const bookIdx = books.findIndex(b => b.id === lastAction.bookId);
      if (bookIdx !== -1) books[bookIdx].available = true;
    }
    
    alert(`Undo berhasil: Membatalkan aksi "${lastAction.description}"`);
  }

  renderQueue();
  renderStack();
  updateStatistics();
  populateQueueBookDropdown();
  renderDashboardTable();
});

/* ==========================================================================
   5. CATEGORY TREE LOGIC (DFS INTERACTIVE TRAVERSAL)
   ========================================================================== */
treeSpeedInput.addEventListener('input', () => {
  treeSpeed = parseInt(treeSpeedInput.value);
  treeSpeedLabel.textContent = `${treeSpeed}ms`;
});

// Recursively renders HTML elements of the Category Tree
function createTreeHTML(node) {
  const wrapper = document.createElement('div');
  wrapper.className = 'tree-node-wrapper';

  const nodeCard = document.createElement('div');
  nodeCard.className = 'tree-node-card';
  nodeCard.id = `node-${node.name.replace(/\s+/g, '-')}`;
  nodeCard.textContent = node.name;
  wrapper.appendChild(nodeCard);

  if (node.children && node.children.length > 0) {
    const childrenContainer = document.createElement('div');
    childrenContainer.className = 'tree-children';
    
    node.children.forEach(child => {
      const childNode = document.createElement('div');
      childNode.className = 'tree-node';
      childNode.appendChild(createTreeHTML(child));
      childrenContainer.appendChild(childNode);
    });
    
    wrapper.appendChild(childrenContainer);
  }

  return wrapper;
}

function renderCategoryTreeDOM() {
  treeVisualPanelArea.innerHTML = '';
  const treeRootElement = createTreeHTML(categoryTree);
  treeVisualPanelArea.appendChild(treeRootElement);
}

// Start DFS Traversal (Mengakses dfsTraverse secara global)
btnStartDfs.addEventListener('click', async () => {
  if (isVisualizing) return;
  isVisualizing = true;
  btnStartDfs.disabled = true;
  treeSpeedInput.disabled = true;

  // Clear previous badges/highlighting states
  document.querySelectorAll('.tree-node-card').forEach(card => {
    card.classList.remove('active-dfs', 'visited-dfs');
    const badge = card.querySelector('.node-dfs-badge');
    if (badge) badge.remove();
  });

  treeTraversalLog.textContent = "Memulai penelusuran DFS...";

  // Run DFS
  let stepOrder = 1;
  await dfsTraverse(categoryTree, async (nodeName, visitedPath, depth) => {
    // Select node card in DOM
    const nodeId = `node-${nodeName.replace(/\s+/g, '-')}`;
    const nodeCard = document.getElementById(nodeId);
    
    if (nodeCard) {
      // Set active node
      document.querySelectorAll('.tree-node-card').forEach(card => card.classList.remove('active-dfs'));
      nodeCard.classList.add('active-dfs', 'visited-dfs');
      
      // Add visit counter badge
      const badge = document.createElement('div');
      badge.className = 'node-dfs-badge';
      badge.textContent = stepOrder++;
      nodeCard.appendChild(badge);

      // Scroll to element to keep it centered if needed
      nodeCard.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    // Update traversal trace log
    treeTraversalLog.textContent = visitedPath.join(' ➔ ');
  }, treeSpeed);

  // Clear active styling at the end
  document.querySelectorAll('.tree-node-card').forEach(card => card.classList.remove('active-dfs'));
  
  isVisualizing = false;
  btnStartDfs.disabled = false;
  treeSpeedInput.disabled = false;
  treeTraversalLog.innerHTML += ' <span style="color: var(--accent-emerald); font-weight: 800;">(Selesai!)</span>';
});

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
function init() {
  updateStatistics();
  renderDashboardTable();
}

window.addEventListener('DOMContentLoaded', init);
