import js from '@eslint/js'
import three from '@noctcore/eslint-plugin-three'
import { builtinRules } from 'eslint/use-at-your-own-risk'
import globals from 'globals'

// Keep ESLint's complexity calculation and add guidance to its diagnostic.
const complexity = builtinRules.get('complexity')
const readability = {
  rules: {
    complexity: {
      ...complexity,
      meta: {
        ...complexity.meta,
        messages: {
          complex: complexity.meta.messages.complex +
            ' Consider to split the function for readability.' +
            ' Name so that a reader that does not know the implementation get a good grasp of what it does.' +
            ' Not how it is implemented.',
        },
      },
    },
  },
}

export default [
  { ignores: ['docs/bundle.js'] },
  js.configs.recommended,
  {
    plugins: { readability },
    rules: {
      'readability/complexity': ['warn', 9],
      'max-statements': ['warn', 40],
      'max-lines': ['error', 2000],
    },
  },
  { files: ['build.js', 'test/**/*.mjs'], languageOptions: { globals: globals.nodeBuiltin } },
  { files: ['src/**/*.js', 'docs/**/*.js', 'test/walk-browser.mjs'], languageOptions: { globals: globals.browser } },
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
    files: ['src/world.js', 'src/render/**/*.js', 'src/visibility.js'],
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
