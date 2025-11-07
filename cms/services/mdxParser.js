const { marked } = require('marked');

class MDXParser {
  constructor() {
    // Configure marked for better rendering
    marked.setOptions({
      breaks: true,
      gfm: true,
      headerIds: true,
      mangle: false
    });
  }

  // Parse MDX to HTML (simplified version for preview)
  async parse(mdxContent) {
    try {
      // For MVP, we'll use marked (Markdown parser)
      // In the future, we can add full MDX support with React components

      // Remove JSX-style components for basic parsing
      let content = mdxContent;

      // Basic component removal (for preview only)
      content = content.replace(/<([A-Z][a-zA-Z0-9]*)[^>]*>.*?<\/\1>/gs, (match) => {
        return `[Component: ${match.match(/<([A-Z][a-zA-Z0-9]*)/)[1]}]`;
      });

      // Self-closing components
      content = content.replace(/<([A-Z][a-zA-Z0-9]*)[^>]*\/>/g, (match, componentName) => {
        return `[Component: ${componentName}]`;
      });

      // Parse to HTML
      const html = marked(content);

      return {
        html,
        success: true
      };
    } catch (error) {
      return {
        html: `<div class="error">Error parsing MDX: ${error.message}</div>`,
        success: false,
        error: error.message
      };
    }
  }

  // Extract components used in MDX
  extractComponents(mdxContent) {
    const components = new Set();

    // Match JSX components
    const componentRegex = /<([A-Z][a-zA-Z0-9]*)/g;
    let match;

    while ((match = componentRegex.exec(mdxContent)) !== null) {
      components.add(match[1]);
    }

    return Array.from(components);
  }

  // Validate MDX syntax (basic)
  validate(mdxContent) {
    const errors = [];

    // Check for unclosed tags
    const openTags = mdxContent.match(/<([A-Z][a-zA-Z0-9]*)[^/>]*>/g) || [];
    const closeTags = mdxContent.match(/<\/([A-Z][a-zA-Z0-9]*)>/g) || [];

    if (openTags.length !== closeTags.length) {
      errors.push('Possible unclosed JSX tags');
    }

    // Check for invalid frontmatter
    if (mdxContent.startsWith('---')) {
      const frontmatterEnd = mdxContent.indexOf('---', 3);
      if (frontmatterEnd === -1) {
        errors.push('Unclosed frontmatter block');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

module.exports = new MDXParser();
