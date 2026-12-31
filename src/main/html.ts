// Reads web pages and feeds: a small part of the jQuery way of working, on top of parse5, htmlparser2 and css-select.
// It replaces cheerio, which still needs old versions of these packages with known security holes.
import { parse } from 'parse5';
import { adapter } from 'parse5-htmlparser2-tree-adapter';
import { parseDocument } from 'htmlparser2';
import { is, selectAll } from 'css-select';
import { removeElement, textContent } from 'domutils';
import { isTag, type AnyNode, type Document, type Element } from 'domhandler';

export class Selection {
  constructor(private readonly nodes: Element[], private readonly xml: boolean) {}

  get length() { return this.nodes.length; }
  toArray() { return [...this.nodes]; }
  first() { return new Selection(this.nodes.slice(0, 1), this.xml); }

  /** Matching elements inside these, each one once and in the order of the page. */
  find(selector: string) {
    // Only what is below these elements, like jQuery: a selector never matches the starting element itself.
    const found = new Set<Element>();
    for (const node of this.nodes) for (const el of select(selector, node.children, this.xml)) found.add(el);
    return new Selection([...found], this.xml);
  }

  filter(test: string | ((index: number, el: Element) => unknown)) {
    const keep = typeof test === 'string' ? (_: number, el: Element) => is(el, test, { xmlMode: this.xml }) : test;
    return new Selection(this.nodes.filter((el, i) => keep(i, el)), this.xml);
  }

  /** The text of all elements, one after the other. */
  text() { return this.nodes.map((el) => textContent(el)).join(''); }

  /** The attribute of the first element. */
  attr(name: string): string | undefined {
    const attribs = this.nodes[0]?.attribs;
    if (!attribs) return undefined;
    const key = this.xml ? name : name.toLowerCase();
    return Object.hasOwn(attribs, key) ? attribs[key] : undefined;
  }

  /** Runs for every element; `return false` stops. */
  each(run: (index: number, el: Element) => unknown) {
    for (let i = 0; i < this.nodes.length; i++) if (run(i, this.nodes[i]) === false) break;
    return this;
  }

  /** One value per element; null and undefined are left out. */
  map<T>(run: (index: number, el: Element) => T) {
    const values = this.nodes.map((el, i) => run(i, el)).filter((v): v is NonNullable<T> => v != null);
    return { get: () => values };
  }

  remove() {
    for (const el of this.nodes) removeElement(el);
    return this;
  }
}

function select(selector: string, within: AnyNode[], xml: boolean): Element[] {
  return selectAll<AnyNode, Element>(selector, within, { xmlMode: xml });
}

/** `const $ = readPage(html)`, then `$('a[href]')` for a search in the page or `$(element)` for one element. */
export function readPage(source: string, { xmlMode = false } = {}) {
  const root: Document = xmlMode
    ? parseDocument(source ?? '', { xmlMode: true, decodeEntities: true })
    : (parse(source ?? '', { treeAdapter: adapter }) as Document);
  return (what: string | AnyNode): Selection =>
    typeof what === 'string' ? new Selection(select(what, root.children, xmlMode), xmlMode) : new Selection(isTag(what) ? [what] : [], xmlMode);
}
