// Intros built from frontmatter are parsed as MDX along with the body, where a
// bare `<` or `{` is a syntax error rather than text.
export const escapeMdx = (text: string) =>
  text.replace(/[\\`*_{}[\]<>]/g, '\\$&');

export const linkDestination = (url: string) =>
  url.replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/ /g, '%20');
