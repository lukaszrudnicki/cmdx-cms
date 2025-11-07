// Media Library - handles image uploads and management
const MediaLibrary = {

  init() {
    this.loadMedia();
    this.setupDragAndDrop();
    this.setupUpload();
  },

  async loadMedia() {
    try {
      const response = await fetch(`${App.apiBase}/api/media`);
      const data = await response.json();

      if (data.success) {
        this.renderMediaGrid(data.files);
      }
    } catch (error) {
      console.error('Error loading media:', error);
    }
  },

  renderMediaGrid(files) {
    const grid = document.getElementById('mediaGrid');

    if (!files || files.length === 0) {
      grid.innerHTML = '<div class="loading">Brak obrazów. Dodaj pierwszy!</div>';
      return;
    }

    grid.innerHTML = files.map(file => `
      <div class="media-item" data-url="${file.url}">
        <img src="${file.url}" alt="${file.name}" loading="lazy">
        <button class="media-item-delete" data-filename="${file.name}" title="Usuń">×</button>
      </div>
    `).join('');

    // Bind events
    this.bindMediaEvents();
  },

  bindMediaEvents() {
    // Click to copy path
    document.querySelectorAll('.media-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.classList.contains('media-item-delete')) return;

        const url = item.dataset.url;
        this.insertImageToEditor(url);
      });
    });

    // Delete buttons
    document.querySelectorAll('.media-item-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();

        if (!confirm('Czy na pewno chcesz usunąć ten obraz?')) return;

        const filename = btn.dataset.filename;
        await this.deleteMedia(filename);
      });
    });
  },

  insertImageToEditor(url) {
    const editor = document.getElementById('contentEditor');
    const markdown = `\n![Opis obrazka](${url})\n`;

    // Insert at cursor position
    const cursorPos = editor.selectionStart;
    const textBefore = editor.value.substring(0, cursorPos);
    const textAfter = editor.value.substring(cursorPos);

    editor.value = textBefore + markdown + textAfter;
    editor.focus();

    // Move cursor after inserted text
    editor.selectionStart = editor.selectionEnd = cursorPos + markdown.length;

    // Mark as unsaved
    App.markUnsaved();

    // Show notification
    App.setStatus('Obraz dodany do edytora!', 'success');
  },

  setupDragAndDrop() {
    const dropZone = document.getElementById('dropZone');

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
      });
    });

    // Highlight drop zone when dragging over it
    ['dragenter', 'dragover'].forEach(eventName => {
      dropZone.addEventListener(eventName, () => {
        dropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, () => {
        dropZone.classList.remove('drag-over');
      });
    });

    // Handle dropped files
    dropZone.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      this.handleFiles(files);
    });
  },

  setupUpload() {
    const uploadInput = document.getElementById('uploadInput');

    uploadInput.addEventListener('change', (e) => {
      const files = e.target.files;
      this.handleFiles(files);

      // Reset input
      e.target.value = '';
    });
  },

  async handleFiles(files) {
    if (!files || files.length === 0) return;

    App.setStatus('Uploadowanie...', 'warning');

    for (const file of files) {
      await this.uploadFile(file);
    }

    // Reload media grid
    await this.loadMedia();

    App.setStatus('Upload zakończony!', 'success');
  },

  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch(`${App.apiBase}/api/media/upload`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!data.success) {
        console.error('Upload failed:', data.error);
        App.setStatus('Błąd uploadu: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      App.setStatus('Błąd uploadu', 'error');
    }
  },

  async deleteMedia(filename) {
    try {
      const response = await fetch(`${App.apiBase}/api/media/${filename}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        App.setStatus('Obraz usunięty', 'success');
        this.loadMedia();
      } else {
        App.setStatus('Błąd usuwania: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error deleting media:', error);
      App.setStatus('Błąd usuwania obrazu', 'error');
    }
  }
};
