// File Manager - handles file tree and file operations
const FileManager = {

  renderFolderTree(structure) {
    const fileTree = document.getElementById('fileTree');
    fileTree.innerHTML = '';

    if (!structure.children || structure.children.length === 0) {
      fileTree.innerHTML = '<div class="loading">Brak plików. Utwórz nowy!</div>';
      return;
    }

    const tree = this.buildTreeHTML(structure.children);
    fileTree.innerHTML = tree;

    // Bind click events
    this.bindTreeEvents();
  },

  buildTreeHTML(items, level = 0) {
    let html = '';

    items.forEach(item => {
      if (item.type === 'directory') {
        html += `
          <div class="tree-item folder" style="padding-left: ${level * 1}rem;">
            <span>📁 ${item.name}</span>
          </div>
        `;

        if (item.children && item.children.length > 0) {
          html += `<div class="tree-children">`;
          html += this.buildTreeHTML(item.children, level + 1);
          html += `</div>`;
        }
      } else if (item.type === 'file') {
        const icon = this.getFileIcon(item.extension);
        html += `
          <div class="tree-item file" data-path="${item.path}" style="padding-left: ${level * 1}rem;">
            <span>${icon} ${item.name}</span>
          </div>
        `;
      }
    });

    return html;
  },

  getFileIcon(extension) {
    const icons = {
      'mdx': '📘',
      'md': '📄',
      'astro': '🚀'
    };
    return icons[extension] || '📄';
  },

  bindTreeEvents() {
    document.querySelectorAll('.tree-item.file').forEach(item => {
      item.addEventListener('click', () => {
        // Remove active class from all items
        document.querySelectorAll('.tree-item').forEach(i => {
          i.classList.remove('active');
        });

        // Add active class to clicked item
        item.classList.add('active');

        // Load file
        const path = item.dataset.path;
        App.loadFile({ path });
      });
    });

    // Folder toggle
    document.querySelectorAll('.tree-item.folder').forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const children = item.nextElementSibling;
        if (children && children.classList.contains('tree-children')) {
          children.style.display = children.style.display === 'none' ? 'block' : 'none';
          item.querySelector('span').textContent =
            children.style.display === 'none' ?
            item.querySelector('span').textContent.replace('📁', '📂') :
            item.querySelector('span').textContent.replace('📂', '📁');
        }
      });
    });
  },

  async createFile(path, frontmatter, content) {
    try {
      const response = await fetch(`${App.apiBase}/api/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ path, frontmatter, content })
      });

      const data = await response.json();

      if (data.success) {
        App.setStatus('Plik utworzony', 'success');
        App.loadFolderStructure();
        App.closeModals();

        // Load the new file
        setTimeout(() => {
          App.loadFile({ path });
        }, 300);
      } else {
        App.setStatus('Błąd: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error creating file:', error);
      App.setStatus('Błąd tworzenia pliku', 'error');
    }
  },

  async deleteFile(path) {
    try {
      const response = await fetch(`${App.apiBase}/api/files/${path}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (data.success) {
        App.setStatus('Plik usunięty', 'success');
        App.currentFile = null;
        document.getElementById('noFileSelected').style.display = 'flex';
        document.getElementById('editorView').style.display = 'none';
        App.loadFolderStructure();
      } else {
        App.setStatus('Błąd: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      App.setStatus('Błąd usuwania pliku', 'error');
    }
  },

  async createFolder(path) {
    try {
      const response = await fetch(`${App.apiBase}/api/folders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ path })
      });

      const data = await response.json();

      if (data.success) {
        App.setStatus('Folder utworzony', 'success');
        App.loadFolderStructure();
        App.closeModals();
      } else {
        App.setStatus('Błąd: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error creating folder:', error);
      App.setStatus('Błąd tworzenia folderu', 'error');
    }
  }
};

// New file form
document.getElementById('newFileForm').addEventListener('submit', (e) => {
  e.preventDefault();

  const fileName = document.getElementById('newFileName').value;
  const filePath = document.getElementById('newFilePath').value;
  const fullPath = `${filePath}/${fileName}`;

  const defaultFrontmatter = {
    title: fileName.replace(/\.(mdx?|astro)$/, ''),
    date: new Date().toISOString().split('T')[0],
    draft: false
  };

  FileManager.createFile(fullPath, defaultFrontmatter, '# Nowa treść\n\nZacznij pisać tutaj...');

  // Reset form
  e.target.reset();
});

// New folder form
document.getElementById('newFolderForm').addEventListener('submit', (e) => {
  e.preventDefault();

  const folderPath = document.getElementById('newFolderPath').value;
  FileManager.createFolder(folderPath);

  // Reset form
  e.target.reset();
});
