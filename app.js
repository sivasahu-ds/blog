// Simple markdown parser
function parseMarkdown(markdown) {
    let html = markdown;
    
    // Code blocks (must be before other replacements)
    html = html.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
    });
    
    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    
    // Unordered lists
    html = html.replace(/^\* (.+)$/gim, '<li>$1</li>');
    html = html.replace(/^- (.+)$/gim, '<li>$1</li>');
    // Wrap consecutive list items
    html = html.replace(/((?:<li>.*<\/li>\n?)+)/gm, '<ul>$1</ul>');
    
    // Blockquotes
    html = html.replace(/^> (.+)$/gim, '<blockquote>$1</blockquote>');
    
    // Paragraphs - only wrap text that doesn't contain HTML tags
    html = html.split('\n\n').map(para => {
        para = para.trim();
        if (para && !/<[^>]+>/.test(para)) {
            return '<p>' + para + '</p>';
        }
        return para;
    }).join('\n');
    
    return html;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Configuration
const BLOGPOSTS_FOLDER = 'blogposts';

// Store blog posts metadata
let blogPosts = [];

// Initialize the blog
async function init() {
    try {
        // Load blog posts metadata
        const response = await fetch(`${BLOGPOSTS_FOLDER}/posts.json`);
        blogPosts = await response.json();
        
        // Render the post list
        renderPostList();
        
        // Load the first post by default if available
        if (blogPosts.length > 0) {
            loadPost(blogPosts[0].file);
        }
    } catch (error) {
        console.error('Error loading blog posts:', error);
        document.getElementById('content').innerHTML = `
            <h1>Error</h1>
            <p>Unable to load blog posts. Please make sure the posts.json file exists in the ${BLOGPOSTS_FOLDER} folder.</p>
        `;
    }
}

// Render the list of posts in the sidebar
function renderPostList() {
    const postList = document.getElementById('post-list');
    postList.innerHTML = '';
    
    blogPosts.forEach(post => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = post.title;
        a.dataset.file = post.file;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            loadPost(post.file);
            
            // Update active state
            document.querySelectorAll('.sidebar a').forEach(link => {
                link.classList.remove('active');
            });
            a.classList.add('active');
        });
        
        li.appendChild(a);
        postList.appendChild(li);
    });
    
    // Set the first post as active
    if (blogPosts.length > 0) {
        const firstLink = postList.querySelector('a');
        if (firstLink) {
            firstLink.classList.add('active');
        }
    }
}

// Load and render a blog post
async function loadPost(filename) {
    try {
        const response = await fetch(`${BLOGPOSTS_FOLDER}/${filename}`);
        const markdown = await response.text();
        
        // Parse markdown to HTML
        const html = parseMarkdown(markdown);
        
        // Display the content
        document.getElementById('content').innerHTML = html;
        
        // Scroll to top
        document.querySelector('.reading-pane').scrollTop = 0;
    } catch (error) {
        console.error('Error loading post:', error);
        document.getElementById('content').innerHTML = `
            <h1>Error</h1>
            <p>Unable to load the blog post: ${filename}</p>
        `;
    }
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
