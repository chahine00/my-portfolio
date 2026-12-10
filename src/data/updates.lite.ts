// The blog posts without their full text, for the code every page loads first (the home page's
// cards, the navbar, the page history). The build serves this as updates.ts with each post's text
// taken out and its reading time kept (scripts/lite-data-plugin.ts). Posts are written in
// updates.ts; the pages that show a post's text (a post, the blog and its search) import that.
export * from './updates.ts'
