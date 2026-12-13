import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

// The only GLB uses vertex colours. Omit optional texture plug-ins and their
// embedded one-pixel image probes from the public, image-free build.
const meshOnly = {
  name: 'mesh-only',
  setup(builder) {
    builder.onLoad({filter: /\/GLTFLoader\.js$/}, async ({path}) => {
      const code = await readFile(path, 'utf8')
      const contents = code.replace(
        /this\.register\(\s*function\s*\(\s*parser\s*\)\s*\{\s*return new GLTFTexture(?:WebP|AVIF)Extension\( parser \);\s*\}\s*\);/g, ''
      )
      return {contents, loader: 'js'}
    })
  }
}
const result = await build({
  entryPoints: ['src/world.js'], bundle: true, minify: true,
  write: false, plugins: [meshOnly]
})
const bundle = result.outputFiles[0].text
if (/data:image\/[^;]+;base64,/.test(bundle)) throw Error('Embedded image in bundle')
await writeFile('docs/bundle.js', bundle)
