import {mkdir,readFile,copyFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const manifest=JSON.parse(await readFile('checked-release-package/manifest.json','utf8'));
await mkdir('consumer');
await copyFile(join('checked-release-package',manifest.filename),'consumer/farsispec.tgz');
await copyFile('test-integration/consumer.mts','consumer/consumer.mts');
await writeFile('consumer/package.json',JSON.stringify({name:'farsispec-install-test',version:'1.0.0',private:true,type:'module'}));
