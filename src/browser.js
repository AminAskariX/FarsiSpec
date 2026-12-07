// Playwright-compatible adapter. Consumers supply a real Page instance.
export async function inspectPage(page, options = {}) {
  const { root = 'html', direction = 'rtl', language = 'fa', elements = [], checkOverflow = true } = options;
  const snapshot = await page.evaluate(({root,elements}) => {
    const node = document.querySelector(root);
    const read = el => ({ direction: getComputedStyle(el).direction, lang: el.closest('[lang]')?.getAttribute('lang') ?? '', scroll: el.scrollWidth, client: el.clientWidth });
    return { root: node ? read(node) : null, viewport: innerWidth, pageWidth: Math.max(document.documentElement.scrollWidth, document.scrollingElement?.scrollWidth ?? 0, document.body?.scrollWidth ?? 0),
      elements: elements.map(e => { const el = document.querySelector(e.selector); return el ? read(el) : null; }) };
  }, {root,elements});
  const issues = [];
  const add = (rule,path,message,expected,actual) => issues.push({rule,path,message,expected,actual,severity:'error'});
  if (!snapshot.root) add('browser.element',root,'Root selector was not found.',true,false);
  else {
    if (snapshot.root.direction !== direction) add('browser.direction',root,'Computed direction differs.',direction,snapshot.root.direction);
    const lang = snapshot.root.lang.toLowerCase(), wanted = language.toLowerCase();
    if (lang !== wanted && !lang.startsWith(wanted+'-')) add('browser.language',root,'Language metadata differs.',language,snapshot.root.lang);
  }
  if (checkOverflow && snapshot.pageWidth > snapshot.viewport + 1) add('browser.overflow','html','Page exceeds viewport width.',snapshot.viewport,snapshot.pageWidth);
  elements.forEach((e,i) => {
    const actual = snapshot.elements[i];
    if (!actual) add('browser.element',e.selector,'Required selector was not found.',true,false);
    else {
      if (e.direction && actual.direction !== e.direction) add('browser.element-direction',e.selector,'Computed field direction differs.',e.direction,actual.direction);
      if (e.noOverflow && actual.scroll > actual.client + 1) add('browser.element-overflow',e.selector,'Content exceeds element width.',actual.client,actual.scroll);
    }
  });
  return {issues,snapshot};
}
