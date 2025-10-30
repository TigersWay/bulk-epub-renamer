import { text } from 'stream/consumers';

import yauzl from 'yauzl-promise';
import { DOMParser } from '@xmldom/xmldom';
import { useNamespaces } from 'xpath';

export const getMetadata = async (filename: string) => {
  const o: any = {};
  const zip = await yauzl.open(filename);
  try {
    const entries = await zip.readEntries();
    const opf = entries.find((entry) => entry.filename.endsWith('.opf'));
    if (!opf) throw 'No content.opf';
    //
    const doc = new DOMParser().parseFromString(await text(await opf.openReadStream()), 'text/xml');
    const nsSelect = useNamespaces({ opf: 'http://www.idpf.org/2007/opf', dc: 'http://purl.org/dc/elements/1.1/' });
    //
    o.title = nsSelect('string(//dc:title)', doc);
    o.title_sort = nsSelect('string(//opf:meta[@name="calibre:title_sort"]/@content)', doc);
    o.authors = nsSelect('//dc:creator[@opf:role="aut"]', doc);
    if (o.authors) o.authors = Array.from(o.authors, (n: Node) => n.textContent);
    o.authors_sort = nsSelect('string(//dc:creator[@opf:role="aut"]/@opf:file-as)', doc);
  } catch (e) {
    console.error(filename, e);
  } finally {
    await zip.close();
  }
  return o;
};
