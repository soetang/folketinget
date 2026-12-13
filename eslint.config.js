import js from '@eslint/js'
import three from '@noctcore/eslint-plugin-three'
import globals from 'globals'

export default [
  { ignores: ['docs/bundle.js'] },
  js.configs.recommended,
  { files: ['build.js', 'test/**/*.mjs'], languageOptions: { globals: globals.nodeBuiltin } },
  { files: ['src/**/*.js', 'test/walk-browser.mjs'], languageOptions: { globals: globals.browser } },
  {
    ...three.configs.recommended,
    files: ['src/**/*.js'],
    rules: {
      ...three.configs.recommended.rules,
      'noctcore-three/explicit-shadow-map-type': 'warn',
      'noctcore-three/no-deprecated-clock': 'warn',
    },
  },
  {
    files: ['src/world.js', 'src/visibility.js'],
    // The animation-frame rule sees tick(), but not the helpers it calls.
    rules: {
      'no-restricted-syntax': ['error', {
        selector: ':matches(FunctionDeclaration[id.name=/^(render|drawLayer|cullRoom)$/], ' +
          'VariableDeclarator[id.name="updateOutdoorRounds"] ReturnStatement > ArrowFunctionExpression) ' +
          'NewExpression:matches([callee.object.name="T"],[callee.name=/^(Vector[234]|Matrix[34]|Box3|Frustum|Quaternion)$/])',
        message: 'Reuse Three.js scratch objects across frames in rendering helpers.',
      }],
    },
  },
]
