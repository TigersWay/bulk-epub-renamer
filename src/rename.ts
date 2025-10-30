import { Glob } from 'bun';
import { unusedFilename } from 'unused-filename';
import filenamify from 'filenamify';

import { getMetadata } from './epub.ts';

interface RenameOptions {
  dryRun: boolean;
  recursive: boolean;
}

export default async (path: string, options: RenameOptions) => {
  const patterns = options.recursive ? '**/*.epub' : '*.epub';
  const glob = new Glob(patterns);

  for await (const file of glob.scan(path)) {
    try {
      const oldName = path + '/' + file;
      console.log(file);
      const o = await getMetadata(oldName);
      const newName = await unusedFilename(
        filenamify((o.authors_sort || o.authors[0] || 'Unknown') + ' - ' + (o.title || 'Untitled') + '.epub', { replacement: '_' })
      );
      await Bun.file(path + '/' + newName).write(Bun.file(oldName));
      await Bun.file(oldName).delete();
    } catch (e) {
      console.error(file, e);
    }
  }
};
