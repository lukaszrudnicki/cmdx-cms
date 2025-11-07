# 🚀 CMDX CMS

Uniwersalny lokalny CMS dla projektów Astro.js z obsługą MDX, graficznym edytorem i zarządzaniem mediami.

## ✨ Funkcje

- 📝 **Edytor MDX/Markdown** - przyjazny interfejs do edycji treści
- 🖼️ **Zarządzanie mediami** - upload obrazów przez drag & drop
- 📁 **Struktura Astro** - zachowuje natywną strukturę projektu Astro
- 👁️ **Podgląd na żywo** - renderowanie MDX w czasie rzeczywistym
- ⚙️ **Edytor Frontmatter** - graficzny edytor metadanych YAML
- 🌳 **Drzewo plików** - nawigacja po strukturze projektu
- 💾 **Auto-save** - szybkie zapisywanie (Ctrl+S)
- 🔄 **Hot-reload** - współpraca z Astro dev serverem

## 📦 Instalacja

### Opcja 1: Dodaj do istniejącego projektu Astro

1. Skopiuj folder `cmdx-cms` do swojego projektu Astro:
```bash
cd your-astro-project
cp -r /path/to/cmdx-cms .
```

2. Zainstaluj zależności:
```bash
cd cmdx-cms
npm install
```

3. Uruchom CMS:
```bash
npm run cms
```

CMS będzie dostępny pod adresem: `http://localhost:3001`

### Opcja 2: Użyj jako standalone (testowanie)

1. Sklonuj repozytorium:
```bash
git clone <repo-url>
cd cmdx-cms
```

2. Zainstaluj zależności:
```bash
npm install
```

3. Utwórz przykładową strukturę Astro w katalogu nadrzędnym lub w tym samym folderze

4. Uruchom CMS:
```bash
npm run cms
```

## 🚀 Szybki start

### 1. Uruchom CMS

```bash
npm run cms
```

### 2. Struktura projektu

CMS automatycznie wykryje strukturę Astro i będzie szukał plików w:
- `src/content/` - content collections
- `src/pages/` - strony Astro
- `content/` - alternatywny folder na treści

### 3. Tworzenie nowego pliku

1. Kliknij **"+ Nowy plik"**
2. Podaj nazwę pliku (np. `moj-wpis.mdx`)
3. Wskaż folder (np. `src/content/blog`)
4. Kliknij **"Utwórz"**

### 4. Edycja pliku

1. Wybierz plik z drzewa po lewej stronie
2. Edytuj **metadane (frontmatter)** w górnej sekcji
3. Pisz treść w **edytorze MDX**
4. Zobacz podgląd w zakładce **"Podgląd"**
5. Zapisz: **Ctrl+S** lub przycisk "Zapisz"

### 5. Dodawanie obrazów

1. Przeciągnij obrazy do panelu **"Media"** po prawej stronie
2. Kliknij na obraz aby wstawić go do edytora
3. Markdown dla obrazka zostanie automatycznie dodany

## 📁 Struktura projektu CMDX CMS

```
cmdx-cms/
├── cms/                    # Backend (Node.js + Express)
│   ├── server.js          # Główny serwer
│   ├── routes/            # API endpoints
│   │   ├── files.js       # Operacje na plikach
│   │   ├── folders.js     # Zarządzanie folderami
│   │   └── media.js       # Upload mediów
│   ├── services/          # Logika biznesowa
│   │   ├── fileService.js
│   │   └── mdxParser.js
│   └── middleware/
│       └── upload.js      # Multer config
│
├── cms-ui/                 # Frontend
│   ├── index.html         # Główny interfejs
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js         # Główna aplikacja
│       ├── fileManager.js # Zarządzanie plikami
│       ├── mdxEditor.js   # Edytor MDX
│       └── mediaLibrary.js # Biblioteka mediów
│
├── public/
│   └── uploads/           # Uploadowane obrazy
│
└── package.json
```

## 🔧 Konfiguracja

### Zmiana portu

Domyślnie CMS działa na porcie `3001`. Możesz to zmienić:

```bash
PORT=3002 npm run cms
```

### Integracja z Astro dev server

CMS może działać równolegle z Astro:

**Terminal 1 (CMS):**
```bash
npm run cms
```

**Terminal 2 (Astro):**
```bash
cd .. # jeśli jesteś w cmdx-cms
npm run dev
```

- CMS: `http://localhost:3001`
- Astro: `http://localhost:4321`

Zmiany zapisane w CMS będą automatycznie widoczne w Astro dzięki hot-reload!

## 📝 API Endpoints

### Files

- `GET /api/files` - Lista wszystkich plików
- `GET /api/files/:path` - Odczyt pliku
- `POST /api/files` - Tworzenie pliku
- `PUT /api/files/:path` - Edycja pliku
- `DELETE /api/files/:path` - Usunięcie pliku
- `POST /api/files/preview` - Podgląd MDX

### Folders

- `GET /api/folders` - Struktura folderów
- `POST /api/folders` - Tworzenie folderu

### Media

- `GET /api/media` - Lista mediów
- `POST /api/media/upload` - Upload obrazu
- `DELETE /api/media/:filename` - Usunięcie obrazu

## 🎨 Dostosowanie

### Edycja stylów

Edytuj `cms-ui/css/styles.css` aby zmienić wygląd interfejsu.

### Dodawanie nowych pól frontmatter

W edytorze kliknij **"+ Dodaj pole"** i wprowadź nazwę oraz wartość.

Często używane pola:
- `title` - Tytuł
- `description` - Opis
- `date` - Data publikacji
- `author` - Autor
- `tags` - Tagi (oddzielone przecinkami)
- `draft` - Szkic (true/false)
- `image` - Obrazek główny

## 🐛 Rozwiązywanie problemów

### CMS nie widzi plików Astro

- Upewnij się, że struktura projektu zawiera `astro.config.mjs` lub `astro.config.js`
- Sprawdź czy foldery `src/content` lub `src/pages` istnieją

### Błąd uploadu obrazów

- Sprawdź czy folder `public/uploads` ma odpowiednie uprawnienia
- Limit rozmiaru pliku: 5MB

### Port zajęty

Zmień port przez zmienną środowiskową:
```bash
PORT=3002 npm run cms
```

## 🚧 Roadmap

- [ ] Syntax highlighting w edytorze (Monaco Editor)
- [ ] Obsługa pełnego MDX z komponentami React
- [ ] Git integration (auto-commit)
- [ ] Search w plikach
- [ ] Batch operations
- [ ] Dark mode
- [ ] Multi-user support
- [ ] Plugin system

## 🤝 Kontrybucje

Kontrybucje są mile widziane!

1. Fork projektu
2. Stwórz branch (`git checkout -b feature/AmazingFeature`)
3. Commit zmian (`git commit -m 'Add AmazingFeature'`)
4. Push do brancha (`git push origin feature/AmazingFeature`)
5. Otwórz Pull Request

## 📄 Licencja

MIT License - możesz używać tego projektu w dowolny sposób!

## 👨‍💻 Autor

Stworzony z ❤️ dla społeczności Astro.js

---

**Miłego użytkowania! 🚀**

Jeśli napotkasz problemy, otwórz issue na GitHubie.
