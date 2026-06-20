// algorithms.js - Implementasi Algoritma dan Visualisasinya (Global Scope)

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Bubble Sort dengan visualisasi
 */
async function bubbleSort(arr, key, renderCallback, delay) {
  let temp = [...arr];
  let n = temp.length;
  
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      // Highlight sedang membandingkan j dan j+1
      await renderCallback(temp, { comparing: [j, j + 1], sortedCount: i });
      await sleep(delay);
      
      let valA = temp[j][key];
      let valB = temp[j + 1][key];
      let shouldSwap = false;
      
      if (typeof valA === 'number' && typeof valB === 'number') {
        shouldSwap = valA > valB;
      } else {
        shouldSwap = String(valA).localeCompare(String(valB)) > 0;
      }
      
      if (shouldSwap) {
        // Swap
        let t = temp[j];
        temp[j] = temp[j + 1];
        temp[j + 1] = t;
        
        // Highlight penukaran
        await renderCallback(temp, { swapping: [j, j + 1], sortedCount: i });
        await sleep(delay);
      }
    }
  }
  
  // Selesai, sorot semua sebagai terurut
  await renderCallback(temp, { sorted: Array.from({ length: n }, (_, idx) => idx) });
  return temp;
}

/**
 * Selection Sort dengan visualisasi
 */
async function selectionSort(arr, key, renderCallback, delay) {
  let temp = [...arr];
  let n = temp.length;
  
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    
    for (let j = i + 1; j < n; j++) {
      // Highlight elemen terpilih minimum sementara dan elemen pengecekan j
      await renderCallback(temp, { comparing: [j], currentMin: minIdx, sortedCount: i });
      await sleep(delay);
      
      let valJ = temp[j][key];
      let valMin = temp[minIdx][key];
      let isSmaller = false;
      
      if (typeof valJ === 'number' && typeof valMin === 'number') {
        isSmaller = valJ < valMin;
      } else {
        isSmaller = String(valJ).localeCompare(String(valMin)) < 0;
      }
      
      if (isSmaller) {
        minIdx = j;
        await renderCallback(temp, { comparing: [j], currentMin: minIdx, sortedCount: i });
        await sleep(delay);
      }
    }
    
    if (minIdx !== i) {
      // Swap
      let t = temp[i];
      temp[i] = temp[minIdx];
      temp[minIdx] = t;
      
      // Highlight swap
      await renderCallback(temp, { swapping: [i, minIdx], sortedCount: i });
      await sleep(delay);
    }
  }
  
  await renderCallback(temp, { sorted: Array.from({ length: n }, (_, idx) => idx) });
  return temp;
}

/**
 * Quick Sort dengan visualisasi
 */
async function quickSort(arr, key, renderCallback, delay) {
  let temp = [...arr];
  let n = temp.length;
  
  async function partition(low, high) {
    let pivotValue = temp[high][key];
    let i = low - 1;
    
    // Highlight pivot
    await renderCallback(temp, { pivot: high, activeRange: [low, high] });
    await sleep(delay);
    
    for (let j = low; j < high; j++) {
      // Highlight membandingkan j dengan pivot
      await renderCallback(temp, { pivot: high, comparing: [j], lowMarker: i, activeRange: [low, high] });
      await sleep(delay);
      
      let valJ = temp[j][key];
      let isSmaller = false;
      if (typeof pivotValue === 'number') {
        isSmaller = valJ < pivotValue;
      } else {
        isSmaller = String(valJ).localeCompare(String(pivotValue)) < 0;
      }
      
      if (isSmaller) {
        i++;
        let t = temp[i];
        temp[i] = temp[j];
        temp[j] = t;
        
        await renderCallback(temp, { pivot: high, swapping: [i, j], activeRange: [low, high] });
        await sleep(delay);
      }
    }
    
    // Taruh pivot ke posisi yang benar
    let t = temp[i + 1];
    temp[i + 1] = temp[high];
    temp[high] = t;
    
    await renderCallback(temp, { swapping: [i + 1, high], activeRange: [low, high] });
    await sleep(delay);
    
    return i + 1;
  }
  
  async function qSort(low, high) {
    if (low < high) {
      let pi = await partition(low, high);
      await qSort(low, pi - 1);
      await qSort(pi + 1, high);
    }
  }
  
  await qSort(0, n - 1);
  await renderCallback(temp, { sorted: Array.from({ length: n }, (_, idx) => idx) });
  return temp;
}

/**
 * Linear Search dengan visualisasi
 */
async function linearSearch(arr, key, query, renderCallback, delay) {
  let qLower = String(query).toLowerCase();
  
  for (let i = 0; i < arr.length; i++) {
    // Sorot sedang mencocokkan indeks i
    await renderCallback(arr, { comparing: [i] });
    await sleep(delay);
    
    let value = String(arr[i][key]).toLowerCase();
    
    if (value.includes(qLower)) {
      // Ketemu!
      await renderCallback(arr, { found: i });
      return i;
    }
  }
  
  // Tidak ditemukan
  await renderCallback(arr, { notFound: true });
  return -1;
}

/**
 * Binary Search dengan visualisasi (Harus diurutkan dulu)
 */
async function binarySearch(arr, key, query, renderCallback, delay) {
  let low = 0;
  let high = arr.length - 1;
  let qNum = Number(query);
  let isNumberQuery = !isNaN(qNum) && query !== "";
  
  while (low <= high) {
    let mid = Math.floor((low + high) / 2);
    
    // Highlight rentang pencarian aktif dan indeks tengah (mid)
    await renderCallback(arr, { low, mid, high, activeRange: [low, high] });
    await sleep(delay);
    
    let midValue = arr[mid][key];
    
    if (isNumberQuery && typeof midValue === 'number') {
      if (midValue === qNum) {
        await renderCallback(arr, { found: mid });
        return mid;
      }
      if (midValue < qNum) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    } else {
      let midStr = String(midValue).toLowerCase();
      let targetStr = String(query).toLowerCase();
      
      if (midStr === targetStr) {
        await renderCallback(arr, { found: mid });
        return mid;
      }
      if (midStr.localeCompare(targetStr) < 0) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    
    // Visualisasikan penyempitan rentang
    await renderCallback(arr, { message: `Mempersempit pencarian ke indeks ${low} s.d. ${high}` });
    await sleep(delay);
  }
  
  await renderCallback(arr, { notFound: true });
  return -1;
}

/**
 * DFS Tree Traversal dengan visualisasi
 */
async function dfsTraverse(rootNode, visitCallback, delay) {
  let visitedPath = [];
  
  async function traverse(node, depth = 0) {
    visitedPath.push(node.name);
    await visitCallback(node.name, visitedPath, depth);
    await sleep(delay);
    
    if (node.children && node.children.length > 0) {
      for (let child of node.children) {
        await traverse(child, depth + 1);
      }
    }
  }
  
  await traverse(rootNode);
}
