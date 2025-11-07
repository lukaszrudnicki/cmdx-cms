// MDX Editor - handles file editing and preview
const MDXEditor = {
  currentFrontmatter: {},

  async loadFile(path) {
    try {
      App.setStatus('Ładowanie...', 'warning');

      const response = await fetch(`${App.apiBase}/api/files/${path}`);
      const data = await response.json();

      if (data.success) {
        this.currentFrontmatter = data.file.frontmatter || {};

        // Render frontmatter editor
        this.renderFrontmatterEditor();

        // Load content
        document.getElementById('contentEditor').value = data.file.content || '';

        App.setStatus('Plik załadowany', 'success');
        App.markSaved();
      } else {
        App.setStatus('Błąd: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error loading file:', error);
      App.setStatus('Błąd ładowania pliku', 'error');
    }
  },

  renderFrontmatterEditor() {
    const container = document.getElementById('frontmatterEditor');
    container.innerHTML = '';

    // Common fields with nice labels
    const fieldLabels = {
      title: 'Tytuł',
      description: 'Opis',
      date: 'Data',
      author: 'Autor',
      tags: 'Tagi',
      draft: 'Szkic',
      image: 'Obrazek'
    };

    Object.entries(this.currentFrontmatter).forEach(([key, value]) => {
      this.addFrontmatterField(key, value, fieldLabels[key] || key);
    });

    // If no fields, add title by default
    if (Object.keys(this.currentFrontmatter).length === 0) {
      this.addFrontmatterField('title', '', 'Tytuł');
    }
  },

  addFrontmatterField(key = '', value = '', label = '') {
    const container = document.getElementById('frontmatterEditor');

    const fieldDiv = document.createElement('div');
    fieldDiv.className = 'frontmatter-field';

    // Determine input type based on key
    let inputType = 'text';
    if (key === 'date') inputType = 'date';
    if (key === 'draft') inputType = 'checkbox';

    const valueInput = key === 'draft' && typeof value === 'boolean' ?
      `<input type="checkbox" name="fm-value" value="${value}" ${value ? 'checked' : ''}>` :
      `<input type="${inputType}" name="fm-value" value="${value}" placeholder="Wartość">`;

    fieldDiv.innerHTML = `
      <input type="text" name="fm-key" value="${key}" placeholder="Klucz (np. title)">
      ${valueInput}
      <button type="button" class="remove-field" title="Usuń pole">×</button>
    `;

    container.appendChild(fieldDiv);

    // Bind remove button
    fieldDiv.querySelector('.remove-field').addEventListener('click', () => {
      fieldDiv.remove();
      App.markUnsaved();
    });

    // Track changes
    fieldDiv.querySelectorAll('input').forEach(input => {
      input.addEventListener('input', () => App.markUnsaved());
    });
  },

  collectFrontmatter() {
    const frontmatter = {};
    const fields = document.querySelectorAll('.frontmatter-field');

    fields.forEach(field => {
      const keyInput = field.querySelector('[name="fm-key"]');
      const valueInput = field.querySelector('[name="fm-value"]');

      if (keyInput && valueInput && keyInput.value.trim()) {
        const key = keyInput.value.trim();
        let value = valueInput.value;

        // Handle checkbox
        if (valueInput.type === 'checkbox') {
          value = valueInput.checked;
        }

        // Try to parse as number if applicable
        if (valueInput.type === 'text' && !isNaN(value) && value.trim() !== '') {
          value = Number(value);
        }

        // Handle comma-separated tags
        if (key === 'tags' && typeof value === 'string') {
          value = value.split(',').map(t => t.trim()).filter(t => t);
        }

        frontmatter[key] = value;
      }
    });

    return frontmatter;
  },

  async saveFile() {
    if (!App.currentFile) return;

    try {
      App.setStatus('Zapisywanie...', 'warning');

      const frontmatter = this.collectFrontmatter();
      const content = document.getElementById('contentEditor').value;

      const response = await fetch(`${App.apiBase}/api/files/${App.currentFile.path}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ frontmatter, content })
      });

      const data = await response.json();

      if (data.success) {
        App.setStatus('Zapisano!', 'success');
        App.markSaved();

        // Update preview if visible
        if (document.querySelector('.tab[data-tab="preview"]').classList.contains('active')) {
          this.updatePreview();
        }
      } else {
        App.setStatus('Błąd: ' + data.error, 'error');
      }
    } catch (error) {
      console.error('Error saving file:', error);
      App.setStatus('Błąd zapisywania', 'error');
    }
  },

  async updatePreview() {
    const content = document.getElementById('contentEditor').value;
    const previewContainer = document.getElementById('previewContent');

    if (!content.trim()) {
      previewContainer.innerHTML = '<p class="text-muted">Brak treści do podglądu...</p>';
      return;
    }

    try {
      // Show loading
      previewContainer.innerHTML = '<div class="loading">Generowanie podglądu...</div>';

      const response = await fetch(`${App.apiBase}/api/files/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content })
      });

      const data = await response.json();

      if (data.success) {
        // Render frontmatter
        const frontmatter = this.collectFrontmatter();
        let html = '';

        if (Object.keys(frontmatter).length > 0) {
          html += '<div style="background: var(--bg-secondary); padding: 1rem; border-radius: 0.5rem; margin-bottom: 2rem;">';
          html += '<h4 style="margin-bottom: 0.5rem; color: var(--text-secondary);">Metadane:</h4>';
          html += '<ul style="list-style: none; padding: 0;">';
          Object.entries(frontmatter).forEach(([key, value]) => {
            html += `<li><strong>${key}:</strong> ${JSON.stringify(value)}</li>`;
          });
          html += '</ul></div>';
        }

        // Add content
        html += data.html;

        previewContainer.innerHTML = html;

        // Make images clickable for insertion
        previewContainer.querySelectorAll('img').forEach(img => {
          img.style.cursor = 'pointer';
          img.title = 'Kliknij aby skopiować ścieżkę';
        });
      } else {
        previewContainer.innerHTML = `<div class="error">Błąd parsowania: ${data.error}</div>`;
      }
    } catch (error) {
      console.error('Error updating preview:', error);
      previewContainer.innerHTML = '<div class="error">Błąd generowania podglądu</div>';
    }
  }
};

// Add frontmatter field button
document.getElementById('addFrontmatterBtn').addEventListener('click', () => {
  MDXEditor.addFrontmatterField();
  App.markUnsaved();
});
