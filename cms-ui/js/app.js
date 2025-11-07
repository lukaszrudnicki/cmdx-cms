// Main application state and initialization
const App = {
  currentFile: null,
  unsavedChanges: false,
  apiBase: window.location.origin,

  init() {
    this.bindEvents();
    this.loadFolderStructure();
    this.checkHealth();
  },

  bindEvents() {
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        this.switchTab(tabName);
      });
    });

    // New file button
    document.getElementById('newFileBtn').addEventListener('click', () => {
      this.showModal('newFileModal');
    });

    // Create first file
    const createFirstBtn = document.getElementById('createFirstFile');
    if (createFirstBtn) {
      createFirstBtn.addEventListener('click', () => {
        this.showModal('newFileModal');
      });
    }

    // New folder button
    document.getElementById('newFolderBtn').addEventListener('click', () => {
      this.showModal('newFolderModal');
    });

    // Save button
    document.getElementById('saveBtn').addEventListener('click', () => {
      MDXEditor.saveFile();
    });

    // Delete button
    document.getElementById('deleteFileBtn').addEventListener('click', () => {
      if (confirm('Czy na pewno chcesz usunąć ten plik?')) {
        FileManager.deleteFile(this.currentFile.path);
      }
    });

    // Refresh button
    document.getElementById('refreshBtn').addEventListener('click', () => {
      this.loadFolderStructure();
    });

    // Close modals
    document.querySelectorAll('.close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        this.closeModals();
      });
    });

    // Click outside modal to close
    document.querySelectorAll('.modal').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModals();
        }
      });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Ctrl+S to save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (this.currentFile) {
          MDXEditor.saveFile();
        }
      }
    });

    // Track unsaved changes
    document.getElementById('contentEditor').addEventListener('input', () => {
      this.markUnsaved();
    });
  },

  switchTab(tabName) {
    // Update tab active state
    document.querySelectorAll('.tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.tab === tabName);
    });

    // Show/hide content
    document.getElementById('editorView').style.display =
      tabName === 'edit' ? 'block' : 'none';
    document.getElementById('previewView').style.display =
      tabName === 'preview' ? 'block' : 'none';

    // Load preview if switching to preview
    if (tabName === 'preview' && this.currentFile) {
      MDXEditor.updatePreview();
    }
  },

  async loadFolderStructure() {
    try {
      const response = await fetch(`${this.apiBase}/api/folders`);
      const data = await response.json();

      if (data.success) {
        FileManager.renderFolderTree(data.structure);
      }
    } catch (error) {
      console.error('Error loading folder structure:', error);
      this.setStatus('Błąd ładowania struktury', 'error');
    }
  },

  async checkHealth() {
    try {
      const response = await fetch(`${this.apiBase}/api/health`);
      const data = await response.json();

      if (data.status === 'ok') {
        this.setStatus('Gotowy', 'success');
      }
    } catch (error) {
      this.setStatus('Błąd połączenia', 'error');
    }
  },

  setStatus(text, type = 'success') {
    const statusText = document.getElementById('statusText');
    const statusDot = document.querySelector('.status-dot');

    statusText.textContent = text;

    // Remove all color classes
    statusDot.style.background =
      type === 'error' ? 'var(--danger)' :
      type === 'warning' ? '#f59e0b' :
      'var(--success)';
  },

  loadFile(file) {
    this.currentFile = file;
    this.unsavedChanges = false;

    // Show editor
    document.getElementById('noFileSelected').style.display = 'none';
    document.getElementById('editorView').style.display = 'block';

    // Update file name
    document.getElementById('currentFileName').textContent = file.path;

    // Enable save button
    document.getElementById('saveBtn').disabled = false;

    // Load file content
    MDXEditor.loadFile(file.path);

    // Switch to edit tab
    this.switchTab('edit');
  },

  markUnsaved() {
    this.unsavedChanges = true;
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.textContent = '💾 Zapisz* (Ctrl+S)';
  },

  markSaved() {
    this.unsavedChanges = false;
    const saveBtn = document.getElementById('saveBtn');
    saveBtn.textContent = '💾 Zapisz (Ctrl+S)';
  },

  showModal(modalId) {
    document.getElementById(modalId).classList.add('active');
  },

  closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
      modal.classList.remove('active');
    });
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
  MediaLibrary.init();
});
