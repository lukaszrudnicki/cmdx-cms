const fs = require('fs-extra');
const path = require('path');
const matter = require('gray-matter');

class FileService {
  constructor(targetDir = null) {
    // By default, work in the parent directory of cmdx-cms
    // This allows CMS to be copied into any Astro project
    this.baseDir = targetDir || path.join(process.cwd(), '..');

    // Common Astro directories
    this.contentDirs = [
      'src/content',
      'src/pages',
      'content'
    ];
  }

  // Find the actual Astro project root
  findAstroRoot() {
    const currentDir = process.cwd();

    // Check if we're already in an Astro project
    if (fs.existsSync(path.join(currentDir, 'astro.config.mjs')) ||
        fs.existsSync(path.join(currentDir, 'astro.config.js'))) {
      return currentDir;
    }

    // Check parent directory
    const parentDir = path.join(currentDir, '..');
    if (fs.existsSync(path.join(parentDir, 'astro.config.mjs')) ||
        fs.existsSync(path.join(parentDir, 'astro.config.js'))) {
      return parentDir;
    }

    // Default to current directory
    return currentDir;
  }

  // Get all MDX/MD files recursively
  async getAllFiles(dir = null) {
    const astroRoot = this.findAstroRoot();
    const searchDirs = dir ? [dir] : this.contentDirs.map(d => path.join(astroRoot, d));

    const files = [];

    for (const searchDir of searchDirs) {
      if (!await fs.pathExists(searchDir)) continue;

      await this.scanDirectory(searchDir, files, astroRoot);
    }

    return files;
  }

  async scanDirectory(dir, files, astroRoot) {
    const items = await fs.readdir(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = await fs.stat(fullPath);

      if (stat.isDirectory()) {
        await this.scanDirectory(fullPath, files, astroRoot);
      } else if (item.match(/\.(mdx?|astro)$/)) {
        const relativePath = path.relative(astroRoot, fullPath);
        files.push({
          name: item,
          path: relativePath,
          fullPath: fullPath,
          type: path.extname(item).substring(1),
          modified: stat.mtime
        });
      }
    }
  }

  // Read file with frontmatter parsing
  async readFile(filePath) {
    const astroRoot = this.findAstroRoot();
    const fullPath = path.join(astroRoot, filePath);

    if (!await fs.pathExists(fullPath)) {
      throw new Error('File not found');
    }

    const content = await fs.readFile(fullPath, 'utf-8');

    // Parse frontmatter
    const { data: frontmatter, content: body } = matter(content);

    return {
      path: filePath,
      frontmatter,
      content: body,
      raw: content
    };
  }

  // Write file with frontmatter
  async writeFile(filePath, frontmatter, content) {
    const astroRoot = this.findAstroRoot();
    const fullPath = path.join(astroRoot, filePath);

    // Ensure directory exists
    await fs.ensureDir(path.dirname(fullPath));

    // Combine frontmatter and content
    const fileContent = matter.stringify(content, frontmatter);

    await fs.writeFile(fullPath, fileContent, 'utf-8');

    return { success: true, path: filePath };
  }

  // Create new file
  async createFile(filePath, frontmatter = {}, content = '') {
    const astroRoot = this.findAstroRoot();
    const fullPath = path.join(astroRoot, filePath);

    if (await fs.pathExists(fullPath)) {
      throw new Error('File already exists');
    }

    return this.writeFile(filePath, frontmatter, content);
  }

  // Delete file
  async deleteFile(filePath) {
    const astroRoot = this.findAstroRoot();
    const fullPath = path.join(astroRoot, filePath);

    if (!await fs.pathExists(fullPath)) {
      throw new Error('File not found');
    }

    await fs.remove(fullPath);
    return { success: true };
  }

  // Get folder structure
  async getFolderStructure() {
    const astroRoot = this.findAstroRoot();
    const structure = {
      name: path.basename(astroRoot),
      path: '',
      type: 'directory',
      children: []
    };

    // Check common Astro directories
    for (const dir of this.contentDirs) {
      const fullPath = path.join(astroRoot, dir);
      if (await fs.pathExists(fullPath)) {
        const dirStructure = await this.buildDirectoryTree(fullPath, astroRoot);
        structure.children.push(dirStructure);
      }
    }

    return structure;
  }

  async buildDirectoryTree(dir, rootPath) {
    const relativePath = path.relative(rootPath, dir);
    const name = path.basename(dir);
    const items = await fs.readdir(dir);

    const tree = {
      name,
      path: relativePath,
      type: 'directory',
      children: []
    };

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = await fs.stat(fullPath);

      if (stat.isDirectory()) {
        tree.children.push(await this.buildDirectoryTree(fullPath, rootPath));
      } else if (item.match(/\.(mdx?|astro)$/)) {
        tree.children.push({
          name: item,
          path: path.relative(rootPath, fullPath),
          type: 'file',
          extension: path.extname(item).substring(1)
        });
      }
    }

    return tree;
  }

  // Create folder
  async createFolder(folderPath) {
    const astroRoot = this.findAstroRoot();
    const fullPath = path.join(astroRoot, folderPath);

    await fs.ensureDir(fullPath);
    return { success: true, path: folderPath };
  }
}

module.exports = new FileService();
